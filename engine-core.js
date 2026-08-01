(function(){
  "use strict";
  const D=window.MS_DATA,M=window.MS_METHOD,G=window.MS_DIALOGUE,X=window.MS_MIGRATIONS,W=window.MS_WORKWEEK,DD=window.MS_DOCUMENT_DESK,C=window.MS_CONSEQUENCES,T=window.MS_TEAM,DG=window.MS_DELEGATION,CR=window.MS_CAREER,NM=window.MS_NIGHT_MAP,CM=window.MS_COMMITMENTS,PF=window.MS_PERFORMANCE;
  if(!D||!M||!G||!X||!W||!DD||!C||!T||!DG||!CR||!NM||!CM||!PF) throw new Error("ENGINE_DEPENDENCY_MISSING");
  const copy=value=>JSON.parse(JSON.stringify(value));
  const clamp=(value,min=0,max=100)=>Math.max(min,Math.min(max,Number(value)||0));
  const now=()=>new Date().toISOString();
  const B=(fr,es)=>({fr,es});
  const text=(value,lang)=>typeof value==="string"?value:(value?.[lang]||value?.fr||"");
  const skillKeys=Object.keys(D.skillLabels);
  const baseSkills=()=>Object.fromEntries(skillKeys.map(key=>[key,0]));
  const baseRelations=()=>Object.fromEntries(D.npcs.map(npc=>[npc.id,50]));
  const baseProject=()=>Object.fromEntries(D.seasons[2].projectMetrics.map(key=>[key,55]));
  const baseNightProject=()=>Object.fromEntries(D.seasons[3].projectMetrics.map(key=>[key,55]));
  const baseRisks=season=>Object.fromEntries((D.seasons[season].risks||[]).map(risk=>[risk.id,{...copy(risk),score:risk.likelihood*risk.impact,status:"watch"}]));
  function seedFrom(value){let h=2166136261;for(const char of String(value)){h^=char.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0||0x6d2b79f5;}
  function freshState(options={}){
    const profile=D.profiles.find(item=>item.id===options.profile)||D.profiles[0];
    const quality=D.qualities.find(item=>item.id===options.quality)||D.qualities[0];
    const weakness=D.weaknesses.find(item=>item.id===options.weakness)||D.weaknesses[0];
    const skills=baseSkills();Object.entries(profile.skills||{}).forEach(([key,value])=>skills[key]=value);
    skills[quality.skill]=(skills[quality.skill]||0)+(quality.value||0);skills[weakness.skill]=Math.max(0,(skills[weakness.skill]||0)+(weakness.value||0));
    const created=now(),name=String(options.name||"Camille Martin").trim().slice(0,34)||"Camille Martin",seed=seedFrom(`${name}-${created}`);
    const directS2=options.startSeason===2,directS3=options.startSeason===3;
    const state={
      schemaVersion:8,version:D.version,createdAt:created,updatedAt:created,slot:clamp(options.slot||1,1,3),language:options.language==="es"?"es":"fr",seed,rngState:seed,
      player:{name,profile:profile.id,quality:quality.id,weakness:weakness.id,level:1,xp:0,money:120,energy:82,stress:16,jobId:"adjoint_vie_quartiers",job:B("Adjoint administratif — Vie des quartiers","Auxiliar administrativo — Vida de los barrios"),skills,equipment:["badge","carnet_vert","poste_standard"],access:["courrier","archives_service"]},
      season:directS3?3:directS2?2:1,seasonMonth:0,month:0,ap:16,phase:directS3?"night_prologue":directS2?"career":"prologue",assistanceMode:["accompanied","expert"].includes(options.assistanceMode)?options.assistanceMode:"standard",
      prologue:{step:0,completed:false,skipped:false},career:{step:0,history:options.history||"public_six",route:null,answers:{},writtenScore:0,oralScore:0,branch:null,listAptitude:false,hired:false,completed:false},
      nightPrologue:{step:0,completed:false,choices:{}},
      completedScenes:[],skippedScenes:[],decisions:{},decisionRegister:[],documents:[],discoveredFacts:[],factStatus:{},timeline:[],notes:{},dialogueMemory:{},promises:[],
      delayed:[],resolvedDelayed:[],sideProgress:{},handledEvents:[],eventChoices:{},pendingEvent:null,relations:baseRelations(),workweeks:{},workweekId:null,sceneMethods:{},documentDesk:null,
      team:null,careerDevelopment:null,nightMap:null,commitmentLedger:null,performanceLedger:null,
      city:{trust:52,capacity:56,cohesion:54,budget:62,legal:35,equipment:50,districts:{centre:55,forges:44,tilleuls:60,gare:49}},project:baseProject(),nightProject:baseNightProject(),
      liveRisks:baseRisks(2),riskRegistries:{2:baseRisks(2),3:baseRisks(3)},
      interfaceClarity:Object.fromEntries(D.seasons[2].interfaceMap.links.map(link=>[`${link[0]}_${link[1]}`,50])),
      methodScores:[],journal:[{at:created,type:"system",text:B("Prise de poste à Riedenheim.","Incorporación en Riedenheim.")}],settings:{contrast:false,textSize:"normal",reducedMotion:false},flags:{},season1Archive:null,season2Archive:null,season1Finished:directS2||directS3,season2Finished:directS3,season3Finished:false,finished:false,migration:null,onboardingQueue:["news",...(directS2?["recap","season2"]:directS3?["recap","season3"]:[])],directStartProfile:options.directStartProfile||null,directStartNightProfile:options.directStartNightProfile||null
    };
    if(directS2){
      const preset=D.seasons[2].directStartProfiles.find(item=>item.id===options.directStartProfile)||D.seasons[2].directStartProfiles[0];
      state.season1Archive={...copy(preset.legacy),finished:true,synthetic:true,lastDecision:"direct_start_profile"};
      state.relations.claire=preset.legacy.relations+2;state.relations.karim=preset.legacy.relations;state.relations.lea=preset.legacy.relations-2;state.city.districts.forges=preset.legacy.neighborhood;
    }
    if(directS3){
      const preset=D.seasons[3].directStartProfiles.find(item=>item.id===(options.directStartNightProfile||options.directStartProfile))||D.seasons[3].directStartProfiles[0];
      state.season1Archive={finished:true,synthetic:true,method:58,school:preset.legacy.season1,relations:preset.legacy.relations,districts:{forges:52},maintenance:"ouvert"};
      state.season2Archive={finished:true,synthetic:true,bridge:preset.legacy.bridge,career:preset.legacy.career,project:copy(state.project)};
      state.career.branch=preset.legacy.career;state.career.completed=true;state.player.jobId="gestionnaire_pont";state.player.job=B("Chargé de projet — Espace public","Responsable de proyecto — Espacio público");
      state.relations.claire=preset.legacy.relations;state.relations.lea=preset.legacy.relations-2;state.relations.maud=preset.legacy.relations+1;
    }
    return state;
  }
  class GameEngine{
    constructor(raw=null){this.state=raw?this.sanitize(raw):null;}
    create(options={}){this.state=freshState(options);W.current(this.state,this.dataset());DD.ensure(this.state);T.ensure(this.state,D.team);CR.ensure(this.state,D.team);NM.ensure(this.state,D.seasons[3]);CM.ensure(this.state,D.seasons[3]);PF.ensure(this.state,D.seasons[3]);return this.state;}
    sanitize(raw){
      const migrated=X.migrate(raw,freshState);
      const fresh=freshState({name:migrated.player?.name,profile:migrated.player?.profile,quality:migrated.player?.quality,weakness:migrated.player?.weakness,language:migrated.language,slot:migrated.slot,startSeason:migrated.season,history:migrated.career?.history,assistanceMode:migrated.assistanceMode,directStartProfile:migrated.directStartProfile,directStartNightProfile:migrated.directStartNightProfile});
      const state={...fresh,...copy(migrated),player:{...fresh.player,...copy(migrated.player||{}),skills:{...fresh.player.skills,...copy(migrated.player?.skills||{})}},relations:{...fresh.relations,...copy(migrated.relations||{})},city:{...fresh.city,...copy(migrated.city||{}),districts:{...fresh.city.districts,...copy(migrated.city?.districts||{})}},project:{...fresh.project,...copy(migrated.project||{})},nightProject:{...fresh.nightProject,...copy(migrated.nightProject||{})},settings:{...fresh.settings,...copy(migrated.settings||{})},career:{...fresh.career,...copy(migrated.career||{}),answers:{...fresh.career.answers,...copy(migrated.career?.answers||{})}},nightPrologue:{...fresh.nightPrologue,...copy(migrated.nightPrologue||{}),choices:{...fresh.nightPrologue.choices,...copy(migrated.nightPrologue?.choices||{})}},liveRisks:{...fresh.liveRisks,...copy(migrated.liveRisks||{})},riskRegistries:{2:{...fresh.riskRegistries[2],...copy(migrated.riskRegistries?.[2]||migrated.liveRisks||{})},3:{...fresh.riskRegistries[3],...copy(migrated.riskRegistries?.[3]||{})}},interfaceClarity:{...fresh.interfaceClarity,...copy(migrated.interfaceClarity||{})},workweeks:{...fresh.workweeks,...copy(migrated.workweeks||{})},sceneMethods:{...fresh.sceneMethods,...copy(migrated.sceneMethods||{})}};
      ["completedScenes","skippedScenes","decisionRegister","documents","discoveredFacts","timeline","promises","delayed","resolvedDelayed","handledEvents","methodScores","journal","onboardingQueue"].forEach(key=>{if(!Array.isArray(state[key]))state[key]=fresh[key];});
      ["decisions","factStatus","notes","dialogueMemory","sideProgress","eventChoices","flags","workweeks","sceneMethods"].forEach(key=>{if(!state[key]||typeof state[key]!=="object"||Array.isArray(state[key]))state[key]=fresh[key];});
      state.schemaVersion=8;state.version=D.version;state.season=[1,2,3].includes(Number(state.season))?Number(state.season):1;state.seasonMonth=clamp(state.seasonMonth??state.month,0,12);state.month=state.seasonMonth;state.ap=clamp(state.ap,0,16);state.language=state.language==="es"?"es":"fr";
      state.player.energy=clamp(state.player.energy);state.player.stress=clamp(state.player.stress);state.player.money=clamp(state.player.money,0,99999);state.player.level=clamp(state.player.level,1,20);state.player.xp=clamp(state.player.xp,0,99999);
      Object.keys(state.player.skills).forEach(key=>state.player.skills[key]=clamp(state.player.skills[key],0,20));Object.keys(state.relations).forEach(key=>state.relations[key]=clamp(state.relations[key]));Object.keys(state.project).forEach(key=>state.project[key]=clamp(state.project[key]));Object.keys(state.nightProject).forEach(key=>{if(key!=="strategy")state.nightProject[key]=clamp(state.nightProject[key]);});
      if(state.season===3)state.liveRisks=state.riskRegistries[3];else if(state.season===2)state.liveRisks=state.riskRegistries[2];
      state.updatedAt=now();this.state=state;T.ensure(state,D.team);CR.ensure(state,D.team);NM.ensure(state,D.seasons[3]);CM.ensure(state,D.seasons[3]);PF.ensure(state,D.seasons[3]);if(state.seasonMonth<12){W.current(state,D.seasons[state.season]);DD.ensure(state);}return state;
    }
    dataset(){return D.seasons[this.state.season];}
    lang(){return this.state.language;}
    tr(value){return text(value,this.lang());}
    touch(){this.state.updatedAt=now();}
    rng(){let x=this.state.rngState>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;this.state.rngState=x>>>0;return(this.state.rngState>>>0)/4294967296;}
    currentAct(){const data=this.dataset();return data.acts.find(act=>(act.months||[]).includes(this.state.seasonMonth))||data.acts.at(-1);}
    currentMonth(){return this.dataset().months[Math.min(11,this.state.seasonMonth)]||null;}
    currentScenes(){return this.dataset().scenes.filter(scene=>scene.month===this.state.seasonMonth);}
    risks(){return this.state.riskRegistries?.[this.state.season]||this.state.liveRisks;}
    availableScenes(){return this.currentScenes().filter(scene=>!this.state.completedScenes.includes(scene.id)&&!this.state.skippedScenes.includes(scene.id));}
    workweek(){return W.current(this.state,this.dataset());}
    weekScenes(){const week=this.workweek().currentWeek,scheduled=new Map(this.workweek().tasks.filter(item=>item.sceneId).map(item=>[item.sceneId,item.scheduledWeek]));return this.availableScenes().filter(scene=>(scheduled.get(scene.id)||scene.week||1)<=week);}
    workweekSummary(){return W.summary(this.state,this.dataset());}
    scheduleWorkItem(taskId,week){const result=W.schedule(this.state,this.dataset(),taskId,week);this.touch();return result;}
    handleWorkItem(taskId,action){const result=W.act(this.state,this.dataset(),taskId,action);this.applyEffects(result.effects);this.state.journal.push({at:now(),type:"work",text:B(`Action de bureau : ${action}.`,`Acción de despacho: ${action}.`)});this.touch();return result;}
    chooseMethod(sceneId,methodId){const result=W.selectMethod(this.state,this.dataset(),sceneId,methodId);this.touch();return result;}
    selectedMethod(scene){return W.selectedMethod(this.state,scene);}
    sceneCost(scene){return W.sceneCost(this.state,scene);}
    advanceWeek(){const result=W.advanceWeek(this.state,this.dataset());if(result.carried?.length){if(this.state.season===3)this.state.nightProject.deployment=clamp(this.state.nightProject.deployment-result.carried.length);else this.state.project.schedule=clamp(this.state.project.schedule-result.carried.length);this.state.player.stress=clamp(this.state.player.stress+Math.min(3,result.carried.length));}this.resolveMonthConsequences();this.touch();return result;}
    currentEvent(){if(!this.state.pendingEvent)return null;return this.dataset().events.find(event=>event.id===this.state.pendingEvent)||null;}
    advanceSeasonOnePrologue(skip=false){
      if(this.state.season!==1||this.state.phase!=="prologue")return;
      if(skip){this.state.prologue.skipped=true;this.state.prologue.completed=true;this.state.phase="campaign";}
      else{this.state.prologue.step+=1;if(this.state.prologue.step>=D.seasons[1].prologue.steps.length){this.state.prologue.completed=true;this.state.phase="campaign";}}
      this.touch();return this.state.prologue;
    }
    advanceNightPrologue(choiceId){
      if(this.state.season!==3||this.state.phase!=="night_prologue")throw new Error("NIGHT_PROLOGUE_NOT_ACTIVE");
      const scenes=D.seasons[3].prologue.scenes,scene=scenes[this.state.nightPrologue.step],choice=scene?.choices.find(item=>item.id===choiceId);if(!scene||!choice)throw new Error("NIGHT_PROLOGUE_CHOICE_INVALID");
      this.state.nightPrologue.choices[scene.id]=choice.id;this.applyEffects(choice.effects,scene.npc);this.state.journal.push({at:now(),type:"night-prologue",text:copy(scene.title)});this.state.nightPrologue.step+=1;
      if(this.state.nightPrologue.step>=scenes.length){this.state.nightPrologue.completed=true;this.state.phase="campaign";W.current(this.state,this.dataset());}
      this.touch();return copy(this.state.nightPrologue);
    }
    careerStep(){const step=D.seasons[2].careerPrologue.steps[this.state.career.step];return step?{...step,kind:step.kind||step.mode}:null;}
    history(){return D.seasons[2].careerHistories.find(item=>item.id===this.state.career.history)||D.seasons[2].careerHistories[0];}
    advanceCareer(choiceId="continue"){
      if(this.state.season!==2||this.state.phase!=="career")throw new Error("CAREER_NOT_ACTIVE");
      const career=this.state.career,step=this.careerStep(),history=this.history();if(!step)return;
      let nextStep=career.step+1;
      career.answers[step.id]=choiceId;
      if(step.kind==="history"){
        if(!D.seasons[2].careerHistories.some(item=>item.id===choiceId))throw new Error("CAREER_HISTORY_INVALID");
        career.history=choiceId;
      }
      if(step.kind==="route"){
        career.route=choiceId;
        if(choiceId==="internal"&&!history.internalEligible)career.branch="ineligible";
        if(choiceId==="third"&&!history.thirdWayEligible)career.branch="ineligible";
        if(choiceId==="defer")career.branch="deferred";
        if(choiceId==="not_presented")career.branch="not_presented";
        if(career.branch)nextStep=5;
      }
      if(step.kind==="choice")career.writtenScore+=({method:16,peer:11,cram:4}[choiceId]||6);
      if(step.kind==="written")career.writtenScore+=({relevance:26,balance:19,exhaustive:7}[choiceId]||5);
      if(step.kind==="plan")career.writtenScore+=({decision:25,descriptive:13,defensive:5}[choiceId]||5);
      if(step.kind==="result_written"&&!career.branch){
        const legacy=Math.round((this.state.season1Archive?.method||50)/5);career.writtenScore+=legacy;
        if(career.writtenScore<55)career.branch="written_fail";
      }
      if(step.kind==="result_written"&&career.branch)nextStep=9;
      if(step.kind==="experience")career.oralScore+=({concrete:18,heroic:5,modest:12}[choiceId]||8);
      if(step.kind==="oral")career.oralScore+=({limits:25,certainty:7,collective:19}[choiceId]||8);
      if(step.kind==="result_oral"&&!career.branch){
        career.oralScore+=Math.round((this.state.relations.claire+this.state.relations.karim+this.state.relations.lea)/30);
        if(career.oralScore<48)career.branch="oral_fail";else{career.listAptitude=true;career.branch="passed";}
      }
      if(step.kind==="recruitment"){
        if(career.listAptitude&&choiceId==="accept"){career.hired=true;career.branch="appointed";this.state.player.jobId="gestionnaire_pont";this.state.player.job=B("Gestionnaire de projet — rédacteur territorial stagiaire","Gestor/a de proyecto — redactor/a territorial en prácticas");}
        else if(career.listAptitude&&choiceId==="defer")career.branch="passed_deferred";
        else if(career.listAptitude)career.branch="passed_not_hired";
        career.completed=true;this.state.phase="campaign";this.state.player.access.push("project_register","procurement_read");
        this.state.journal.push({at:now(),type:"career",text:B(`Branche de carrière : ${career.branch}. La saison du pont reste entièrement accessible.`,`Rama de carrera: ${career.branch}. La temporada del puente sigue plenamente accesible.`)});
      }else career.step=nextStep;
      this.touch();return copy(career);
    }
    transitionToSeason2(){
      if(!this.state.season1Finished)throw new Error("SEASON1_NOT_FINISHED");
      this.state.season=2;this.state.seasonMonth=0;this.state.month=0;this.state.ap=16;this.state.phase="career";this.state.finished=false;this.state.career={...freshState({}).career,history:this.state.career?.history||"public_six"};
      this.state.onboardingQueue.push("recap","season2");this.touch();
    }
    transitionToSeason3(){
      if(!this.state.season2Finished)throw new Error("SEASON2_NOT_FINISHED");
      this.state.season2Archive={finished:true,synthetic:false,bridge:"works_started",career:this.state.career.branch||"not_presented",project:copy(this.state.project),decisions:this.state.decisionRegister.filter(item=>String(item.sceneId).startsWith("s2_"))};
      this.state.season=3;this.state.seasonMonth=0;this.state.month=0;this.state.ap=16;this.state.phase="night_prologue";this.state.finished=false;this.state.nightPrologue={step:0,completed:false,choices:{}};this.state.nightProject=baseNightProject();this.state.riskRegistries[3]=baseRisks(3);this.state.liveRisks=this.state.riskRegistries[3];this.state.workweekId=null;
      NM.ensure(this.state,D.seasons[3]);CM.ensure(this.state,D.seasons[3]);PF.ensure(this.state,D.seasons[3]);this.state.onboardingQueue.push("recap","season3");this.touch();
    }
    dialogueOptions(sceneId){const scene=this.dataset().scenes.find(item=>item.id===sceneId);if(!scene)throw new Error("SCENE_NOT_FOUND");return G.options(this.state,scene);}
    advanceDialogue(sceneId,moveId){const scene=this.dataset().scenes.find(item=>item.id===sceneId);if(!scene)throw new Error("SCENE_NOT_FOUND");const response=G.advance(this.state,scene,moveId);this.touch();return response;}
    askTopic(sceneId,topicId){const result=this.advanceDialogue(sceneId,topicId);return result.response;}
    rephrase(sceneId){const scene=this.dataset().scenes.find(item=>item.id===sceneId);if(!scene)throw new Error("SCENE_NOT_FOUND");const response=G.rephrase(this.state,scene);this.touch();return response;}
    applyEffects(effects={},npc=null){
      const player=this.state.player;
      if(effects.energy)player.energy=clamp(player.energy+effects.energy);if(effects.stress)player.stress=clamp(player.stress+effects.stress);if(effects.money)player.money=clamp(player.money+effects.money,0,99999);
      Object.entries(effects.xp||{}).forEach(([key,value])=>{player.skills[key]=clamp((player.skills[key]||0)+value,0,20);player.xp+=Math.max(0,value)*3;});
      Object.entries(effects.city||{}).forEach(([key,value])=>{if(key==="districts")return;this.state.city[key]=clamp((this.state.city[key]||0)+value);});
      Object.entries(effects.project||{}).forEach(([key,value])=>this.state.project[key]=clamp((this.state.project[key]||50)+value));
      Object.entries(effects.night||{}).forEach(([key,value])=>this.state.nightProject[key]=clamp((this.state.nightProject[key]||50)+value));
      Object.entries(effects).forEach(([key,value])=>{if(skillKeys.includes(key)&&typeof value==="number"){player.skills[key]=clamp((player.skills[key]||0)+value,0,20);player.xp+=Math.max(0,value)*3;}});
      if(npc&&effects.relation)this.state.relations[npc]=clamp((this.state.relations[npc]||50)+effects.relation);
      player.level=Math.min(20,1+Math.floor(player.xp/90));
    }
    playScene(sceneId,choiceId){
      if(this.state.phase!=="campaign")throw new Error("CAMPAIGN_NOT_ACTIVE");const scene=this.dataset().scenes.find(item=>item.id===sceneId);if(!scene||scene.month!==this.state.seasonMonth)throw new Error("SCENE_NOT_AVAILABLE");
      const method=this.selectedMethod(scene),cost=this.sceneCost(scene);if(this.state.completedScenes.includes(sceneId))throw new Error("SCENE_ALREADY_DONE");if(this.state.ap<cost)throw new Error("NOT_ENOUGH_AP");const choice=scene.choices.find(item=>item.id===choiceId);if(!choice)throw new Error("CHOICE_NOT_FOUND");
      this.state.ap-=cost;this.applyEffects(choice.effects,scene.npc);if(method?.relation&&scene.npc)this.state.relations[scene.npc]=clamp((this.state.relations[scene.npc]||50)+method.relation);this.state.player.energy=clamp(this.state.player.energy-cost);this.state.player.stress=clamp(this.state.player.stress+(choiceId==="accelerate"||choiceId==="action"?2:0));
      this.state.completedScenes.push(scene.id);this.state.decisions[scene.id]=choice.id;if(scene.document&&!this.state.documents.some(doc=>doc.id===scene.document.id))this.state.documents.push(copy(scene.document));
      W.completeScene(this.state,this.dataset(),scene.id);
      (scene.evidence||[]).forEach(fact=>{if(!this.state.discoveredFacts.some(item=>item.id===fact.id)){this.state.discoveredFacts.push(copy(fact));this.state.timeline.push({id:fact.id,date:fact.date,knownAt:fact.knownAt||fact.date,layer:fact.layer||"knowledge",sceneId:scene.id,text:copy(fact.text)});}});
      if(scene.decision){this.state.decisionRegister.push({id:`decision_${scene.id}`,sceneId:scene.id,date:scene.date,authority:scene.decision.authority,available:(scene.evidence||[]).map(f=>f.id),options:copy(scene.decision.options||[]),uncertainties:(scene.evidence||[]).filter(f=>M.classifyExpected(f)==="verify").map(f=>f.id),decision:choice.id,next:copy(scene.follow)});}
      const risks=this.risks();if(choice.risk?.id&&risks[choice.risk.id]){const risk=risks[choice.risk.id];risk.score=clamp(risk.score+choice.risk.delta,1,25);risk.status=risk.score>=16?"triggered":risk.score<=7?"reduced":"watch";}
      G.rememberPromise(this.state,scene,choice.promise,scene.npc);
      const dialogue=G.memory(this.state,scene.id),methodScore=Math.min(96,(method?66:48)+(dialogue.turns?.length||0)*6+(choiceId==="method"||choiceId==="trace"?12:choiceId==="collective"||choiceId==="relation"?8:0));this.state.methodScores.push({sceneId:scene.id,score:methodScore,choice:choice.id,methodId:method?.id||null});
      C.schedule(this.state,scene,choice,method);
      if(this.state.season===3){if(scene.kind==="strategy")this.state.nightProject.strategy=choice.id;CM.observe(this.state,scene,choice,D.seasons[3]);PF.observe(this.state,scene,choice,D.seasons[3]);CR.observe(this.state,scene.kind,scene.id,D.team);}
      this.state.journal.push({at:now(),type:"scene",text:B(`${this.tr(scene.title)} — ${this.tr(choice.label)}`,`${text(scene.title,"es")} — ${text(choice.label,"es")}`)});
      const monthDone=this.currentScenes().filter(item=>this.state.completedScenes.includes(item.id)).length;if(monthDone===2&&!this.currentEvent()){const candidates=this.dataset().events.filter(event=>event.month===this.state.seasonMonth&&!this.state.handledEvents.includes(event.id));if(candidates.length)this.state.pendingEvent=candidates[Math.floor(this.rng()*candidates.length)].id;}
      this.touch();return {scene:copy(scene),choice:copy(choice),method:copy(method),methodScore};
    }
    handleEvent(eventId,choiceId){const event=this.dataset().events.find(item=>item.id===eventId);if(!event||event.id!==this.state.pendingEvent)throw new Error("EVENT_NOT_AVAILABLE");const choice=event.choices.find(item=>item.id===choiceId);if(!choice)throw new Error("CHOICE_NOT_FOUND");this.applyEffects(choice.effects,event.npc);const risks=this.risks();if(event.riskId&&risks[event.riskId]){const risk=risks[event.riskId];risk.score=clamp(risk.score+(choice.riskDelta||0),1,25);risk.status=risk.score>=16?"triggered":risk.score<=7?"reduced":"watch";}this.state.handledEvents.push(event.id);this.state.eventChoices[event.id]=choice.id;this.state.pendingEvent=null;this.state.journal.push({at:now(),type:"event",text:copy(event.title)});this.touch();return copy(choice);}
    workSideCase(caseId){const item=this.dataset().sideCases.find(entry=>entry.id===caseId);if(!item||item.month>this.state.seasonMonth)throw new Error("SIDE_CASE_NOT_AVAILABLE");if(this.state.ap<1)throw new Error("NOT_ENOUGH_AP");const progress=this.state.sideProgress[caseId]||0;if(progress>=item.steps.length)return {complete:true};this.state.ap-=1;this.state.sideProgress[caseId]=progress+1;if(progress+1===item.steps.length)this.applyEffects({xp:item.rewards||{}},null);this.state.journal.push({at:now(),type:"side",text:copy(item.steps[progress])});this.touch();return {progress:progress+1,total:item.steps.length,complete:progress+1===item.steps.length};}
    doActivity(activityId){const activity=D.activities.find(item=>item.id===activityId);if(!activity)throw new Error("ACTIVITY_NOT_FOUND");if(this.state.ap<activity.costAp||this.state.player.money<activity.costMoney)throw new Error("ACTIVITY_UNAVAILABLE");this.state.ap-=activity.costAp;this.state.player.money-=activity.costMoney;this.state.player.skills[activity.skill]=clamp((this.state.player.skills[activity.skill]||0)+1,0,20);this.state.player.energy=clamp(this.state.player.energy+(activity.id==="repos"?8:2));this.state.player.stress=clamp(this.state.player.stress-(activity.id==="marche"||activity.id==="repos"?6:2));this.touch();return copy(activity);}
    classifyFact(factId,kind){const allowed=["established","assertion","hypothesis","verify","detail","risk","obligation","decision"];if(!allowed.includes(kind))throw new Error("FACT_KIND_INVALID");if(!this.state.discoveredFacts.some(f=>f.id===factId))throw new Error("FACT_NOT_FOUND");this.state.factStatus[factId]=kind;this.touch();return M.evaluateFacts(this.state.discoveredFacts,this.state.factStatus);}
    evaluateFacts(){return M.evaluateFacts(this.state.discoveredFacts,this.state.factStatus);}
    saveNote(id,note){const evaluation=M.evaluateNote(note,this.state.discoveredFacts,this.state,this.lang());this.state.notes[id]={...copy(note),evaluation,updatedAt:now()};this.state.methodScores.push({sceneId:id,score:evaluation.score,type:"note"});this.touch();return evaluation;}
    searchDocuments(query){const result=DD.search(this.state,query,this.lang());this.touch();return result;}
    openDocument(documentId){const result=DD.open(this.state,documentId);this.touch();return result;}
    addHighlight(documentId,excerpt,label){const result=DD.highlight(this.state,documentId,excerpt,label);this.touch();return result;}
    factFromHighlight(highlightId,kind){const result=DD.factFromHighlight(this.state,highlightId,kind);this.touch();return result;}
    addNoteBlock(type,content,sourceIds=[]){const result=DD.addBlock(this.state,type,content,sourceIds);this.touch();return result;}
    moveNoteBlock(blockId,direction){const result=DD.moveBlock(this.state,blockId,direction);this.touch();return result;}
    removeNoteBlock(blockId){const result=DD.removeBlock(this.state,blockId);this.touch();return result;}
    saveDeskDraft(recipient,expectedDecision){const result=DD.saveDraft(this.state,recipient,expectedDecision);this.touch();return result;}
    requestDraftReview(draftId,reviewerId){const result=DD.requestReview(this.state,draftId,reviewerId);this.touch();return result;}
    documentExercises(){return DD.exercises(this.state);}
    completeDocumentExercise(exerciseId,answer){const result=DD.completeExercise(this.state,exerciseId,answer);this.state.player.xp+=Math.round(result.score/10);this.touch();return result;}
    consequenceLedger(){return C.ledger(this.state);}
    teamMembers(){return T.members(this.state,D.team,this.lang());}
    teamScenes(){return T.availableScenes(this.state,D.team);}
    playTeamScene(sceneId,choiceId){const result=T.playScene(this.state,sceneId,choiceId,D.team);this.applyEffects(this.state.season===3?{night:result.effects}:{project:result.effects});CR.observe(this.state,result.scene.kind,result.scene.id,D.team);this.state.journal.push({at:now(),type:"team",text:copy(result.scene.title)});this.touch();return result;}
    delegableTasks(){return DG.availableTasks(this.state,D.team);}
    assignments(){return DG.assignments(this.state,D.team);}
    assignTask(input){const result=DG.assign(this.state,input,D.team);const task=D.team.tasks.find(item=>item.id===result.taskId);CR.observe(this.state,task.expertise,task.id,D.team);this.state.journal.push({at:now(),type:"delegation",text:copy(task.title)});this.touch();return result;}
    reviewAssignment(id,action){const result=DG.review(this.state,id,action,D.team);this.touch();return result;}
    careerPaths(){return CR.paths(this.state,D.team);}
    chooseCareerPath(pathId){const result=CR.choose(this.state,pathId,D.team);this.touch();return result;}
    trainCareer(pathId){const result=CR.train(this.state,pathId,D.team);this.touch();return result;}
    applyCareer(pathId){const result=CR.apply(this.state,pathId,D.team);this.touch();return result;}
    nightMap(){return NM.model(this.state,D.seasons[3]);}
    toggleNightLayer(layerId){const result=NM.toggle(this.state,layerId,D.seasons[3]);this.touch();return result;}
    selectNightZone(zoneId){const result=NM.select(this.state,zoneId,D.seasons[3]);this.touch();return result;}
    commitments(){return CM.list(this.state,D.seasons[3]);}
    performance(){return PF.list(this.state,D.seasons[3]);}
    versionPairs(){const groups={};this.state.documents.filter(doc=>doc.compareKey).forEach(doc=>(groups[doc.compareKey]??=[]).push(doc));return Object.entries(groups).filter(([,docs])=>docs.length>=2).map(([key,docs])=>({key,docs}));}
    compareVersions(key){const pair=this.versionPairs().find(item=>item.key===key);if(!pair)return null;return M.diffVersions(pair.docs.at(-2),pair.docs.at(-1),this.lang());}
    resolveMonthConsequences(){
      C.resolve(this.state,this.state.season,this.state.seasonMonth).forEach(item=>{if(item.npc)this.state.relations[item.npc]=clamp((this.state.relations[item.npc]||50)+(item.quality==="prepared"?2:-1));this.state.journal.push({at:now(),type:"consequence",text:copy(item.occurred)});});
      const currentOrdinal=C.ordinal(this.state.season,this.state.seasonMonth);this.state.promises.filter(item=>!item.kept&&Number(item.dueOrdinal??C.ordinal(item.dueSeason||this.state.season,item.dueMonth||0))<=currentOrdinal).forEach(item=>{const kept=this.state.completedScenes.some(id=>id!==item.sceneId&&id.includes(`m${String(this.state.seasonMonth+1).padStart(2,"0")}`));item.kept=kept;if(item.npc)this.state.relations[item.npc]=clamp((this.state.relations[item.npc]||50)+(kept?3:-3));});
    }
    endMonth(){
      if(this.state.phase!=="campaign")throw new Error("CAMPAIGN_NOT_ACTIVE");const unfinished=this.availableScenes().filter(scene=>scene.priority);unfinished.forEach(scene=>{this.state.skippedScenes.push(scene.id);C.schedule(this.state,{...scene,follow:B("Le dossier a été repris avec moins d’informations et une validation renforcée.","El expediente fue retomado con menos información y validación reforzada."),followDelay:1},{id:"missed",label:B("Priorité non traitée","Prioridad no tratada")},null);if(this.state.season===2){this.state.project.schedule=clamp(this.state.project.schedule-2);this.state.project.quality=clamp(this.state.project.quality-1);}if(this.state.season===3){this.state.nightProject.deployment=clamp(this.state.nightProject.deployment-2);this.state.nightProject.contract=clamp(this.state.nightProject.contract-1);}});
      if(this.state.pendingEvent){this.state.handledEvents.push(this.state.pendingEvent);this.state.eventChoices[this.state.pendingEvent]="unhandled";this.state.pendingEvent=null;if(this.state.season===2)this.state.project.team=clamp(this.state.project.team-1);if(this.state.season===3)this.state.nightProject.trust=clamp(this.state.nightProject.trust-1);}
      W.close(this.state,this.dataset());this.resolveMonthConsequences();DG.advance(this.state,D.team);T.advance(this.state,D.team).forEach(item=>this.state.journal.push({at:now(),type:"team-consequence",text:copy(item.occurred)}));this.state.seasonMonth+=1;this.state.month=this.state.seasonMonth;this.state.ap=16;this.state.workweekId=null;this.state.player.energy=clamp(this.state.player.energy+12);this.state.player.stress=clamp(this.state.player.stress-8);
      if(this.state.seasonMonth>=12){if(this.state.season===1){this.state.season1Finished=true;this.state.finished=true;this.state.phase="season_end";this.state.season1Archive=X.summary(this.state);this.state.onboardingQueue.push("recap");}else if(this.state.season===2){this.state.season2Finished=true;this.state.finished=true;this.state.phase="season_end";}else{this.state.season3Finished=true;this.state.finished=true;this.state.phase="season_end";}}
      if(this.state.seasonMonth<12)W.current(this.state,this.dataset());this.touch();return {unfinished:unfinished.map(scene=>scene.id),seasonFinished:this.state.seasonMonth>=12};
    }
    recap(){
      if(this.state.season===3){const lang=this.lang(),archive=this.state.season2Archive||{},strategy=this.state.nightProject?.strategy;return[
        lang==="es"?`La temporada del Puente terminó con un inicio de obra « ${archive.bridge||"documentado"} ».`:`La saison du Pont s’est achevée sur un chantier « ${archive.bridge||"documenté"} ».`,
        lang==="es"?`Tu trayectoria profesional actual es « ${this.state.career.branch||archive.career||"no presentada"} ».`:`Votre trajectoire professionnelle actuelle est « ${this.state.career.branch||archive.career||"non présentée"} ».`,
        lang==="es"?`Claire conserva una relación ${G.descriptor(this.state.relations.claire||50,"es").toLowerCase()} contigo.`:`Claire conserve avec vous une ${G.descriptor(this.state.relations.claire||50,"fr").toLowerCase()}.`,
        lang==="es"?`El puente de las Forjas sigue movilizando interfaces aunque el expediente nocturno se abra.`:`Le pont des Forges continue de mobiliser des interfaces alors que le dossier nocturne s’ouvre.`,
        lang==="es"?`Las promesas y consecuencias no resueltas siguen en el registro.`:`Les promesses et conséquences non closes restent inscrites au registre.`,
        strategy?(lang==="es"?`La estrategia nocturna registrada es « ${strategy} ».`:`La stratégie nocturne inscrite est « ${strategy} ».`):(lang==="es"?"Todavía no se ha elegido estrategia nocturna.":"Aucune stratégie nocturne n’est encore choisie."),
        lang==="es"?"El acceso directo, cuando se usa, conserva una continuidad expresamente predeterminada.":"L’accès direct, lorsqu’il est utilisé, conserve une continuité explicitement prédéfinie."
      ];}
      const a=this.state.season1Archive||X.summary(this.state),lang=this.lang(),r=this.state.relations;
      const items=[
        lang==="es"?`Tu método del primer año quedó documentado con un nivel ${a.method>=70?"sólido":a.method>=50?"intermedio":"frágil"}.`:`Votre méthode de première année a été documentée à un niveau ${a.method>=70?"solide":a.method>=50?"intermédiaire":"fragile"}.`,
        lang==="es"?`La escuela de los Tejedores quedó en situación « ${a.school||"documentada"} ».`:`L’école des Tisserands est restée dans une situation « ${a.school||"documentée"} ».`,
        lang==="es"?`Claire mantiene una relación ${G.descriptor(r.claire||50,"es").toLowerCase()} contigo.`:`Claire entretient avec vous une ${G.descriptor(r.claire||50,"fr").toLowerCase()}.`,
        lang==="es"?`Karim recuerda cómo pedías ayuda y cerrabas los avisos.`:`Karim se souvient de la manière dont vous demandiez de l’aide et clôturiez les signalements.`,
        lang==="es"?`Léa llega a la segunda temporada como ${r.lea>=60?"aliada":"colega prudente o rival leal"}.`:`Léa aborde la saison 2 comme ${r.lea>=60?"une alliée":"une collègue prudente ou une rivale loyale"}.`,
        lang==="es"?`La confianza en las Forjas está en ${a.districts?.forges??this.state.city.districts.forges}/100.`:`La confiance dans le quartier des Forges se situe à ${a.districts?.forges??this.state.city.districts.forges}/100.`,
        lang==="es"?`El contrato de mantenimiento sigue como expediente separado: ${a.maintenance||"abierto"}.`:`Le marché de maintenance reste un dossier distinct : ${a.maintenance||"ouvert"}.`
      ];return items.slice(0,7);
    }
    mandate(){const value=CR.mandate(this.state,D.team),cannot=this.lang()==="es"?["firmar un contrato","elegir por sí solo al adjudicatario","sustituir al ingeniero","prometer una fecha no validada"]:["signer un marché","choisir seul un lauréat ou un titulaire","se substituer à l’ingénieur","promettre une date non validée"];return {...value,cannot};}
    relationDescriptor(npcId){return G.descriptor(this.state.relations[npcId]||50,this.lang(),npcId==="lea");}
    conclusions(){const season=this.state.season===3?3:2,metrics=season===3?this.state.nightProject:this.state.project,endings=D.seasons[season].endings,qualified=endings.filter(item=>Object.entries(item.test||{}).every(([key,min])=>(metrics[key]||0)>=min)&&Object.entries(item.max||{}).every(([key,max])=>(metrics[key]||0)<=max));const selected=[...qualified.filter(item=>Object.keys(item.test||{}).length).slice(0,season===3?5:3)];if(!selected.length)selected.push(endings.at(-1));const numericMetrics=Object.fromEntries(Object.entries(metrics).filter(([,value])=>typeof value==="number"));return {cards:selected,career:this.state.career.branch||"not_presented",metrics:copy(numericMetrics),strategy:metrics.strategy||null,secure:true};}
    exportPayload(){this.touch();return JSON.stringify({app:"mandat-service",schemaVersion:8,version:D.version,exportedAt:now(),state:this.state},null,2);}
    exportOriginalV3(){if(!this.state.migration?.originalV3)throw new Error("NO_V3_BACKUP");return JSON.stringify({app:"mandat-service",schemaVersion:3,version:"3.0.0",exportedAt:now(),state:this.state.migration.originalV3},null,2);}
    importPayload(payload){if(typeof payload!=="string"||payload.length<10||payload.length>8_000_000)throw new Error("INVALID_FILE");let parsed;try{parsed=JSON.parse(payload);}catch{throw new Error("INVALID_JSON");}const candidate=parsed?.state&&parsed?.app==="mandat-service"?parsed.state:parsed;this.state=this.sanitize(candidate);return this.state;}
  }
  window.MandatServiceEngine=GameEngine;window.MS_MAKE_STATE=freshState;
})();
