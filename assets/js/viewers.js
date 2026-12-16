/* "N people viewing now" (Daphne, 17 Dec 2026). A live count of everyone who has any page of the site open,
   shown in the sidebar (desktop) and in the phone menu. GitHub Pages has no server, so the count lives in a free
   Firebase Realtime Database: each open tab writes one anonymous random ID under presence/ and Firebase removes it
   when the tab closes. Nothing else is sent: no names, no page, no device details.
   Until assets/js/firebase-config.js sets window.DVPHNC_FIREBASE, nothing shows. */
(function () {
  var cfg = window.DVPHNC_FIREBASE;
  if (!cfg || !cfg.databaseURL) return;

  // the avatars: DiceBear "Pixel Art" people (dicebear.com, artwork CC0 1.0) in its duotone preset, recoloured to the
  // site's navy and blues; fetched as small SVGs from its free HTTP API with fixed seeds, so they're always the same five
  // generic characters (not the real visitors)
  var SEEDS = ['dvphnc-1', 'dvphnc-2', 'dvphnc-3', 'dvphnc-4', 'dvphnc-5'];
  var DUO = '&backgroundColor=003087&skinColor=80c0ff&hairColor=001a5e&clothingColor=2255dd&eyesColor=001a5e' +
    '&mouthColor=4d9fff&glassesColor=001a5e&hatColor=2255dd&accessoriesColor=80c0ff';
  function face(i) {
    return '<img src="https://api.dicebear.com/11.x/pixel-art/svg?seed=' + SEEDS[i % SEEDS.length] + DUO + '" alt="" width="28" height="28" loading="lazy" decoding="async" referrerpolicy="no-referrer"/>';
  }
  // where it shows: the sidebar (above its footer) and the phone menu (above its footer)
  var spots = [];
  [['.sidebar', '.side-foot'], ['.overlay', '.overlay-foot']].forEach(function (p) {
    var host = document.querySelector(p[0]); if (!host) return;
    var box = document.createElement('div');
    box.className = 'viewers'; box.hidden = true;
    box.innerHTML = '<div class="viewers-faces" aria-hidden="true"></div><p class="viewers-text" aria-live="polite"></p>';
    var foot = host.querySelector(p[1]);
    host.insertBefore(box, foot || null);
    spots.push(box);
  });
  // pages without a phone menu: a small version in the top bar, beside the theme switch
  var tbr = !document.querySelector('.overlay') && document.querySelector('.topbar .topbar-right');
  if (tbr) {
    var mini = document.createElement('div');
    mini.className = 'viewers viewers-mini'; mini.hidden = true;
    mini.innerHTML = '<div class="viewers-faces" aria-hidden="true"></div><p class="viewers-text" aria-live="polite"></p>';
    tbr.insertBefore(mini, tbr.firstChild);
    spots.push(mini);
  }
  if (!spots.length) return;

  function render(n) {
    var faces = '', shown = Math.min(n, 3);
    for (var i = 0; i < shown; i++) faces += '<span class="viewers-face">' + face(i) + '</span>';
    if (n > 3) faces += '<span class="viewers-face viewers-more">+' + (n - 3) + '</span>';
    var text = '<b>' + n + '</b> ' + (n === 1 ? 'person' : 'people') + ' viewing now';
    var miniFaces = '';
    for (var j = 0; j < Math.min(n, 2); j++) miniFaces += '<span class="viewers-face">' + face(j) + '</span>';
    var miniText = '<b>' + n + '</b><span class="viewers-word"> viewing</span><span class="sr-only"> ' + (n === 1 ? 'person' : 'people') + ' viewing now</span>';
    spots.forEach(function (box) {
      var m = box.classList.contains('viewers-mini');
      box.querySelector('.viewers-faces').innerHTML = m ? miniFaces : faces;
      box.querySelector('.viewers-text').innerHTML = m ? miniText : text;
      box.hidden = n < 1;
    });
  }
  window.dvphncViewers = { render: render };

  function load(src) {
    return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
  }
  var V = '10.12.2', base = 'https://www.gstatic.com/firebasejs/' + V + '/';
  load(base + 'firebase-app-compat.js').then(function () { return load(base + 'firebase-database-compat.js'); }).then(function () {
    var app = firebase.initializeApp(cfg, 'dvphnc-viewers'), db = app.database();
    var id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); // anonymous, per open tab
    var me = db.ref('presence/' + id);
    db.ref('.info/connected').on('value', function (s) {
      if (s.val() !== true) return;
      me.onDisconnect().remove().then(function () { me.set(true); });
    });
    db.ref('presence').on('value', function (s) { render(Math.max(1, s.numChildren())); });
  }).catch(function () { /* offline or blocked: just don't show the count */ });
})();
