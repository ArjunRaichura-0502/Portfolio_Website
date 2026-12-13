import heroWorkspaceImg from '../assets/images/hero_engineering_workspace_1797075879823.jpg';
import eduStudyingImg from '../assets/images/edu_student_studying_1797077132783.jpg';
import eduDiscussingImg from '../assets/images/edu_students_discussing_1797077132414.jpg';
import eduEnjoyingImg from '../assets/images/edu_students_enjoying_1797077131582.jpg';
import certIbmImg from '../assets/certificates/cert_ibm_python.png';
import certNvidiaImg from '../assets/certificates/cert_nvidia_ai.png';
import certLibfImg from '../assets/certificates/cert_libf_expo.png';
import type { BlogPost } from '../utils/portfolioLogic';

export const HERO_MEDIA = {
  imageUrl: heroWorkspaceImg,
  imageAlt:
    'Minimalist engineering desk by a sunlit window with a laptop displaying analytics charts and an open notebook',
};

export const EDUCATIONAL_MEDIA = {
  studying: {
    imageUrl: eduStudyingImg,
    imageAlt: 'Engineering student focused at a library desk studying Python and data science notes',
    caption: 'Focused study · Python & Data Science',
  },
  discussing: {
    imageUrl: eduDiscussingImg,
    imageAlt: 'Computer engineering students discussing ideas and collaborating around a campus table',
    caption: 'Team dialogue · DJSCE COMPUTE & Ops',
  },
  enjoying: {
    imageUrl: eduEnjoyingImg,
    imageAlt: 'Students smiling outdoors on a green campus quad enjoying downtime after classes',
    caption: 'Life beyond code · Football, Chess & Travel',
  },
};

export const PERSONAL_INFO = {
  name: 'Arjun Raichura',
  age: 21,
  dateOfBirth: '30-06-2005',
  college: 'S.V.K.M Dwarkadas J. Sanghavi College of Engineering',
  degree: 'B.Tech in Computer Engineering (CSE-DS)',
  committeeRole: 'Member of DJSCE COMPUTE (Events & Operations)',
  headline: 'Data-driven code. Sharp prompts. Calm execution.',
  bio: '21-year-old CSE (Data Science) undergraduate turning raw data, structured prompts, and live event logistics into reliable outcomes.',
};

export const EDUCATIONAL_INFO = {
  institution: 'S.V.K.M Dwarkadas J. Sanghavi College of Engineering',
  degree: 'B.Tech in Computer Engineering (CSE-DS)',
  location: 'Mumbai, India',
  committee: 'DJSCE COMPUTE — Events & Operations',
  summary:
    'Specializing in Computer Engineering with Data Science focus, combining quantitative Python workflows, Java systems, and hands-on student operations.',
  focusAreas: [
    'Data Structures & Java OOP',
    'Python, Pandas & NumPy Analytics',
    'Prompt Engineering & AI Operations',
  ],
};

export const KEY_METRICS = [
  { label: 'DOB · 30-06-2005', value: '21 Yrs' },
  { label: 'Computer Engineering', value: 'CSE-DS' },
  { label: 'Verified Credentials', value: '3 Earned' },
  { label: 'Events & Operations', value: 'DJSCE COMPUTE' },
];

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issuedOn: string;
  detail: string;
  verifyUrl: string;
  verifyLabel: string;
  pdfPath: string;
  previewImage: string;
}

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-ibm',
    title: 'IBM: Python For Data Science and AI',
    issuer: 'IBM · Coursera',
    issuedOn: '02 Nov 2026',
    detail: 'Hands-on Python, Pandas, NumPy, and foundational AI workflows.',
    verifyUrl: 'https://www.coursera.org/account/accomplishments/verify/3UNI0623W1LJ',
    verifyLabel: 'Verify on Coursera',
    pdfPath: '/assets/aistudio/PYTHON_FOR_DATA_SCIENCE_CERTIFICATE_b52ef4e0.pdf',
    previewImage: certIbmImg,
  },
  {
    id: 'cert-nvidia',
    title: 'Nvidia: AI Infrastructure and Operations Fundamentals',
    issuer: 'NVIDIA · Coursera',
    issuedOn: '06 Nov 2026',
    detail: 'GPU compute architecture, AI pipelines, and operational reliability.',
    verifyUrl: 'https://coursera.org/share/62df3ba053840dbf1c956df9a33032ce',
    verifyLabel: 'Verify on Coursera',
    pdfPath: '/assets/aistudio/Nvidia_Certificate_fc41417e.pdf',
    previewImage: certNvidiaImg,
  },
  {
    id: 'cert-libf',
    title: 'LIBF Expo 2026',
    issuer: 'Lohana International Business Forum',
    issuedOn: '30 Jan – 1 Feb 2026',
    detail: 'Volunteered in Events & Operations at Jio World Convention Centre, Mumbai.',
    verifyUrl: 'https://www.linkedin.com/in/arjun-raichura-52964b3b9',
    verifyLabel: 'Verify on LinkedIn',
    pdfPath: '/assets/aistudio/LIBF_Expo_2026_Certificate__216b69ff.pdf',
    previewImage: certLibfImg,
  },
];

export interface TechnicalSkillItem {
  index: string;
  name: string;
  detail: string;
}

export const TECHNICAL_SKILLS: TechnicalSkillItem[] = [
  {
    index: '01',
    name: 'Python, Pandas, NumPy',
    detail: 'Clean pipelines, vectorized math, and fast exploratory analysis.',
  },
  {
    index: '02',
    name: 'Prompt Engineering',
    detail: 'Structured instructions and constraints built for high-quality outputs.',
  },
  {
    index: '03',
    name: 'Java',
    detail: 'Object-oriented logic, core data structures, and clean modular code.',
  },
];

export const PORTFOLIO_PROJECT = {
  title: 'Portfolio Website',
  developer: 'Arjun Raichura',
  year: '2026',
  summary:
    'Interactive personal portfolio showcasing verified credentials, resume preview, dark mode, and field notes.',
  stack: 'React · TypeScript · Tailwind CSS · Interactive Blog',
  githubUrl: 'https://github.com/ArjunRaichura-0502',
};

export interface PersonalSkillItem {
  name: string;
  description: string;
}

export const PERSONAL_SKILLS: PersonalSkillItem[] = [
  {
    name: 'Quick Learner',
    description: 'Picks up new frameworks and systems fast through hands-on practice.',
  },
  {
    name: 'Communication Skills',
    description: 'Keeps technical peers, teams, and event leads aligned with clarity.',
  },
  {
    name: 'Leadership',
    description: 'Guides people calmly under live deadlines and shifting schedules.',
  },
];

export interface ExtracurricularItem {
  id: string;
  organization: string;
  role: string;
  timeframe: string;
  description: string;
}

export const EXTRACURRICULAR_ACTIVITIES: ExtracurricularItem[] = [
  {
    id: 'libf-expo-2026',
    organization: 'Lohana International Business Forum (LIBF EXPO 2026)',
    role: 'Volunteered in Events & Operations',
    timeframe: 'Jan – Feb 2026',
    description: 'Live floor coordination, exhibitor readiness, and visitor logistics in Mumbai.',
  },
  {
    id: 'djsce-compute',
    organization: 'DJSCE COMPUTE',
    role: 'Member · Events & Operations',
    timeframe: 'Active Member',
    description: 'Planning technical events, schedules, and seamless on-ground execution.',
  },
];

export interface HobbyItem {
  category: string;
  title: string;
  description: string;
}

export const HOBBIES_AND_INTERESTS: HobbyItem[] = [
  {
    category: 'Sports',
    title: 'Football & Chess',
    description: 'Speed and teamwork on the pitch; foresight and strategy on the board.',
  },
  {
    category: 'Culture & Travel',
    title: 'Exploring New Places & Cultures',
    description: 'Discovering unfamiliar cities, local perspectives, and fresh ideas.',
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-pandas-numpy-habits',
    title: 'Three Pandas & NumPy Habits That Cleaned Up My Workflow',
    topic: 'Data & Python',
    publishedAt: 'Nov 2026',
    readMinutes: 4,
    summary:
      'Replacing row loops with NumPy masks and predictable Pandas chaining.',
    content: [
      'Early scripts often start with row-by-row loops, which slow down quickly as tables grow.',
      'Vectorized NumPy masks and clean Pandas method chaining cut noise, prevent silent mutation bugs, and keep transformations readable.',
      'Checking column schemas at the top of a notebook ensures clean data before a single chart is drawn.',
    ],
    keyTakeaways: [
      'Prefer vectorized NumPy masks over row loops.',
      'Keep cleaning steps linear with method chaining.',
      'Assert schemas early before plotting.',
    ],
  },
  {
    id: 'blog-prompt-engineering-precision',
    title: 'Prompt Engineering as Input-Output Design',
    topic: 'AI & Prompting',
    publishedAt: 'Dec 2026',
    readMinutes: 5,
    summary:
      'Why explicit constraints and counter-examples raise output reliability.',
    content: [
      'Weak AI outputs usually trace back to vague prompts that leave format and edge cases open.',
      'Separating background context from strict formatting rules gives models a clear target.',
      'Pairing one strong example with one boundary rule beats lengthy paragraphs of adjectives.',
    ],
    keyTakeaways: [
      'Define output shape before asking for detail.',
      'Anchor quality with concrete examples.',
      'Iterate on prompts like testable specs.',
    ],
  },
  {
    id: 'blog-nvidia-ops-and-libf',
    title: 'Lessons Linking AI Infrastructure & Live Event Ops',
    topic: 'Leadership & Ops',
    publishedAt: 'Nov 2026',
    readMinutes: 4,
    summary:
      'What Nvidia fundamentals and LIBF EXPO 2026 taught me about systems under load.',
    content: [
      'Whether managing GPU workloads or coordinating a convention floor, bottlenecks appear at handoffs.',
      'Clear ownership, calm communication, and fallback plans keep people and systems moving smoothly.',
    ],
    keyTakeaways: [
      'Spot bottlenecks before peak traffic arrives.',
      'Clear handoffs outlast rushed improvisation.',
    ],
  },
];

export const CONTACT_INFO = {
  email: 'arjunraichura0502@gmail.com',
  gmailComposeUrl:
    'https://mail.google.com/mail/?view=cm&fs=1&to=arjunraichura0502@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/arjun-raichura-52964b3b9',
  linkedinDisplay: 'linkedin.com/in/arjun-raichura-52964b3b9',
  githubUrl: 'https://github.com/ArjunRaichura-0502',
  githubDisplay: 'github.com/ArjunRaichura-0502',
};

export const WELCOME_GATE_CONTENT = {
  eyebrow: 'portfolio_website.py',
  title: 'Portfolio Website of Arjun Raichura',
  quote:
    'Crafted with curiosity, shared in gratitude — glad our paths compiled here.',
  ctaLabel: 'print("View Portfolio")',
};
