"use strict";
const VERSION="4.0.0";
const CACHE=`mandat-service-${VERSION}-github-94`;
const CORE=[
  "./","./index.html","./styles.css","./season1-data.js","./season2-data.js","./season3-data.js","./v36-data.js","./v37-data.js","./asset-manifest.js","./i18n-fr.js","./i18n-es.js","./i18n-v36.js","./i18n-v37.js","./i18n-v40.js","./game-data.js","./engine-method.js","./engine-dialogue.js","./engine-workweek.js","./engine-document-desk.js","./engine-consequences.js","./engine-team.js","./engine-delegation.js","./engine-career.js","./engine-night-map.js","./engine-commitments.js","./engine-performance.js","./save-migrations.js","./engine-core.js","./app.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png",
  "./ecole-tisserands-v3.webp","./riedenheim-panorama.webp",
  "./decor-bridge-overview.webp","./decor-under-bridge.webp","./decor-archives.webp","./decor-project-office.webp","./decor-jury-room.webp","./decor-anonymous-exhibition.webp","./decor-public-meeting.webp","./decor-riverfront-shops.webp","./decor-road-diversion.webp","./decor-site-installation.webp","./decor-night-monitoring.webp","./decor-epilogue.webp",
  "./decor-night-walk.webp","./decor-night-shopping.webp","./decor-school-path.webp","./decor-dark-corridor.webp","./decor-lighting-workshop.webp","./decor-technical-cabinet.webp","./decor-night-control-room.webp","./decor-night-public-meeting.webp","./decor-lighting-test-zone.webp","./decor-tender-analysis.webp","./decor-rain-intervention.webp","./decor-night-dawn.webp",
  "./portrait-claire.webp","./portrait-karim.webp","./portrait-lea.webp","./portrait-anne.webp","./portrait-nina.webp","./portrait-marc.webp","./portrait-olivier.webp","./portrait-farid.webp","./portrait-maud.webp","./portrait-sophie_k.webp","./portrait-elodie.webp","./portrait-gabriel.webp","./portrait-ines.webp","./portrait-remi.webp","./portrait-nadia.webp","./portrait-jean_jacques.webp","./portrait-julien.webp","./portrait-yasmine.webp",
  "./portrait-lucas_bernard.webp","./portrait-helene_marchal.webp","./portrait-salome_verdier.webp","./portrait-thomas_riedel.webp","./portrait-paula_mendez.webp","./portrait-aicha_benamar.webp","./portrait-emmanuel_koenig.webp","./portrait-camille_roche.webp","./portrait-vincent_arnaud.webp","./portrait-damien_roux.webp"
];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("mandat-service-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(!response||response.status!==200||response.type==="opaque")return response;const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));return response;}).catch(()=>event.request.mode==="navigate"?caches.match("./index.html"):Response.error())));
});
self.addEventListener("message",event=>{if(event.data?.type==="SKIP_WAITING")self.skipWaiting();});
