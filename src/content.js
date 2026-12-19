export const profile = {
  name: 'Devaditya Roy',
  role: 'Creative Developer.',
  bio: 'I’m Devaditya Roy, a software engineer with a soft spot for design.',
  statement: 'I’m Devaditya. I write software and design the way it feels.',
  interests:
    'I build productivity tools at and spend my free time behind a camera. Framing a photo and designing an interface start with the same question for me. What should you notice first?',
  email: 'devadityar9@gmail.com',
  github: 'https://github.com/devadityaroy',
}

export const projects = [
  {
    title: 'ClaimSight',
    tagline: 'A second look at property damage claims.',
    category: 'React · TypeScript · Vite · Tailwind CSS',
    image: '/art/claims.webp',
    alt: 'An illustrated ClaimSight scanner reviewing a photo of a damaged roof',
    repository: 'Repair-Estimates',
    description:
      'When a repair estimate disagrees with a photo, the adjuster needs to see why. I built a console that links each flagged discrepancy to the original image or PDF page.',
    detail:
      'The demo simulates the analysis behind a typed API. Reviewers can check each citation and export their findings as PDF, CSV or JSON.',
  },
  {
    title: 'Tessera',
    tagline: 'Support replies you can trace back to the source.',
    category: 'Python · Hybrid search · SQLite · REST API',
    image: '/art/tessera.webp',
    alt: 'A cobalt blue Tessera printer issuing a numbered support ticket',
    repository: 'Agentic-Support-Ticket',
    description:
      'I built a five-agent pipeline that classifies a ticket, finds relevant documentation and drafts a reply using only that evidence. It can ask for more detail or hand the case to a person.',
    detail:
      'Tessera combines keyword and semantic search. The same pipeline runs offline or with hosted services, with 47 evaluation cases covering eight metrics.',
  },
  {
    title: 'SeeForMe',
    tagline: 'A visual assistant for people with low vision.',
    category: 'React · JavaScript · TensorFlow.js · PWA',
    image: '/art/vision.webp',
    alt: 'An ivory SeeForMe camera with a glowing lens and audio indicator',
    repository: 'Real-Time-Visual-Assistance',
    description:
      'I separated urgent hazard alerts from slower requests like reading a sign. Detection runs on the device, with a target response time under 200 ms, even offline.',
    detail:
      'Voice commands, audio cues and haptics help users find objects and read text. I separated the logic from browser APIs so I could test it with 93 unit tests.',
  },
]

export const playground = [
  {
    title: 'Forma',
    tagline: 'A synthesizer you can play in your browser.',
    demo: 'notes',
    category: 'Interactive audio',
    image: '/art/forma.webp',
    focus: 0.13,
    alt: 'A cream synthesizer with orange keys and glowing sequencer lights',
    description:
      'What would a browser instrument feel like under your fingertips? Play a few notes, then start the loop and improvise over it.',
  },
  {
    title: 'Relay',
    tagline: 'A pocket tape deck with two sides to the story.',
    demo: 'tape',
    category: 'Product design',
    image: '/art/relay.webp',
    focus: 0.13,
    alt: 'A blue metal cassette player with a silver volume dial',
    description:
      'A music player built around the ritual of turning a tape over. Play the loop, then flip to side B to hear a second melody over the same beat.',
  },
  {
    title: 'Luma',
    tagline: 'A light installation that moves in waves.',
    demo: 'lights',
    category: 'Creative coding',
    image: '/art/luma.webp',
    alt: 'An undulating installation of luminous orange and ivory glass tubes',
    description:
      'Each tube follows its neighbor with a slight delay. Move the slider to change how many waves of light travel across the room.',
  },
]

export const role = {
  company: 'Tata Consultancy Services',
  title: 'Systems Engineer (System Engineer / Salesforce Associate)',
  dates: 'Jan 2026 – Present',
  location: 'Coimbatore, Tamil Nadu, India',
}
export const experience = [
  {
    title: 'Production',
    description:
      'I triage Salesforce CRM incidents by severity for an enterprise retail client, keep stakeholders updated and resolve issues within the agreed service levels.',
  },
  {
    title: 'Root cause analysis',
    description:
      'I trace bugs through Apex, Flows and Lightning components, test each fix in a sandbox before release and document the cause and solution in the ticket.',
  },
  {
    title: 'Enhancements',
    description:
      'I work with QA and teams across the business to deliver change requests through Salesforce configuration, automation and data fixes.',
  },
]
export const education = [
  {
    meta: 'Sep 2021 – Sep 2025 · Kolkata, India',
    title: 'Information Technology',
    description: 'Institute of Engineering & Management (IEM)',
    result: 'Bachelor of Technology · CGPA 8.35 / 10',
  },
  {
    meta: 'Completed Jun 2021 · Kolkata, India',
    title: 'Computer Science',
    description: 'St. Stephen’s School, DumDum',
    result: 'Higher Secondary · 88.16%',
  },
]
export const lists = {
  certificates: {
    title: 'Certifications',
    label: 'Education',
    items: [
      ['Google Cloud Facilitator Program', 'Qwiklabs / Google Cloud'],
      ['Android Development with Kotlin', 'SmartInternz / Google'],
      ['Claude Architect Professional Certification', 'Anthropic'],
    ],
  },
  skills: {
    title: 'My toolkit',
    label: 'About me',
    items: [
      [
        'Languages',
        'JAVA, Python, JavaScript, TypeScript, Kotlin, HTML and CSS',
      ],
      [
        'Frameworks and libraries',
        'React, Tailwind CSS, TensorFlow.js, .NET Framework and Android SDK',
      ],
      [
        'Tools and platforms',
        'Salesforce CRM, Git, GitHub, Google Cloud, Figma and Canva',
      ],
      [
        'Engineering',
        'REST APIs, hybrid search, system design, OOP, MVVM, Agile, Scrum, SDLC and technical documentation',
      ],
    ],
  },
}
