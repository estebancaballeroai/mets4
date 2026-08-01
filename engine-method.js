(function(){
  "use strict";
  const t=(value,lang)=>typeof value==="string"?value:(value?.[lang]||value?.fr||"");
  function classifyExpected(fact){
    const value=String(fact.expected||fact.certainty||"").toLowerCase();
    if(["established","observed","documented"].includes(value)) return "established";
    if(["assertion","hypothesis","verify","detail","risk","obligation","decision"].includes(value)) return value;
    if(value==="to_verify") return "verify";
    return "detail";
  }
  function evaluateFacts(facts,statuses){
    const details=(facts||[]).map(fact=>({id:fact.id,expected:classifyExpected(fact),actual:statuses?.[fact.id]||null,correct:(statuses?.[fact.id]||null)===classifyExpected(fact)}));
    const correct=details.filter(item=>item.correct).length;
    return {score:details.length?Math.round(correct/details.length*100):0,correct,total:details.length,details};
  }
  function evaluateNote(note,facts,state,lang="fr"){
    const selected=(note?.selectedFacts||[]).map(id=>(facts||[]).find(f=>f.id===id)).filter(Boolean);
    const checks=[
      ["facts",selected.length>=2],
      ["sources",selected.length>=2&&selected.every(f=>f.sourceId&&f.date)],
      ["recipient",String(note?.recipient||"").trim().length>=3],
      ["uncertainty",String(note?.unknowns||"").trim().length>=12],
      ["options",String(note?.options||"").trim().length>=14],
      ["recommendation",String(note?.recommendation||"").trim().length>=14],
      ["feasibility",/délai|coût|respons|calend|plazo|coste|respons/i.test(`${note?.options||""} ${note?.recommendation||""}`)],
      ["role",String(note?.limits||"").trim().length>=10],
      ["decision",String(note?.expectedDecision||"").trim().length>=10]
    ];
    const points=checks.reduce((sum,[,ok])=>sum+(ok?1:0),0);
    const score=Math.round(points/checks.length*100);
    const labels={facts:["sélection des faits","selección de hechos"],sources:["sourçage","fuentes"],recipient:["destinataire","destinatario"],uncertainty:["incertitudes","incertidumbres"],options:["options","opciones"],recommendation:["recommandation","recomendación"],feasibility:["faisabilité","viabilidad"],role:["limites du rôle","límites del papel"],decision:["décision attendue","decisión esperada"]};
    return {score,checks:checks.map(([id,ok])=>({id,ok,label:labels[id][lang==="es"?1:0]})),selected:selected.map(f=>({id:f.id,text:t(f.text,lang),sourceId:f.sourceId}))};
  }
  function tokenize(text){return String(text||"").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu," ").split(/\s+/).filter(Boolean);}
  function diffVersions(a,b,lang="fr"){
    const left=t(a?.body,lang),right=t(b?.body,lang),la=tokenize(left),lb=tokenize(right),sa=new Set(la),sb=new Set(lb);
    const added=[...sb].filter(word=>!sa.has(word));
    const removed=[...sa].filter(word=>!sb.has(word));
    const overlap=[...sa].filter(word=>sb.has(word)).length/Math.max(1,new Set([...sa,...sb]).size);
    const type=added.length&&removed.length?(overlap<.45?"scopeChange":"modification"):added.length?"addition":removed.length?"deletion":"modification";
    return {type,added:added.slice(0,18),removed:removed.slice(0,18),similarity:Math.round(overlap*100),left:a?.version||"v1",right:b?.version||"v2"};
  }
  window.MS_METHOD=Object.freeze({classifyExpected,evaluateFacts,evaluateNote,diffVersions});
})();
