"""Build both offline workbench editions. Requires only the Python standard library."""
import argparse
import base64
import gzip
import hashlib
import html
import io
import json
import os
import re
import tempfile
from contextlib import contextmanager
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
FULL = "CK3-Domain-Workbench-full.html"
LITE = "CK3-Domain-Workbench.html"
INLINE_JSON = re.compile(r"/\* @json (compact|spaced) ([A-Za-z0-9_./-]+) \*/ null")


def text(path):
    return path.read_text(encoding="utf-8")


def load_json(path):
    return json.loads(text(path))


def safe_path(root, relative):
    path = (root / relative).resolve()
    if not path.is_relative_to(root):
        raise ValueError(f"Path outside the source directory: {relative}")
    return path


def resolve_game(node):
    if not isinstance(node, dict):
        return node
    if set(node) == {"$file"}:
        return load_json(safe_path(DATA, node["$file"]))
    if set(node) == {"$image"}:
        raw = safe_path(DATA, node["$image"]).read_bytes()
        return "data:image/webp;base64," + base64.b64encode(raw).decode("ascii")
    if set(node) == {"$merge"}:
        table = {}
        for filename in node["$merge"]:
            records = load_json(safe_path(DATA, filename))
            overlap = table.keys() & records.keys()
            if overlap:
                raise ValueError(f"Duplicate level key in {filename}: {min(overlap)}")
            table.update(records)
        return table
    return {name: resolve_game(value) for name, value in node.items()}


def json_for_page(value, mode):
    formats = {
        "compact": {"separators": (",", ":")},
        "spaced": {"separators": (", ", ": ")},
        "pretty": {"indent": 2},
    }
    return json.dumps(value, ensure_ascii=False, allow_nan=False, **formats[mode]).replace("<", r"\u003c")


def compile_source(path):
    def insert_json(match):
        mode, relative = match.groups()
        return json_for_page(load_json(safe_path(DATA, relative)), mode)
    return INLINE_JSON.sub(insert_json, text(safe_path(ROOT, path)))


def compile_scripts():
    scripts = []
    for spec in load_json(ROOT / "src/scripts.json"):
        if "sources" in spec:
            source = "".join(compile_source(p) for p in spec["sources"])
        else:
            data = load_json(safe_path(DATA, spec["data"]))
            if spec["data"] == "game.json":
                data = resolve_game(data)
            source = json_for_page(data, spec["format"])
        if re.search(r"</script\b", source, re.I):
            raise ValueError("An inline script contains a literal closing script tag")
        scripts.append((spec["attrs"], source))
    return scripts


def page_template():
    page = text(ROOT / "src/page.html")
    page = page.replace("{{entry}}", text(ROOT / "src/entry.js"))
    page = re.sub(r"\{\{css:([a-z-]+)\}\}", lambda m: text(ROOT / "src/css" / (m[1]+".css")), page)
    if page.count("{{application}}") != 1 or "{{css:" in page or "{{entry}}" in page:
        raise ValueError("Check src/page.html template slots")
    return page


def full_application(scripts):
    def tag(attrs, code):
        fields = "".join(f' {k}="{html.escape(v, quote=True)}"' for k, v in attrs.items())
        return f"<script{fields}>{code}</script>"
    return "\n".join(tag(attrs, code) for attrs, code in scripts)


def light_application(scripts):
    parts = []
    layout = []
    for attrs, code in scripts:
        payload = code.encode("utf-8")
        parts.append(payload)
        layout.append({"attrs": attrs, "length": len(payload)})
    compressed = io.BytesIO()
    with gzip.GzipFile(fileobj=compressed, mode="wb", compresslevel=9, mtime=0) as writer:
        for part in parts:
            writer.write(part)
    packed = base64.b64encode(compressed.getvalue()).decode("ascii")
    loader = text(ROOT / "src/offline-loader.js")
    if loader.count("__SCRIPTS__") != 1:
        raise ValueError("Missing offline loader manifest slot")
    loader = loader.replace("__SCRIPTS__", json_for_page(layout, "compact"))
    return ('<p id="offline-status" role="status" style="margin:1rem">正在打开领地工作台…</p>'
            f'<script type="application/octet-stream" id="offline-bundle">{packed}</script>'
            f'<script>{loader}</script>')


@contextmanager
def output_lock(directory):
    # OS locks are released on process exit, including interrupted builds.
    with (directory / ".build.lock").open("a+b") as handle:
        handle.seek(0, os.SEEK_END)
        if handle.tell() == 0:
            handle.write(b"0")
            handle.flush()
        handle.seek(0)
        if os.name == "nt":
            import msvcrt
            msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield


def build(output):
    output.mkdir(parents=True, exist_ok=True)
    with output_lock(output), tempfile.TemporaryDirectory(dir=output) as work:
        stage = Path(work)
        template = page_template()
        scripts = compile_scripts()
        files = {}
        for name, render in ((FULL, full_application), (LITE, light_application)):
            encoded = template.replace("{{application}}", render(scripts)).encode("utf-8")
            (stage / name).write_bytes(encoded)
            files[name] = {"bytes": len(encoded), "sha256": hashlib.sha256(encoded).hexdigest()}
        manifest = "build-manifest.json"
        (stage / manifest).write_bytes((json.dumps({"files": files}, indent=2)+"\n").encode())
        # The manifest is the receipt for a pair: commit it only after both files.
        for name in (*files, manifest):
            (stage / name).replace(output / name)
        for name, info in files.items():
            print(f"{name}  {info['bytes']:,} bytes  {info['sha256']}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist", help="Output directory (default: dist)")
    build(parser.parse_args().output.resolve())
