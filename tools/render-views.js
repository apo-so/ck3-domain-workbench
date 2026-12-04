async items => {
 const hash=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t))),v=>v.toString(16).padStart(2,'0')).join('');
 const result=[];
 for(const [district,chain,n,lv] of items){
  activeDistrict=district;directoryPage=pageFor(district);
  if(!chain){
   view='district';generalRequest=null;useScenarioForRoute(null);
   result.push([district,await hash(districtSheet())]);continue;
  }
  for(const section of ['overview','rules']){
   sectionTab=section;let html;
   if(district===castleDistrict){
    view=chain===D.districts[district].primary?'castle':keyFor(chain);
    generalRequest=null;levelMemory[view]=n;castleN=levelMemory.castle;courtN=levelMemory.court;useScenarioForRoute(null);
    html=buildingSheet();
   }else{
    view='general';member=chain===D.districts[district].primary?'main':chain;
    generalRequest={district,chain,n,lv,section,focus:'',withheld:false,meta:D.districts[district]};
    useScenarioForRoute(generalRequest);html=renderGeneralBuilding(generalRequest);
   }
   result.push([[district,chain,n,section].join('/'),await hash(html)]);
  }
 }
 return result;
}