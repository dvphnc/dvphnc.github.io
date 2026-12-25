// Builds services/<slug>.html, one detail page per service, laid out after fabwaseem.com/services/ai-automation:
// hero, "is this for you", what I build, how it works, what you get, stack, related work, common questions.
// Every claim must come from Daphne's own projects, roles and training on this site; don't add results she hasn't had.
// Run: node tools/build-services.mjs   (then bump ?v= like the other pages)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// reuse whatever cache-busting version the other pages currently use
const V = (readFileSync(join(root, 'experience.html'), 'utf8').match(/site\.css\?v=(\d+)/) || [, '1'])[1];

const STEPS = [
  ['Tell me what you need', 'Use the form or email me: the problem, what you already use, and when you need it.'],
  ['A written plan', 'Before I start, you get a short plan: what I’ll build, what’s left out, and the milestones.'],
  ['Small working pieces', 'I work in short sprints, the way I run them as a scrum master, and share something you can try along the way.'],
  ['Handover', 'You get the code in a GitHub repository, deployed, with a README on how to run it.'],
];

const SERVICES = [
  {
    slug: 'ai-automation',
    name: 'AI automation & workflows',
    short: 'AI automation',
    need: 'AI or automation project',
    title: 'AI automations that take the busywork off your plate',
    desc: 'AI automation and workflows by Joana Daphne Sy: admin automation, AI-assisted writing and review with Claude and Gemini, and Python data cleanup and analysis.',
    lead: 'A lot of time goes into the same forms, lists and follow-ups every week. I build small automations with AI tools and Python that do that work for you, with a person still checking the parts that matter.',
    flow: ['collect', 'automate', 'check', 'done'],
    fit: [
      'Your team repeats the same data entry, replies or tracking every week and you want it to run by itself.',
      'You run events or an organization, and registration and attendee lists take up your time.',
      'You have data in spreadsheets and want it cleaned up, summarized or turned into charts.',
    ],
    build: [
      ['Admin automation', 'Registration forms, attendee lists and tracking that update themselves, like the event logistics I automated for 10 student organizations at the Youth Forum.'],
      ['AI-assisted writing and review', 'Meeting summaries, agendas and first drafts with Claude and Gemini, set up so a person reviews them before they go out.'],
      ['Data cleanup and analysis', 'Python scripts that clean, analyse and chart your data with NumPy, Pandas and Matplotlib, from my AI &amp; data science training at GCI World, U-Tokyo.'],
      ['AI in your development work', 'AI-assisted code review and prompt design for software teams, like the pipeline I set up on the Barangay New Era Management System.'],
    ],
    get: [
      'A working automation, set up and running, not just a demo',
      'The code in your GitHub repository',
      'A README on how it works and how to change it',
    ],
    stack: ['Claude Code', 'Gemini', 'ChatGPT', 'Python', 'NumPy', 'Pandas', 'Matplotlib'],
    work: [
      ['Project', 'Barangay New Era Management System', 'Led a team through 2,500+ commits with a custom AI-assisted code review pipeline, using Gemini for prompt design and Claude Code for the backend.', '../projects/barangay-management-system.html'],
      ['Award', 'AI Vision Challenge winner', 'Won the AI Vision Challenge at AI Vision Forum Manila 2026.', '../events/aivf-manila-2026.html'],
      ['Leadership', 'Youth Forum Organization', 'Automated registration, attendee tracking and event logistics for 10 academic organizations as executive secretary and president.', '../experience.html#xp-yfo'],
    ],
    faq: [
      ['What kind of work can you automate?', 'Repetitive admin and data work: forms, registrations, attendee lists, tracking, summaries, reports and spreadsheet cleanup. If you do the same steps every week, it’s worth a look.'],
      ['Will it make mistakes?', 'AI tools can get things wrong, so for anything that matters I add a step where a person checks the result before it goes out.'],
      ['Which AI tools do you use?', 'Mostly Claude (including Claude Code), Gemini and ChatGPT, plus Python for data work. I pick what fits the job and your budget.'],
      ['How much does it cost?', 'It depends on the size of the job. Send me a short description and I’ll reply with a plan and an estimate before any work starts.'],
      ['Can it work with the tools we already use?', 'Often, yes. Tell me what you use now and I’ll check how the automation can connect to it before we start.'],
    ],
  },
  {
    slug: 'web-apps',
    name: 'Full-stack web apps',
    short: 'Web apps',
    need: 'Web app or website',
    title: 'Web apps built end to end, from the database up',
    desc: 'Full-stack web apps by Joana Daphne Sy: management systems, apps with payments and email, and animated public sites in Laravel, Vue, React and MySQL.',
    lead: 'I build the whole thing: the database, the backend, the admin pages and the screens people use, then deploy it so it’s ready to run. Laravel and MySQL underneath, Vue or React on top.',
    flow: ['database', 'backend', 'screens', 'deploy'],
    fit: [
      'You need a system for records, requests or reports instead of spreadsheets and paper.',
      'You want a site or app with payments or email built in.',
      'You have a Laravel or Vue project that needs testing, fixes or new pages.',
    ],
    build: [
      ['Management systems', 'Records, real-time tracking and PDF reports on a solid database, like the 20-table Barangay New Era Management System.'],
      ['Payments and email', 'Checkout and email built in: MailDrop runs PayPal payments and Resend emails in a Docker deployment.'],
      ['Public sites with motion', 'Fast sites with smooth GSAP animation on your own domain, like Travia Journal.'],
      ['Testing and fixes', 'Manual testing, bug tracking and clear defect reports, like my QA analyst work on the EMD Tracker for New Era University.'],
    ],
    get: [
      'A working app, deployed and ready for people to use',
      'The code in your GitHub repository',
      'A README on how to run it and where things are',
    ],
    stack: ['Laravel', 'PHP', 'Vue 3', 'React', 'Inertia.js', 'MySQL', 'Tailwind CSS', 'GSAP', 'Docker', 'Render', 'Vercel'],
    work: [
      ['Team project', 'Barangay New Era Management System', 'Scrum master and full-stack developer: real-time tracking, PDF pipelines and a 20-table database.', '../projects/barangay-management-system.html'],
      ['Solo project', 'MailDrop', 'A containerized Laravel and Vue app with PayPal payments and Resend emails, deployed on Render.', '../projects/maildrop.html'],
      ['Solo project', 'Travia Journal', 'A live Laravel travel blog on a custom domain with GSAP animations.', '../projects/travia-journal.html'],
    ],
    faq: [
      ['What can you build?', 'Management systems, platforms with payments and email, and public sites. See the related work above for real examples.'],
      ['Do you design the screens too?', 'Yes. I was UI/UX designer as well as scrum master on HIRELY, and I design the screens on my solo projects.'],
      ['Where will it be hosted?', 'I’ve deployed on Render and Vercel, with Docker when the app needs it, and on custom domains. We can also use hosting you already have.'],
      ['Can you work on an existing project?', 'Yes. I usually start by testing it and listing the bugs, like I did as QA analyst on the EMD Tracker, then work on fixes and new features.'],
      ['How much does it cost?', 'It depends on the size of the job. Send me a short description and I’ll reply with a plan and an estimate before any work starts.'],
    ],
  },
];

const THEME_SEG = `<div class="theme-seg" role="group" aria-label="Theme">
        <button type="button" data-theme-set="light" aria-label="Light theme" title="Light"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg></button>
        <button type="button" data-theme-set="system" aria-label="Match system theme" title="System"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></button>
        <button type="button" data-theme-set="dark" aria-label="Dark theme" title="Dark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>
      </div>`;
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23001a5e'/%3E%3Cg fill='%234d9fff'%3E%3Crect x='7' y='8' width='4' height='16'/%3E%3Crect x='11' y='8' width='6' height='4'/%3E%3Crect x='11' y='20' width='6' height='4'/%3E%3Crect x='17' y='12' width='4' height='8'/%3E%3C/g%3E%3Crect x='23' y='20' width='3' height='4' fill='%2380c0ff'/%3E%3C/svg%3E";

const contact = (need) => `../index.html?need=${encodeURIComponent(need)}#contact`;

function page(s) {
  const other = SERVICES.find((o) => o !== s);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${s.name.replace('&', '&amp;')} · Services · Joana Daphne Sy</title>
  <meta name="description" content="${s.desc}"/>
  <meta name="color-scheme" content="light dark"/>
  <link rel="icon" href="${ICON}"/>
  <script>
    (function(){var d=document.documentElement;d.classList.add('js');var t=null;try{t=localStorage.getItem('theme')}catch(e){}if(t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches))d.classList.add('dark');})();
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;1,8..60,400&display=swap"/>
  <link rel="stylesheet" href="../assets/css/site.css?v=${V}"/>
  <link rel="stylesheet" href="../assets/css/note.css?v=${V}"/>
</head>
<body>
  <!-- Generated by tools/build-services.mjs. Edit the data there, not this file. -->

  <aside class="sidebar" aria-label="Service">
    <a href="../index.html" class="side-brand">dvphnc</a>
    <div class="side-group">
      <a class="side-back" href="../services.html">← all services</a>
    </div>
    <nav class="side-group" aria-label="On this page">
      <p class="micro" style="margin-bottom:.6rem">on this page</p>
      <ul class="side-nav toc">
        <li><a href="#sv-fit">Is this for you</a></li>
        <li><a href="#sv-build">What I build</a></li>
        <li><a href="#sv-how">How it works</a></li>
        <li><a href="#sv-get">What you get</a></li>
        <li><a href="#sv-work">Related work</a></li>
        <li><a href="#sv-faq">Questions</a></li>
      </ul>
    </nav>
    <div class="side-foot">
      <span class="micro">services</span>
      ${THEME_SEG}
    </div>
  </aside>

  <header class="topbar">
    <a href="../services.html" class="side-back">← services</a>
    <div class="topbar-right">
      ${THEME_SEG}
    </div>
  </header>

  <main class="main">
    <article class="wrap read sv">
      <p class="micro crumb enter" style="--d:50ms"><a href="../index.html#services">portfolio</a> / <a href="../services.html">services</a> / ${s.short.toLowerCase()}</p>
      <h1 class="sv-title enter" style="--d:90ms">${s.title}</h1>
      <p class="xp-lead enter" style="--d:130ms">${s.lead}</p>
      <div class="svc-cta enter" style="--d:170ms">
        <a class="btn primary" href="${contact(s.need)}">start a project <span class="arr">→</span></a>
        <a class="btn" href="#sv-work">see related work</a>
      </div>
      <ol class="sv-flow enter" style="--d:210ms" aria-hidden="true">${s.flow.map((f) => `<li>${f}</li>`).join('')}</ol>

      <section class="sv-sec" id="sv-fit" aria-labelledby="h-fit">
        <p class="micro">is this for you</p>
        <h2 class="svc-h" id="h-fit">A good fit if</h2>
        <ul class="sv-fit">
${s.fit.map((f) => `          <li>${f}</li>`).join('\n')}
        </ul>
      </section>

      <section class="sv-sec" id="sv-build" aria-labelledby="h-build">
        <p class="micro">what I build</p>
        <h2 class="svc-h" id="h-build">What this looks like in practice</h2>
        <div class="sv-cards">
${s.build.map(([t, d]) => `          <div class="sv-card"><h3>${t}</h3><p>${d}</p></div>`).join('\n')}
        </div>
      </section>

      <section class="sv-sec" id="sv-how" aria-labelledby="h-how">
        <p class="micro">how it works</p>
        <h2 class="svc-h" id="h-how">From first message to handover</h2>
        <ol class="svc-steps">
${STEPS.map(([t, d], i) => `          <li><span class="svc-n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('\n')}
        </ol>
      </section>

      <section class="sv-sec" id="sv-get" aria-labelledby="h-get">
        <div class="sv-two">
          <div>
            <p class="micro">what you get</p>
            <h2 class="svc-h" id="h-get">At the end</h2>
            <ul class="sv-fit">
${s.get.map((g) => `              <li>${g}</li>`).join('\n')}
            </ul>
          </div>
          <div>
            <p class="micro">stack</p>
            <h2 class="svc-h">Usually built with</h2>
            <ul class="xp-skills" aria-label="Tools">${s.stack.map((t) => `<li>${t}</li>`).join('')}</ul>
          </div>
        </div>
      </section>

      <section class="sv-sec" id="sv-work" aria-labelledby="h-work">
        <p class="micro">related work</p>
        <h2 class="svc-h" id="h-work">Things I’ve done along these lines</h2>
        <div class="sv-work">
${s.work.map(([tag, t, d, href]) => `          <a class="card hoverable sv-wcard" href="${href}"><span class="micro">${tag}</span><h3>${t}</h3><p>${d}</p><span class="svc-more">read more →</span></a>`).join('\n')}
        </div>
      </section>

      <section class="sv-sec" id="sv-faq" aria-labelledby="h-faq">
        <p class="micro">questions</p>
        <h2 class="svc-h" id="h-faq">Common questions</h2>
        <div class="sv-faq">
${s.faq.map(([q, a]) => `          <details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
        </div>
      </section>

      <section class="svc-end">
        <h2 class="svc-h">Tell me what you need built</h2>
        <p class="xp-text">Send the problem and a rough timeline, and I’ll reply with questions or a next step.</p>
        <div class="svc-cta">
          <a class="btn primary" href="${contact(s.need)}">start a project <span class="arr">→</span></a>
          <a class="btn" href="${other.slug}.html">${other.short.toLowerCase()} instead</a>
        </div>
      </section>

      <footer class="foot">
        <span class="micro">© 2026 joana daphne sy · dvphnc</span>
        <a class="micro tl" href="https://linkedin.com/in/dvphnc" target="_blank" rel="noopener">linkedin <span class="arr">↗</span></a>
      </footer>
    </article>
  </main>

  <script src="../assets/js/theme.js?v=${V}"></script>
  <script src="../assets/js/note.js?v=${V}"></script>
  <script src="../assets/js/chat.js?v=${V}"></script>
  <script src="../assets/js/firebase-config.js?v=${V}"></script>
  <script src="../assets/js/viewers.js?v=${V}"></script>
</body>
</html>
`;
}

mkdirSync(join(root, 'services'), { recursive: true });
for (const s of SERVICES) {
  writeFileSync(join(root, 'services', `${s.slug}.html`), page(s));
  console.log(`services/${s.slug}.html`);
}
