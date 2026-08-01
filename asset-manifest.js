(function(){
  "use strict";
  const B=(fr,es)=>Object.freeze({fr,es});
  const ratio=(w,h)=>Number((w/h).toFixed(4));
  const scene=(file,width,height,altFr,altEs,focal,safe="top 12%, right 8%, bottom 28%, left 8%")=>Object.freeze({
    id:file.replace(/\.[^.]+$/,""),file,width,height,ratio:ratio(width,height),format:file.split(".").pop(),role:"scene",
    usage:"narrative-background",fit:"cover",focal:Object.freeze(focal),safeZones:safe,alt:B(altFr,altEs),fallback:"riedenheim-panorama.webp"
  });
  const portrait=(id,name,file,width=512,height=512)=>Object.freeze({
    id:`portrait-${id}`,file,width,height,ratio:ratio(width,height),format:"webp",role:"portrait",
    usage:"speaker-and-directory",fit:"cover",focal:Object.freeze({mobile:"50% 32%",tablet:"50% 35%",desktop:"50% 38%"}),
    safeZones:"top 4%, right 8%, bottom 4%, left 8%",alt:B(`Portrait de ${name}`,`Retrato de ${name}`),
    fallback:"icon-192.png"
  });
  const images={};
  [
    scene("decor-anonymous-exhibition.webp",1536,1024,"Exposition anonyme des projets du pont dans une salle municipale","Exposición anónima de proyectos del puente en una sala municipal",{mobile:"42% 55%",tablet:"48% 52%",desktop:"50% 50%"}),
    scene("decor-archives.webp",1536,1024,"Table de consultation aux archives municipales, plans et dossiers ouverts","Mesa de consulta en archivos municipales con planos y expedientes abiertos",{mobile:"35% 58%",tablet:"42% 54%",desktop:"46% 52%"}),
    scene("decor-bridge-overview.webp",1536,1024,"Vue diurne du pont des Forges et de ses quartiers riverains","Vista diurna del puente de las Forjas y de sus barrios ribereños",{mobile:"55% 52%",tablet:"52% 50%",desktop:"50% 48%"}),
    scene("decor-epilogue.webp",1536,1024,"Pont des Forges à l'aube après une année de préparation","Puente de las Forjas al amanecer tras un año de preparación",{mobile:"58% 46%",tablet:"54% 48%",desktop:"52% 48%"}),
    scene("decor-jury-room.webp",1536,1024,"Jury réuni autour des dossiers de concours","Jurado reunido en torno a los expedientes del concurso",{mobile:"48% 54%",tablet:"50% 52%",desktop:"50% 50%"}),
    scene("decor-night-monitoring.webp",1536,1024,"Inspection technique nocturne sous le pont","Inspección técnica nocturna bajo el puente",{mobile:"48% 60%",tablet:"50% 55%",desktop:"52% 52%"}),
    scene("decor-project-office.webp",1536,1024,"Bureau de projet avec plans, carnets et maquette du pont","Oficina de proyecto con planos, cuadernos y maqueta del puente",{mobile:"55% 62%",tablet:"52% 58%",desktop:"50% 55%"}),
    scene("decor-public-meeting.webp",1536,1024,"Réunion publique de quartier autour d'une grande carte","Reunión pública de barrio alrededor de un gran mapa",{mobile:"58% 55%",tablet:"54% 52%",desktop:"50% 50%"}),
    scene("decor-riverfront-shops.webp",1536,1024,"Commerces du quartier des Forges près du pont","Comercios del barrio de las Forjas junto al puente",{mobile:"61% 55%",tablet:"56% 52%",desktop:"52% 50%"}),
    scene("decor-road-diversion.webp",1536,1024,"Déviation de bus et chantier urbain sous la pluie","Desvío de autobús y obras urbanas bajo la lluvia",{mobile:"54% 58%",tablet:"54% 54%",desktop:"52% 52%"}),
    scene("decor-site-installation.webp",1536,1024,"Installation de chantier sur les quais des Forges","Instalación de obra en los muelles de las Forjas",{mobile:"58% 62%",tablet:"55% 57%",desktop:"52% 54%"}),
    scene("decor-under-bridge.webp",1536,1024,"Sous-face du pont, échafaudage et carnet de surveillance","Parte inferior del puente, andamio y cuaderno de vigilancia",{mobile:"38% 58%",tablet:"44% 55%",desktop:"48% 54%"}),
    scene("decor-night-walk.webp",1536,1024,"Tournée municipale dans une rue résidentielle humide de Riedenheim","Ronda municipal en una calle residencial húmeda de Riedenheim",{mobile:"55% 58%",tablet:"52% 55%",desktop:"50% 52%"}),
    scene("decor-night-shopping.webp",1536,1024,"Rue commerçante de Riedenheim en début de nuit","Calle comercial de Riedenheim al inicio de la noche",{mobile:"60% 58%",tablet:"56% 55%",desktop:"52% 52%"}),
    scene("decor-school-path.webp",1536,1024,"Cheminement accessible près d'une école après la tombée de la nuit","Recorrido accesible junto a una escuela al anochecer",{mobile:"52% 60%",tablet:"51% 56%",desktop:"50% 53%"}),
    scene("decor-dark-corridor.webp",1536,1024,"Corridor écologique sombre le long du ruisseau","Corredor ecológico oscuro junto al arroyo",{mobile:"68% 56%",tablet:"61% 53%",desktop:"54% 51%"}),
    scene("decor-lighting-workshop.webp",1536,1024,"Atelier municipal d'éclairage public avec luminaires de plusieurs générations","Taller municipal de alumbrado con luminarias de varias generaciones",{mobile:"50% 57%",tablet:"50% 54%",desktop:"50% 52%"}),
    scene("decor-technical-cabinet.webp",1536,1024,"Inspection nocturne d'une armoire technique d'éclairage","Inspección nocturna de un cuadro técnico de alumbrado",{mobile:"48% 58%",tablet:"49% 55%",desktop:"50% 52%"}),
    scene("decor-night-control-room.webp",1536,1024,"Équipe projet réunie autour de cartes et d'indicateurs municipaux","Equipo de proyecto reunido alrededor de mapas e indicadores municipales",{mobile:"55% 55%",tablet:"52% 53%",desktop:"50% 51%"}),
    scene("decor-night-public-meeting.webp",1536,1024,"Réunion publique sur les usages et l'éclairage nocturne","Reunión pública sobre usos y alumbrado nocturno",{mobile:"61% 57%",tablet:"57% 54%",desktop:"53% 52%"}),
    scene("decor-lighting-test-zone.webp",1536,1024,"Zone d'essai où plusieurs ambiances lumineuses sont mesurées","Zona de prueba donde se miden varios ambientes luminosos",{mobile:"52% 59%",tablet:"51% 55%",desktop:"50% 52%"}),
    scene("decor-tender-analysis.webp",1536,1024,"Analyse collective d'offres de rénovation de l'éclairage","Análisis colectivo de ofertas de renovación de alumbrado",{mobile:"52% 55%",tablet:"51% 53%",desktop:"50% 51%"}),
    scene("decor-rain-intervention.webp",1536,1024,"Intervention méthodique d'une équipe d'éclairage sous la pluie","Intervención metódica de un equipo de alumbrado bajo la lluvia",{mobile:"61% 58%",tablet:"56% 55%",desktop:"52% 52%"}),
    scene("decor-night-dawn.webp",1536,1024,"Secteur pilote de Riedenheim à l'aube après les vérifications","Sector piloto de Riedenheim al alba tras las verificaciones",{mobile:"56% 57%",tablet:"53% 54%",desktop:"51% 52%"}),
    scene("ecole-tisserands-v3.webp",1672,941,"Façade de l'école maternelle des Tisserands","Fachada de la escuela infantil de los Tejedores",{mobile:"50% 50%",tablet:"50% 48%",desktop:"50% 47%"}),
    scene("riedenheim-panorama.webp",1774,887,"Panorama civique de Riedenheim et de l'hôtel de ville","Panorama cívico de Riedenheim y del ayuntamiento",{mobile:"58% 50%",tablet:"55% 48%",desktop:"52% 48%"})
  ].forEach(item=>images[item.file]=item);
  const names={anne:"Anne Roth",claire:"Claire Meyer",elodie:"Élodie Wimmer",farid:"Farid Ouali",gabriel:"Gabriel Lemoine",ines:"Inès Dalcourt",jean_jacques:"Jean-Jacques Muller",julien:"Julien Hartmann",karim:"Karim Benali",lea:"Léa Schmitt",marc:"Marc Vogel",maud:"Maud Lefèvre",nadia:"Nadia Costa",nina:"Nina Alvarez",olivier:"Olivier Metz",remi:"Rémi Walter",sophie_k:"Sophie Keller",yasmine:"Yasmine El Fassi",lucas_bernard:"Lucas Bernard",helene_marchal:"Hélène Marchal",salome_verdier:"Salomé Verdier",thomas_riedel:"Thomas Riedel",paula_mendez:"Paula Mendez",aicha_benamar:"Aïcha Benamar",emmanuel_koenig:"Emmanuel Koenig",camille_roche:"Camille Roche",vincent_arnaud:"Vincent Arnaud",damien_roux:"Damien Roux"};
  Object.entries(names).forEach(([id,name])=>{const item=portrait(id,name,`portrait-${id}.webp`);images[item.file]=item;});
  [
    ["apple-touch-icon.png",180,180,"Icône Mandat & Service pour écran d'accueil","Icono de Mandat & Servicio para pantalla de inicio"],
    ["icon-192.png",192,192,"Icône Mandat & Service","Icono de Mandat & Servicio"],
    ["icon-512.png",512,512,"Grande icône Mandat & Service","Icono grande de Mandat & Servicio"],
    ["icon-maskable-512.png",512,512,"Icône adaptative Mandat & Service","Icono adaptable de Mandat & Servicio"]
  ].forEach(([file,width,height,fr,es])=>images[file]=Object.freeze({id:file.replace(/\.[^.]+$/,""),file,width,height,ratio:1,format:"png",role:"icon",usage:"pwa",fit:"contain",focal:Object.freeze({mobile:"50% 50%",tablet:"50% 50%",desktop:"50% 50%"}),safeZones:"all 12%",alt:B(fr,es),fallback:null}));
  const get=file=>images[String(file||"")]||images["riedenheim-panorama.webp"];
  window.MS_ASSETS=Object.freeze({version:"4.0.0",auditedAt:"2026-08-01",images:Object.freeze(images),get});
})();
