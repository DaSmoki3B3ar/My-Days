'use strict';
const CACHE='my-days-static-2.1.0';
const ROOT=new URL('./',self.location.href);
const STATIC=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);try{await cache.addAll(STATIC.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();}catch(e){await caches.delete(CACHE);throw e;}})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('my-days-static-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==ROOT.origin)return;let target=req.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL('index.html',ROOT).pathname)?STATIC[0]:STATIC.includes(url.href)?url.href:null;if(!target)return;event.respondWith((async()=>{const c=await caches.open(CACHE);if(req.mode==='navigate'){try{const response=await fetch(new Request(target,{cache:'no-store'}));if(response.ok){await c.put(target,response.clone());return response;}}catch(e){}}const hit=await c.match(target);if(hit)return hit;return fetch(new Request(target,{cache:'no-store'}));})());});
