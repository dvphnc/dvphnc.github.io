/* Ask-dvphnc chat (Joana, 15 Dec 2026). A small chat panel that answers questions about Joana from this site's
   own content. Today it runs fully in the browser: each question is matched against the answers below (no AI
   service, no keys, nothing sent anywhere), so it can't make things up. Keep every answer to what the site and
   its credential pages say; update this file when a project, event or certification changes.

   AI later: set ENDPOINT to a server you control (for example a Cloudflare Worker that holds an Anthropic API key
   and calls Claude with this site's content as its context). The panel then POSTs
   { messages: [{ role: 'user' | 'assistant', content: '...' }] } and shows the reply ({ reply: '...' } as plain
   text). If the call fails, it falls back to the answers below. Never put an API key in this file. */
(function () {
  var ENDPOINT = '';

  var MAIL = 'dvphnc@gmail.com';
  function a(href, text, ext) { return '<a class="tl" href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + text + (ext ? ' ↗' : '') + '</a>'; }

  // Each answer: keywords (lower case; longer phrases count more) → html + follow-up suggestions.
  var KB = [
    { id: 'hello', k: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'kumusta', 'yo'],
      html: 'Hi! I can tell you about Joana’s projects, events, certifications, skills and how to reach her. What would you like to know?',
      next: ['Who is Joana?', 'Is she open to internships?', 'Show her projects'] },
    { id: 'about', w: 0.5, k: ['who', 'about', 'joana', 'yourself', 'introduce', 'background', 'dvphnc'],
      html: 'Joana Daphne Sy is an AI &amp; data science trainee at U-Tokyo GCI World and a senior BS Information Technology student at New Era University. She cleans, explores and models data in Python, builds on Laravel and the cloud, keeps a security notebook on the side, and leads teams that ship on time.',
      next: ['What did she win?', 'Show her projects', 'What is GCI World?'] },
    { id: 'hire', k: ['intern', 'internship', 'ojt', 'hire', 'hiring', 'available', 'availability', 'open to', 'job', 'work with', 'recruit', 'opportunity', 'freelance'],
      html: 'Yes, Joana is open to internships. She’s also happy to help with AI, automation or web app projects, and to attend or speak at AI conferences and student summits. The fastest way to reach her is email: ' + a('mailto:' + MAIL, MAIL) + ', or the form in the ' + a('/index.html#contact', 'contact section') + '.',
      next: ['Can I see her resume?', 'What are her skills?', 'Where is she based?'] },
    { id: 'contact', k: ['contact', 'email', 'reach', 'message', 'talk', 'get in touch', 'linkedin', 'mail', 'connect'],
      html: 'Email ' + a('mailto:' + MAIL, MAIL) + ' or use the form in the ' + a('/index.html#contact', 'contact section') + '. She’s also on ' + a('https://linkedin.com/in/dvphnc', 'LinkedIn', true) + ' and ' + a('https://github.com/dvphnc', 'GitHub', true) + '.',
      next: ['Can I see her resume?', 'Where is she based?'] },
    { id: 'resume', k: ['resume', 'cv', 'curriculum vitae'],
      html: 'Here’s her resume (PDF): ' + a('/assets/Joana-Daphne-Sy-Resume.pdf', 'open the resume', true) + '.',
      next: ['How do I contact her?', 'Show her projects'] },
    { id: 'where', k: ['where', 'based', 'location', 'located', 'live', 'city', 'timezone', 'time zone', 'gmt', 'philippines', 'quezon'],
      html: 'She’s based in Quezon City, Philippines (GMT+8).',
      next: ['Is she open to internships?', 'How do I contact her?'] },

    { id: 'projects', k: ['project', 'projects', 'portfolio', 'built', 'build', 'made', 'work', 'apps', 'app', 'systems'],
      html: 'Her top projects:<ul><li><b>Barangay Management System</b>: scrum master and full-stack; she led the team across 2,500+ commits.</li><li><b>SmartCare+</b>: project manager on a clinic patient system.</li><li><b>HIRELY</b>: scrum master and UI/UX on a hiring platform.</li><li><b>MailDrop</b>: a solo-built email tool.</li><li><b>Travia Journal</b>: a travel blog she built and runs.</li></ul>There are 7 in all, including SyberVault and the NEU Information System: ' + a('/projects.html', 'all projects') + '.',
      next: ['Tell me about the Barangay system', 'Tell me about SmartCare+', 'What is SyberVault?'] },
    { id: 'barangay', k: ['barangay', 'bms', 'blotter', 'permits', 'new era barangay'], w: 3,
      html: '<b>Barangay Management System</b> (2026): resident records, blotter cases, document requests and business permits for Barangay New Era in one system, with a portal for residents. Joana was scrum master and a full-stack developer, and led the team across 2,500+ commits. Built with Laravel 12, PHP 8.2 and MySQL. ' + a('/projects/barangay-management-system.html', 'Case study') + '.',
      next: ['Tell me about SmartCare+', 'Show her projects'] },
    { id: 'smartcare', k: ['smartcare', 'smart care', 'clinic', 'patient'], w: 3,
      html: '<b>SmartCare+</b> (2025): a clinic patient system. Joana was project manager: she kept the team’s sprints on track and bridged developers and stakeholders. Built with React, TypeScript and Supabase. ' + a('/projects/smartcare.html', 'Case study') + '.',
      next: ['Tell me about HIRELY', 'Show her projects'] },
    { id: 'hirely', k: ['hirely', 'hiring platform', 'recruiters', 'applicants'], w: 3,
      html: '<b>HIRELY</b> (2025): a hiring platform that simplifies how applicants and recruiters move through the process. Joana was scrum master and UI/UX designer. Built with Laravel, PHP and MySQL. ' + a('/projects/hirely.html', 'Case study') + '.',
      next: ['Tell me about MailDrop', 'Show her projects'] },
    { id: 'maildrop', k: ['maildrop', 'mail drop', 'email tool'], w: 3,
      html: '<b>MailDrop</b> (2026): an email tool that handles sending and routing end to end, which Joana built solo from scratch. Built with Laravel 11, Vue 3 and Inertia.js, with PayPal and Resend. ' + a('/projects/maildrop.html', 'Case study') + '.',
      next: ['Tell me about Travia Journal', 'Show her projects'] },
    { id: 'travia', k: ['travia', 'travel', 'blog', 'journal'], w: 3,
      html: '<b>Travia Journal</b> (2026): a travel blog Joana built and runs, from content model to deployment, with Next.js on Vercel. ' + a('/projects/travia-journal.html', 'Case study') + '.',
      next: ['What is SyberVault?', 'Show her projects'] },
    { id: 'sybervault', k: ['sybervault', 'syber vault', 'security notes', 'notes', 'cybersecurity notes'], w: 3,
      html: '<b>SyberVault</b> (2026): a standalone site of the 12 security notes Joana wrote while studying cybersecurity, from injection flaws to encryption. ' + a('https://dvphnc.github.io/sybervault/', 'Visit SyberVault', true) + '.',
      next: ['What certifications does she have?', 'Show her projects'] },
    { id: 'neu', k: ['neu information', 'information system', 'student records', 'employee records'], w: 3,
      html: '<b>NEU Information System</b> (2026): a school information system for employee and student records, with a dashboard for admins. A solo build in Laravel. ' + a('/projects/neu-information-system.html', 'Case study') + '.',
      next: ['Show her projects', 'What are her skills?'] },

    { id: 'skills', k: ['skill', 'skills', 'stack', 'tech', 'technologies', 'languages', 'tools', 'know', 'python', 'laravel', 'react', 'php', 'javascript', 'framework', 'frameworks', 'programming'],
      html: '<ul><li><b>Frontend:</b> HTML, CSS, JavaScript, TypeScript, Vue, React, Next.js</li><li><b>Backend &amp; data:</b> Python, Laravel, PHP, Node.js, MySQL, SQLite, Supabase</li><li><b>Cloud &amp; deploy:</b> Oracle Cloud, Docker, Vercel</li><li><b>Tools:</b> Git, GitHub, VS Code, Canva</li><li><b>Learning:</b> NumPy, Pandas, Matplotlib (GCI World)</li></ul>',
      next: ['What is GCI World?', 'Show her projects'] },
    { id: 'ai', k: ['ai', 'data science', 'machine learning', 'ml', 'gci', 'tokyo', 'u-tokyo', 'utokyo', 'matsuo', 'trainee', 'data', 'numpy', 'pandas'],
      html: 'Since September 2026 Joana has been an AI &amp; Data Science Trainee in <b>GCI World 2026</b>, a 3-month program by the Matsuo-Iwasawa Laboratory at The University of Tokyo. She builds end-to-end data workflows in Python (NumPy, Pandas, Matplotlib), trains and evaluates supervised and unsupervised models, and is working on a final business data project. ' + a('/experience.html', 'Full experience') + '.',
      next: ['What did she win?', 'What certifications does she have?'] },
    { id: 'award', k: ['win', 'won', 'winner', 'award', 'awards', 'challenge', 'vision', 'aivf', 'achievement', 'achievements', 'prize'], w: 2,
      html: 'Joana won the <b>AI Vision Challenge</b> at AI Vision Forum Manila 2026 (October 2026, Shangri-La The Fort, BGC), a forum of AI builders and cloud leaders. ' + a('/events/aivf-manila-2026.html', 'Read the story') + '.',
      next: ['What events has she attended?', 'What is GCI World?'] },
    { id: 'events', k: ['event', 'events', 'conference', 'conferences', 'summit', 'summits', 'forum', 'seminar', 'seminars', 'workshop', 'attended', 'talks'],
      html: '8 events and summits so far. The latest:<ul><li><b>IGNITE X 2026</b>: TechShake’s innovation conference at Philippine Startup Week (Nov 2026)</li><li><b>AI Vision Forum Manila 2026</b>: she won the AI Vision Challenge (Oct 2026)</li><li><b>ASEAN Campus Connect &amp; Youth Leadership Summit</b>: 300 student leaders from 53 schools, hosted by CHED NCR (Sep 2026)</li></ul>' + a('/events.html', 'All events') + '.',
      next: ['What did she win?', 'Tell me about IGNITE X'] },
    { id: 'ignite', k: ['ignite', 'techshake', 'startup week', 'phsw', 'startup'], w: 3,
      html: '<b>IGNITE X 2026</b> (November 2026): TechShake’s 10th innovation conference at Philippine Startup Week, at the Quezon City MICE Center, with founder pitches and local startups. ' + a('/events/ignite-x-2026.html', 'Read the story') + '.',
      next: ['What events has she attended?', 'What did she win?'] },
    { id: 'asean', k: ['asean', 'ched', 'campus connect', 'youth leadership'], w: 3,
      html: '<b>ASEAN Campus Connect &amp; Youth Leadership Summit</b> (September 2026, U.P. Town Center): 300 student leaders from 53 schools on listening-first leadership, hosted by CHED NCR. ' + a('/events/asean-youth-summit-2026.html', 'Read the story') + '.',
      next: ['What events has she attended?', 'Tell me about her leadership'] },
    { id: 'certs', k: ['certification', 'certifications', 'certified', 'certificate', 'certificates', 'cert', 'certs', 'oracle', 'oci', 'isc2', 'gemini', 'credential', 'credentials', 'training', 'trainings', 'cybersecurity', 'course', 'courses'],
      html: '<b>4 certifications:</b> OCI AI Foundations Associate, OCI Foundations Associate and OCI Data Foundations Associate (Oracle, valid to Dec 2026), and Gemini Certified University Student (Google for Education).<br><b>5 trainings:</b> ISC2 Certified in Cybersecurity (CC) Official Training, Adobe’s Generative AI for Creatives, IBM’s SQL and Relational Databases 101, Vjal Institute’s AI Empowerment for Communities, and DICT’s AI Prompts 101. ' + a('/certifications.html', 'Verify them') + '.',
      next: ['What are her skills?', 'What is GCI World?'] },
    { id: 'education', k: ['school', 'study', 'studies', 'student', 'university', 'college', 'education', 'degree', 'course she takes', 'new era', 'bsit', 'information technology', 'deans', 'lister'],
      html: 'Joana is a senior in BS Information Technology at New Era University and a President’s Lister. She is also an AI &amp; data science trainee at U-Tokyo GCI World.',
      next: ['Tell me about her leadership', 'Show her projects'] },
    { id: 'lead', k: ['lead', 'leader', 'leadership', 'president', 'youth forum', 'organization', 'secretary', 'scrum', 'manager', 'team'],
      html: 'She led the <b>Youth Forum Organization</b> at New Era University: Executive Secretary (2021-22), then President (2022-23), running operations for 10 academic organizations, campus events and youth summits. On team projects she has been scrum master (Barangay Management System, HIRELY) and project manager (SmartCare+). ' + a('/experience.html', 'Full experience') + '.',
      next: ['Show her projects', 'What events has she attended?'] },
    { id: 'thanks', k: ['thanks', 'thank you', 'ty', 'salamat', 'great', 'cool', 'nice', 'awesome', 'bye'],
      html: 'You’re welcome! If you’d like to reach Joana, email ' + a('mailto:' + MAIL, MAIL) + '.',
      next: ['Is she open to internships?', 'Show her projects'] }
  ];
  var FALLBACK = { html: 'I can only answer from what’s on this site, and I don’t have that one. Try a topic below, or ask Joana directly at ' + a('mailto:' + MAIL, MAIL) + '.',
    next: ['Who is Joana?', 'Show her projects', 'Is she open to internships?', 'How do I contact her?'] };

  function norm(s) { return ' ' + s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+\- ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function match(q) {
    var t = norm(q), best = null, bestScore = 0;
    KB.forEach(function (it) {
      var sc = 0;
      it.k.forEach(function (k) { if (t.indexOf(' ' + k + ' ') !== -1 || (k.length > 4 && t.indexOf(k) !== -1)) sc += (k.split(' ').length > 1 ? 2 : 1) * (it.w || 1); });
      if (sc > bestScore) { bestScore = sc; best = it; }
    });
    return best || FALLBACK;
  }

  // ── UI ──
  var root = document.createElement('div');
  root.className = 'chat';
  root.innerHTML =
    '<button class="chat-fab" type="button" aria-expanded="false" aria-controls="chat-panel">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/></svg>' +
      '<span>ask about joana</span></button>' +
    '<section class="chat-panel" id="chat-panel" role="dialog" aria-label="Ask about Joana" hidden>' +
      '<header class="chat-head"><div><p class="chat-title">ask about joana</p><p class="chat-sub">answers come from this site</p></div>' +
        '<button class="chat-x" type="button" aria-label="Close chat">×</button></header>' +
      '<div class="chat-log" role="log" aria-live="polite"></div>' +
      '<div class="chat-chips"></div>' +
      '<form class="chat-form"><label class="sr-only" for="chat-q">Your question</label>' +
        '<input id="chat-q" type="text" autocomplete="off" maxlength="300" placeholder="Ask about projects, events, skills…"/>' +
        '<button type="submit" aria-label="Send">→</button></form>' +
    '</section>';
  document.body.appendChild(root);

  var fab = root.querySelector('.chat-fab'), panel = root.querySelector('.chat-panel'), log = root.querySelector('.chat-log'),
      chips = root.querySelector('.chat-chips'), form = root.querySelector('.chat-form'), input = root.querySelector('#chat-q'),
      history = [], started = false, busy = false;

  function add(role, html) {
    var m = document.createElement('div');
    m.className = 'chat-msg ' + (role === 'user' ? 'is-user' : 'is-bot');
    if (role === 'user') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
    return m;
  }
  function setChips(list) {
    chips.innerHTML = '';
    (list || []).forEach(function (q) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chat-chip'; b.textContent = q;
      b.addEventListener('click', function () { ask(q); });
      chips.appendChild(b);
    });
  }
  function textOf(html) { var d = document.createElement('div'); d.innerHTML = html; return d.textContent; }

  function ask(q) {
    q = q.trim(); if (!q || busy) return;
    add('user', q); history.push({ role: 'user', content: q }); input.value = '';
    var local = match(q);
    if (!ENDPOINT) { reply(local.html, local.next); return; }
    busy = true; var wait = add('bot', '<span class="chat-typing">thinking…</span>'); setChips([]);
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-12) }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { wait.remove(); if (!d || !d.reply) throw new Error('empty'); var esc = document.createElement('div'); esc.textContent = d.reply; reply(esc.innerHTML.replace(/\n/g, '<br>'), local.next); })
      .catch(function () { if (wait.parentNode) wait.remove(); reply(local.html, local.next); })
      .then(function () { busy = false; });
  }
  function reply(html, next) {
    add('bot', html); history.push({ role: 'assistant', content: textOf(html) }); setChips(next);
  }

  function open() {
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); root.classList.add('is-open');
    if (!started) { started = true; reply('Hi! I’m a quick guide to Joana’s portfolio. Ask about her projects, events, certifications or skills, or pick a question below.', ['Who is Joana?', 'Show her projects', 'What did she win?', 'Is she open to internships?']); }
    setTimeout(function () { input.focus({ preventScroll: true }); }, 30);
  }
  function close() { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); root.classList.remove('is-open'); fab.focus({ preventScroll: true }); }
  fab.addEventListener('click', function () { panel.hidden ? open() : close(); });
  root.querySelector('.chat-x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
})();
