export const EXPERIENCE = [
  {
    id: 'softmate',
    role: 'Full Stack Developer',
    company: 'Softmate Systems',
    period: 'January 2026 — Present',
    location: 'Pune, Maharashtra',
    current: true,
    summary:
      'Building production web applications for Government of Maharashtra projects, including UDD and ZPBDMS.',
    responsibilities: [
      'Building production web applications for Government of Maharashtra projects — UDD and ZPBDMS.',
      'Developing REST APIs using Express.js and Node.js.',
      'Integrating APIs with the React frontend.',
      'Implementing financial and administrative workflow logic.',
      'Processing data with MySQL and optimizing SQL queries.',
      'Debugging frontend and backend integration issues.',
      'Building reusable Bootstrap components.',
      'Testing APIs with Postman.',
    ],
    stack: ['React', 'Node.js', 'Express.js', 'MySQL', 'Bootstrap', 'Postman', 'REST APIs'],
  },
]

/** ZPBDMS gets its own spotlight treatment — facts only, per the resume. */
export const SPOTLIGHT = {
  acronym: 'ZPBDMS',
  fullName: 'Zilla Parishad Budget Distribution Management System',
  scale: 'Government-scale system',
  note: 'Identified in my resume as the second-largest IT project of the Government of Maharashtra.',
  pillars: [
    {
      n: '01',
      title: 'Budget Distribution',
      body: 'Allocation logic across administrative units, expressed as reviewable, auditable steps.',
    },
    {
      n: '02',
      title: 'Workflow',
      body: 'Multi-stage financial and administrative approval paths modelled in the application layer.',
    },
    {
      n: '03',
      title: 'Data Administration',
      body: 'MySQL data processing and query optimization behind the reporting and retrieval surfaces.',
    },
  ],
}

export const EDUCATION = [
  {
    qualification: 'PG-DAC',
    institution: 'CDAC — Know-IT Training Centre, Pune',
    period: 'February 2025 — August 2025',
    focus: [
      'Java',
      '.NET',
      'C#',
      'Spring Boot',
      'React.js',
      'JavaScript',
      'Node.js',
      'SQL',
      'MySQL',
      'MongoDB',
      'REST API development',
    ],
  },
  {
    qualification: 'B.E. Electronics Engineering',
    institution: 'KDK College of Engineering, Nagpur',
    period: '2019 — 2023',
    focus: [],
  },
]

export const CERTIFICATIONS = [
  { title: 'The Complete 2023 Web Development Bootcamp', kind: 'Course' },
  { title: 'Master the Coding Interview', kind: 'Course' },
  { title: 'Web Development Internship', kind: 'Prodigy InfoTech' },
]
