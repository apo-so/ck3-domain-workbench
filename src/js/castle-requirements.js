
(function(){
'use strict';
const R45=JSON.parse(document.getElementById('r45-data').textContent);
const ROM=['','I','II','III','IV','V'];
const FUR_BAN='special_doctrine_nothing_of_the_slain';
let castleLevel=1;

function batchBanner(){return '<div class="r45-banner"><b>本批三场景按 Build 27064095 核对</b><span>其余页面沿用 r44（Build 26928163）</span></div>';}
function versionNote(){return '<p class="versionNote">原版 Florin 1.21.1 · 游戏构建 27064095 · 本批三场景已按新版核对；其余页面沿用 r44（26928163）。</p>';}
function chainName(id,fallback){return String(id).startsWith('castle_training_grounds')?'训练场':fallback;}

/* 1) 新版城堡四级毛皮供货条件：not_rite_parameter = leather_forbidden
      只改 kind==='供货' 的毛皮行；独立售价条件（kind==='条件'）不动。 */
let furPatched=0;
for(const lv of D.castle||[]){
  for(const r of lv.extra||[]){
    if(r.kind==='供货'&&r.good==='毛皮'){
      r.tests=Array.isArray(r.tests)?r.tests:[];
      if(!r.tests.some(t=>Array.isArray(t.ids)&&t.ids.includes(FUR_BAN)&&t.exclude)){
        r.tests.push({ids:[FUR_BAN],exclude:true,requireCategory:'教义'});
        r.cond=(r.cond||'')+'；教义未启用「禁止杀生」（皮革禁令）';
        furPatched++;
      }
    }
  }
}
/* 反查索引若已提前建立，清空后按新 tests/cond 重建。 */
if(typeof all!=='undefined'&&all!==null){all=null;keys=[];hitsByEffect.clear();}

/* 2) 区划页：汇总 + 主建筑链接随所选等级 */
const r46OrigDistrictSheet=districtSheet;
window.districtSheet=function(){
  if(activeDistrict!==castleDistrict)return r46OrigDistrictSheet();
  const d=D.districts[castleDistrict];
  const slots=R45.castle.levels[castleLevel-1].slots;
  const levelButtons=R45.castle.levels.map(x=>'<button type="button" class="r45-pill '+(x.level===castleLevel?'active':'')+'" data-r46-castle-level="'+x.level+'" aria-pressed="'+(x.level===castleLevel)+'">'+ROM[x.level]+'</button>').join('');
  const items=R45.castle.chains.map(chain=>{
    const lv=(D.annex&&D.annex[chain.id]&&D.annex[chain.id][0])||{};
    const gates=lv.gates||[];
    const candidate=gates.filter(g=>g.phase==='候选条件').map(g=>g.text);
    const effective=gates.filter(g=>g.phase==='生效条件').map(g=>g.text);
    const build=gates.filter(g=>g.phase==='建造资格').map(g=>g.text);
    const minHost=chain.host;
    const met=minHost==null||castleLevel>=minHost;
    const hostText=minHost==null?'城堡 I 即可（无额外等级）':'城堡 '+ROM[minHost]+' 级';
    const hostState=met?'<span class="r45-ok">宿主等级达标</span>':'<span class="r45-bad">不足</span>';
    const candText=candidate.length?candidate.map(esc).join('；')+'<small>未输入时按待核</small>':'<span class="r45-muted">无额外候选条件</span>';
    let buildText='';
    if(!met)buildText='<span class="r45-bad">宿主等级不足</span>：需城堡 '+ROM[minHost]+' 级';
    else buildText='需 1 个空余附属槽；<b>剩余空槽未知</b>'+(build.length?'<small>'+build.map(esc).join('；')+'</small>':'');
    if(candidate.length)buildText='候选条件未满足时不会出现；'+buildText;
    const effText=effective.length?effective.map(esc).join('；'):'<span class="r45-muted">无额外生效条件</span>';
    const name=chainName(chain.id,chain.name);
    return {met,html:'<tr>'+
      '<td data-label="附属建筑"><b>'+esc(name)+'</b></td>'+
      '<td data-label="最低宿主">'+esc(hostText)+'</td>'+
      '<td data-label="宿主">'+hostState+'</td>'+
      '<td data-label="候选条件">'+candText+'</td>'+
      '<td data-label="建造">'+buildText+'</td>'+
      '<td data-label="生效条件">'+effText+'</td>'+
      '<td data-label="详情">'+link(routeFor(keyFor(chain.id)),'进入 →')+'</td>'+
    '</tr>'};
  });
  const ok=items.filter(x=>x.met).length, bad=items.length-ok;
  const rows=items.map(x=>x.html).join('');
  return batchBanner()+
    '<div class="workhead"><div><small>地产区划</small><h1>'+esc(d.name)+'</h1></div><div class="r45-levelpick" role="group" aria-label="所选城堡宿主等级">'+levelButtons+'</div></div>'+
    '<div class="statstrip"><span>所选宿主 <b>城堡 '+ROM[castleLevel]+'</b></span><span>该级附属槽 <b>'+slots+' 格</b></span><span>剩余空槽 <b>未知</b></span></div>'+
    '<p class="scopeNote">剩余空槽需要存档中的已有附属建筑；本页没有该输入，因此只判断宿主等级与静态条件，不判定“现在一定能建”。</p>'+
    card('主建筑',link('castle/'+castleLevel,esc(d.mainName)+' →'))+
    card('附属建筑门槛 · 宿主等级达标 '+ok+'/'+items.length+'，等级不足 '+bad,'<div class="tableScroll"><table class="r45-table"><thead><tr><th>附属建筑</th><th>最低宿主</th><th>宿主</th><th>候选条件</th><th>建造</th><th>生效条件</th><th>详情</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      '<p class="scopeNote">候选、建造、生效是三件事。候选条件（誓言／共和）决定是否出现在菜单；建造还受宿主等级与空槽限制；生效条件（如信仰一致）在建成后检查。当前存档未输入时，带“待核”的行不能判定为可建。</p>')+
    versionNote();
};

document.addEventListener('click',ev=>{
  const lv=ev.target.closest('[data-r46-castle-level]');
  if(lv){castleLevel=Number(lv.dataset.r46CastleLevel);paint();return;}
});

/* 当前若停在城堡相关页，按新数据重绘；毛皮条件已写入 D.castle。 */
if(view==='castle'||view==='court'||(D.annex&&D.annex[view])||(view==='district'&&activeDistrict===castleDistrict))paint();
})();

