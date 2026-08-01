(function(){
  "use strict";
  const TARGET_VERSION="4.0.0",TARGET_SCHEMA=8;
  const copy=value=>JSON.parse(JSON.stringify(value));
  const now=()=>new Date().toISOString();

  function summary(raw){
    const scores=raw.methodScores||[];
    const method=scores.length?Math.round(scores.reduce((sum,item)=>sum+(item.score||0),0)/scores.length):50;
    return {
      method,relations:copy(raw.relations||{}),districts:copy(raw.city?.districts||{}),city:copy(raw.city||{}),
      school:raw.flags?.schoolConclusion||raw.decisions?.m12_reouverture||"documented",
      maintenance:raw.decisions?.m11_marche||"open",completedScenes:(raw.completedScenes||[]).length,
      documents:(raw.documents||[]).length,lastDecision:Object.keys(raw.decisions||{}).slice(-1)[0]||null,
      finished:Boolean(raw.finished||Number(raw.month)>=12)
    };
  }
  function season2Summary(raw){
    return {
      career:raw.career?.branch||"not_presented",project:copy(raw.project||{}),
      bridge:raw.flags?.bridgeConclusion||"works_started",relations:copy(raw.relations||{}),
      completedScenes:(raw.completedScenes||[]).filter(id=>String(id).startsWith("s2_")||String(id).startsWith("m")).length,
      documents:(raw.documents||[]).length,finished:Boolean(raw.season2Finished||raw.season===2&&raw.phase==="season_end")
    };
  }
  function baseOptions(raw){
    const player=raw.player||raw.character||{};
    return {name:player.name||player.nom,profile:player.profile,quality:player.quality,weakness:player.weakness,
      language:raw.language,slot:raw.slot,startSeason:raw.season,history:raw.career?.history,
      assistanceMode:raw.assistanceMode,directStartProfile:raw.directStartProfile,directStartNightProfile:raw.directStartNightProfile};
  }
  function mergeFresh(raw,makeFresh){
    const fresh=makeFresh(baseOptions(raw));
    return {...fresh,...copy(raw),
      player:{...fresh.player,...copy(raw.player||{}),skills:{...fresh.player.skills,...copy(raw.player?.skills||{})}},
      relations:{...fresh.relations,...copy(raw.relations||{})},
      city:{...fresh.city,...copy(raw.city||{}),districts:{...fresh.city.districts,...copy(raw.city?.districts||{})}},
      project:{...fresh.project,...copy(raw.project||{})},nightProject:{...fresh.nightProject,...copy(raw.nightProject||{})},
      career:{...fresh.career,...copy(raw.career||{}),answers:{...fresh.career.answers,...copy(raw.career?.answers||{})}},
      settings:{...fresh.settings,...copy(raw.settings||{})}};
  }
  function backup(raw,label){return {fromVersion:String(raw.version||label||"unknown"),fromSchema:Number(raw.schemaVersion)||null,capturedAt:now(),state:copy(raw)};}
  function hasBackup(backups,raw,label){
    const version=String(raw.version||label||"unknown"),schema=Number(raw.schemaVersion)||null;
    return backups.some(item=>item.fromVersion===version&&item.fromSchema===schema&&item.state?.createdAt===raw.createdAt&&item.state?.updatedAt===raw.updatedAt);
  }
  function stamp(state,raw,label,withBackup=true){
    const previous=Array.isArray(raw.migration?.backups)?copy(raw.migration.backups):[];
    if(withBackup&&!hasBackup(previous,raw,label))previous.push(backup(raw,label));
    state.schemaVersion=TARGET_SCHEMA;state.version=TARGET_VERSION;
    state.migration={...(copy(raw.migration||{})),from:String(raw.version||label),migratedAt:now(),backupPreserved:true,
      backups:previous,idempotencyKey:raw.migration?.idempotencyKey||`${label}-${raw.createdAt||"unknown"}-${raw.updatedAt||"unknown"}`};
    state.onboardingQueue=["migration","news",...(raw.onboardingQueue||[]).filter(item=>!["migration","news"].includes(item))];
    return state;
  }
  function upgrade(raw,makeFresh,label){return stamp(mergeFresh(raw,makeFresh),raw,label,true);}
  function migrateV3(raw,makeFresh){
    const fresh=makeFresh(baseOptions(raw));
    const keys=["month","ap","prologue","completedScenes","skippedScenes","decisions","documents","discoveredFacts","factStatus","timeline","notes","dialogueMemory","delayed","resolvedDelayed","sideProgress","handledEvents","eventChoices","relations","city","methodScores","journal","flags","finished"];
    keys.forEach(key=>{if(raw[key]!==undefined)fresh[key]=copy(raw[key]);});
    fresh.player={...fresh.player,...copy(raw.player||{}),skills:{...fresh.player.skills,...copy(raw.player?.skills||{})}};
    fresh.season=1;fresh.seasonMonth=Math.max(0,Math.min(12,Number(raw.month)||0));fresh.month=fresh.seasonMonth;
    fresh.season1Finished=Boolean(raw.finished||fresh.seasonMonth>=12);fresh.finished=fresh.season1Finished;
    fresh.phase=fresh.season1Finished?"season_end":fresh.prologue?.completed?"campaign":"prologue";
    fresh.season1Archive=summary(raw);fresh.career.history="undeclared";
    fresh.migration={from:String(raw.version||"3.0.0"),migratedAt:now(),originalV3:copy(raw),backupPreserved:true,
      backups:[backup(raw,"3.0.0")],idempotencyKey:`v3-${raw.createdAt||"unknown"}-${raw.updatedAt||"unknown"}`};
    fresh.onboardingQueue=["migration","news",...(fresh.season1Finished?["recap","season2"]:[])];
    fresh.schemaVersion=TARGET_SCHEMA;fresh.version=TARGET_VERSION;return fresh;
  }
  function migrateV2(raw,makeFresh){
    const player=raw.player||raw.character||{},fresh=makeFresh({name:player.name||player.nom||"Camille Martin",language:"fr",slot:1});
    fresh.schemaVersion=TARGET_SCHEMA;fresh.version=TARGET_VERSION;
    fresh.migration={from:String(raw.version||raw.gameVersion||"2.x"),migratedAt:now(),legacySummary:{name:player.name||player.nom||null,level:player.level||raw.level||null},backupPreserved:true,backups:[backup(raw,"2.x")],idempotencyKey:`v2-${raw.createdAt||"unknown"}`};
    fresh.onboardingQueue=["migration","news"];return fresh;
  }
  function migrate(raw,makeFresh){
    if(!raw||typeof raw!=="object"||Array.isArray(raw))throw new Error("INVALID_SAVE");
    const schema=Number(raw.schemaVersion),version=String(raw.version||raw.gameVersion||"");
    if(schema===TARGET_SCHEMA||version.startsWith("4.")){
      const state=mergeFresh(raw,makeFresh);state.schemaVersion=TARGET_SCHEMA;state.version=TARGET_VERSION;
      state.migration={...(state.migration||{}),lastCheckedAt:now()};return state;
    }
    if(schema===7||version.startsWith("3.7"))return upgrade(raw,makeFresh,"v37");
    if(schema===6||version.startsWith("3.6"))return upgrade(raw,makeFresh,"v36");
    if(schema===5||version.startsWith("3.5"))return upgrade(raw,makeFresh,"v35");
    if(schema===3||version.startsWith("3."))return migrateV3(raw,makeFresh);
    if(version.startsWith("2")||raw.character)return migrateV2(raw,makeFresh);
    throw new Error("UNSUPPORTED_SAVE");
  }
  window.MS_MIGRATIONS=Object.freeze({migrate,summary,season2Summary,TARGET_VERSION,TARGET_SCHEMA});
})();
