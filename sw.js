// Keeps The Salt Mine's own files on the device so it opens without a connection.
// Your data is handled separately by Firebase's offline copy.
const CACHE = 'smb-2.0.6';
// Commander art, kept across app updates so the life counter still shows it with no connection
const ART = 'smb-art', ART_MAX = 150;
const SHELL = ['./', 'index.html', 'css/app.css', 'css/beta.css', 'js/app.js', 'js/util.js', 'js/data.js', 'js/archidekt.js', 'js/config.js',
  'js/state.js', 'js/game.js', 'js/gameui.js', 'js/commanders.js', 'js/lifecounter.js', 'js/stats.js', 'js/importer.js', 'js/xlsx.js', 'js/groups.js', 'js/vendor/qrcode.js', 'js/shared.js', 'js/owner.js', 'js/help.js', 'js/changes.js', 'js/account.js', 'js/rulezero.js', 'js/wake.js', 'js/export.js', 'js/appcheck.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== ART).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // The app's own files: use the network when it's there (so updates show up), the saved copy when it isn't
  if (url.origin === location.origin) {
    // ask GitHub every time (it answers "not changed" cheaply) instead of trusting a copy for up to 10 minutes
    e.respondWith(fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
    return;
  }
  // Commander art from Scryfall: the saved copy if there is one, otherwise the network, saving it if it loaded.
  // Only pictures that really arrived are saved, so a failed one is tried again next time.
  if (url.hostname === 'api.scryfall.com' && url.pathname === '/cards/named' && url.searchParams.get('format') === 'image') {
    e.respondWith(caches.open(ART).then(c => c.match(e.request.url).then(hit => hit || fetch(e.request.url, { mode: 'cors', credentials: 'omit' }).then(r => {
      if (r.ok) { const copy = r.clone(); e.waitUntil(c.delete(e.request.url).then(() => c.put(e.request.url, copy)).then(() => trimArt(c))); }
      return r;
    }))));
    return;
  }
  // Firebase's code and the font never change at a given address, so the saved copy is always right
  if (url.hostname === 'www.gstatic.com' || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })));
  }
});
// Keeps the newest ART_MAX pictures; the oldest saved go first
function trimArt(c) { return c.keys().then(keys => Promise.all(keys.slice(0, Math.max(0, keys.length - ART_MAX)).map(k => c.delete(k)))); }
