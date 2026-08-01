(function(){
  "use strict";
  const copy=value=>JSON.parse(JSON.stringify(value));
  function ensure(state,data=window.MS_SEASON3){
    if(!state.commitmentLedger||typeof state.commitmentLedger!=="object")state.commitmentLedger={items:{},history:[]};
    if(!Array.isArray(state.commitmentLedger.history))state.commitmentLedger.history=[];
    for(const item of data.commitments)if(!state.commitmentLedger.items[item.id])state.commitmentLedger.items[item.id]={id:item.id,status:"planned",evidence:[],lastObserved:null};
    return state.commitmentLedger;
  }
  function list(state,data=window.MS_SEASON3){const ledger=ensure(state,data);return data.commitments.map(item=>({...copy(item),...copy(ledger.items[item.id])}));}
  function observe(state,scene,choice,data=window.MS_SEASON3){if(!scene.commitmentId)return null;const ledger=ensure(state,data),item=ledger.items[scene.commitmentId];if(!item)return null;item.status=choice.id==="accelerate"?"reserved":"tracked";item.lastObserved=new Date().toISOString();if(!item.evidence.includes(scene.id))item.evidence.push(scene.id);ledger.history.push({at:item.lastObserved,sceneId:scene.id,commitmentId:scene.commitmentId,choiceId:choice.id});return copy(item);}
  window.MS_COMMITMENTS=Object.freeze({ensure,list,observe});
})();
