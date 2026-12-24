// All facts below come from the public interactup.in site (audited 24 Dec 2026).
// Anything InteractUp has not published (event dates, partner names) is deliberately left out.

export const LINKS = {
  whatsappCommunity: 'https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0',
  whatsappTeam: 'https://wa.me/918383848516',
  phoneDisplay: '+91 83838 48516',
  linkedin: 'https://www.linkedin.com/company/interactup/',
  instagram: 'https://www.instagram.com/interactup/',
  pitchDeckForm: 'https://forms.gle/HYiU5XBBmQqhFTzx6',
  mindNutrientsForm: 'https://forms.gle/HPDf9FKAobU9k91t7',
  officialSite: 'https://interactup.in/',
};

export const wa = (text) => `${LINKS.whatsappTeam}?text=${encodeURIComponent(text)}`;

// audience keys: student, college, brand, founder
export const ECOSYSTEMS = [
  {
    id: 'core', icon: 'Mic', name: 'Core Student Community', tag: 'Speak',
    line: 'Mock interviews, national speaking competitions and peer learning.',
    detail: 'The front door. Weekly debates, JAM, extempore, turncoat and mock press rounds, plus mock interviews with honest peer feedback. Every discipline is welcome: engineering, medical, law, management, commerce, arts and sciences.',
    who: ['student'], format: 'Online + campus', cta: 'community',
  },
  {
    id: 'pro', icon: 'BriefcaseBusiness', name: 'InteractUp Professionals', tag: 'Network',
    line: 'Cross-industry networking meetups for working professionals.',
    detail: 'A room where young professionals from different industries meet, speak and swap playbooks. Built for the step after college, when your network matters as much as your skills.',
    who: ['student', 'brand'], format: 'Meetups', cta: 'community',
  },
  {
    id: 'fluency', icon: 'MessagesSquare', name: 'Fluency & Weekend Sessions', tag: 'Speak',
    line: 'Weekly certified fluency batches and impromptu debates. 100% free.',
    detail: 'Small, certified fluency batches that run every week, including Mrs. Shukla\'s Fluency Chapters with Monday and Wednesday slots and a cap of four learners per batch, so everyone gets stage time.',
    who: ['student'], format: 'Weekly, small batches', cta: 'slot',
  },
  {
    id: 'nutrients', icon: 'Brain', name: 'Mind Nutrients', tag: 'Think',
    line: 'Invite-only peer sessions on valuations, AI and business strategy.',
    detail: 'Deep-dive circles where members break down valuations, AI shifts and business strategy together. Entry is by invite allocation to keep the room sharp.',
    who: ['student', 'founder'], format: 'Invite-only', cta: 'nutrients',
  },
  {
    id: 'live', icon: 'ChartColumn', name: 'Live Projects', tag: 'Work',
    line: 'Multi-city field assignments: audits, market research, activations.',
    detail: 'Real-world work. Stock audits, mystery audits, fixed-asset audits, pan-India market and youth research, and campus activations across Delhi NCR, Mumbai, Bengaluru, Pune, Kolkata and tier-2/3 hubs.',
    who: ['student', 'brand'], format: 'Field, multi-city', cta: 'partner',
  },
  {
    id: 'inspire', icon: 'Presentation', name: 'InspireTalk', tag: 'Lead',
    line: 'Speaker sessions with industry leaders, VPs and founders.',
    detail: 'Leaders tell the story behind the title, then take questions from the floor. Members practise the art of asking the one question that gets remembered.',
    who: ['student', 'brand'], format: 'Speaker sessions', cta: 'community',
  },
  {
    id: 'theatre', icon: 'Drama', name: 'Theatre Group', tag: 'Create',
    line: 'Stage acting, storytelling and scriptwriting.',
    detail: 'Where voice meets performance. Members write, rehearse and perform, and learn to hold a room with presence, pause and story.',
    who: ['student'], format: 'Rehearsals + shows', cta: 'community',
  },
  {
    id: 'brand', icon: 'IdCard', name: 'LinkedIn Personal Branding', tag: 'Grow',
    line: 'Profile optimisation and CV reviews.',
    detail: 'Turn what you did on stage into a profile recruiters read. Peer CV reviews, headline rewrites and posting practice.',
    who: ['student'], format: 'Reviews + clinics', cta: 'community',
  },
  {
    id: 'blueprint', icon: 'DraftingCompass', name: 'Blueprint Syndicate', tag: 'Build',
    line: 'Business model and prototype design.',
    detail: 'Bring a problem, leave with a business model and a prototype plan. Teams pressure-test ideas with frameworks and peer critique.',
    who: ['student', 'founder'], format: 'Build sprints', cta: 'community',
  },
  {
    id: 'startup', icon: 'Rocket', name: 'Start-Up Group', tag: 'Build',
    line: 'Funding expos, VC pathways and pitch arenas.',
    detail: 'From first pitch to first cheque. Pitch arenas, funding expos, VC pathways and co-founder matching for student and early founders.',
    who: ['founder'], format: 'Pitch arenas', cta: 'pitch',
  },
  {
    id: 'circle', icon: 'HeartHandshake', name: 'Connect Circle', tag: 'Belong',
    line: 'Peer support circles for stress and isolation.',
    detail: 'Small, safe circles to talk about the hard parts: pressure, isolation, burnout. Online circles and offline city chapters, including Bengaluru meetups.',
    who: ['student'], format: 'Circles + city meetups', cta: 'community',
  },
  {
    id: 'social', icon: 'Sprout', name: 'InteractUp Social', tag: 'Serve',
    line: 'Grassroots welfare drives across schools and communities.',
    detail: 'Members take their skills to schools and communities through grassroots welfare drives, speaking workshops and awareness campaigns.',
    who: ['student', 'college', 'brand'], format: 'Drives', cta: 'community',
  },
  {
    id: 'intl', icon: 'Globe', name: 'InteractUp International', tag: 'Lead',
    line: 'Monthly international youth conferences and global meets.',
    detail: 'Monthly online global meets and international youth conferences that put Indian students in rooms with peers from other countries, plus international delegation exposure for chapters.',
    who: ['student', 'college'], format: 'Monthly, online', cta: 'community',
  },
];

export const PERSONAS = {
  student: {
    label: 'Student',
    eyebrow: 'For students & young professionals',
    title: ['Find your voice.', 'Then use it.'],
    sub: 'A 100% free community where 6,000+ students and young professionals practise speaking, debating and leading every single week.',
    primary: { text: 'Join free on WhatsApp', href: 'community' },
    secondary: { text: 'Try the 30-second booth', href: '#booth' },
  },
  college: {
    label: 'College',
    eyebrow: 'For colleges & institutions',
    title: ['Bring the stage', 'to your campus.'],
    sub: 'Launch an official InteractUp chapter, run competitions and live projects, or book a multi-day University Immersion Program in New Delhi.',
    primary: { text: 'Plan a campus chapter', href: '#colleges' },
    secondary: { text: 'Estimate an immersion', href: '#estimator' },
  },
  brand: {
    label: 'Brand',
    eyebrow: 'For companies, brands & partners',
    title: ['Reach India\'s', 'most active youth.'],
    sub: 'Field audits, youth research, campus activations and branded competitions, delivered by a trained member network across 45+ campuses.',
    primary: { text: 'Build a partnership brief', href: '#partners' },
    secondary: { text: 'See live project tracks', href: '#partners' },
  },
  founder: {
    label: 'Founder',
    eyebrow: 'For founders & aspiring entrepreneurs',
    title: ['Pitch louder.', 'Build sharper.'],
    sub: 'Pitch arenas, funding expos, VC pathways and co-founder matching, plus invite-only strategy circles with people who build.',
    primary: { text: 'Submit your pitch deck', href: 'pitch' },
    secondary: { text: 'Explore founder tracks', href: '#founders' },
  },
};

export const PROMPTS = {
  impromptu: [
    'The most underrated skill nobody teaches in college is…',
    'If you could delete one app from every phone in India, which one and why?',
    'Convince us that failure should be on your CV.',
    'What would your city look like if students ran it for a year?',
    'Defend the most unpopular opinion you hold.',
    'Explain your degree to a ten-year-old.',
    'Should attendance be optional in college?',
    'The best advice you ever ignored.',
  ],
  persuade: [
    'Sell us a pencil like it is a startup raising its Series A.',
    'Persuade a sceptical principal to start a debate club.',
    'Convince a brand to sponsor a student event in 30 seconds.',
    'Pitch a four-day work week to an old-school CEO.',
    'Argue for or against AI writing your assignments.',
  ],
  story: [
    'Tell us about a moment you were the only one who spoke up.',
    'Describe the first time you were truly nervous on stage.',
    'A small decision that changed everything.',
    'The teacher who changed how you think.',
  ],
  interview: [
    'Tell me about yourself, without reading your CV.',
    'Why should we pick you over 500 other applicants?',
    'Describe a time you led without a title.',
    'What is your biggest weakness, honestly?',
    'Where do you see yourself in five years?',
  ],
};

export const FILLERS = ['um', 'uh', 'umm', 'uhh', 'like', 'basically', 'actually', 'literally', 'you know', 'so yeah', 'matlab', 'na'];

export const QUIZ = [
  {
    q: 'What do you want most from the next 3 months?',
    a: [
      { t: 'Speak without my heart racing', s: { core: 3, fluency: 3, theatre: 1 } },
      { t: 'Real work experience on my CV', s: { live: 3, brand: 2, pro: 1 } },
      { t: 'Start or grow my own venture', s: { startup: 3, blueprint: 3, nutrients: 1 } },
      { t: 'People who get me', s: { circle: 3, social: 2, intl: 1 } },
    ],
  },
  {
    q: 'Pick the room you would walk into first.',
    a: [
      { t: 'A packed debate hall', s: { core: 2, inspire: 1 } },
      { t: 'A city street with a clipboard', s: { live: 2, social: 1 } },
      { t: 'A pitch stage with investors', s: { startup: 2, nutrients: 1 } },
      { t: 'A rehearsal room with a script', s: { theatre: 3 } },
    ],
  },
  {
    q: 'How much time can you give each week?',
    a: [
      { t: 'An hour or two', s: { fluency: 2, brand: 1, circle: 1 } },
      { t: 'A weekend afternoon', s: { core: 1, inspire: 2, intl: 1 } },
      { t: 'Serious time, I am all in', s: { live: 2, startup: 1, blueprint: 1 } },
      { t: 'Whenever the circle meets', s: { circle: 2, nutrients: 1, pro: 1 } },
    ],
  },
];

export const LADDER = [
  { lvl: '01', name: 'Listener', what: 'Join the community, sit in on a debate, watch how others hold the room.', unlock: 'Community access' },
  { lvl: '02', name: 'Speaker', what: 'Take your first 30 seconds. Join a weekly fluency batch or impromptu round.', unlock: 'Fluency certificate' },
  { lvl: '03', name: 'Competitor', what: 'Enter national speaking competitions, casing challenges and pitch arenas.', unlock: 'Competition record' },
  { lvl: '04', name: 'Project Lead', what: 'Run a live project, a campus activation or a city meetup.', unlock: 'Live project credential' },
  { lvl: '05', name: 'Mentor', what: 'Coach new members, host sessions and join the National Core Committee.', unlock: 'Leadership role' },
];

export const CHAPTER_BENEFITS = [
  { icon: 'Trophy', t: 'Campus competitions', d: 'Debates, pitch arenas and speaking championships run on your campus.' },
  { icon: 'FlaskConical', t: 'R&D integration', d: 'Research tracks and youth-insight projects students can put on a CV.' },
  { icon: 'ClipboardList', t: 'Campus live projects', d: 'Field assignments for students, coordinated by InteractUp.' },
  { icon: 'Briefcase', t: 'Campus internships', d: 'Internship pathways for chapter members.' },
  { icon: 'Plane', t: 'International delegation exposure', d: 'A route into monthly global meets and international youth conferences.' },
  { icon: 'Landmark', t: 'Campus immersion programs', d: 'Multi-day experiential learning cohorts, including New Delhi editions.' },
];

export const PEDAGOGY = [
  { t: 'Applied simulation', d: 'Teams solve a live challenge, like the Real Delhi Market Challenge with a starting seed amount.' },
  { t: 'Facilitated debrief', d: 'Facilitators unpack what happened and why.' },
  { t: '360° observation', d: 'Peers and mentors observe and score leadership behaviours.' },
  { t: 'Faculty insights', d: 'Faculty receive structured observations on each student.' },
];

export const LIVE_TRACKS = [
  { id: 'mystery', icon: 'ScanSearch', t: 'Mystery audits', d: 'Trained members test your customer experience as real shoppers.' },
  { id: 'asset', icon: 'Building2', t: 'Fixed asset audits', d: 'Physical verification of assets across locations.' },
  { id: 'stock', icon: 'Package', t: 'Stock audits', d: 'Inventory counts and reconciliation at the point of sale.' },
  { id: 'research', icon: 'ChartColumn', t: 'Market & youth research', d: 'Pan-India surveys and interviews with students and young professionals.' },
  { id: 'activation', icon: 'Megaphone', t: 'Campus activation', d: 'On-ground awareness drives across 45+ campuses.' },
  { id: 'competition', icon: 'Trophy', t: 'Branded competitions', d: 'A national competition built around your brand and brief.' },
];

export const CITIES = ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Kolkata', 'Tier-2/3 hubs'];

export const RHYTHM = [
  { when: 'Every week', items: ['Certified fluency batches', 'Impromptu debates & JAM', 'Mock interviews'] },
  { when: 'Weekends', items: ['Weekend sessions', 'Theatre rehearsals', 'Blueprint build sprints'] },
  { when: 'Every month', items: ['International global meet', 'InspireTalk speaker session', 'Connect Circle city meetups'] },
  { when: 'All year', items: ['National competitions', 'Live projects across cities', 'Campus immersion cohorts'] },
];

export const FORMATS = ['Debate', 'JAM', 'Extempore', 'Mock Press', 'Turncoat', 'Mock Interview', 'Pitch Arena', 'Casing Challenge', 'Storytelling', 'Theatre', 'InspireTalk', 'Global Meet'];
