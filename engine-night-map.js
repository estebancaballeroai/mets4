(function(){
  "use strict";
  const copy=value=>JSON.parse(JSON.stringify(value));
  function ensure(state,data=window.MS_SEASON3){
    if(!state.nightMap||typeof state.nightMap!=="object")state.nightMap={layers:{},selectedZone:"centre",history:[]};
    for(const layer of data.map.layers)if(typeof state.nightMap.layers[layer.id!==undefined?layer.id:layer]!=="boolean")state.nightMap.layers[layer.id]=true;
    if(!data.map.zones.some(zone=>zone.id===state.nightMap.selectedZone))state.nightMap.selectedZone=data.map.zones[0].id;
    if(!Array.isArray(state.nightMap.history))state.nightMap.history=[];
    return state.nightMap;
  }
  function model(state,data=window.MS_SEASON3){const record=ensure(state,data);return{layers:data.map.layers.map(layer=>({...copy(layer),visible:record.layers[layer.id]})),zones:data.map.zones.map(zone=>({...copy(zone),active:zone.id===record.selectedZone,visibleTags:zone.tags.filter(tag=>record.layers[tag])})),selected:copy(data.map.zones.find(zone=>zone.id===record.selectedZone))};}
  function toggle(state,layerId,data=window.MS_SEASON3){const record=ensure(state,data);if(!data.map.layers.some(layer=>layer.id===layerId))throw new Error("MAP_LAYER_UNKNOWN");record.layers[layerId]=!record.layers[layerId];record.history.push({at:new Date().toISOString(),type:"layer",layerId,value:record.layers[layerId]});return record.layers[layerId];}
  function select(state,zoneId,data=window.MS_SEASON3){const record=ensure(state,data);if(!data.map.zones.some(zone=>zone.id===zoneId))throw new Error("MAP_ZONE_UNKNOWN");record.selectedZone=zoneId;record.history.push({at:new Date().toISOString(),type:"zone",zoneId});return copy(data.map.zones.find(zone=>zone.id===zoneId));}
  window.MS_NIGHT_MAP=Object.freeze({ensure,model,toggle,select});
})();
