(function(){
  "use strict";
  const copy=value=>JSON.parse(JSON.stringify(value));
  const now=()=>new Date().toISOString();
  function descriptor(value,lang="fr",rivalry=false){
    if(rivalry&&value>=48)return lang==="es"?"Rivalidad leal":"Rivalité loyale";
    if(value>=72)return lang==="es"?"Confianza alta":"Confiance forte";
    if(value>=52)return lang==="es"?"Confianza de trabajo":"Confiance de travail";
    if(value>=35)return lang==="es"?"Relación prudente":"Relation prudente";
    return lang==="es"?"Relación tensa":"Relation tendue";
  }
  function memory(state,sceneId){const value=state.dialogueMemory[sceneId]||{asked:[],rephrased:false,stage:0,turns:[],closed:false,lastResponse:null};if(!Array.isArray(value.asked))value.asked=[];if(!Array.isArray(value.turns))value.turns=[];state.dialogueMemory[sceneId]=value;return value;}
  function options(state,scene){
    const value=memory(state,scene.id);if(scene.dialogue?.multiTurn){const stage=scene.dialogue.stages?.[value.stage];return stage?copy(stage.options||[]):[];}
    return (scene.dialogue?.topics||[]).filter(item=>!value.asked.includes(item.id)).map(item=>({id:item.id,label:copy(item.label),response:copy(item.response)}));
  }
  function advance(state,scene,moveId){
    const value=memory(state,scene.id);
    if(scene.dialogue?.multiTurn){const stage=scene.dialogue.stages?.[value.stage];if(!stage)throw new Error("DIALOGUE_CLOSED");const option=(stage.options||[]).find(item=>item.id===moveId);if(!option)throw new Error("DIALOGUE_MOVE_NOT_FOUND");value.turns.push({at:now(),stage:stage.id,moveId,label:copy(option.label),response:copy(option.response)});value.lastResponse=copy(option.response);if(option.promise)value.pendingPromise=copy(option.promise);value.stage+=1;value.closed=value.stage>=(scene.dialogue.stages||[]).length;return {response:copy(option.response),closed:value.closed,stage:value.stage};}
    const topic=(scene.dialogue?.topics||[]).find(item=>item.id===moveId);if(!topic)throw new Error("TOPIC_NOT_FOUND");if(!value.asked.includes(moveId))value.asked.push(moveId);value.lastResponse=copy(topic.response);value.turns.push({at:now(),stage:"topic",moveId,response:copy(topic.response)});return {response:copy(topic.response),closed:false,stage:value.stage};
  }
  function ask(state,scene,topicId){return advance(state,scene,topicId).response;}
  function rephrase(state,scene){const value=memory(state,scene.id);value.rephrased=true;value.lastResponse=copy(scene.dialogue?.followup||scene.follow);value.turns.push({at:now(),stage:"rephrase",moveId:"rephrase",response:copy(value.lastResponse)});return copy(value.lastResponse);}
  function rememberPromise(state,scene,promise,npc){const value=memory(state,scene.id),text=promise||value.pendingPromise;if(!text)return;const dueOrdinal=(Math.max(1,state.season)-1)*12+state.month+1;state.promises.push({id:`promise_${scene.id}_${state.promises.length+1}`,sceneId:scene.id,npc,dueMonth:(state.month+1)%12,dueSeason:Math.floor(dueOrdinal/12)+1,dueOrdinal,text:copy(text),kept:false,createdAt:now()});}
  window.MS_DIALOGUE=Object.freeze({descriptor,memory,options,advance,ask,rephrase,rememberPromise});
})();
