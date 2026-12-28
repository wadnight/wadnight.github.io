/* App shell only. Map tiles stay on the network so street names stay current. */
var CACHE = 'bkk-shell-v4';
var SHELL = [
  '/bkk/',
  '/bkk/index.html',
  '/bkk/manifest.webmanifest',
  '/bkk/apple-touch-icon.png',
  '/bkk/icon-192.png',
  '/bkk/icon-512.png',
  '/008/a/lock-ink.svg',
  '/008/a/archivo.woff2',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css',
  'https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js'
];

self.addEventListener('install', function(event){
  event.waitUntil(caches.open(CACHE).then(function(cache){
    return cache.addAll(SHELL);
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(event){
  event.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(event){
  var req = event.request;
  if(req.method !== 'GET') return;
  var url = new URL(req.url);
  var shell = url.pathname === '/bkk/' || url.pathname === '/bkk/index.html' || url.pathname.indexOf('/bkk/') === 0 || url.pathname.indexOf('/008/a/') === 0 || url.hostname === 'unpkg.com';
  if(!shell) return;
  var page = req.mode === 'navigate' || url.pathname === '/bkk/' || url.pathname === '/bkk/index.html';
  event.respondWith(
    caches.match(req).then(function(hit){
      var fetched = fetch(req).then(function(res){
        if(res && res.ok){
          var copy = res.clone();
          caches.open(CACHE).then(function(cache){ cache.put(req, copy); });
        }
        return res;
      }).catch(function(){ return hit; });
      return page ? fetched.then(function(res){ return res || hit; }) : (hit || fetched);
    })
  );
});
