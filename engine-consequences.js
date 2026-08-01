(function(){
  "use strict";
  const copy=value=>JSON.parse(JSON.stringify(value));
  const B=(fr,es)=>({fr,es});
  const now=()=>new Date().toISOString();
  const ordinal=(season,month)=>(Math.max(1,Number(season)||1)-1)*12+Math.max(0,Number(month)||0);
  function ensure(state){if(!Array.isArray(state.delayed))state.delayed=[];if(!Array.isArray(state.resolvedDelayed))state.resolvedDelayed=[];return state;}
  function isStrong(choiceId,methodId){return ["method","trace","collective","relation","options","verify","consult"].some(token=>String(choiceId||"").includes(token)||String(methodId||"").includes(token));}
  function schedule(state,scene,choice,method){
    ensure(state);const detail=(state.season===3?window.MS_SEASON3?.consequenceDetails?.[scene.id]:window.MS_V36?.consequenceDetails?.[scene.id])||{};const delay=Math.max(1,Math.min(6,Number(scene.followDelay)||1)),due=ordinal(state.season,state.seasonMonth)+delay;
    const item={
      id:`delayed_${scene.id}_${state.delayed.filter(entry=>entry.sceneId===scene.id).length+1}`,sceneId:scene.id,npc:scene.npc,choice:choice.id,methodId:method?.id||null,
      decidedAt:scene.date||String(state.updatedAt||now()).slice(0,10),scheduledAt:now(),dueOrdinal:due,dueSeason:Math.floor(due/12)+1,dueMonth:due%12,delayMonths:delay,resolved:false,
      initialDecision:copy(choice.label),availableInformation:copy((scene.evidence||[]).map(fact=>({id:fact.id,text:fact.text,certainty:fact.certainty||fact.expected||"verify"}))),
      motivation:copy(method?.information||scene.decision?.expected||choice.label),occurred:copy(detail.occurred||scene.follow),foreseeable:copy(detail.foreseeable||B("La limite figurait dans les informations disponibles.","El límite figuraba en la información disponible.")),
      unforeseeable:copy(detail.unforeseeable||B("Un facteur extérieur a modifié le calendrier sans invalider le raisonnement initial.","Un factor externo cambió el calendario sin invalidar el razonamiento inicial.")),
      reaction:copy(detail.reaction||scene.follow),quality:isStrong(choice.id,method?.id)?"prepared":"fragile",resolvedAt:null,reasoningAtDecision:{known:(scene.evidence||[]).map(f=>f.id),unknown:(scene.evidence||[]).filter(f=>["verify","to_verify","hypothesis"].includes(f.certainty||f.expected)).map(f=>f.id)}
    };
    state.delayed.push(item);return copy(item);
  }
  function resolve(state,season,month){ensure(state);const current=ordinal(season,month),resolved=[];for(const item of state.delayed){if(item.resolved||Number(item.dueOrdinal)>current)continue;item.resolved=true;item.resolvedAt=now();state.resolvedDelayed.push(copy(item));resolved.push(copy(item));}return resolved;}
  function pending(state){ensure(state);return state.delayed.filter(item=>!item.resolved).map(copy);}
  function ledger(state){ensure(state);return [...state.resolvedDelayed.map(item=>({...copy(item),status:"resolved"})),...state.delayed.filter(item=>!item.resolved).map(item=>({...copy(item),status:"pending"}))].sort((a,b)=>String(b.scheduledAt).localeCompare(String(a.scheduledAt)));}
  window.MS_CONSEQUENCES=Object.freeze({ordinal,schedule,resolve,pending,ledger});
})();
