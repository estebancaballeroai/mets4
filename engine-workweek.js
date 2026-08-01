(function(){
  "use strict";
  const copy=value=>JSON.parse(JSON.stringify(value));
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,Number(value)||0));
  const key=(state)=>`${state.season}:${state.seasonMonth}`;
  const now=()=>new Date().toISOString();
  function build(state,dataset){
    const id=key(state),existing=state.workweeks?.[id];if(existing)return existing;
    state.workweeks=state.workweeks&&typeof state.workweeks==="object"?state.workweeks:{};
    const sceneTasks=dataset.scenes.filter(scene=>scene.month===state.seasonMonth).map(scene=>({
      id:`task_${scene.id}`,kind:"scene",sceneId:scene.id,week:clamp(scene.week||1,1,4),scheduledWeek:clamp(scene.week||1,1,4),priority:scene.priority!==false,
      cost:scene.cost||1,status:state.completedScenes.includes(scene.id)?"done":state.skippedScenes.includes(scene.id)?"carried":"planned",title:copy(scene.title),body:copy(scene.body),createdAt:now(),history:[]
    }));
    const inbox=((dataset.inbox||window.MS_V36?.inbox)?.[state.seasonMonth]||[]).map(item=>({...copy(item),id:`inbox_${state.season}_${state.seasonMonth}_${item.id}`,kind:"inbox",scheduledWeek:item.week,status:"planned",createdAt:now(),history:[]}));
    const record={id,season:state.season,month:state.seasonMonth,currentWeek:1,tasks:[...sceneTasks,...inbox],notifications:[],weekHistory:[],closed:false};
    state.workweeks[id]=record;state.workweekId=id;return record;
  }
  function current(state,dataset){return build(state,dataset);}
  function task(state,dataset,taskId){return current(state,dataset).tasks.find(item=>item.id===taskId)||null;}
  function schedule(state,dataset,taskId,week){const record=current(state,dataset),item=task(state,dataset,taskId);if(!item)throw new Error("WORK_ITEM_NOT_FOUND");if(["done","abandoned","transmitted"].includes(item.status))throw new Error("WORK_ITEM_CLOSED");const next=clamp(week,record.currentWeek,4);item.scheduledWeek=next;item.status="planned";item.history.push({at:now(),action:"schedule",week:next});return copy(item);}
  function selectMethod(state,dataset,sceneId,methodId){const scene=dataset.scenes.find(item=>item.id===sceneId);if(!scene)throw new Error("SCENE_NOT_FOUND");const method=(scene.methods||[]).find(item=>item.id===methodId);if(!method)throw new Error("METHOD_NOT_FOUND");state.sceneMethods=state.sceneMethods&&typeof state.sceneMethods==="object"?state.sceneMethods:{};state.sceneMethods[sceneId]=methodId;const item=current(state,dataset).tasks.find(entry=>entry.sceneId===sceneId);if(item){item.cost=method.cost;item.selectedMethod=methodId;item.history.push({at:now(),action:"method",methodId});}return copy(method);}
  function selectedMethod(state,scene){const id=state.sceneMethods?.[scene.id];return (scene.methods||[]).find(item=>item.id===id)||(scene.methods||[])[0]||null;}
  function sceneCost(state,scene){return selectedMethod(state,scene)?.cost||scene.cost||1;}
  function act(state,dataset,taskId,action){
    const record=current(state,dataset),item=task(state,dataset,taskId);if(!item||item.kind!=="inbox")throw new Error("WORK_ITEM_NOT_FOUND");
    if(["done","abandoned","transmitted"].includes(item.status))throw new Error("WORK_ITEM_CLOSED");
    const allowed=["handle","program","defer","ask_delay","consult","transmit","start","abandon"];if(!allowed.includes(action))throw new Error("WORK_ACTION_INVALID");
    const result={effects:{},cost:0,status:item.status};
    if(action==="handle"){result.cost=item.cost||1;if(state.ap<result.cost)throw new Error("NOT_ENOUGH_AP");state.ap-=result.cost;item.status="done";result.effects=copy(item.effects||{});}
    if(action==="program"){item.scheduledWeek=clamp(record.currentWeek+1,1,4);item.status="planned";}
    if(action==="defer"){item.scheduledWeek=clamp(item.scheduledWeek+1,record.currentWeek,4);item.status=item.scheduledWeek===4?"at-risk":"planned";result.effects={stress:1};}
    const axis=state.season===3?"night":"project";
    if(action==="ask_delay"){item.scheduledWeek=clamp(item.scheduledWeek+1,record.currentWeek,4);item.status="delay-requested";result.effects={[axis]:state.season===3?{trust:-1,deployment:1}:{team:-1,schedule:1}};}
    if(action==="consult"){result.cost=1;if(state.ap<1)throw new Error("NOT_ENOUGH_AP");state.ap-=1;item.status="consulted";item.body={fr:`${item.body.fr} Un avis interne a été obtenu, sans transférer la décision.`,es:`${item.body.es} Se obtuvo opinión interna sin transferir la decisión.`};result.effects={[axis]:state.season===3?{contract:1,trust:1}:{quality:1,team:1}};}
    if(action==="transmit"){item.status="transmitted";result.effects={[axis]:state.season===3?{contract:1}:{team:1}};}
    if(action==="start"){result.cost=1;if(state.ap<1)throw new Error("NOT_ENOUGH_AP");state.ap-=1;item.status="started";item.cost=Math.max(1,(item.cost||1)-1);result.effects={[axis]:state.season===3?{data:1}:{quality:1}};}
    if(action==="abandon"){item.status="abandoned";result.effects={[axis]:state.season===3?{contract:item.priority?-2:0,deployment:1}:{quality:item.priority?-2:0,schedule:1},stress:-1};}
    item.history.push({at:now(),action,week:record.currentWeek});record.notifications.push({at:now(),taskId:item.id,action});result.status=item.status;return result;
  }
  function completeScene(state,dataset,sceneId){const item=current(state,dataset).tasks.find(entry=>entry.sceneId===sceneId);if(item){item.status="done";item.history.push({at:now(),action:"complete",week:current(state,dataset).currentWeek});}}
  function advanceWeek(state,dataset){
    const record=current(state,dataset);if(record.currentWeek>=4)return {atEnd:true,carried:[]};const due=record.tasks.filter(item=>item.scheduledWeek===record.currentWeek&&!['done','abandoned','transmitted'].includes(item.status));
    due.forEach(item=>{item.status="carried";item.scheduledWeek=Math.min(4,record.currentWeek+1);item.history.push({at:now(),action:"carry",week:item.scheduledWeek});});
    record.weekHistory.push({week:record.currentWeek,closedAt:now(),carried:due.map(item=>item.id)});record.currentWeek+=1;return {atEnd:false,carried:due.map(item=>item.id),week:record.currentWeek};
  }
  function close(state,dataset){const record=current(state,dataset);record.closed=true;record.closedAt=now();return copy(record);}
  function summary(state,dataset){const record=current(state,dataset),counts={planned:0,done:0,carried:0,other:0};record.tasks.forEach(item=>{if(item.status==="done")counts.done+=1;else if(["planned","started","consulted","delay-requested","at-risk"].includes(item.status))counts.planned+=1;else if(item.status==="carried")counts.carried+=1;else counts.other+=1;});return {week:record.currentWeek,counts,ap:state.ap,total:record.tasks.length};}
  window.MS_WORKWEEK=Object.freeze({current,task,schedule,act,selectMethod,selectedMethod,sceneCost,completeScene,advanceWeek,close,summary});
})();
