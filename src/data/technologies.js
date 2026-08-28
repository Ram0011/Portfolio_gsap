/** Capabilities — large interactive rows, not small cards. */
export const CAPABILITIES = [
  {
    n: '01',
    title: 'Frontend',
    summary: 'Interfaces, state and rendering.',
    items: ['React.js', 'JavaScript', 'TypeScript', 'Next.js', 'React Native'],
  },
  {
    n: '02',
    title: 'Backend',
    summary: 'Services, routing and business logic.',
    items: ['Node.js', 'Express.js', 'Spring Boot', 'REST APIs', 'C#'],
  },
  {
    n: '03',
    title: 'Data',
    summary: 'Schemas, queries and persistence.',
    items: ['MySQL', 'MongoDB', 'Firebase'],
  },
  {
    n: '04',
    title: 'Architecture',
    summary: 'How the pieces are allowed to talk.',
    items: ['Microservices', 'Authentication', 'RBAC', 'API Design', 'Database Design'],
  },
  {
    n: '05',
    title: 'Tools',
    summary: 'The day-to-day workbench.',
    items: ['Git', 'GitHub', 'Postman', 'Vite', 'XAMPP'],
  },
]

/**
 * Tech stack — editorial list.
 * `glyph` is the oversized background mark shown on hover.
 */
export const TECH_GROUPS = [
  {
    title: 'Frontend',
    items: [
      { name: 'React.js', glyph: 'REACT' },
      { name: 'TypeScript', glyph: 'TS' },
      { name: 'Next.js', glyph: 'NEXT' },
      { name: 'Tailwind CSS', glyph: 'TW' },
      { name: 'HTML5', glyph: 'HTML' },
      { name: 'CSS3', glyph: 'CSS' },
      { name: 'Bootstrap', glyph: 'BS' },
      { name: 'Ant Design', glyph: 'ANTD' },
      { name: 'React Native', glyph: 'RN' },
    ],
  },
  {
    title: 'Backend',
    items: [
      { name: 'Node.js', glyph: 'NODE' },
      { name: 'Express.js', glyph: 'EXPR' },
      { name: 'Spring Boot', glyph: 'SPRING' },
      { name: 'REST APIs', glyph: 'REST' },
      { name: '.NET', glyph: '.NET' },
      { name: 'C#', glyph: 'C#' },
    ],
  },
  {
    title: 'Database',
    items: [
      { name: 'MySQL', glyph: 'SQL' },
      { name: 'MongoDB', glyph: 'MONGO' },
      { name: 'Firebase', glyph: 'FB' },
    ],
  },
  {
    title: 'Tools',
    items: [
      { name: 'Git', glyph: 'GIT' },
      { name: 'GitHub', glyph: 'HUB' },
      { name: 'Postman', glyph: 'POST' },
      { name: 'Vite', glyph: 'VITE' },
      { name: 'XAMPP', glyph: 'XAMPP' },
    ],
  },
]
