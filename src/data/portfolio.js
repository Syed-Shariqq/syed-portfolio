export const profile = {
  name: 'Syed Shariq',
  location: 'Bengaluru, India',
  education: 'B.E. Computer Science, AMC Engineering College, second year, expected 2029',
  codingSince: 'September 2025',
  leetcode: '300+ problems solved',
  // TO CONFIRM with owner
  availability: 'Open to internships and engineering roles',
};

export const links = {
  email: 'syedshariq0824@gmail.com',
  linkedin: 'https://www.linkedin.com/in/syed-shariqq/',
  github: 'https://github.com/Syed-Shariqq',
  leetcode: 'https://leetcode.com/u/syedshariq/',
  resume: '/resume.pdf',
};

const STATS = {
  liveProducts: {
    id: 'live-products',
    value: '2',
    numericValue: 2,
    suffix: '',
    label: 'live products',
    source: 'SkillGate and CostTrack deployed',
    verified: true,
  },
  leetcode: {
    id: 'leetcode',
    value: '300+',
    numericValue: 300,
    suffix: '+',
    label: 'LeetCode problems',
    source: 'Stated by the owner',
    verified: true,
  },
  bundleCut: {
    id: 'bundle-cut',
    value: '59%',
    numericValue: 59,
    suffix: '%',
    label: 'smaller JS bundle',
    source: 'Bundle 1,245 kB to 507 kB (SkillGate README)',
    verified: true,
  },
  rlsTables: {
    id: 'rls-tables',
    value: '12',
    numericValue: 12,
    suffix: '',
    label: 'tables, RLS on all',
    source: 'SkillGate README, confirmed by the owner',
    verified: true,
  },
  codingSince: {
    id: 'coding-since',
    value: 'Sept 2025',
    numericValue: null,
    suffix: '',
    label: 'Coding since',
    source: 'Stated by the owner',
    verified: true,
  },
  hackathonWon: {
    id: 'hackathon-won',
    value: '1',
    numericValue: 1,
    suffix: '',
    label: 'hackathon won',
    source: 'Stated by the owner',
    verified: true,
  },
  edgeFunctions: {
    id: 'edge-functions',
    value: '18',
    numericValue: 18,
    suffix: '',
    label: 'Edge Functions',
    source: 'SkillGate README, confirmed by the owner',
    verified: true,
  },
  scraperThreads: {
    id: 'scraper-threads',
    value: '8-thread',
    numericValue: 8,
    suffix: '-thread',
    label: 'scraper',
    source: 'PriceTracker fixed ExecutorService',
    verified: true,
  },
};

export const modes = {
  neutral: {
    subline:
      'Second-year CS student in Bengaluru. I build backend-heavy products and ship them: SkillGate and CostTrack are live.',
    ctaLabel: 'See the work',
    projectDefaultView: 'product',
    stats: [STATS.liveProducts, STATS.leetcode, STATS.bundleCut, STATS.rlsTables],
  },
  intern: {
    subline:
      'Second-year CS student. Coding since Sept 2025, two live products shipped, 300+ LeetCode problems, one hackathon won.',
    ctaLabel: "See what I've shipped",
    projectDefaultView: 'product',
    stats: [STATS.leetcode, STATS.liveProducts, STATS.codingSince, STATS.hackathonWon],
  },
  engineer: {
    subline:
      'Backend-first. Concurrency, locking, failover and row-level security, in two live products I built end to end.',
    ctaLabel: 'See the system view',
    projectDefaultView: 'system',
    stats: [STATS.edgeFunctions, STATS.rlsTables, STATS.bundleCut, STATS.scraperThreads],
  },
};

export const projects = [
  {
    slug: 'skillgate',
    name: 'SkillGate',
    tagline: 'AI recruiter screening platform (B2B SaaS), built solo.',
    status: 'live',
    stack: [
      'React 19',
      'Vite',
      'Tailwind CSS 4',
      'TanStack Query',
      'Supabase (Postgres, Auth, RLS, Storage, Edge Functions)',
      'Stripe',
      'Resend',
      'PDFShift',
    ],
    facts: [
      '3-provider AI failover (Gemini, OpenRouter, Groq) with retries and pending-review escalation',
      '12 tables with RLS on every public table',
      '18 Edge Functions',
      'Signed HS256 session tokens (4-hour expiry) isolate anonymous candidates from recruiter auth',
      'JS bundle cut 59% (1,245 kB to 507 kB) by route-based code splitting',
      'Offline-first autosave queue with resumable sessions',
      'Anti-cheat: tab-switch tracking, paste/copy/cut prevention, server-side time enforcement',
      'Stripe billing with 3 tiers and verified webhooks',
      'Async PDF report pipeline with one auto-retry and 48-hour signed URLs',
      'Custom email verification with 60-second resend cooldown',
      'Candidate answers treated as untrusted input in evaluation prompts',
    ],
    links: {
      live: 'https://skill-gate-b.vercel.app/',
      repo: null,
    },
    knownLimits: [],
    systemView: 'failover',
    screenshots: [
      'skillgate-dashboard',
      'skillgate-candidate-profile',
      'skillgate-assessment-mcq',
      'skillgate-result',
      'skillgate-roadmap',
      'skillgate-landing',
    ],
  },
  {
    slug: 'costtrack',
    name: 'CostTrack',
    tagline: 'Price monitoring and alert engine (repo name Price-Tracker).',
    status: 'live',
    stack: [
      'Spring Boot 4',
      'Spring Security',
      'Spring Data JPA',
      'React 19',
      'Vite',
      'Tailwind 4',
      'Recharts',
      'PostgreSQL',
      'Redis',
      'Jsoup',
      'SendGrid',
      'Docker',
      'JWT',
    ],
    facts: [
      'One shared product row per URL across users, each URL scraped once',
      'Scheduler every 6 minutes, batches of 50, fixed 8-thread ExecutorService',
      'Optimistic locking (@Version) for concurrent writes on shared product records',
      'Redis OTP auth with 1-minute cooldown, 3-attempt lockout, self-expiring keys',
      'Stateless JWT sessions (30-day tokens)',
      '10-minute TTL response cache with mutation-triggered eviction',
      'Price-history analytics',
      'Async email alerts via Spring event listeners with duplicate-alert suppression',
    ],
    links: {
      live: 'https://price-tracker-sooty-xi.vercel.app/',
      repo: 'https://github.com/Syed-Shariqq/Price-Tracker',
    },
    knownLimits: ['Scraper currently supports one site (books.toscrape.com)'],
    systemView: 'scraper',
    screenshots: [
      'costtrack-landing',
      'costtrack-products',
      'costtrack-analytics',
      'costtrack-alerts',
    ],
  },
  {
    slug: 'assignment-reminder',
    name: 'Assignment Reminder System',
    tagline: 'Role-based academic task platform.',
    status: 'code only',
    stack: [
      'Spring Boot 4',
      'Spring Security',
      'JPA/Hibernate',
      'MySQL',
      'React 18',
      'Vite',
      'Tailwind',
      'JWT',
    ],
    facts: [
      'Roles Teacher, Student, Admin on a stateless JWT REST API',
      'Scheduled deadline reminders',
      'In-app notifications',
      'Teacher completion statistics',
    ],
    links: {
      live: null,
      repo: null,
    },
    knownLimits: [],
    systemView: null,
    screenshots: [],
  },
];

// Write-up schema: body is either `null` or `{ broke, found, fix }`.
export const writeups = [
  {
    slug: 'admin-updates-silently-failed',
    project: 'SkillGate',
    title: 'Why my admin updates silently failed',
    teaser:
      'A row-level-security policy blocked admin UPDATEs until an explicit admin policy was added.',
    body: null,
  },
  {
    slug: 'submit-button-did-nothing',
    project: 'SkillGate',
    title: 'The Submit button that did nothing',
    teaser: 'A guard ref left the button unresponsive after a crash path.',
    body: null,
  },
  {
    slug: 'crash-before-variable-existed',
    project: 'SkillGate',
    title: 'A crash before the variable existed',
    teaser: 'A temporal-dead-zone error in the submit handler.',
    body: null,
  },
  {
    slug: 'timer-flashed-full-duration',
    project: 'SkillGate',
    title: 'The timer that flashed its full duration',
    teaser: 'The countdown showed the full time on reload before restoring.',
    body: null,
  },
];

export const hackathons = [
  {
    slug: 'resqnet',
    name: 'ResQNet',
    summary:
      'Disaster emergency communications system featuring a three-state network engine (ONLINE, DEGRADED, OFFLINE) and AI triage.',
    stack: ['React', 'Vite', 'Spring Boot', 'PostgreSQL', 'Gemini API'],
    links: {
      live: null,
      repo: null,
    },
    won: null,
  },
  {
    slug: 'eduaura',
    name: 'EduAura',
    summary: 'College management system built in a 6-hour hackathon.',
    stack: ['React', 'Supabase', 'Groq'],
    links: {
      live: null,
      repo: null,
    },
    won: null,
  },
  {
    slug: 'horizon-university',
    name: 'Horizon University',
    summary: 'College website built for a hackathon with a Gold, Navy and Cream design system.',
    stack: ['React', 'Tailwind CSS'],
    links: {
      live: null,
      repo: null,
    },
    won: null,
  },
];

export const skills = {
  Languages: ['Java', 'JavaScript', 'SQL', 'Python'],
  Frontend: ['React', 'Vite', 'Tailwind CSS', 'TanStack Query'],
  Backend: ['Spring Boot', 'Spring Security', 'Node.js', 'Supabase', 'REST API design'],
  Databases: ['PostgreSQL', 'MySQL', 'Redis'],
  Tools: ['Docker', 'Git', 'Vercel', 'Stripe API'],
  Concepts: [
    'system design',
    'authentication (JWT, OTP) and RLS',
    'caching',
    'concurrency (ExecutorService, async)',
    'data structures and algorithms',
  ],
};

export const portfolio = {
  profile,
  links,
  modes,
  projects,
  hackathons,
  writeups,
  skills,
};

export default portfolio;
