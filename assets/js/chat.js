/* Ask-dvphnc chat (Joana, 15 Dec 2026). A small chat panel that answers questions about Daphne (Joana Daphne Sy; she goes by Daphne) from this site's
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
      html: 'Hi! I can tell you about Daphne’s projects, events, certifications, skills and how to reach her. What would you like to know?',
      next: ['Who is Daphne?', 'Is she open to internships?', 'Show her projects'] },
    { id: 'syd', k: ['syd', 'you', 'bot', 'chatbot', 'are you', 'your name', 'who are you', 'what are you'], w: 0.6,
      html: 'I’m <b>Syd</b>, a small guide to Daphne’s portfolio. I answer from what’s written on this site, so I won’t make things up; for anything else, email Daphne at ' + a('mailto:' + MAIL, MAIL) + '.',
      next: ['Who is Daphne?', 'Show her projects'] },
    { id: 'about', w: 0.5, k: ['who', 'about', 'joana', 'daphne', 'yourself', 'introduce', 'background', 'dvphnc', 'what does she do', 'does she do', 'occupation', 'profession'],
      html: 'Joana Daphne Sy (she goes by Daphne) is an AI &amp; data science trainee at U-Tokyo GCI World and a senior BS Information Technology student at New Era University. She cleans, explores and models data in Python, builds on Laravel and the cloud, keeps a security notebook on the side, and leads teams that ship on time.',
      next: ['What did she win?', 'Show her projects', 'What is GCI World?'] },
    { id: 'hire', k: ['intern', 'internship', 'ojt', 'hire', 'hiring', 'available', 'availability', 'open to', 'job', 'work with', 'recruit', 'opportunity', 'freelance'],
      html: 'Yes, Daphne is open to internships. She’s also happy to help with AI, automation or web app projects, and to attend or speak at AI conferences and student summits. The fastest way to reach her is email: ' + a('mailto:' + MAIL, MAIL) + ', or the form in the ' + a('/index.html#contact', 'contact section') + '.',
      next: ['Can I see her resume?', 'What are her skills?', 'Where is she based?'] },
    { id: 'contact', k: ['contact', 'email', 'reach', 'message', 'talk', 'get in touch', 'linkedin', 'mail', 'connect'],
      html: 'Email ' + a('mailto:' + MAIL, MAIL) + ' or use the form in the ' + a('/index.html#contact', 'contact section') + '. She’s also on ' + a('https://linkedin.com/in/dvphnc', 'LinkedIn', true) + ' and ' + a('https://github.com/dvphnc', 'GitHub', true) + '.',
      next: ['Can I see her resume?', 'Where is she based?'] },
    { id: 'resume', k: ['resume', 'cv', 'curriculum vitae'],
      html: 'Here’s her resume (PDF): ' + a('/assets/Joana-Daphne-Sy-Resume.pdf?v=4', 'open the resume', true) + '.',
      next: ['How do I contact her?', 'Show her projects'] },
    { id: 'where', k: ['where', 'based', 'location', 'located', 'live', 'city', 'timezone', 'time zone', 'gmt', 'philippines', 'quezon'],
      html: 'She’s based in Quezon City, Philippines (GMT+8).',
      next: ['Is she open to internships?', 'How do I contact her?'] },

    { id: 'projects', k: ['project', 'projects', 'portfolio', 'built', 'build', 'made', 'work', 'apps', 'app', 'systems'],
      html: 'Her top projects:<ul><li><b>Barangay Management System</b>: scrum master and full-stack; she led the team across 2,500+ commits.</li><li><b>SmartCare+</b>: project manager on a clinic patient system.</li><li><b>HIRELY</b>: scrum master and UI/UX on a hiring platform.</li><li><b>MailDrop</b>: a solo-built email tool.</li><li><b>Travia Journal</b>: a travel blog she built and runs.</li></ul>There are 7 in all, including SyberVault and the NEU Information System: ' + a('/projects.html', 'all projects') + '.',
      next: ['Tell me about the Barangay system', 'Tell me about SmartCare+', 'What is SyberVault?'] },
    { id: 'barangay', k: ['barangay', 'bms', 'blotter', 'permits', 'new era barangay'], w: 3,
      html: '<b>Barangay Management System</b> (2026): resident records, blotter cases, document requests and business permits for Barangay New Era in one system, with a portal for residents. Daphne was scrum master and a full-stack developer, and led the team across 2,500+ commits. Built with Laravel 12, PHP 8.2 and MySQL. ' + a('/projects/barangay-management-system.html', 'Case study') + '.',
      next: ['Tell me about SmartCare+', 'Show her projects'] },
    { id: 'smartcare', k: ['smartcare', 'smart care', 'clinic', 'patient'], w: 3,
      html: '<b>SmartCare+</b> (2025): a clinic patient system. Daphne was project manager: she kept the team’s sprints on track and bridged developers and stakeholders. Built with React, TypeScript and Supabase. ' + a('/projects/smartcare.html', 'Case study') + '.',
      next: ['Tell me about HIRELY', 'Show her projects'] },
    { id: 'hirely', k: ['hirely', 'hiring platform', 'recruiters', 'applicants'], w: 3,
      html: '<b>HIRELY</b> (2025): a hiring platform that simplifies how applicants and recruiters move through the process. Daphne was scrum master and UI/UX designer. Built with Laravel, PHP and MySQL. ' + a('/projects/hirely.html', 'Case study') + '.',
      next: ['Tell me about MailDrop', 'Show her projects'] },
    { id: 'maildrop', k: ['maildrop', 'mail drop', 'email tool'], w: 3,
      html: '<b>MailDrop</b> (2026): an email tool that handles sending and routing end to end, which Daphne built solo from scratch. Built with Laravel 11, Vue 3 and Inertia.js, with PayPal and Resend. ' + a('/projects/maildrop.html', 'Case study') + '.',
      next: ['Tell me about Travia Journal', 'Show her projects'] },
    { id: 'travia', k: ['travia', 'travel', 'blog', 'journal'], w: 3,
      html: '<b>Travia Journal</b> (2026): a travel blog Daphne built and runs, from content model to deployment, with Next.js on Vercel. ' + a('/projects/travia-journal.html', 'Case study') + '.',
      next: ['What is SyberVault?', 'Show her projects'] },
    { id: 'sybervault', k: ['sybervault', 'syber vault', 'security notes', 'notes', 'cybersecurity notes'], w: 3,
      html: '<b>SyberVault</b> (2026): a standalone site of the 12 security notes Daphne wrote while studying cybersecurity, from injection flaws to encryption. ' + a('https://dvphnc.github.io/sybervault/', 'Visit SyberVault', true) + '.',
      next: ['What certifications does she have?', 'Show her projects'] },
    { id: 'neu', k: ['neu information', 'information system', 'student records', 'employee records'], w: 3,
      html: '<b>NEU Information System</b> (2026): a school information system for employee and student records, with a dashboard for admins. A solo build in Laravel. ' + a('/projects/neu-information-system.html', 'Case study') + '.',
      next: ['Show her projects', 'What are her skills?'] },

    { id: 'skills', k: ['skill', 'skills', 'stack', 'tech', 'technologies', 'languages', 'tools', 'know', 'python', 'laravel', 'react', 'php', 'javascript', 'framework', 'frameworks', 'programming'],
      html: '<ul><li><b>Frontend:</b> HTML, CSS, JavaScript, TypeScript, Vue, React, Next.js</li><li><b>Backend &amp; data:</b> Python, Laravel, PHP, Node.js, MySQL, SQLite, Supabase</li><li><b>Cloud &amp; deploy:</b> Oracle Cloud, Docker, Vercel</li><li><b>Tools:</b> Git, GitHub, VS Code, Canva</li><li><b>Learning:</b> NumPy, Pandas, Matplotlib (GCI World)</li></ul>',
      next: ['What is GCI World?', 'Show her projects'] },
    { id: 'ai', w: 1.2, k: ['ai', 'data science', 'machine learning', 'ml', 'gci', 'tokyo', 'u-tokyo', 'utokyo', 'matsuo', 'trainee', 'data', 'numpy', 'pandas'],
      html: 'Since September 2026 Daphne has been an AI &amp; Data Science Trainee in <b>GCI World 2026</b>, a 3-month program by the Matsuo-Iwasawa Laboratory at The University of Tokyo. She builds end-to-end data workflows in Python (NumPy, Pandas, Matplotlib), trains and evaluates supervised and unsupervised models, and is working on a final business data project. ' + a('/experience.html', 'Full experience') + '.',
      next: ['What did she win?', 'What certifications does she have?'] },
    { id: 'award', k: ['win', 'won', 'winner', 'award', 'awards', 'challenge', 'vision', 'aivf', 'achievement', 'achievements', 'prize'], w: 2,
      html: 'Daphne won the <b>AI Vision Challenge</b> at AI Vision Forum Manila 2026 (October 2026, Shangri-La The Fort, BGC), a forum of AI builders and cloud leaders. ' + a('/events/aivf-manila-2026.html', 'Read the story') + '.',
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
      html: 'Daphne is a senior in BS Information Technology at New Era University and a President’s Lister. She is also an AI &amp; data science trainee at U-Tokyo GCI World.',
      next: ['Tell me about her leadership', 'Show her projects'] },
    { id: 'lead', k: ['lead', 'leader', 'leadership', 'president', 'youth forum', 'organization', 'secretary', 'scrum', 'manager', 'team'],
      html: 'She led the <b>Youth Forum Organization</b> at New Era University: Executive Secretary (2021-22), then President (2022-23), running operations for 10 academic organizations, campus events and youth summits. On team projects she has been scrum master (Barangay Management System, HIRELY) and project manager (SmartCare+). ' + a('/experience.html', 'Full experience') + '.',
      next: ['Show her projects', 'What events has she attended?'] },
    // more answers (Daphne, 17 Dec 2026)
    { id: 'experience', k: ['experience', 'experiences', 'worked', 'work experience', 'roles', 'role', 'positions', 'career', 'history', 'jobs'], w: 1.3,
      html: 'Her experience so far:<ul><li><b>AI &amp; Data Science Trainee</b>, GCI World 2026 at U-Tokyo’s Matsuo-Iwasawa Lab (Sep 2026 to now)</li><li><b>President</b> of the Youth Forum Organization at New Era University (2022-23), after a year as <b>Executive Secretary</b> (2021-22), across 10 academic organizations</li><li>On team projects: <b>project manager</b> on SmartCare+ and <b>scrum master</b> on HIRELY and the Barangay Management System</li></ul>' + a('/experience.html', 'Full experience') + '.',
      next: ['What is GCI World?', 'Tell me about her leadership', 'Show her projects'] },
    { id: 'why', k: ['why hire', 'why should', 'why her', 'strength', 'strengths', 'good at', 'best at', 'stand out', 'what makes her', 'special', 'qualities', 'value'], w: 2,
      html: 'From what’s on this site: she <b>won the AI Vision Challenge</b> (AI Vision Forum Manila 2026), is in U-Tokyo’s <b>GCI World</b> AI &amp; data science program, has <b>4 certifications and 5 trainings</b>, has shipped <b>7 projects</b> (leading teams as scrum master or project manager on three), and ran operations for <b>10 student organizations</b> as Youth Forum president. For anything more, ask her: ' + a('mailto:' + MAIL, MAIL) + '.',
      next: ['Is she open to internships?', 'Can I see her resume?', 'Show her projects'] },
    { id: 'favorite', k: ['favorite', 'favourite', 'proudest', 'proud', 'like most', 'best project', 'fav', 'enjoy', 'love most'], w: 1.5,
      html: 'I can’t speak for her tastes, but two highlights on this site are winning the <b>AI Vision Challenge</b> and leading the <b>Barangay Management System</b> team across 2,500+ commits. Ask Daphne which she likes best: ' + a('mailto:' + MAIL, MAIL) + '.',
      next: ['What did she win?', 'Tell me about the Barangay system'] },
    { id: 'personal', k: ['age', 'old', 'birthday', 'born', 'married', 'single', 'boyfriend', 'girlfriend', 'religion', 'phone', 'number', 'address', 'home address', 'family', 'height'], w: 1.5,
      html: 'I keep personal details private, so I can’t share that. For anything work-related, Daphne’s email is ' + a('mailto:' + MAIL, MAIL) + '.',
      next: ['Who is Daphne?', 'Is she open to internships?'] },
    { id: 'rate', k: ['salary', 'rate', 'rates', 'price', 'pricing', 'cost', 'charge', 'fee', 'fees', 'pay', 'budget', 'paid', 'allowance'], w: 1.5,
      html: 'That depends on the role or project, so it’s best to ask Daphne directly: ' + a('mailto:' + MAIL, MAIL) + ' or the form in the ' + a('/index.html#contact', 'contact section') + '. Include what you need and a rough timeline.',
      next: ['Is she open to internships?', 'What are her skills?'] },
    { id: 'code', k: ['github', 'repo', 'repos', 'repository', 'source code', 'code', 'open source'], w: 1.2,
      html: 'Her code is on ' + a('https://github.com/dvphnc', 'GitHub', true) + '. Most project pages also link to their repository: ' + a('/projects.html', 'all projects') + '.',
      next: ['Show her projects', 'What are her skills?'] },
    { id: 'site', k: ['this site', 'this website', 'this portfolio', 'website built', 'site built', 'made this', 'built this', 'how was this'], w: 2,
      html: 'This portfolio is plain HTML, CSS and JavaScript on GitHub Pages, with no framework. The globe uses three.js, and I’m drawn in pixels right in the page.',
      next: ['What are her skills?', 'Who are you?'] },
    { id: 'thanks', k: ['thanks', 'thank you', 'ty', 'salamat', 'great', 'cool', 'nice', 'awesome', 'bye'],
      html: 'You’re welcome! If you’d like to reach Daphne, email ' + a('mailto:' + MAIL, MAIL) + '.',
      next: ['Is she open to internships?', 'Show her projects'] }
  ];
  var FALLBACK = { html: 'I can only answer from what’s on this site, and I don’t have that one. Try a topic below, or ask Daphne directly at ' + a('mailto:' + MAIL, MAIL) + '.',
    next: ['Who is Daphne?', 'Show her projects', 'Is she open to internships?', 'How do I contact her?'] };

  function norm(s) { return ' ' + s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+\- ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  // typos (Daphne, 17 Dec 2026): a word one letter off (two for long words) still counts, a little less
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      var c = [i];
      for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[b.length];
  }
  function score(it, t, words) {
    var sc = 0;
    it.k.forEach(function (k) {
      var multi = k.indexOf(' ') !== -1;
      if (t.indexOf(' ' + k + ' ') !== -1 || (k.length > 4 && t.indexOf(k) !== -1)) { sc += (multi ? 2 : 1) * (it.w || 1); return; }
      if (multi || k.length < 4) return;
      var lim = k.length >= 7 ? 2 : 1;
      for (var i = 0; i < words.length; i++) if (words[i].length >= 4 && near(words[i], k) <= lim) { sc += 0.7 * (it.w || 1); return; }
    });
    return sc;
  }
  var BY = {}; KB.forEach(function (it) { BY[it.id] = it; });
  var PROJECT = { barangay: 1, smartcare: 1, hirely: 1, maildrop: 1, travia: 1, sybervault: 1, neu: 1 };
  // "tell me more": what to show after each topic (otherwise the topic's first suggestion)
  var MORE = { about: 'experience', hire: 'why', projects: 'sybervault', events: 'asean', award: 'events', ai: 'skills', skills: 'code', certs: 'skills', education: 'lead', lead: 'experience', experience: 'why', why: 'projects', contact: 'resume' };
  var lastId = null;
  function match(q) {
    var t = norm(q), words = t.trim().split(' '), best = null, bestScore = 0;
    // follow-ups: "tell me more", "what else", "go on"…
    if (lastId && /^ (more|tell me more|more please|what else|anything else|go on|continue|and|and then|elaborate|explain more|more details|details|ok and|then) $/.test(t.replace(/ about (it|that|this|her) /, ' '))) {
      var nx = BY[MORE[lastId]] || (BY[lastId] && BY[lastId].next && match1(BY[lastId].next[0]));
      if (nx) { lastId = nx.id; return nx; }
    }
    KB.forEach(function (it) { var sc = score(it, t, words); if (sc > bestScore) { bestScore = sc; best = it; } });
    // "what's it built with?" / "link to that?" right after a project: answer about that project
    if (lastId && PROJECT[lastId] && / (it|its|that|this) /.test(t) && (!best || bestScore < 2 || best.id === 'skills' || best.id === 'projects' || best.id === 'code')) return brief(BY[lastId], t);
    if (best) lastId = best.id;
    return best || FALLBACK;
  }
  // a short reply about the project just discussed: its tech, or its link (Daphne, 17 Dec 2026)
  function brief(it, t) {
    var name = (it.html.match(/<b>([^<]+)<\/b>/) || [])[1] || 'It', link = (it.html.match(/<a [^>]*>[^<]*<\/a>\.?/) || [''])[0];
    var tech = (it.html.match(/Built with .*?\.(?=\s|<|$)/) || it.html.match(/with Next\.js.*?\.(?=\s|<|$)/) || [''])[0].replace(/^Built with /, '').replace(/^with /, '');
    var wantsLink = / (link|url|site|visit|see it|open|page|case study|demo) /.test(t);
    var html = wantsLink && link ? 'Here you go: ' + link : tech ? name + ' is built with ' + tech + ' ' + link : it.html;
    return { id: it.id, html: html, next: it.next };
  }
  function match1(q) { var t = norm(q), words = t.trim().split(' '), b = null, s = 0; KB.forEach(function (it) { var sc = score(it, t, words); if (sc > s) { s = sc; b = it; } }); return b; }

  // ── Syd, the mascot: a seed with a sprout, drawn as a flat pixel critter. On first show the blocks drop in row
  // by row from the bottom up like Tetris pieces stacking, with the boot screen's white landing flash; then Syd
  // floats, blinks and sways its sprout. ──
  // Flat pixel critter (Daphne, 16 Dec 2026): one solid colour, square eyes, arm nubs and four little legs, in a
  // seed shape with a sprout. B body, A arm, K/J the two leg pairs (they take turns while walking), G leaf, S stem.
  var SYD_MAP = [
    '....GG.GG....',
    '.....GSG.....',
    '......S......',
    '......B......',
    '.....BBB.....',
    '....BBBBB....',
    '...BBBBBBB...',
    '..BBBBBBBBB..',
    '.BBBBBBBBBBB.',
    '.BBBBBBBBBBB.',
    'ABBBBBBBBBBBA',
    '.BBBBBBBBBBB.',
    '.BBBBBBBBBBB.',
    '..K.J...K.J..',
    '..K.J...K.J..'
  ];  // the real fills live in site.css so they swap with light and dark mode; these are only a no-CSS fallback
  var SYD_FILL = { G: '#4fd98e', S: '#2fae6a', B: '#4d9fff', A: '#4d9fff', K: '#4d9fff', J: '#4d9fff' };
  // Syd's faces, in half-block pixels over body rows 7 to 10 (18 x 8). "smile" is the plain pair of square eyes.
  var FACES = {
    smile: ['', '', '....##......##....', '....##......##....', '....##......##....', '....##......##....', '', ''],
    blink: ['', '', '', '', '...####....####...', '', '', ''],
    wink:  ['', '', '....##............', '....##......##....', '....##.....#..#...', '....##............', '', ''],
    happy: ['', '', '', '....##......##....', '...#..#....#..#...', '', '', ''],
    wow:   ['', '...###......###...', '...###......###...', '...###......###...', '', '........##........', '........##........', ''],
    // more moods (Daphne, 17 Dec 2026)
    laugh: ['', '', '....##......##....', '...#..#....#..#...', '', '......######......', '.......####.......', ''],
    cool:  ['', '', '..##############..', '...####....####...', '....##......##....', '', '.........###......', ''],
    star:  ['', '....#........#....', '...###......###...', '....#........#....', '', '.......####.......', '', ''],
    sad:   ['', '', '....##......##....', '....##......##....', '', '.......####.......', '......#....#......', ''],
    angry: ['', '...##........##...', '.....#......#.....', '....##......##....', '....##......##....', '', '.......####.......', ''],
    sleepy: ['..............###.', '...............#..', '..............###.', '', '...###......###...', '', '........##........', ''],
    side:  ['', '', '......##......##..', '......##......##..', '......##......##..', '......##......##..', '', ''],
    love:  ['', '', '...#.#......#.#...', '...###......###...', '....#........#....', '', '', ''],
    think: ['', '.....##......##...', '.....##......##...', '', '', '', '.......###........', ''],
    dizzy: ['', '', '...#.#......#.#...', '....#........#....', '...#.#......#.#...', '', '', '']
  };  var SYD_U = 9, SYD_N = SYD_MAP.length, FACE_X = 2 * SYD_U, FACE_Y = 7 * SYD_U, HALF = SYD_U / 2;
  function syd(p) {
    var w = SYD_MAP[0].length * SYD_U, h = SYD_N * SYD_U, out = '';
    SYD_MAP.forEach(function (row, r) {
      for (var c = 0; c < row.length; c++) {
        var k = row[c]; if (k === '.') continue;
        // depth (Daphne, 17 Dec 2026): body blocks on the top and left edges catch the light (lit), those on the
        // right and bottom edges sit in shade (shade); the first leaf block gets a shine
        var tone = '';
        if (k === 'B') {
          var up = r > 0 && SYD_MAP[r - 1][c] === 'B', down = r < SYD_N - 1 && SYD_MAP[r + 1][c] === 'B';
          var lft = row[c - 1] === 'B' || row[c - 1] === 'A', rgt = row[c + 1] === 'B' || row[c + 1] === 'A';
          if (!rgt || !down) tone = ' syd-shade'; else if (!up || !lft) tone = ' syd-lit';
        } else if (k === 'G' && r === 0 && row.indexOf('G') === c) tone = ' syd-shine';
        // blocks overlap a hair so the flat body has no seams
        out += '<rect class="syd-c syd-' + k + tone + '" style="--r:' + r + ';--c:' + c + ';--rb:' + (SYD_N - 1 - r) + '" x="' + (c * SYD_U) + '" y="' + (r * SYD_U) +
          '" width="' + (SYD_U + .4) + '" height="' + (SYD_U + .4) + '" fill="' + SYD_FILL[k] + '"/>';
      }
    });
    var face = '';
    Object.keys(FACES).forEach(function (n) {
      var g = '';
      FACES[n].forEach(function (row, r) { for (var c = 0; c < row.length; c++) if (row[c] === '#') g += '<rect class="syd-px" x="' + (FACE_X + c * HALF) + '" y="' + (FACE_Y + r * HALF) + '" width="' + (HALF + .3) + '" height="' + (HALF + .3) + '" fill="#001a5e"/>'; });
      face += '<g class="syd-f' + (n === 'smile' ? ' is-on' : '') + '" data-f="' + n + '">' + g + '</g>';
    });
    return '<svg class="syd" data-v="' + p + '" viewBox="-4 -6 ' + (w + 8) + ' ' + (h + 22) + '" aria-hidden="true" focusable="false">' +
      '<ellipse class="syd-shadow" cx="' + (w / 2) + '" cy="' + (h + 9) + '" rx="' + (w * .32) + '" ry="3.4" fill="#001a5e" opacity=".2"/>' +
      '<g class="syd-body">' + out + '<g class="syd-face">' + face + '</g></g></svg>';
  }

  // ── UI ──
  var root = document.createElement('div');
  root.className = 'chat';
  root.innerHTML =
    '<button class="chat-fab" type="button" aria-expanded="false" aria-controls="chat-panel" aria-label="Chat with Syd, Daphne’s portfolio guide">' +
      '<span class="chat-hint" aria-hidden="true">hi, I’m <b>Syd</b></span>' + syd('sydf') + '</button>' +
    '<section class="chat-panel" id="chat-panel" role="dialog" aria-label="Chat with Syd" hidden>' +
      '<header class="chat-head"><div class="chat-who"><span class="chat-ava">' + syd('sydh') + '</span><div><p class="chat-title">syd</p><p class="chat-sub">daphne’s portfolio guide</p></div></div>' +
        '<button class="chat-x" type="button" aria-label="Close chat">×</button></header>' +
      '<div class="chat-log" role="log" aria-live="polite"></div>' +
      '<div class="chat-chips"></div>' +
      '<form class="chat-form"><label class="sr-only" for="chat-q">Your question</label>' +
        '<input id="chat-q" type="text" autocomplete="off" maxlength="300" placeholder="Ask about projects, events, skills…"/>' +
        '<button type="submit" aria-label="Send">→</button></form>' +
    '</section>';
  document.body.appendChild(root);

  // Syd's blocks drop in once: after the boot screen on the homepage, shortly after load elsewhere
  var fabSyd = root.querySelector('.chat-fab .syd');
  fabSyd.classList.add('is-wait');
  function buildSyd() { fabSyd.classList.remove('is-wait'); fabSyd.classList.add('is-build'); setTimeout(function () { fabSyd.classList.remove('is-build'); fabSyd.classList.add('is-built'); }, 2600); }
  // Syd's moods: one face at a time on the visor. mood() shows a face for a while, then Syd goes back to smiling;
  // it blinks now and then while it's just smiling.
  function showFace(svg, n) {
    if (!svg) return;
    svg.querySelectorAll('.syd-f').forEach(function (g) { g.classList.toggle('is-on', g.getAttribute('data-f') === n); });
    svg.setAttribute('data-face', n);
  }
  var moodT = null, held = null;
  function mood(n, ms) {
    clearTimeout(moodT); showFace(fabSyd, n);
    if (ms) moodT = setTimeout(function () { showFace(fabSyd, held || 'smile'); }, ms);
  }
  function hold(n) { held = n; clearTimeout(moodT); showFace(fabSyd, n || 'smile'); }
  (function blinkLoop() {
    setTimeout(function () {
      if (fabSyd.getAttribute('data-face') === 'smile' || !fabSyd.getAttribute('data-face')) { showFace(fabSyd, 'blink'); setTimeout(function () { if (fabSyd.getAttribute('data-face') === 'blink') showFace(fabSyd, 'smile'); }, 150); }
      if (Math.random() < 0.15 && fabSyd.getAttribute('data-face') === 'smile') mood('wink', 1200);
      blinkLoop();
    }, 3500 + Math.random() * 3000);
  })();
  // Syd's emotions (Daphne, 17 Dec 2026): every 8 to 15 seconds, while it's just smiling, Syd shows a different
  // feeling for a couple of seconds; it gets sleepy when nobody has moved for 40 seconds and wakes up surprised.
  var MOODS = ['happy', 'laugh', 'wink', 'love', 'cool', 'star', 'side', 'wow', 'sad', 'angry'];
  (function moodLoop() {
    setTimeout(function () {
      if (fabSyd.classList.contains('is-built') && !held && fabSyd.getAttribute('data-face') === 'smile' && !root.classList.contains('is-open')) mood(MOODS[Math.floor(Math.random() * MOODS.length)], 2200);
      moodLoop();
    }, 8000 + Math.random() * 7000);
  })();
  var idleT = null, asleep = false;
  function stir() {
    if (asleep) { asleep = false; hold(null); mood('wow', 900); }
    clearTimeout(idleT);
    idleT = setTimeout(function () { if (!held && !root.classList.contains('is-open')) { asleep = true; hold('sleepy'); } }, 40000);
  }
  ['scroll', 'mousemove', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, stir, { passive: true }); });
  stir();  // phones: Syd slides out of the way while the page scrolls down (so it never sits on a link you're reaching
  // for) and comes back on scroll up or once scrolling stops
  var lastY = window.scrollY, hideT = null, phone = window.matchMedia('(max-width: 640px)');
  window.addEventListener('scroll', function () {
    if (!phone.matches || root.classList.contains('is-open')) return;
    var y = window.scrollY;
    if (y > lastY + 4) root.classList.add('is-tucked'); else if (y < lastY - 4) root.classList.remove('is-tucked');
    lastY = y;
    clearTimeout(hideT); hideT = setTimeout(function () { root.classList.remove('is-tucked'); }, 1200);
  }, { passive: true });
  var bootEl = document.getElementById('boot-screen');
  if (bootEl && !bootEl.classList.contains('fade-out') && !bootEl.hidden && getComputedStyle(bootEl).display !== 'none') {
    document.addEventListener('bootDone', function () { setTimeout(buildSyd, 500); }, { once: true });
    setTimeout(function () { if (fabSyd.classList.contains('is-wait')) buildSyd(); }, 15000); // safety net
  } else setTimeout(buildSyd, 500);

  var fab = root.querySelector('.chat-fab'), panel = root.querySelector('.chat-panel'), log = root.querySelector('.chat-log'),
      chips = root.querySelector('.chat-chips'), form = root.querySelector('.chat-form'), input = root.querySelector('#chat-q'),
      history = [], started = false, busy = false;

  function add(role, html, after) {
    var m = document.createElement('div');
    m.className = 'chat-msg ' + (role === 'user' ? 'is-user' : 'is-bot');
    if (role === 'user') m.textContent = html; else m.innerHTML = html;
    if (after && after.parentNode === log && after.nextSibling) log.insertBefore(m, after.nextSibling); else log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function setChips(list) {
    chips.innerHTML = '';
    (list || []).forEach(function (q) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chat-chip'; b.textContent = q;
      b.addEventListener('click', function () { ask(q); });
      chips.appendChild(b);
    });
    log.scrollTop = log.scrollHeight; // the chips take room from the log, so keep the newest answer in view
  }
  function textOf(html) { var d = document.createElement('div'); d.innerHTML = html; return d.textContent; }

  // Syd "thinks" (three bouncing dots), then types the answer out. Tapping a bubble that is still typing shows
  // all of it at once. Under reduced motion answers appear right away.
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ava = root.querySelector('.chat-ava .syd');
  function thinking(after) {
    var m = add('bot', '<span class="chat-dots" aria-label="Syd is typing"><i></i><i></i><i></i></span>', after);
    m.classList.add('is-thinking'); if (ava) { ava.classList.add('is-thinking'); showFace(ava, 'think'); }
    return m;
  }
  function typeOut(m, html, done) {
    m.classList.remove('is-thinking'); if (ava) { ava.classList.remove('is-thinking'); showFace(ava, Math.random() < 0.3 ? 'wink' : 'happy'); setTimeout(function () { showFace(ava, 'smile'); }, 1600); }
    m.innerHTML = html;
    if (still.matches) { done(); return; }
    var w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT), nodes = [], full = [], total = 0, n;
    while ((n = w.nextNode())) { nodes.push(n); full.push(n.nodeValue); total += n.nodeValue.length; n.nodeValue = ''; }
    // hide links and list bullets until their text arrives
    m.classList.add('is-typing'); log.setAttribute('aria-busy', 'true');
    var shown = 0, per = Math.max(1, Math.round(total / 110)), timer;
    function finish() {
      clearInterval(timer); nodes.forEach(function (nd, i) { nd.nodeValue = full[i]; });
      m.classList.remove('is-typing'); log.setAttribute('aria-busy', 'false'); m.removeEventListener('click', finish);
      log.scrollTop = log.scrollHeight; done();
    }
    m.addEventListener('click', finish);
    timer = setInterval(function () {
      shown += per; var left = shown;
      for (var i = 0; i < nodes.length; i++) {
        var len = full[i].length;
        if (left >= len) { nodes[i].nodeValue = full[i]; left -= len; }
        else { nodes[i].nodeValue = full[i].slice(0, Math.max(0, left)); left = 0; }
        if (nodes[i].nodeValue) { var li = nodes[i].parentNode.closest && nodes[i].parentNode.closest('li'); if (li) li.classList.add('is-in'); }
      }
      log.scrollTop = log.scrollHeight;
      if (shown >= total) finish();
    }, 16);
  }
  function think(textLen) { return still.matches ? 0 : 550 + Math.min(900, textLen * 3); }

  // questions sent while Syd is still typing wait their turn instead of being lost (Daphne, 17 Dec 2026)
  var queue = [];
  function idle() { busy = false; if (queue.length) setTimeout(function () { var x = queue.shift(); answer(x.q, x.el); }, 250); }
  function ask(q) {
    q = q.trim(); if (!q) return;
    var el = add('user', q); history.push({ role: 'user', content: q }); input.value = '';
    if (busy) { queue.push({ q: q, el: el }); return; }
    answer(q, el);
  }
  function answer(q, el) {
    busy = true; setChips([]);
    var local = match(q), wait = thinking(el), started = Date.now();
    function say(html, next) {
      var delay = Math.max(0, think(textOf(html).length) - (Date.now() - started));
      setTimeout(function () {
        typeOut(wait, html, function () { history.push({ role: 'assistant', content: textOf(html) }); setChips(next); idle(); });
      }, delay);
    }
    if (!ENDPOINT) { say(local.html, local.next); return; }
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-12) }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { if (!d || !d.reply) throw new Error('empty'); var esc = document.createElement('div'); esc.textContent = d.reply; say(esc.innerHTML.replace(/\n/g, '<br>'), local.next); })
      .catch(function () { say(local.html, local.next); });
  }
  function reply(html, next) {
    busy = true; setChips([]);
    var wait = thinking();
    setTimeout(function () {
      typeOut(wait, html, function () { history.push({ role: 'assistant', content: textOf(html) }); setChips(next); idle(); });
    }, still.matches ? 0 : 650);
  }

  function open() {
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); root.classList.add('is-open');
    if (!started) { started = true; reply('Hi, I’m <b>Syd</b>, Daphne’s little portfolio guide. Ask about her projects, events, certifications or skills, or pick a question below.', ['Who is Daphne?', 'Show her projects', 'What did she win?', 'Is she open to internships?']); }
    setTimeout(function () { input.focus({ preventScroll: true }); }, 30);
  }
  function close() { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); root.classList.remove('is-open'); fab.focus({ preventScroll: true }); mood('sad', 1400); } // a little sad to see you go
  fab.addEventListener('click', function () { panel.hidden ? open() : close(); });
  root.querySelector('.chat-x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });

  // ── Syd gets around (Daphne, 15 Dec 2026: "syd moving across the portfolio") ──
  // 1. Speech: Syd greets once it's built, then says one line about each section as it scrolls into view.
  var hint = root.querySelector('.chat-hint'), sayT = null, saidHello = false;
  function sayHint(html, f) {
    if (root.classList.contains('is-open') || mode === 'peek') return;
    mood(f || pickFace(), 2600);
    hint.innerHTML = html;
    var r = fab.getBoundingClientRect();
    hint.classList.toggle('is-left', r.left < 260); // near the left edge the bubble opens to the right
    hint.classList.add('is-say'); clearTimeout(sayT);
    sayT = setTimeout(function () { hint.classList.remove('is-say'); }, 4200);
  }
  var LINES = {
    events: 'Daphne has been to <b>8 events</b>. Ask me about them!',
    experience: 'She’s an AI trainee at <b>U-Tokyo GCI World</b>.',
    projects: 'Want the story behind a <b>project</b>?',
    stack: 'Ask me what she <b>builds</b> with.',
    certifications: '<b>4 certs</b> and <b>5 trainings</b>, all verifiable.',
    contact: 'Say hi to Daphne. I can help!'
  };
  var PAGE = { 'projects.html': 'Ask me about <b>any project</b>.', 'events.html': 'Ask me what she <b>won</b>!',
    'experience.html': 'Ask me about <b>GCI World</b>.', 'certifications.html': 'Ask me which certs she <b>has</b>.' };
  var spoken = {};
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var id = e.target.id;
        if (e.isIntersecting && saidHello && !spoken[id] && LINES[id]) { spoken[id] = true; sayHint(LINES[id]); }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(LINES).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
  function hello() {
    if (saidHello) return; saidHello = true;
    var page = location.pathname.split('/').pop();
    sayHint(PAGE[page] || 'hi, I’m <b>Syd</b>! Tap me to ask about Daphne.', 'wink');
    setTimeout(roam, 9000);
  }

  // 2. Walking (every screen size; climbing, the globe and tag stay desktop only): Syd walks along the bottom of the window one block-step at a time, with a
  // little hop per step and its eyes facing the way it's going, pauses, and wanders again; every few trips it
  // goes home to the corner. It stops while hovered, while the chat is open and when the tab is hidden.
  // 3. Climbing (Daphne, 15 Dec 2026): sometimes Syd walks to the side of a card, drops in a Tetris ladder block by
  // block up the card's left or right edge (never over its content), climbs, steps onto the card's top corner,
  // says what it's sitting on, then climbs down and the ladder clears.
  // Scrolling while it's up there makes it fall off ("whoa!").
  // 4. Tag: while Syd is out walking, a cursor that comes close makes it run away. After three escapes it gives
  // up and lets itself be caught (clicked); it never runs from its home corner, so the chat is always easy to open.
  var wide = window.matchMedia('(min-width: 1024px)'), sx = 0, sy = 0, walking = false, trips = 0, roamT = null, hovering = false;
  var mode = 'idle', walkT = null, climbT = null, dodges = 3, dodgeRest = null;
  function pickFace() { return pick(['happy', 'wink', 'smile']); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function minX() {
    var side = document.querySelector('.side, aside'); var left = 0;
    if (side) { var b = side.getBoundingClientRect(); if (b.width && b.right < window.innerWidth / 2) left = b.right; }
    return -Math.max(0, window.innerWidth - left - 20 - fab.offsetWidth - 40);
  }
  function home() { return root.getBoundingClientRect().right - fab.offsetWidth; } // Syd's screen left at sx = 0 (measured, so the scrollbar's width doesn't throw it off)
  function setX(x) { sx = x; fab.style.setProperty('--sx', x + 'px'); }
  function setY(y) { sy = y; fab.style.setProperty('--sy', y + 'px'); }
  function hop() { fab.classList.remove('is-step'); fab.classList.toggle('leg-b'); void fab.offsetWidth; fab.classList.add('is-step'); }
  function stopWalk() { clearInterval(walkT); walkT = null; walking = false; fab.classList.remove('face-left', 'face-right', 'is-run', 'is-walking'); }
  var walkTarget = 0;
  function walkTo(target, done, fast) {
    stopWalk(); walking = true; walkTarget = target;
    fab.classList.toggle('face-left', target < sx); fab.classList.toggle('face-right', target > sx); fab.classList.toggle('is-run', !!fast);
    walkT = setInterval(function () {
      if (!fast && (hovering || root.classList.contains('is-open') || document.hidden)) { fab.classList.remove('is-walking'); return; }
      var d = target - sx;
      if (Math.abs(d) <= 1) { stopWalk(); if (done) done(); return; }
      fab.classList.add('is-walking'); // the legs march the whole way (site.css syd-toe)
      setX(sx + Math.max(-18, Math.min(18, d))); hop();
    }, fast ? 75 : 170);
  }
  function next(ms) { clearTimeout(roamT); roamT = setTimeout(roam, ms || 6000 + Math.random() * 7000); }

  // the ladder: rows of blocks that drop in from the bottom up, like Syd's own build
  var ladder = document.createElement('div'); ladder.className = 'syd-ladder'; ladder.setAttribute('aria-hidden', 'true'); root.appendChild(ladder);
  function buildLadder(f, h) {
    var n = Math.ceil(h / 14), rows = '';
    for (var i = 0; i < n; i++) rows += '<i style="--i:' + i + '"></i>';
    ladder.className = 'syd-ladder'; ladder.innerHTML = rows;
    ladder.style.left = Math.round(f.left + f.width / 2 - 13) + 'px';
    ladder.style.bottom = Math.round(window.innerHeight - f.bottom + 2) + 'px';
    return n * 28 + 320; // time for the last row to land
  }
  function clearLadder() {
    if (!ladder.firstChild) return;
    ladder.classList.add('is-clear');
    setTimeout(function () { ladder.innerHTML = ''; ladder.className = 'syd-ladder'; }, 420);
  }
  function stepY(target, done) {
    clearInterval(walkT); fab.classList.add('is-climb');
    walkT = setInterval(function () {
      var d = target - sy;
      if (Math.abs(d) <= 1) { clearInterval(walkT); walkT = null; fab.classList.remove('is-climb'); done(); return; }
      setY(sy + Math.max(-14, Math.min(14, d))); hop();
    }, 120);
  }
  var PERCH = '.proj-cards > li, li.pj, .ev-card, .ev-row, .event, .cert, .card, .row, .cells, .talk-form';
  function clearPath(el, r, edge, side, cx) { // the card's top corner is really on top, and the ladder column is free of other cards
    var c = document.elementFromPoint(edge - side * 8, r.top + 6);
    if (!c || !el.contains(c)) return false;
    for (var y = r.top + 4; y < window.innerHeight - 100; y += 36) {
      var hit = document.elementFromPoint(cx, y);
      if (hit && !root.contains(hit) && hit.closest(PERCH + ', img, .cert-fan, button, a')) return false;
    }
    return true;
  }  function perch() { // a card whose top edge sits mid-screen; the ladder goes up its left or right side, outside the card
    var vh = window.innerHeight, w = fab.offsetWidth, right = home(), left = right + minX(), found = [];
    document.querySelectorAll(PERCH).forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width < 140 || r.top < vh * 0.3 || r.top > vh * 0.7) return;
      if (el.closest('.ev-strip, .cert-fan')) return; // sliding carousels and the fanned deck move under Syd
      [1, -1].forEach(function (side) { // 1 = right edge, -1 = left edge
        var edge = side > 0 ? r.right : r.left, cx = edge + side * 14, l = cx - w / 2;
        if (l >= left && l <= right && cx < window.innerWidth - 8 && clearPath(el, r, edge, side, cx)) found.push({ el: el, side: side, x: Math.round(l - right) });
      });
    });
    return found.length ? pick(found) : null;
  }  function cardName(el) {
    var n = el.querySelector('h2, h3, h4, .pj-name, .ev-name, .cert-name, [class*="title"], [class*="name"], strong');
    var s = n ? n.textContent.replace(/\s+/g, ' ').trim() : '';
    return s.length > 2 && s.length < 40 ? s.replace(/[<>&]/g, '') : '';
  }
  function spot() { // where Syd will be once its last step lands (the CSS transition lags a step behind)
    var w = fab.offsetWidth, l = home() + sx, b = window.innerHeight - parseFloat(getComputedStyle(root).bottom || 20);
    return { left: l, right: l + w, width: w, bottom: b };
  }
  function climb(p) {
    mode = 'approach';
    walkTo(p.x, function () {
      var r = p.el.getBoundingClientRect(), f = spot(), h = Math.round(f.bottom - r.top);
      var edge = p.side > 0 ? r.right : r.left, cx = f.left + f.width / 2;
      if (h < 70 || r.top < 40 || r.top > window.innerHeight * 0.8 || Math.abs(cx - (edge + p.side * 14)) > 24) { mode = 'idle'; return next(); } // the page moved under us
      mode = 'climb';
      var wait = buildLadder(f, h), base = sx;
      sayHint(pick(['ooh, a <b>ladder</b>!', 'going up!', 'hold on, climbing…']), 'wow');
      climbT = setTimeout(function () {
        stepY(-h, function () {
          // step off the ladder onto the card's top corner
          var onCard = Math.round(base - p.side * (f.width / 2 + 16));
          walkTo(onCard, function () {
            mode = 'top'; var name = cardName(p.el);
            sayHint(name ? 'Up here on <b>' + name + '</b>. Ask me about it!' : pick(['Nice view from up here!', 'I can see the whole portfolio!']));
            climbT = setTimeout(function () {
              mode = 'climb';
              walkTo(base, function () { stepY(0, function () { clearLadder(); mode = 'idle'; next(); }); });
            }, 5500);
          });
        });
      }, wait);
    });
  }  function fall() { // scrolled while climbing: Syd drops back to the ground
    clearInterval(walkT); walkT = null; clearTimeout(climbT);
    fab.classList.remove('is-climb'); fab.classList.add('is-fall'); setY(0); clearLadder();
    sayHint(pick(['whoa!', 'hey, I was up there!']), 'dizzy'); mode = 'idle';
    setTimeout(function () { fab.classList.remove('is-fall'); }, 420); next();
  }
  window.addEventListener('scroll', function () { if (mode === 'climb' || mode === 'top') fall(); }, { passive: true });

  // 5. The skills globe (Daphne, 15 Dec 2026): when the globe is on screen Syd hops on top of it and balances while
  // it spins, riding it as the page scrolls; dragging the globe fast makes Syd wobble and go dizzy. Scrolled away,
  // it hops down. Otherwise Syd's walks never cross in front of the globe.
  var gEl = document.getElementById('globe-container'), dragG = false, lastGX = 0, lastGT = 0, calmT = null;
  function sphere() { // the drawn ball: radius 1 at z 2.8 with a 45° camera fills about 92% of the box height
    if (!gEl) return null;
    var r = gEl.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var R = r.height / 2 * 0.923;
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, R: R, top: r.top + r.height / 2 - R };
  }
  function globeReady() {
    var g = sphere(), vh = window.innerHeight; if (!g) return null;
    if (g.top < vh * 0.12 || g.top > vh * 0.6) return null;
    var w = fab.offsetWidth, x = Math.round(g.cx - w / 2 - home());
    return (x >= minX() && x <= 0) ? { g: g, x: x } : null;
  }
  function avoidGlobe(target) { // keep a walk from ending on, or crossing, the front of the globe
    var g = sphere(), vh = window.innerHeight, w = fab.offsetWidth; if (!g) return target;
    if (g.cy + g.R < vh - 95 || g.top > vh - 20) return target; // the ball isn't down where Syd walks
    var a = g.cx - g.R - w - 8 - home(), b = g.cx + g.R + 8 - home(), lo = minX();
    var nowLeft = sx < a + 1;
    if (target > a && target < b || (nowLeft !== (target <= a))) target = nowLeft ? Math.min(target, a) : Math.max(target, b);
    target = Math.max(lo, Math.min(0, target));
    return (target > a && target < b) ? sx : Math.round(target);
  }
  function rideY() { var g = sphere(), f = spot(); return g ? Math.round(g.top - f.bottom + 3) : 0; }
  function balance(p) {
    mode = 'approach';
    walkTo(p.x, function () {
      var q = globeReady(); if (!q || Math.abs(q.x - sx) > 24) { mode = 'idle'; return next(); }
      mode = 'globe'; fab.classList.add('is-jump'); setY(rideY());
      sayHint(pick(['Drag the globe, <b>I’ll hold on</b>!', 'Wheee, her whole <b>stack</b>!', 'Spin it! I can balance.']), 'happy');
      setTimeout(function () { fab.classList.remove('is-jump'); if (mode === 'globe') fab.classList.add('is-balance'); }, 480);
    });
  }
  function hopDown() {
    fab.classList.remove('is-balance', 'is-wobble'); fab.classList.add('is-jump'); setY(0); mode = 'idle';
    setTimeout(function () { fab.classList.remove('is-jump'); }, 480); next();
  }
  window.addEventListener('scroll', function () {
    if (!wide.matches || still.matches) return;
    if (mode === 'globe') { // ride the ball as it scrolls, hop off once it leaves
      var g = sphere(), vh = window.innerHeight;
      if (!g || g.top < 50 || g.top > vh - 140) return hopDown();
      fab.classList.add('is-ride'); setY(rideY());
      clearTimeout(calmT); calmT = setTimeout(function () { fab.classList.remove('is-ride'); }, 120);
    } else if (mode === 'idle' && !walking && globeReady()) { clearTimeout(roamT); roamT = setTimeout(roam, 900); }
  }, { passive: true });
  if (gEl) {
    gEl.addEventListener('mousedown', function (e) { dragG = true; lastGX = e.clientX; lastGT = performance.now(); });
    window.addEventListener('mouseup', function () {
      if (!dragG) return; dragG = false;
      if (mode === 'globe' && fab.classList.contains('is-wobble')) { fab.classList.remove('is-wobble'); sayHint(pick(['phew!', 'that was close!']), 'happy'); }
    });
    window.addEventListener('mousemove', function (e) {
      if (!dragG || mode !== 'globe') return;
      var now = performance.now(), v = Math.abs(e.clientX - lastGX) / Math.max(16, now - lastGT); lastGX = e.clientX; lastGT = now;
      if (v > 0.9 && !fab.classList.contains('is-wobble')) { fab.classList.add('is-wobble'); sayHint(pick(['whoa whoa whoa!', 'too fast!', 'I’m getting dizzy…']), 'dizzy'); }
    });
  }
  function roam() {
    clearTimeout(roamT);
    if (still.matches) { setX(0); roamT = setTimeout(roam, 8000); return; }
    if (mode !== 'idle' || walking || hovering || root.classList.contains('is-open') || document.hidden) { roamT = setTimeout(roam, 3000); return; }
    trips++;
    if (sx === 0 && trips > 1 && Math.random() < 0.25) return peek();
    if (!wide.matches) return phoneWalk();
    if (wide.matches) {
      var gq = globeReady(); if (gq) { trips--; return balance(gq); }
      if (trips % 4 !== 0 && Math.random() < 0.2 && visitMenu()) return;
      if (trips % 4 !== 0 && Math.random() < 0.55) { var p = perch(); if (p) return climb(p); }
    }
    var lo = minX(), target = (trips % 4 === 0) ? 0 : Math.round(lo * (0.15 + Math.random() * 0.85) / 18) * 18;
    if (Math.abs(target - sx) < 90) target = sx < lo / 2 ? 0 : Math.round(lo * 0.6 / 18) * 18;
    target = avoidGlobe(target);
    mode = 'walk';
    walkTo(target, function () { mode = 'idle'; next(7000 + Math.random() * 8000); });
  }

  // Phones (Daphne, 16 Dec 2026): Syd never walks over text. It only heads for a spot where nothing readable or
  // tappable is under it, along a path that is clear the whole way, and when a scroll leaves text under it, it
  // walks home to the corner.
  function sydBox(x) { // where Syd's box would be at walking offset x
    var r = root.getBoundingClientRect(), w = fab.offsetWidth, h = fab.offsetHeight, l = r.right - w + x;
    return { left: l, right: l + w, top: r.bottom - h, bottom: r.bottom };
  }
  function hasText(el, b) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType !== 3 || !n.nodeValue.trim()) continue;
      var rg = document.createRange(); rg.selectNodeContents(n);
      var rs = rg.getClientRects();
      for (var i = 0; i < rs.length; i++) if (rs[i].right > b.left && rs[i].left < b.right && rs[i].bottom > b.top && rs[i].top < b.bottom) return true;
    }
    return false;
  }
  function coversText(x) {
    var b = sydBox(x);
    for (var gy = 0; gy < 3; gy++) for (var gx = 0; gx < 4; gx++) {
      var px = b.left + 4 + gx * (b.right - b.left - 8) / 3, py = b.top + 6 + gy * (b.bottom - b.top - 12) / 2;
      var els = document.elementsFromPoint(px, py), el = null;
      for (var i = 0; i < els.length; i++) if (!root.contains(els[i])) { el = els[i]; break; }
      if (!el || el === document.body || el === document.documentElement) continue;
      if (el.closest('input, select, textarea, img, svg, video, picture, canvas, figure, .pj-shot, .mock, .cv, .ev-card, .fan-card, .mosaic')) return true; // pictures (incl. the drawn project covers) and fields
      // (rows that are whole links or buttons only count where their text or logos are)
      if (hasText(el, b)) return true;
    }
    return false;
  }
  function clearWay(from, to) {
    var step = to > from ? 18 : -18;
    for (var x = from + step; step > 0 ? x < to : x > to; x += step) if (coversText(x)) return false;
    return !coversText(to);
  }
  function phoneWalk() {
    var lo = minX(), spots = [];
    for (var x = 0; x >= lo; x -= 18) if (Math.abs(x - sx) >= 54 && clearWay(sx, x)) spots.push(x);
    if (!spots.length) { if (sx !== 0) { mode = 'walk'; walkTo(0, function () { mode = 'idle'; next(); }); } else next(5000 + Math.random() * 5000); return; }
    var target = (trips % 4 === 0 && spots.indexOf(0) >= 0) ? 0 : pick(spots);
    mode = 'walk';
    walkTo(target, function () { mode = 'idle'; next(7000 + Math.random() * 8000); });
  }
  var settleT = null;
  window.addEventListener('scroll', function () {
    if (wide.matches || still.matches) return;
    clearTimeout(settleT);
    settleT = setTimeout(function () {
      if (sx === 0 || mode === 'peek' || mode === 'menu' || root.classList.contains('is-open')) return;
      if (walking ? !clearWay(sx, walkTarget) : coversText(sx)) { mode = 'walk'; walkTo(0, function () { mode = 'idle'; next(); }, true); }
    }, 250);
  }, { passive: true });

  // Peekaboo (Daphne, 17 Dec 2026): now and then Syd hops off the edge of the screen, then a big tilted Syd with a
  // white sticker outline peeks in from the left or right edge, looks around, says hi and slides away; Syd walks
  // back to its corner. Tapping the peeking Syd opens the chat.
  var peeker = document.createElement('div');
  peeker.className = 'syd-peek'; peeker.setAttribute('aria-hidden', 'true');
  peeker.innerHTML = '<span class="peek-say"></span><div class="peek-body">' + syd('sydp') + '</div>';
  root.appendChild(peeker);
  var peekSvg = peeker.querySelector('.syd'), peekSay = peeker.querySelector('.peek-say'), peekT = [];
  peekSvg.classList.add('is-built');
  function peekLater(fn, ms) { peekT.push(setTimeout(fn, ms)); }
  function endPeek() {
    peekT.forEach(clearTimeout); peekT = [];
    peeker.classList.remove('is-in', 'is-say');
  }
  var peekSide = Math.random() < .5 ? 'left' : 'right';
  function peek() {
    mode = 'peek';
    var side = peekSide; peekSide = side === 'left' ? 'right' : 'left'; // takes turns: left, then right
    walkTo(fab.offsetWidth + 30, function () { // off the right edge
      peeker.className = 'syd-peek is-' + side;
      peeker.style.top = Math.round(window.innerHeight * (.22 + Math.random() * .36)) + 'px';
      showFace(peekSvg, 'smile'); peekSay.innerHTML = pick(['peekaboo!', 'psst… <b>tap me</b>!', 'hi there!', 'whatcha looking at?']);
      void peeker.offsetWidth;
      peekLater(function () { peeker.classList.add('is-in'); showFace(peekSvg, 'wow'); }, 600);
      peekLater(function () { showFace(peekSvg, pick(['happy', 'wink'])); peeker.classList.add('is-say'); }, 1500);
      peekLater(function () { showFace(peekSvg, 'blink'); }, 3400);
      peekLater(function () { showFace(peekSvg, 'smile'); }, 3550);
      peekLater(function () { peeker.classList.remove('is-in', 'is-say'); }, 5200);
      peekLater(function () { walkTo(0, function () { mode = 'idle'; next(); }); }, 6000);
    });
  }
  peeker.addEventListener('click', function () { if (peeker.classList.contains('is-in')) fab.click(); });

  // The menu (Daphne, 17 Dec 2026). Desktop: now and then Syd teleports into the sidebar beside one of its links,
  // points it out ("Jump to projects?") and teleports home. Phones and narrow screens: when the menu opens, Syd
  // teleports onto one of the menu rows and asks where to; when the menu closes it teleports home.
  var menuT = [], menuLink = null, ov = document.getElementById('overlay');
  function menuLater(fn, ms) { menuT.push(setTimeout(fn, ms)); }
  function linkName(a) { // the link's words, without its number, arrows or icons
    var c = a.cloneNode(true); c.querySelectorAll('.num, .arr, svg').forEach(function (x) { x.remove(); });
    return c.textContent.replace(/[↗→←]/g, '').trim();
  }
  function endTp() { fab.classList.remove('is-tp'); fabSyd.classList.remove('tp-out', 'tp-in'); }
  function endMenu() {
    menuT.forEach(clearTimeout); menuT = []; endTp();
    if (menuLink) menuLink.classList.remove('syd-here'); menuLink = null;
    root.classList.remove('is-menu');
  }
  // teleport: Syd's blocks flash and vanish row by row under a beam of light, then it rebuilds block by block at
  // the new spot (site.css syd-tp-out / syd-tp-in / syd-beam)
  function teleport(x, y, done) {
    endTp(); hint.classList.remove('is-say'); void fab.offsetWidth;
    fab.classList.add('is-tp'); fabSyd.classList.add('tp-out');
    menuLater(function () {
      fab.classList.add('is-ride'); setX(x); setY(y); void fab.offsetWidth; fab.classList.remove('is-ride');
      fabSyd.classList.remove('tp-out'); fab.classList.remove('is-tp'); void fab.offsetWidth;
      fab.classList.add('is-tp'); fabSyd.classList.add('tp-in');
    }, 620);
    menuLater(function () { endTp(); if (done) done(); }, 1260);
  }
  function feetOn(el) { return el.getBoundingClientRect().bottom - root.getBoundingClientRect().bottom; }
  function visitMenu() {
    var side = document.querySelector('.sidebar');
    if (!side || !side.offsetWidth) return false;
    var links = [].slice.call(side.querySelectorAll('.side-nav a, .side-links a, .side-back')).filter(function (a) { return a.offsetHeight && linkName(a); });
    if (!links.length) return false;
    var a = pick(links);
    var rg = document.createRange(); rg.selectNodeContents(a);
    var textRight = rg.getBoundingClientRect().right, sr = side.getBoundingClientRect(), w = fab.offsetWidth;
    // just past the link's last letter (it may stand over the sidebar's edge for long names like "certifications";
    // never on the words), or at the sidebar's right side when the name is short
    var arrow = (a.closest('.side-nav') && !a.classList.contains('active')) ? 12 : 0; // the "→" .syd-here adds pushes the words right
    var left = Math.max(textRight + arrow + 12, sr.right - w - 12);
    mode = 'menu'; stopWalk();
    var shift = left - fab.getBoundingClientRect().left; // from where Syd really is now
    teleport(Math.round(sx + shift), Math.round(feetOn(a) + 4), function () {
      fab.classList.add('face-left'); a.classList.add('syd-here'); menuLink = a;
      var name = linkName(a), nav = !!a.closest('.side-nav');
      if (a.classList.contains('side-back')) sayHint(pick(['Back to the <b>portfolio</b>?', 'The <b>homepage</b> is this way!']), 'happy');
      else sayHint(nav ? pick(['Jump to <b>' + name + '</b>?', 'Psst, <b>' + name + '</b> is a good one!', 'Wanna see <b>' + name + '</b>?']) :
        pick(['Her <b>' + name + '</b> is right here!', 'Say hi on <b>' + name + '</b>!']), 'happy');
      menuLater(function () {
        a.classList.remove('syd-here'); menuLink = null; fab.classList.remove('face-left');
        teleport(0, 0, function () { mode = 'idle'; next(); });
      }, 5500);
    });
    return true;
  }
  function menuIn() {
    clearTimeout(roamT); stopWalk(); endPeek(); endMenu(); clearTimeout(climbT); clearLadder();
    fab.classList.remove('is-climb', 'is-balance', 'is-wobble', 'is-ride', 'is-jump');
    mode = 'menu'; root.classList.add('is-menu'); root.classList.remove('is-tucked');
    var rows = [].slice.call(ov.querySelectorAll('.side-nav a')).filter(function (a) { return a.offsetHeight; });
    if (!rows.length) return;
    var a = rows[Math.min(rows.length - 1, 1 + Math.floor(Math.random() * (rows.length - 1)))];
    menuLater(function () { // once the menu has faded in
      teleport(0, Math.round(feetOn(a) + 1), function () {
        fab.classList.add('face-left'); a.classList.add('syd-here'); menuLink = a;
        sayHint(pick(['Where to?', 'Pick one, I’ll wait here!', 'Try <b>' + linkName(a) + '</b>!']), 'happy');
      });
    }, 220);
  }
  function menuOut() {
    if (mode !== 'menu') return;
    endMenu(); fab.classList.remove('face-left'); mode = 'tp';
    if (sy === 0 && sx === 0) { mode = 'idle'; next(); return; }
    teleport(0, 0, function () { mode = 'idle'; next(); });
  }
  if (ov) new MutationObserver(function () { if (ov.classList.contains('open')) menuIn(); else menuOut(); }).observe(ov, { attributes: true, attributeFilter: ['class'] });

  // tag: run from a cursor that gets close while Syd is out walking
  document.addEventListener('mousemove', function (e) {
    if (!wide.matches || still.matches || root.classList.contains('is-open') || dodges <= 0) return;
    if (mode === 'dodge' || mode === 'climb' || mode === 'top' || mode === 'globe' || mode === 'peek' || mode === 'menu') return;
    if (!walking && sx > -30) return; // home corner: stay put so the chat is easy to open
    var r = fab.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (Math.hypot(e.clientX - cx, e.clientY - cy) > 115) return;
    var dir = e.clientX < cx ? 1 : -1, lo = minX(), target = Math.max(lo, Math.min(0, sx + dir * 144));
    if (Math.abs(target - sx) < 40) { dodges = 0; stopWalk(); mode = 'idle'; sayHint('ok ok, you <b>caught</b> me!', 'love'); rest(); return; } // cornered
    dodges--; mode = 'dodge'; clearTimeout(roamT);
    sayHint(pick(['can’t catch me!', 'hehe, too slow!', 'nope!', 'catch me if you can!']), 'wink');
    walkTo(target, function () {
      mode = 'idle';
      if (dodges <= 0) { sayHint('Fine, you win! <b>Click me</b>.', 'love'); rest(); }
      next(6000);
    }, true);
  });
  function rest() { clearTimeout(dodgeRest); dodgeRest = setTimeout(function () { dodges = 3; }, 30000); }

  fab.addEventListener('mouseenter', function () { hovering = true; hold('happy'); });
  fab.addEventListener('mouseleave', function () { hovering = false; hold(null); });
  fab.addEventListener('click', function () { // the chat opens from the corner
    stopWalk(); clearTimeout(climbT); clearLadder(); endPeek(); endMenu(); fab.classList.remove('is-climb', 'is-balance', 'is-wobble', 'is-ride', 'is-jump', 'face-left'); setX(0); setY(0); mode = 'idle'; hint.classList.remove('is-say');
  }, true);
  window.addEventListener('resize', function () {
    if (!wide.matches && mode !== 'idle' && mode !== 'walk' && mode !== 'peek' && !(mode === 'menu' && ov && ov.classList.contains('open'))) { endMenu(); stopWalk(); clearTimeout(climbT); clearLadder(); fab.classList.remove('is-climb', 'is-balance', 'is-wobble', 'is-ride'); setY(0); mode = 'idle'; next(); }
    if (sx < minX()) setX(minX());
  });
  // start talking and walking once Syd is built
  var builtCheck = setInterval(function () { if (fabSyd.classList.contains('is-built')) { clearInterval(builtCheck); hello(); } }, 300);})();
