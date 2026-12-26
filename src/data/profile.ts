// Every fact on this site comes from Ashu's resume fact bank and the measured
// results committed in each project's repository. Nothing here is estimated.

/** Last month at Hostiggo, e.g. "Nov 2026". Empty: only the start month is shown. */
export const HOSTIGGO_END = ''

export const person = {
  name: 'Ashu Kumar Jha',
  initials: 'AKJ',
  role: 'Software engineer',
  education: 'B.Tech CSAM, IIIT-Delhi, 2026',
  email: 'ashu22115@iiitd.ac.in',
  github: 'https://github.com/ashukumarjha108',
  githubLabel: 'github.com/ashukumarjha108',
  linkedin: 'https://www.linkedin.com/in/ashukumarjha',
  linkedinLabel: 'linkedin.com/in/ashukumarjha',
  site: 'https://ashukj.netlify.app',
  resume: '/Ashu_Kumar_Jha_Resume.pdf',
} as const

export type Role = {
  id: string
  company: string
  url: string
  title: string
  start: string
  end: string
  bullets: string[]
  tags: string[]
}

export const experience: Role[] = [
  {
    id: 'scale',
    company: 'Scale AI',
    url: 'https://scale.com/',
    title: 'Software Developer (Contract)',
    start: 'Mar 2026',
    end: 'Present',
    bullets: [
      'Contribute to training advanced **AI agents**, including autonomous **coding assistants** such as **OpenClaw**.',
    ],
    tags: ['AI agents', 'LLMs'],
  },
  {
    id: 'hostiggo',
    company: 'Hostiggo',
    url: 'https://www.hostiggo.com/',
    title: 'Backend Developer (Founding Team)',
    start: 'Feb 2026',
    end: HOSTIGGO_END,
    bullets: [
      'Built the backend of **Hostiggo**, a homestay booking platform co-founded with peers, in **Node.js** and **Express**, then re-architected the services in **Go** for better performance and scalability.',
      'Shipped a **Razorpay** payment backend and a **KYC verification microservice** that validates Aadhaar, PAN, passport and bank accounts through the **Surepass** API.',
      'Configured **Cloudflare** for the platform’s domain, DNS and security management.',
    ],
    tags: ['Go', 'Node.js', 'Express', 'Razorpay', 'Cloudflare'],
  },
  {
    id: 'llumo',
    company: 'LLUMO AI',
    url: 'https://llumo.ai/',
    title: 'Software Developer (Part-time)',
    start: 'Sep 2025',
    end: 'Feb 2026',
    bullets: [
      'Developed **FastAPI** back-end services, API integrations and scalable **MongoDB** data handling for enterprise-grade AI client platforms.',
      'Ran data exploration and feature analysis to find patterns, guide model selection and improve prediction accuracy for **machine learning** products.',
    ],
    tags: ['FastAPI', 'MongoDB', 'Machine learning'],
  },
]

export const education = {
  school: 'IIIT-Delhi',
  schoolFull: 'Indraprastha Institute of Information Technology Delhi',
  degree: 'B.Tech in Computer Science and Applied Mathematics (CSAM)',
  start: 'Nov 2022',
  end: 'Apr 2026',
  coursework: [
    'Data Structures and Algorithms',
    'Operating Systems',
    'Computer Networks',
    'Database Management Systems',
    'Machine Learning',
    'Artificial Intelligence',
    'Advanced Programming',
  ],
  leadership:
    'Organizing team member for four IIIT-Delhi festivals: **Odyssey** (cultural), **Esya** (technical), **E-Summit** (entrepreneurship) and **Astra** (sports).',
} as const

/** "Feb 2026 – Nov 2026", or just the start when the end is unknown. */
export function dateRange(start: string, end: string): string {
  return end ? `${start} – ${end}` : start
}

export type SkillGroup = { label: string; items: string[] }

export const skills: SkillGroup[] = [
  { label: 'Languages', items: ['Python', 'Go', 'TypeScript', 'JavaScript', 'SQL', 'Java', 'C++', 'C', 'Kotlin'] },
  {
    label: 'Generative AI',
    items: ['LLMs', 'RAG', 'AI agents', 'MCP', 'Embeddings', 'Vector search', 'FAISS', 'Claude API', 'Gemini API', 'LangChain', 'Hugging Face'],
  },
  {
    label: 'ML & retrieval',
    items: ['Recommender systems', 'Learning to rank', 'Information retrieval', 'LightGBM', 'scikit-learn', 'PyTorch', 'pandas', 'NumPy', 'SciPy'],
  },
  {
    label: 'Backend',
    items: ['FastAPI', 'Node.js', 'Express', 'Django', 'Django Channels', 'REST APIs', 'WebSockets', 'Microservices', 'asyncio', 'Razorpay', 'OAuth'],
  },
  { label: 'Data', items: ['PostgreSQL', 'SQLite', 'MongoDB', 'MySQL', 'Transactions', 'Concurrency'] },
  { label: 'Infra & quality', items: ['Docker', 'GitHub Actions', 'CI/CD', 'AWS', 'Cloudflare', 'Linux', 'Git', 'pytest', 'Load testing'] },
  { label: 'Frontend', items: ['React', 'Next.js', 'Tailwind CSS'] },
]

/** Where each skill shows up in real work on this page (only where it truly does). */
export const skillEvidence: Record<string, string[]> = {
  Python: ['CiteWise', 'ShelfSense', 'LLUMO AI'],
  Go: ['FlashCart', 'Hostiggo'],
  TypeScript: ['Hostiggo services', 'this site'],
  JavaScript: ['Stackify', 'Hostiggo'],
  SQL: ['FlashCart', 'BigStep-CustomFit'],
  Java: ['Stick Hero'],
  Kotlin: ['Weatherly'],
  LLMs: ['Scale AI', 'MCP server'],
  RAG: ['CiteWise'],
  'AI agents': ['Scale AI', 'MCP server'],
  MCP: ['MCP server'],
  Embeddings: ['CiteWise', 'ShelfSense'],
  'Vector search': ['CiteWise', 'ShelfSense'],
  FAISS: ['CiteWise'],
  'Claude API': ['CiteWise', 'ShelfSense'],
  'Gemini API': ['MCP server'],
  'Recommender systems': ['ShelfSense'],
  'Learning to rank': ['ShelfSense'],
  'Information retrieval': ['CiteWise', 'ShelfSense'],
  LightGBM: ['ShelfSense'],
  'scikit-learn': ['ShelfSense'],
  pandas: ['ShelfSense'],
  NumPy: ['ShelfSense', 'CiteWise'],
  SciPy: ['ShelfSense'],
  FastAPI: ['CiteWise', 'ShelfSense', 'LLUMO AI'],
  'Node.js': ['Hostiggo', 'Stackify'],
  Express: ['Hostiggo', 'Stackify'],
  Django: ['Real-Time Chat'],
  'Django Channels': ['Real-Time Chat'],
  'REST APIs': ['FlashCart', 'CiteWise', 'ShelfSense', 'Hostiggo'],
  WebSockets: ['Real-Time Chat'],
  Microservices: ['Hostiggo'],
  asyncio: ['CiteWise'],
  Razorpay: ['Hostiggo'],
  OAuth: ['Stackify'],
  PostgreSQL: ['FlashCart'],
  SQLite: ['CiteWise'],
  MongoDB: ['LLUMO AI', 'Stackify'],
  MySQL: ['BigStep-CustomFit'],
  Transactions: ['FlashCart', 'CiteWise'],
  Concurrency: ['FlashCart'],
  Docker: ['FlashCart', 'CiteWise', 'ShelfSense'],
  'GitHub Actions': ['FlashCart', 'CiteWise', 'ShelfSense'],
  'CI/CD': ['FlashCart', 'CiteWise', 'ShelfSense'],
  Cloudflare: ['Hostiggo'],
  pytest: ['CiteWise', 'ShelfSense'],
  Git: ['every project on this page'],
  'Load testing': ['FlashCart'],
  React: ['Stackify', 'this site'],
  'Tailwind CSS': ['Stackify', 'Real-Time Chat', 'this site'],
}
