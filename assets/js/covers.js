/* Project covers (Joana, 15 Dec 2026, after fabwaseem.com's blog thumbnails): a pastel wash with the project's
   tag, a two-tone title and one line on the left, the tilted screenshot window on the right and a dvphnc.github.io
   footer (no tech badges: Joana, 15 Dec 2026). Built from the screenshot file name, on every .pj-shot.mock (the projects fan keeps plain screenshot tiles). Decorative: the readable title and text are
   in the card next to it. Without JS the plain mockup shows. Icons: Simple Icons (CC0), the same marks as globe.js. */
(function () {
  var P = {"barangay":{"cat":"Laravel · MySQL","t1":"Barangay","t2":"management system","sub":"Records, blotter cases, permits and requests in one place","p2":"#ffdf9e","p3":"#c3d3ff","acc":"#b86e00","ic":["laravel","mysql"]},"smartcare":{"cat":"React · Supabase","t1":"SmartCare+","t2":"clinic system","sub":"Patient care for a clinic, run as a team project","p2":"#b9efe3","p3":"#c6d8ff","acc":"#0b7f72","ic":["react","supabase"]},"hirely":{"cat":"Laravel · MySQL","t1":"HIRELY","t2":"hiring platform","sub":"Applicants and recruiters in one flow","p2":"#ffcfb3","p3":"#e2cbfb","acc":"#c2410c","ic":["laravel","mysql"]},"maildrop":{"cat":"Laravel · Vue 3","t1":"MailDrop","t2":"email tool","sub":"Sending and routing, built end to end","p2":"#cff3bf","p3":"#fff0b0","acc":"#2b8a3e","ic":["vuedotjs","laravel"]},"travia":{"cat":"Next.js","t1":"Travia","t2":"journal","sub":"A travel blog I built and run","p2":"#f6dfc4","p3":"#ffd4cb","acc":"#b4532a","ic":["nextdotjs","vercel"]},"sybervault":{"cat":"HTML · CSS · JS","t1":"SyberVault","t2":"security notes","sub":"12 notes, from injection flaws to encryption","p2":"#c3f2cf","p3":"#d3ecff","acc":"#15803d","ic":["html5","javascript"]},"neu":{"cat":"Laravel","t1":"NEU","t2":"information system","sub":"Student and employee records with an admin dashboard","p2":"#ffe3a0","p3":"#c8d2ff","acc":"#1e3a8a","ic":["laravel","php"]}};
  function el(tag, cls, html) { var e = document.createElement(tag); e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  Array.prototype.forEach.call(document.querySelectorAll('.pj-shot.mock'), function (shot) {
    var img = shot.querySelector('img'); if (!img) return;
    var key = (img.getAttribute('src') || '').split('/').pop().replace(/\.\w+(\?.*)?$/, '');
    var p = P[key]; if (!p || shot.classList.contains('cv')) return;
    shot.classList.add('cv');
    shot.style.setProperty('--p2', p.p2); shot.style.setProperty('--p3', p.p3); shot.style.setProperty('--acc', p.acc);
    var t = el('span', 'cv-text');
    t.appendChild(el('span', 'cv-tag', esc(p.cat)));
    t.appendChild(el('span', 'cv-title', esc(p.t1) + '<em>' + esc(p.t2) + '</em>'));
    t.appendChild(el('span', 'cv-sub', esc(p.sub)));
    shot.insertBefore(t, shot.firstChild);
    shot.appendChild(el('span', 'cv-foot', '<b>dv</b>dvphnc.github.io'));
  });
})();
