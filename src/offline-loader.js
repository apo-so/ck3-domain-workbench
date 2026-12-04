(async function startWorkbench() {
  const packed = document.getElementById('offline-bundle');
  const status = document.getElementById('offline-status');
  let initializationError;
  const onError = event => { initializationError = event.error || new Error(event.message); };
  try {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('请使用支持本地解压的新版 Edge 或 Chrome。');
    }
    let compressed;
    if (typeof Uint8Array.fromBase64 === 'function') {
      compressed = Uint8Array.fromBase64(packed.textContent);
    } else {
      const binary = atob(packed.textContent);
      compressed = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) compressed[i] = binary.charCodeAt(i);
    }
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    const scripts = __SCRIPTS__;
    if (bytes.length !== scripts.reduce((n,s) => n + s.length, 0)) throw new Error('文件不完整，请重新复制。');
    const decoder = new TextDecoder('utf-8', {fatal:true});
    let offset = 0;
    window.addEventListener('error', onError);
    for (const spec of scripts) {
      const script = document.createElement('script');
      for (const [name,value] of Object.entries(spec.attrs)) script.setAttribute(name,value);
      script.textContent = decoder.decode(bytes.subarray(offset, offset + spec.length));
      packed.before(script);
      if (initializationError) throw initializationError;
      offset += spec.length;
    }
    status.remove();
    packed.remove();
  } catch (error) {
    status.textContent = '工作台未能打开。' + (error.message || String(error));
    console.error(error);
  } finally {
    window.removeEventListener('error', onError);
  }
})();