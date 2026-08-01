(function(){
  "use strict";
  const s1=window.MS_SEASON1,s2=window.MS_SEASON2,s3=window.MS_SEASON3,u=window.MS_V36,v=window.MS_V37;
  if(!s1||!s2||!s3||!u||!v)throw new Error("SEASON_DATA_MISSING");
  const B=(fr,es)=>({fr,es});
  const legacyPortraits={claire:"portrait-claire.webp",karim:"portrait-karim.webp",lea:"portrait-lea.webp",anne:"portrait-anne.webp",nina:"portrait-nina.webp",marc:"portrait-marc.webp"};
  const genericMethods=scene=>[
    {id:"consult_file",label:B("Consulter les pièces disponibles","Consultar documentos disponibles"),cost:1,delay:0,information:scene.body,limit:B("Les pièces ne remplacent ni le terrain ni la parole des acteurs.","Los documentos no sustituyen terreno ni palabra de actores."),relation:0},
    {id:"consult_colleague",label:B("Consulter un collègue compétent","Consultar colega competente"),cost:1,delay:0,information:scene.follow,limit:B("L'avis éclaire votre préparation sans transférer la responsabilité.","La opinión aclara la preparación sin transferir responsabilidad."),relation:1},
    {id:"draft_now",label:B("Rédiger immédiatement une première position","Redactar de inmediato una primera posición"),cost:2,delay:0,information:scene.decision?.expected||scene.follow,limit:B("Une rédaction rapide conserve explicitement les inconnues.","Una redacción rápida conserva explícitamente incógnitas."),relation:-1}
  ];
  const normalizeScene=(scene,season)=>{
    const upgraded=season===2?u.reworked[scene.id]:null,image=season===3?scene.image:upgraded?.image||(season===1?(scene.month<4?"ecole-tisserands-v3.webp":scene.month<8?"riedenheim-panorama.webp":"ecole-tisserands-v3.webp"):(u.sceneImageByKind[scene.kind]||s2.months[scene.month]?.image));
    const normalized={
      ...scene,season,priority:scene.priority!==false,image,
      document:scene.document?{...scene.document,version:scene.document.version||"v1",author:scene.document.author||scene.npc,compareKey:scene.document.compareKey||null}:null,
      evidence:(scene.evidence||[]).map((fact,index)=>({...fact,author:fact.author||scene.npc,version:fact.version||"v1",certainty:fact.certainty||(index?"to_verify":"documented"),knownAt:fact.knownAt||fact.date,layer:fact.layer||(index?"knowledge":"physical")})),
      dialogue:scene.dialogue||{opening:scene.body,topics:[{id:"detail",label:B("Que faut-il vérifier ?","¿Qué hay que verificar?"),response:scene.response||scene.follow},{id:"role",label:B("Qui doit décider ?","¿Quién debe decidir?"),response:B("Votre hiérarchie ou le service compétent, à partir d'un dossier traçable.","La jerarquía o servicio competente, a partir de expediente trazable.")}],followup:scene.follow,closure:scene.follow},
      decision:scene.decision||{authority:"hierarchy",expected:B("Valider la suite et son responsable.","Validar continuación y responsable."),options:(scene.choices||[]).map(choice=>choice.label)}
    };
    normalized.methods=upgraded?.methods||scene.methods||genericMethods(normalized);
    if(upgraded?.dialogue)normalized.dialogue={opening:scene.dialogue?.opening||scene.body,followup:scene.follow,closure:scene.follow,...upgraded.dialogue};
    return normalized;
  };
  const season1={...s1,scenes:s1.scenes.map(scene=>normalizeScene(scene,1)),npcs:s1.npcs.map(npc=>({...npc,portrait:legacyPortraits[npc.id]||null}))};
  const season2={...s2,scenes:s2.scenes.map(scene=>normalizeScene(scene,2)),documentExercises:u.documentExercises};
  const season3={...s3,scenes:s3.scenes.map(scene=>normalizeScene(scene,3))};
  const npcMap=new Map(season1.npcs.map(npc=>[npc.id,npc]));
  (season2.recurringUpdates||[]).forEach(update=>{const current=npcMap.get(update.id);if(current)npcMap.set(update.id,{...current,...update,arc:update.season2Arc||current.arc});});
  season2.npcs.forEach(npc=>npcMap.set(npc.id,npc));
  (season3.recurringUpdates||[]).forEach(update=>{const current=npcMap.get(update.id);if(current)npcMap.set(update.id,{...current,...update,arc:update.season3Arc||current.arc});});
  season3.npcs.forEach(npc=>npcMap.set(npc.id,npc));
  window.MS_DATA=Object.freeze({
    version:"4.0.0",schemaVersion:8,releaseDate:"2026-08-01",saveKey:"mandat_service_v40_chroniques",oldSaveKey:"mandat_service_v37_chroniques",legacySaveKeys:["mandat_service_v37_chroniques","mandat_service_v36_chroniques","mandat_service_v35_chroniques",s1.saveKey,s1.legacyKey].filter(Boolean),
    seasons:{1:season1,2:season2,3:season3},npcs:[...npcMap.values()],profiles:s1.profiles,qualities:s1.qualities,weaknesses:s1.weaknesses,skillLabels:s1.skillLabels,activities:s1.activities,
    sources:[...(s1.officialSources||[]),...(s2.officialSources||[]),...(s3.officialSources||[])],i18n:{fr:window.MS_I18N_FR,es:window.MS_I18N_ES},assets:window.MS_ASSETS,team:v,night:s3
  });
})();
