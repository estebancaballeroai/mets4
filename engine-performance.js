(function(){
  "use strict";
  const copy=value=>JSON.parse(JSON.stringify(value));
  function ensure(state,data=window.MS_SEASON3){
    if(!state.performanceLedger||typeof state.performanceLedger!=="object")state.performanceLedger={records:{},history:[]};
    if(!Array.isArray(state.performanceLedger.history))state.performanceLedger.history=[];
    for(const indicator of data.performanceIndicators)if(!state.performanceLedger.records[indicator.id])state.performanceLedger.records[indicator.id]={id:indicator.id,measurements:[],status:"baseline"};
    return state.performanceLedger;
  }
  function list(state,data=window.MS_SEASON3){const ledger=ensure(state,data);return data.performanceIndicators.map(item=>({...copy(item),...copy(ledger.records[item.id])}));}
  function observe(state,scene,choice,data=window.MS_SEASON3){if(!scene.performanceId)return null;const ledger=ensure(state,data),record=ledger.records[scene.performanceId];if(!record)return null;const metric=Number(state.nightProject?.[scene.performanceId]??state.nightProject?.data??55),measurement={id:`measurement_${scene.performanceId}_${record.measurements.length+1}`,sceneId:scene.id,date:scene.date,value:Math.round(metric),margin:choice.id==="accelerate"?9:choice.id==="collective"?5:6,exception:choice.id==="accelerate",contested:choice.id==="accelerate",decision:choice.id};record.measurements.push(measurement);record.status=measurement.contested?"contested":"measured";ledger.history.push(copy(measurement));return copy(measurement);}
  window.MS_PERFORMANCE=Object.freeze({ensure,list,observe});
})();
