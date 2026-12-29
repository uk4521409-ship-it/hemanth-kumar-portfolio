export const SITE_CONFIG = {
  name: 'Hemanth Kumar',
  shortName: 'HK',
  role: 'Full Stack Developer',
  headline:
    'Electronics and Communication Engineering Student | Java Developer | Full Stack Developer',
  tagline:
    'Focused on writing clean Java and full-stack web applications that solve real-world problems with reliable backend logic and simple, accessible interfaces.',
  location: 'Chennai, India',
  email: 'uk4521409@gmail.com',
  githubUrl: 'https://github.com/uk4521409-ship-it',
  // Replace with your exact LinkedIn profile URL (e.g. https://www.linkedin.com/in/your-handle)
  linkedinUrl: 'https://www.linkedin.com',
  // Drop your portrait image into public/profile.jpg and set `${import.meta.env.BASE_URL}profile.jpg`
  photoUrl: '',
  // Drop a custom PDF into public/resume.pdf and set `${import.meta.env.BASE_URL}resume.pdf` to trigger direct file download
  resumeUrl: '',
  aboutParagraphs: [
    'I am pursuing a B.E. in Electronics and Communication Engineering with a strong interest in software engineering, Java development, and structured problem-solving.',
    'Alongside my core ECE foundation, I actively develop full-stack web applications using modern frontend and backend technologies — from responsive React.js interfaces to Express.js APIs, MySQL schemas, and Firebase cloud databases.',
    'I enjoy turning practical ideas into dependable, real-world software, and I am continuously sharpening my engineering skills as I prepare to contribute to a product-focused software development team.',
  ],
  aboutHighlights: [
    { label: 'Degree', value: 'B.E. ECE' },
    { label: 'Core Focus', value: 'Java & Full Stack' },
    { label: 'Goal', value: 'Real-World Software' },
  ],
  skillGroups: [
    {
      title: 'Programming',
      subtitle: 'Core languages & OOP problem-solving',
      key: 'code',
      items: ['Java', 'JavaScript'],
    },
    {
      title: 'Frontend',
      subtitle: 'Responsive UI & component architecture',
      key: 'layout',
      items: ['HTML', 'CSS', 'React.js'],
    },
    {
      title: 'Backend',
      subtitle: 'REST APIs & server-side logic',
      key: 'server',
      items: ['Node.js', 'Express.js'],
    },
    {
      title: 'Database',
      subtitle: 'Relational SQL & real-time cloud data',
      key: 'database',
      items: ['MySQL', 'Firebase'],
    },
    {
      title: 'Tools',
      subtitle: 'Version control, workflow & editor',
      key: 'wrench',
      items: ['Git', 'GitHub', 'VS Code'],
    },
  ],
  education: [
    {
      degree: 'B.E. Electronics and Communication Engineering',
      institution: 'Undergraduate Engineering Program',
      period: 'Currently Pursuing',
      summary:
        'Building a strong foundation in analytical thinking, core electronics, and software development — applying engineering discipline to Java programming and full-stack web applications.',
      focusAreas: [
        'Java & Object-Oriented Programming',
        'Problem Solving & Data Structures',
        'Database Management (MySQL & Firebase)',
        'Full-Stack Web Development',
        'Digital Electronics & Communication',
      ],
    },
  ],
}

/**
 * Verified public repositories from GitHub shown strictly as a clean preview
 * until Firebase environment secrets are configured.
 * Once Firebase is connected, live Cloud Firestore projects replace this list automatically.
 */
export const FEATURED_GITHUB_PROJECTS = [
  {
    id: 'featured-portfolio',
    title: 'Developer Portfolio Platform',
    category: 'Full-Stack',
    role: 'Full-Stack Developer',
    shortDescription:
      'Responsive developer portfolio featuring a real-time Firebase Cloud Firestore database, Storage image uploads, role-restricted Admin Dashboard, and clean recruiter-focused UI.',
    technologies: ['React.js', 'Vite', 'Tailwind CSS', 'Firebase'],
    githubUrl: 'https://github.com/uk4521409-ship-it/hemanth-kumar-portfolio',
    liveDemoUrl: 'https://uk4521409-ship-it.github.io/hemanth-kumar-portfolio/',
    repoSlug: 'uk4521409-ship-it/hemanth-kumar-portfolio',
    status: 'Completed',
    completionDate: '2026-12-29',
    featured: true,
    isExternalPreview: true,
  },
  {
    id: 'featured-academic-agent',
    title: 'Academic Agent',
    category: 'Full-Stack',
    role: 'Developer',
    shortDescription:
      'Web application built with TypeScript, JavaScript, Node.js, and Firebase that integrates the Gemini API to assist with structured academic workflows.',
    technologies: ['TypeScript', 'JavaScript', 'Node.js', 'Firebase'],
    githubUrl: 'https://github.com/uk4521409-ship-it/Academic-Agent',
    liveDemoUrl: '',
    repoSlug: 'uk4521409-ship-it/Academic-Agent',
    status: 'Completed',
    completionDate: '2026-09-06',
    featured: true,
    isExternalPreview: true,
  },
]

export const PROJECT_CATEGORIES = [
  'Full-Stack',
  'Java',
  'Frontend',
  'Backend',
  'AI / ML',
  'Database',
  'Other',
]

export const PROJECT_STATUSES = ['Completed', 'In Progress']

export const TECH_SUGGESTIONS = [
  'Java',
  'JavaScript',
  'React.js',
  'Node.js',
  'Express.js',
  'MySQL',
  'Firebase',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'TypeScript',
  'Git',
  'GitHub',
  'VS Code',
  'REST API',
]
