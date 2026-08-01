(function(){
  "use strict";
  const copy=value=>JSON.parse(JSON.stringify(value));
  const clamp=(value,min=0,max=100)=>Math.max(min,Math.min(max,Number(value)||0));
  const now=()=>new Date().toISOString();
  const ordinal=state=>(Math.max(1,state.season)-1)*12+Math.max(0,state.seasonMonth);
  function ensure(state,data=window.MS_V37){
    if(!state.team||typeof state.team!=="object")state.team={members:{},completedScenes:[],sceneChoices:{},assignments:[],history:[],consequences:[],resolvedConsequences:[]};
    for(const member of data.members)if(!state.team.members[member.id])state.team.members[member.id]={id:member.id,load:0,trust:member.initialTrust==="solide"?65:member.initialTrust==="professionnelle"?55:45,availabilityOverride:null,lastInstruction:null,history:[]};
    for(const key of ["completedScenes","assignments","history","consequences","resolvedConsequences"])if(!Array.isArray(state.team[key]))state.team[key]=[];
    if(!state.team.sceneChoices||typeof state.team.sceneChoices!=="object")state.team.sceneChoices={};
    return state.team;
  }
  function loadLabel(value,lang="fr"){const labels=lang==="es"?["disponible","solicitado","cargado","saturado"]:["disponible","sollicité","chargé","saturé"];return labels[value<25?0:value<50?1:value<75?2:3];}
  function trustLabel(value,lang="fr"){const labels=lang==="es"?["frágil","por construir","profesional","sólida"]:["fragile","à construire","professionnelle","solide"];return labels[value<35?0:value<50?1:value<68?2:3];}
  function availability(state,member,data=window.MS_V37){const model=data.members.find(item=>item.id===member.id),record=ensure(state,data).members[member.id];return record.availabilityOverride||model.availability[Math.min(11,state.seasonMonth)]||"disponible";}
  function members(state,data=window.MS_V37,lang="fr"){const team=ensure(state,data),labels=lang==="es"?{disponible:"disponible",contraint:"limitado",sollicité:"solicitado",formation:"formación",chargé:"cargado"}:{};return data.members.map(member=>{const raw=availability(state,member,data);return {...copy(member),state:{...copy(team.members[member.id]),loadLabel:loadLabel(team.members[member.id].load,lang),trustLabel:trustLabel(team.members[member.id].trust,lang),availability:labels[raw]||raw}};});}
  function availableScenes(state,data=window.MS_V37){const team=ensure(state,data);return data.teamScenes.filter(scene=>scene.month<=state.seasonMonth&&!team.completedScenes.includes(scene.id)).map(copy);}
  function playScene(state,sceneId,choiceId,data=window.MS_V37){const team=ensure(state,data),scene=data.teamScenes.find(item=>item.id===sceneId);if(!scene||scene.month>state.seasonMonth||team.completedScenes.includes(scene.id))throw new Error("TEAM_SCENE_UNAVAILABLE");const choice=scene.choices.find(item=>item.id===choiceId);if(!choice)throw new Error("TEAM_CHOICE_INVALID");if(state.ap<1)throw new Error("NOT_ENOUGH_AP");state.ap-=1;team.completedScenes.push(scene.id);team.sceneChoices[scene.id]=choice.id;const member=team.members[scene.memberId];member.trust=clamp(member.trust+(choice.effects.team||0));member.load=clamp(member.load+(choice.id==="takeover"?-8:choice.id==="trust"?3:0));member.history.push({at:now(),sceneId,choiceId});team.history.push({at:now(),type:"scene",sceneId,choiceId});if(scene.consequenceId){const detail=data.consequences[scene.consequenceId],due=ordinal(state)+detail.delayMonths;team.consequences.push({...copy(detail),memberId:scene.memberId,choiceId,dueOrdinal:due,dueSeason:Math.floor(due/12)+1,dueMonth:due%12,status:"pending",decidedAt:now()});}return {scene:copy(scene),choice:copy(choice),effects:copy(choice.effects)};}
  function advance(state,data=window.MS_V37){const team=ensure(state,data),current=ordinal(state),resolved=[];for(const item of team.consequences){if(item.status!=="pending"||item.dueOrdinal>current)continue;item.status="resolved";item.resolvedAt=now();const member=team.members[item.memberId];member.trust=clamp(member.trust+(item.choiceId==="clarify"||item.choiceId==="listen"||item.choiceId==="feedback"||item.choiceId==="own"?2:-1));team.resolvedConsequences.push(copy(item));resolved.push(copy(item));}for(const record of Object.values(team.members))record.load=clamp(record.load-12);return resolved;}
  window.MS_TEAM=Object.freeze({ensure,members,availableScenes,playScene,advance,loadLabel,trustLabel,availability});
})();
