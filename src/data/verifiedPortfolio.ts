import chennaiRadarImg from '../assets/images/chennai_radar_clean_1798568112805.jpg';
import projectEditorialImg from '../assets/images/edunova_ai_clean_1798568112625.jpg';
import projectWorkspaceImg from '../assets/images/projexus_crm_dashboard_1798568077105.jpg';
import type {
  AchievementItem,
  CertificateItem,
  EducationItem,
  ExperienceItem,
  PortfolioSnapshot,
  ProfileData,
  ProjectItem,
  SiteSettings,
  SkillItem,
  SocialLink,
  WhatIDoItem,
} from '../types/portfolio';

/**
 * Verified initial portfolio inventory extracted strictly from:
 *   1. User's explicit verified information & portfolio records
 *   2. User's public GitHub profile (https://github.com/Devanath36)
 *   3. Verified package.json dependencies & live deployments supplied by the user
 *
 * Strict integrity policy:
 *   - No fabricated dates, achievements, certificate IDs, emails, or resumes.
 *   - Ongoing projects are explicitly labeled "In Development".
 *   - Unverified details are explicitly marked "Pending Verification".
 */
export const VERIFIED_AREAS_OF_INTEREST: string[] = [
  'Full-Stack Development',
  'React.js',
  'Next.js',
  'Python',
  'Artificial Intelligence',
  'Generative AI',
  'Database Management',
  'Software Engineering',
];

export const VERIFIED_PROFILE: ProfileData = {
  fullName: 'Devanath N',
  brandLabel: 'Devanath N',
  role: 'Futuristic AI Developer',
  location: 'Chennai, Tamil Nadu, India',
  tagline: 'Building modern web applications, clean interfaces, and AI-powered digital solutions.',
  intro:
    'Computer Science professional and MCA student passionate about building meaningful digital experiences through software engineering, modern web technologies, and artificial intelligence.',
  aboutParagraphs: [
    "I'm a Computer Science professional and aspiring AI developer passionate about building meaningful digital experiences through software engineering, modern web technologies, and artificial intelligence.",
    "I'm currently pursuing my MCA and continuously expanding my knowledge across software development and emerging technologies.",
    'I enjoy transforming ideas into practical applications, exploring new tools, and developing solutions that combine functionality, creativity, and thoughtful user experiences.',
    "Through my projects, I've explored client management systems, adaptive learning platforms, AI-powered applications, and modern web development.",
    'My goal is to keep learning, build impactful technology, and grow as a developer in the evolving world of AI and software engineering.',
  ],
  publicEmail: '', // Kept private until approved for public display
  portraitUrl: '/assets/aistudio/devanath-portrait_0b51b10a.jpeg',
  logoUrl: '',
  resumeUrl: 'https://drive.google.com/drive/folders/1WMKweuQl4XLoHCshen0ClMRL81VFRF_r?usp=drive_link',
  published: true,
};

export const VERIFIED_SETTINGS: SiteSettings = {
  siteTitle: 'Devanath N — Futuristic AI Developer',
  metaDescription:
    'Personal portfolio of Devanath N — Futuristic AI Developer and MCA student building modern web applications, adaptive platforms, and AI-powered software solutions.',
  copyrightLabel: 'Devanath N',
  showEducation: true,
  showWhatIDo: true,
  showSkills: true,
  showProjects: true,
  showExperience: true,
  showCertificates: true,
  showAchievements: true,
  showResume: true,
  freelanceEnabled: true,
  freelanceTitle: "I'm Now Available for Freelance Projects!",
  freelanceDescription:
    "I'm officially starting my freelancing journey. Explore my services, discover my work and let's build something amazing together.",
  freelanceButtonLabel: 'Visit My Freelancing Website',
  freelanceUrl: 'https://nexora-labs-creation.vercel.app/',
  published: true,
};

export const VERIFIED_WHAT_I_DO: WhatIDoItem[] = [
  {
    id: 'wid-software',
    title: 'Software Development',
    description:
      'Designing structured, maintainable web applications from problem definition through interactive user workflows and deployment.',
    capabilities: ['Full-Stack Web Apps', 'Component Architecture', 'Version Control & Deployment'],
    order: 1,
    published: true,
  },
  {
    id: 'wid-frontend',
    title: 'Frontend Development',
    description:
      'Crafting responsive, accessible interfaces with modern React, TypeScript, HTML, CSS, and Tailwind CSS with smooth interaction states.',
    capabilities: ['React & TypeScript', 'Responsive UI Systems', 'Accessible Interaction Design'],
    order: 2,
    published: true,
  },
  {
    id: 'wid-backend',
    title: 'Backend Development',
    description:
      'Building dependable APIs, server workflows, and structured data persistence with Node.js, Express, SQL, SQLite, and MongoDB.',
    capabilities: ['Node.js & Express', 'REST API Design', 'SQL, SQLite & MongoDB'],
    order: 3,
    published: true,
  },
  {
    id: 'wid-ai',
    title: 'AI Integration',
    description:
      'Exploring practical AI-powered features in web platforms using Gemini API, Vercel AI SDK, and structured prompting workflows.',
    capabilities: ['Gemini API Integration', 'AI Tutor & Assistant Flows', 'Model Context Protocol'],
    order: 4,
    published: true,
  },
  {
    id: 'wid-interests',
    title: 'Technical Interests',
    description:
      'Continuously deepening understanding of full-stack engineering, generative AI, database management, and modern software systems through hands-on projects, workshops, and hackathons.',
    capabilities: ['Full-Stack Development', 'React.js & Next.js', 'Generative AI & Databases'],
    order: 5,
    published: true,
  },
];

export const VERIFIED_SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'social-github',
    label: 'GitHub',
    url: 'https://github.com/Devanath36',
    handle: 'github.com/Devanath36',
    order: 1,
    published: true,
  },
];

export const VERIFIED_EDUCATION: EducationItem[] = [
  {
    id: 'edu-mca',
    degree: 'Master of Computer Applications (MCA)',
    institution: 'Hindustan College of Arts & Science (HCAS)',
    department: 'Department of Computer Applications',
    period: '2026 – Present',
    location: 'Chennai, Tamil Nadu, India',
    summary: 'Affiliated with University of Madras. Status: Currently Pursuing.',
    coursework: [],
    order: 1,
    published: true,
  },
  {
    id: 'edu-bsc-cs',
    degree: 'Bachelor of Science (B.Sc.)',
    institution: 'S.A. College of Arts and Science',
    department: 'Computer Science',
    period: '2023 – 2026',
    location: 'Chennai, Tamil Nadu, India',
    summary: 'Affiliated with University of Madras. Status: Completed. Percentage: 70%.',
    coursework: [],
    order: 2,
    published: true,
  },
  {
    id: 'edu-hsc',
    degree: 'Higher Secondary',
    institution: 'Bharathidasan Matriculation Higher Secondary School (BDMS)',
    department: '',
    period: '2022–2023',
    location: 'Kanchipuram',
    summary: 'Status: Completed. Percentage: 65%.',
    coursework: [],
    order: 3,
    published: true,
  },
];

// Organized strictly around requested categories while preserving every existing ID.
// Conservative `level` field satisfies Firestore security rules (`Core` | `Proficient` | `Familiar`).
// Public SkillsSection UI intentionally omits arbitrary ratings/percentages/progress bars.
export const VERIFIED_SKILLS: SkillItem[] = [
  // 1. Programming Languages
  {id: 'skill-python', name: 'Python', category: 'Languages', level: 'Proficient', order: 1, published: true},
  {id: 'skill-javascript', name: 'JavaScript', category: 'Languages', level: 'Proficient', order: 2, published: true},
  {id: 'skill-typescript', name: 'TypeScript', category: 'Languages', level: 'Proficient', order: 3, published: true},

  // 2. Frontend Development
  {id: 'skill-html', name: 'HTML5', category: 'Frontend', level: 'Core', order: 4, published: true},
  {id: 'skill-css', name: 'CSS3', category: 'Frontend', level: 'Proficient', order: 5, published: true},
  {id: 'skill-react', name: 'React', category: 'Frontend', level: 'Proficient', order: 6, published: true},
  {id: 'skill-vite', name: 'Vite', category: 'Frontend', level: 'Proficient', order: 7, published: true},
  {id: 'skill-tailwind', name: 'Tailwind CSS', category: 'Frontend', level: 'Proficient', order: 8, published: true},

  // 3. Backend Development
  {id: 'skill-nodejs', name: 'Node.js', category: 'Backend', level: 'Proficient', order: 9, published: true},
  {id: 'skill-express', name: 'Express.js', category: 'Backend', level: 'Proficient', order: 10, published: true},
  {id: 'skill-django', name: 'Django', category: 'Backend', level: 'Familiar', order: 11, published: true},
  {id: 'skill-streamlit', name: 'Streamlit', category: 'Backend', level: 'Familiar', order: 12, published: true},

  // 4. Databases & ORM
  {id: 'skill-sqlite', name: 'SQLite', category: 'Databases', level: 'Familiar', order: 13, published: true},
  {id: 'skill-mongodb', name: 'MongoDB', category: 'Databases', level: 'Familiar', order: 14, published: true},
  {id: 'skill-postgresql', name: 'PostgreSQL', category: 'Databases', level: 'Familiar', order: 15, published: true},
  {id: 'skill-prisma', name: 'Prisma ORM', category: 'Databases', level: 'Familiar', order: 16, published: true},
  {id: 'skill-firebase', name: 'Firebase', category: 'Databases', level: 'Familiar', order: 17, published: true},
  {id: 'skill-sql', name: 'SQL', category: 'Databases', level: 'Familiar', order: 18, published: true},
  {id: 'skill-supabase', name: 'Supabase', category: 'Databases', level: 'Familiar', order: 19, published: true},

  // 5. Artificial Intelligence & Emerging Technologies
  {id: 'skill-ai-integration', name: 'Generative AI Integration', category: 'AI & ML', level: 'Familiar', order: 20, published: true},
  {id: 'skill-rag', name: 'Retrieval-Augmented Generation (RAG)', category: 'AI & ML', level: 'Familiar', order: 21, published: true},
  {id: 'skill-ai-assisted-dev', name: 'AI-Assisted Application Development', category: 'AI & ML', level: 'Familiar', order: 22, published: true},
  {id: 'skill-mcp', name: 'Model Context Protocol (MCP)', category: 'AI & ML', level: 'Familiar', order: 23, published: true},
  {id: 'skill-gemini', name: 'Gemini API (@google/genai)', category: 'AI & ML', level: 'Familiar', order: 24, published: true},
  {id: 'skill-ai-sdk', name: 'Vercel AI SDK', category: 'AI & ML', level: 'Familiar', order: 25, published: true},

  // 6. Developer Tools & Platforms
  {id: 'skill-git', name: 'Git', category: 'Tools', level: 'Proficient', order: 26, published: true},
  {id: 'skill-github', name: 'GitHub', category: 'Tools', level: 'Proficient', order: 27, published: true},
  {id: 'skill-vscode', name: 'Visual Studio Code', category: 'Tools', level: 'Core', order: 28, published: true},
  {id: 'skill-google-ai-studio', name: 'Google AI Studio', category: 'Tools', level: 'Familiar', order: 29, published: true},
  {id: 'skill-antigravity', name: 'Antigravity', category: 'Tools', level: 'Familiar', order: 30, published: true},
  {id: 'skill-vercel', name: 'Vercel', category: 'Tools', level: 'Proficient', order: 31, published: true},

  // Preserved additional framework record from EduNova AI
  {id: 'skill-tanstack', name: 'TanStack Start / Router', category: 'Frameworks', level: 'Familiar', order: 32, published: true},
];

export const VERIFIED_PROJECTS: ProjectItem[] = [
  {
    id: 'projexus-crm',
    title: 'Client Management System – ProjeXus',
    category: 'Web Apps',
    status: 'Completed',
    year: '2026',
    role: 'Pending Verification',
    duration: 'Pending Verification',
    summary:
      'A centralized web-based application designed to manage client information, projects, task assignments, deadlines, and team activities in one workspace with role-based dashboards.',
    challenge:
      'Managing multiple clients and projects becomes challenging when information is maintained across different platforms or manual processes.',
    objectives: [
      'Centralize client information and project records.',
      'Simplify project creation and assignment.',
      'Organize task distribution among team members.',
      'Monitor project and task progress.',
      'Track upcoming deadlines and overdue activities.',
      'Improve coordination between different organizational roles.',
    ],
    features: [
      'Client Management: organized client records and related project details.',
      'Project Management: create projects with purpose, descriptions, start dates, deadlines, and Team Lead assignments.',
      'Task Management: distribute tasks to Team Members, update statuses, and monitor progress.',
      'Team Management & Role-Based Access: dedicated dashboards for Administrator, Manager, Team Lead, and Team Member.',
      'Deadline Tracking: pending, ongoing, completed, and overdue work tracking.',
      'Notification Management: assignment, status, and approaching deadline updates.',
    ],
    architecture:
      'Structured role-based workflow: Administrator manages system access → Manager creates projects and assigns Team Leads → Team Lead distributes tasks → Team Members execute tasks and update progress.',
    solution:
      'Unified digital workspace built with React, TypeScript, Tailwind CSS, Vite, and Express with role-based dashboards and structured project tracking.',
    outcomes: [],
    primaryStack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    techGroups: [
      {
        id: 'tech-frontend',
        groupLabel: 'Frontend',
        items: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Motion', 'Recharts', 'Three.js', 'Lucide React'],
        order: 1,
        published: true,
      },
      {
        id: 'tech-backend',
        groupLabel: 'Runtime & Utilities',
        items: ['Node.js', 'Express', 'jsPDF', '@google/genai'],
        order: 2,
        published: true,
      },
      {
        id: 'tech-delivery',
        groupLabel: 'Version Control & Hosting',
        items: ['Git', 'GitHub', 'Vercel'],
        order: 3,
        published: true,
      },
    ],
    coverImageUrl: projectWorkspaceImg,
    coverImageAlt: 'ProjeXus Client Management System dark burgundy dashboard showing client records, project status, Kanban task summary, team activity, and analytics',
    screenshots: [
      {
        id: 'shot-1',
        url: projectWorkspaceImg,
        caption: 'ProjeXus client management dashboard overview with projects, tasks, team activity, and growth analytics.',
        alt: 'ProjeXus Client Management System dashboard interface in burgundy and rose gold',
        order: 1,
        published: true,
      },
    ],
    liveUrl: 'https://client-management-system-flax.vercel.app/',
    sourceUrl: 'https://github.com/Devanath36/Client-Management-System-CRM-.git',
    featured: true,
    order: 1,
    published: true,
  },
  {
    id: 'edunova-ai',
    title: 'EduNova AI',
    category: 'AI & Education',
    status: 'Completed',
    year: '2026',
    role: 'Pending Verification',
    duration: 'Pending Verification',
    summary:
      'An AI-powered self-learning platform that blends adaptive lessons and an always-on AI tutor into one calm space for students, professionals, and organizations.',
    challenge: '',
    objectives: [],
    features: [],
    architecture: '',
    solution:
      'Built on TanStack Start, React, TypeScript, Tailwind CSS, Vercel AI SDK, and Supabase (verified from repository dependencies). Detailed README documentation is pending verification.',
    outcomes: [],
    primaryStack: ['TanStack Start', 'React', 'TypeScript', 'Vercel AI SDK'],
    techGroups: [
      {
        id: 'tech-frontend',
        groupLabel: 'Frontend',
        items: ['React', 'TypeScript', 'TanStack Start', 'TanStack Router', 'TanStack Query', 'Tailwind CSS', 'Radix UI', 'Framer Motion'],
        order: 1,
        published: true,
      },
      {
        id: 'tech-ai-data',
        groupLabel: 'AI & Backend',
        items: ['Vercel AI SDK', '@ai-sdk/openai-compatible', 'Supabase'],
        order: 2,
        published: true,
      },
      {
        id: 'tech-tooling',
        groupLabel: 'Utilities & Testing',
        items: ['Zod', 'React Hook Form', 'Recharts', 'React Markdown', 'jsPDF', 'Vitest'],
        order: 3,
        published: true,
      },
    ],
    coverImageUrl: projectEditorialImg,
    coverImageAlt: 'EduNova AI adaptive self-learning platform showing module curriculum, neural knowledge graph, learning analytics, and AI tutor interface',
    screenshots: [
      {
        id: 'shot-1',
        url: projectEditorialImg,
        caption: 'EduNova AI adaptive learning workspace with curriculum modules, neural knowledge graph, analytics, and AI tutor.',
        alt: 'EduNova AI adaptive learning platform interface in burgundy and rose gold',
        order: 1,
        published: true,
      },
    ],
    liveUrl: 'https://edmova-ai-platfrom.vercel.app/',
    sourceUrl: 'https://github.com/Devanath36/edmova-ai-platfrom.git',
    featured: true,
    order: 2,
    published: true,
  },
  {
    id: 'chennai-transport-radar',
    title: 'Chennai Transport Radar',
    category: 'Transit & Maps',
    status: 'Completed',
    year: '2025',
    role: 'Pending Verification',
    duration: 'Completed',
    summary:
      'Smart public transportation guide and journey planner initiative for Chennai covering Metro, suburban railway, and MRTS networks. Related public repository verified under ChennaiGo.',
    challenge:
      'Navigating Chennai’s multi-modal transit corridors across Metro, suburban rail, and MRTS requires unified route discovery and station accessibility context.',
    objectives: [
      'Help commuters explore Metro, suburban railway, and MRTS networks.',
      'Support station discovery and alternative route planning.',
      'Provide clear interactive map navigation.',
    ],
    features: [
      'Multi-modal transit explorer covering Chennai Metro (Phase I & II), Southern Railway Suburban lines, and MRTS.',
      'Interactive map and station discovery (verified from ChennaiGo repository).',
      'Route guidance and journey planning across Chennai rail corridors.',
    ],
    architecture:
      'React, TypeScript, Tailwind CSS, Vite, Express, SQLite, Google Maps React integration, and Gemini API (verified from ChennaiGo repository dependencies).',
    solution:
      'Unified multi-modal transit visualization and journey planner covering Chennai Metro, suburban railway, and coastal MRTS corridors.',
    outcomes: [],
    primaryStack: ['React', 'TypeScript', 'Express', 'SQLite'],
    techGroups: [
      {
        id: 'tech-frontend',
        groupLabel: 'Frontend & Maps',
        items: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', '@vis.gl/react-google-maps', 'Motion', 'Lucide React'],
        order: 1,
        published: true,
      },
      {
        id: 'tech-backend',
        groupLabel: 'Backend, Data & AI',
        items: ['Node.js', 'Express', 'SQLite', '@google/genai'],
        order: 2,
        published: true,
      },
    ],
    coverImageUrl: chennaiRadarImg,
    coverImageAlt: 'Chennai Transport Radar coastal transit map showing Metro lines, suburban railway corridors, MRTS rail line, and route-planning ETA card',
    screenshots: [
      {
        id: 'shot-1',
        url: chennaiRadarImg,
        caption: 'Chennai coastal transit network visualization with Metro, suburban rail, MRTS corridors, and journey planner card.',
        alt: 'Chennai Transport Radar transit map visualization over dark burgundy coastline',
        order: 1,
        published: true,
      },
    ],
    liveUrl: 'https://chennai-go-one-city-every-journey.vercel.app',
    sourceUrl: 'https://github.com/Devanath36/ChennaiGo-One-City.-Every-Journey.',
    featured: true,
    order: 3,
    published: true,
    verificationNote:
      'Confirm whether ChennaiGo-One-City.-Every-Journey. is the official repository for Chennai Transport Radar and add final outcomes once completed.',
  },
  // Previously identified draft records preserved intact (never deleted)
  {
    id: 'campussphere',
    title: 'CampusSphere',
    category: 'Pending',
    status: 'Pending Verification',
    year: '',
    role: '',
    duration: '',
    summary:
      'Project name identified in earlier portfolio inventory. Verification pending before publishing.',
    primaryStack: [],
    order: 5,
    published: false,
    verificationNote:
      'No public GitHub repo named CampusSphere was found under Devanath36. Confirm whether this maps to MCA-Smart-Campus-Intelligent-Academic-Management-Platform before publishing.',
  },
  {
    id: 'gemini-ai-assistant',
    title: 'Gemini AI Assistant',
    category: 'AI Workshop',
    status: 'Pending Verification',
    year: '',
    role: '',
    duration: '',
    summary:
      'AI workshop project (identifier: gemini-ai-assistant). Repository verification pending before publishing.',
    primaryStack: [],
    order: 6,
    published: false,
    verificationNote:
      'No public GitHub repository named gemini-ai-assistant was found under Devanath36. Add verified repo link, features, and outcomes before publishing.',
  },
];

export const VERIFIED_EXPERIENCE: ExperienceItem[] = [
  {
    id: 'exp-sadre-projexus',
    organization: 'SADRE Solutions Pvt. Ltd.',
    role: 'ProjeXus EPBL Intern',
    employmentType: 'Internship',
    internshipType: 'Industry-Based Virtual Live Internship',
    program: 'ProjeXus EPBL Internship',
    duration: '60-Day Program',
    certificateProvider: 'Innovation Nest',
    projectTitle: 'Management Struggles with Scaling Startup Clients',
    domain: 'Technical',
    performance: 'Excellent',
    period: '20 January – 11 May 2026',
    startDate: '2026-01-20',
    endDate: '2026-05-11',
    mode: 'Online',
    status: 'Completed',
    certificateIssueDate: '11 May 2026',
    certificateNumber: 'PROJEXUS-2026-0003',
    certificateTitle: 'Certificate of Completion — ProjeXus EPBL Internship',
    summary:
      'Successfully completed the ProjeXus 60-Day Experiential Project-Based Learning (EPBL) Internship Program conducted by SADRE Solutions Pvt. Ltd. The internship focused on the technical project "Management Struggles with Scaling Startup Clients", under the Industry-Based Virtual Live Internship model in collaboration with Innovation Nest. Achieved an Excellent performance evaluation through project execution and industry mentorship.',
    documentUrl: '/assets/aistudio/Copy_of_PROJEXUS-2026-0003__2__a5ca0922.pdf',
    documentFileName: 'PROJEXUS-2026-0003.pdf',
    documentType: 'pdf',
    responsibilities: [],
    technologies: [],
    skillsDeveloped: [],
    achievements: [],
    order: 1,
    published: true,
  },
  {
    id: 'exp-eduversity',
    organization: 'Eduversity',
    role: 'Full Stack Web Development Intern',
    employmentType: 'Internship',
    internshipType: 'Industrial Internship',
    certificateProvider: 'Extech Digital',
    period: '01 June 2025 – 30 September 2025',
    startDate: '2025-06-01',
    endDate: '2025-09-30',
    location: 'Bengaluru, India',
    mode: 'Offline',
    status: 'Completed',
    certificateIssueDate: '30 September 2025',
    summary:
      'Successfully completed an Industrial Internship in Full Stack Web Development through Eduversity in association with Extech Digital. Gained practical exposure to full-stack web development through an industry-oriented internship experience.',
    documentUrl: '/assets/aistudio/EDU__1__a5205df4.png',
    documentFileName: 'EDU_Internship_Certificate.png',
    documentType: 'image',
    responsibilities: [],
    technologies: [],
    skillsDeveloped: [],
    achievements: [],
    order: 2,
    published: true,
  },
  {
    id: 'exp-codebind',
    organization: 'CodeBind Technologies',
    role: 'Web Development Intern',
    employmentType: 'Internship',
    internshipType: 'Web Development Internship',
    period: '23 June 2025 – 23 July 2025',
    startDate: '2025-06-23',
    endDate: '2025-07-23',
    location: 'Chennai, Tamil Nadu, India',
    mode: 'On-site',
    status: 'Completed',
    certificateIssueDate: '23 July 2025',
    certificateNumber: 'CBTINC232005250602',
    certificateTitle: 'CodeBind Technologies – Certificate of Internship',
    summary:
      'Successfully completed a Web Development Internship at CodeBind Technologies, Chennai. Demonstrated enthusiasm for learning, dedication, and a dependable approach throughout the internship.',
    documentUrl: '/assets/aistudio/internship_certificate_2_fb23bf33.jpg',
    documentFileName: 'CodeBind_Internship_Certificate.jpg',
    documentType: 'image',
    responsibilities: [],
    technologies: [],
    skillsDeveloped: [],
    achievements: [],
    order: 3,
    published: true,
  },
  {
    id: 'exp-nxtwave-ccbp',
    organization: 'NXTWAVE — CCBP 4.0 Academy',
    role: 'NxtWave · Learning Program (Not Employment)',
    employmentType: 'Training',
    period: 'Currently Ongoing',
    startDate: '',
    endDate: '',
    location: 'Hyderabad',
    mode: 'Online & Offline',
    status: 'Ongoing',
    summary:
      'Currently pursuing the NXTWAVE CCBP 4.0 Academy program as part of my continuous learning and professional development journey. The program is helping me strengthen my technical knowledge, programming skills, practical development abilities, and understanding of modern technologies through structured learning and hands-on practice.',
    responsibilities: [],
    technologies: [],
    skillsDeveloped: [],
    achievements: [],
    order: 4,
    published: true,
  },
];

// Strictly unique records — Technical Certifications & Workshops/Learning Programs only.
// Internships live exclusively in VERIFIED_EXPERIENCE; competitions/hackathons/activities live exclusively in VERIFIED_ACHIEVEMENTS.
export const VERIFIED_CERTIFICATES_DISPLAY: CertificateItem[] = [
  // Technical Certifications
  {
    id: 'cert-fsp-python-ai-gold',
    title: 'Python Programming for Artificial Intelligence – Gold Certification',
    issuer: 'FutureSkills Prime (NASSCOM)',
    category: 'Technical Certifications',
    issueDate: '14 December 2026',
    credentialId: 'FSP/2026/12/10590899',
    score: '72/100 (72%)',
    achievement: 'Gold Category',
    nsqfLevel: '5',
    skills: ['Python Programming', 'Artificial Intelligence'],
    description:
      'Successfully cleared the Python Programming for Artificial Intelligence assessment with a score of 72%, earning the Gold Category certification. This certification is aligned with competency standards developed by the IT-ITeS Sector Skills Council, NASSCOM, in collaboration with industry and approved by the Government of India.',
    pdfUrl: '/assets/aistudio/Devanath_N_168531290__1__e638dd5b.pdf',
    proofUrl: '/assets/aistudio/Devanath_N_168531290__1__e638dd5b.pdf',
    fileName: 'Devanath_N_168531290.pdf',
    fileSizeBytes: 562851,
    order: 1,
    published: true,
    pendingPdf: false,
  },

  // Workshops & Learning Programs
  {
    id: 'cert-nxtwave-ai-automation',
    title: 'Build Your Own AI Automation Platform – Project Completion',
    issuer: 'NxtWave Academy',
    category: 'Workshops & Learning Programs',
    completionDate: '12 September 2026',
    issueDate: 'September 2026',
    credentialId: '',
    achievement: 'Successfully completed an AI Automation Platform project.',
    keyAreas: [
      'Workflow Generation',
      'Multi-Agent AI Systems',
      'Real-World Integrations',
      'Automation Monitoring',
      'AI-Powered Solutions',
    ],
    skills: [
      'Artificial Intelligence',
      'AI Automation',
      'Multi-Agent Systems',
      'Workflow Automation',
    ],
    description:
      'Successfully completed the project as part of the Build Your Own AI Automation Platform Workshop conducted by NxtWave Academy. Gained practical experience in developing an AI-powered automation platform, exploring workflow generation, multi-agent AI systems, real-world integrations, automation monitoring, and AI-powered solutions. This project strengthened my practical understanding of Artificial Intelligence, automation, and modern technology through hands-on project development.',
    imageUrl: '/assets/aistudio/Build_Your_Own_AI_Automation_Platform_Workshop_961a5548.jpg',
    proofUrl: '/assets/aistudio/Build_Your_Own_AI_Automation_Platform_Workshop_961a5548.jpg',
    fileName: 'Build_Your_Own_AI_Automation_Platform_Workshop.jpg',
    fileSizeBytes: 125884,
    order: 4,
    published: true,
    pendingPdf: false,
  },
  {
    id: 'cert-nxtwave-mvp-workshop',
    title: 'Build and Launch Your MVP Workshop – Project Completion',
    issuer: 'NxtWave Academy',
    category: 'Workshops & Learning Programs',
    level: 'Certificate of Project Completion',
    completionDate: '20 May 2026',
    issueDate: '20 May 2026',
    credentialId: '',
    toolsUsed: ['Lovable.dev', 'Supabase', 'Leonardo AI'],
    outcome: 'Successfully completed and deployed a functional MVP project.',
    description:
      'Successfully completed the Build and Launch Your MVP Workshop project, demonstrating the ability to conceptualize, design, and develop a Minimum Viable Product (MVP) using Lovable.dev, Supabase, and Leonardo AI. Gained hands-on experience in building and deploying a functional real-world solution.',
    imageUrl: '/assets/aistudio/G6KT1D0YON_04be0ace.png',
    proofUrl: '/assets/aistudio/G6KT1D0YON_04be0ace.png',
    fileName: 'Build_and_Launch_Your_MVP_Workshop.png',
    fileSizeBytes: 5030474,
    order: 5,
    published: true,
    pendingPdf: false,
  },
  {
    id: 'cert-nxtwave-genai-mastery',
    title: 'GenAI Mastery Workshop',
    issuer: 'OpenAI × NxtWave',
    category: 'Workshops & Learning Programs',
    issueDate: '',
    credentialId: '',
    fileName: 'PDF pending upload',
    fileSizeBytes: 0,
    order: 6,
    published: true,
    pendingPdf: true,
  },
  {
    id: 'cert-nxtwave-rpa-workshop',
    title: 'AI and Robotic Process Automation Workshop',
    issuer: 'NxtWave Academy',
    category: 'Workshops & Learning Programs',
    level: 'Certificate of Participation',
    issueDate: '27 February 2026',
    credentialId: '',
    achievement: 'Successfully Attended',
    keyAreas: ['Automation Anywhere'],
    description:
      'Successfully attended the AI and Robotic Process Automation Workshop conducted by NxtWave for young builders across India. Gained foundational proficiency in Automation Anywhere and explored the fundamentals of robotic process automation and AI-powered automation.',
    imageUrl: '/assets/aistudio/AUTOMATION_ANYWHERE_-_Copy_a45b9207.png',
    proofUrl: '/assets/aistudio/AUTOMATION_ANYWHERE_-_Copy_a45b9207.png',
    fileName: 'AI_and_RPA_Workshop_Automation_Anywhere.png',
    fileSizeBytes: 2380324,
    order: 7,
    published: true,
    pendingPdf: false,
  },
  {
    id: 'cert-nxtwave-mcp',
    title: 'Model Context Protocol (MCP) Mega Workshop',
    issuer: 'NxtWave Academy',
    category: 'Workshops & Learning Programs',
    program: 'CCBP 4.0 Academy',
    level: 'Certificate of Participation',
    issueDate: '09 August 2025',
    achievement: 'Attended',
    credentialId: '',
    description:
      'Successfully attended the Model Context Protocol (MCP) Mega Workshop conducted by NxtWave exclusively for CCBP 4.0 Academy students. The workshop provided exposure to Model Context Protocol and its role in connecting AI applications with external tools and resources.',
    imageUrl: '/assets/aistudio/NXTWAVE_d063cb5e',
    proofUrl: '/assets/aistudio/NXTWAVE_d063cb5e',
    fileName: 'Model_Context_Protocol_Mega_Workshop.png',
    fileSizeBytes: 256726,
    order: 8,
    published: true,
    pendingPdf: false,
  },
  {
    id: 'cert-nxtwave-xpm-fundamentals',
    title: 'XPM 4.0 Fundamentals – Certificate of Achievement',
    issuer: 'NxtWave Academy',
    category: 'Workshops & Learning Programs',
    program: 'CCBP 4.0 Academy',
    level: 'Certificate of Achievement',
    issueDate: '16 December 2025',
    credentialId: 'ZOGUMMDUHD',
    achievement: 'Successfully Completed',
    skills: ['Creating Personal Identity', 'Integrity', 'Setting Goals & Priorities'],
    description:
      'Successfully completed the XPM 4.0 Fundamentals course through NxtWave CCBP 4.0 Academy, demonstrating an understanding of the Exponential Performance Mindset.',
    verifyUrl: 'https://certificates.ccbp.in/academy/xpm-4-0-fundamentals?id=ZOGUMMDUHD',
    pdfUrl: '/assets/aistudio/XPM_4.0_Fundamentals_c7b46645.pdf',
    proofUrl: '/assets/aistudio/XPM_4.0_Fundamentals_c7b46645.pdf',
    fileName: 'XPM_4.0_Fundamentals.pdf',
    fileSizeBytes: 1611102,
    order: 9,
    published: true,
    pendingPdf: false,
  },
];

// Strictly unique standalone competitions, hackathons, awards, and activities.
// Internships live in VERIFIED_EXPERIENCE; technical certifications & workshops live in VERIFIED_CERTIFICATES_DISPLAY.
export const VERIFIED_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-nxtwave-dsa-codeverse-31',
    title: "Participated in NxtWave's DSA CodeVerse Bi-Weekly Contest #31 (Beginner Level)",
    category: 'Award',
    organization: 'NxtWave',
    event: 'DSA CodeVerse Bi-Weekly Contest #31',
    level: 'Beginner Level',
    rank: '47',
    date: '13 February 2026',
    issueDate: '20 February 2026',
    description:
      "Participated in NxtWave's DSA CodeVerse Bi-Weekly Contest #31 (Beginner Level), held on 13 February 2026, and secured Rank 47. Recognized for participation, problem-solving skills, and commitment to strengthening Data Structures and Algorithms knowledge.",
    proofUrl: '/assets/aistudio/DSA_1_52797c6f.png',
    mediaUrl: '/assets/aistudio/DSA_1_52797c6f.png',
    mediaType: 'image',
    order: 1,
    published: true,
  },
  {
    id: 'ach-eclearnix-hackathon-360-r1',
    title: 'EClearnix Hackathon 360° Innovation Challenge – Round 1',
    category: 'Hackathon',
    organization: 'EClearnix',
    round: 'Round 1',
    badge: 'National Finalist',
    level: 'National-Level Hackathon Participation',
    date: '23 July 2025',
    issueDate: 'July 2025',
    credentialId: 'GZL0UPJH2SFVX',
    description:
      'Participated in Round 1 of the National Level EClearnix Hackathon 360° Innovation Challenge, held on 23 July 2025. The event provided an opportunity to showcase innovation, creativity, and problem-solving abilities through a competitive hackathon experience.',
    proofUrl: '/assets/aistudio/Hackathon___ECLearnix_360_-_Round_1-certificate_1490d9d8.pdf',
    mediaUrl: '/assets/aistudio/Hackathon___ECLearnix_360_-_Round_1-certificate_1490d9d8.pdf',
    mediaType: 'pdf',
    order: 2,
    published: true,
  },
  {
    id: 'ach-nxtwave-startup-podcast',
    title: 'Inside the Startup Ecosystem – Podcast Participation',
    category: 'Activity',
    organization: 'NxtWave Academy',
    event: 'Inside the Startup Ecosystem Podcast',
    audience: 'CCBP 4.0 Academy Students',
    speaker: 'Ms. Vinutha Naga Rallapalli',
    speakerRole: 'Principal Consultant at WE Hub and Founder & CEO at The Funding Office',
    date: '17 March 2026',
    issueDate: '17 March 2026',
    description:
      'Participated in the "Inside the Startup Ecosystem" podcast conducted exclusively for CCBP 4.0 Academy students by NxtWave Academy. The session was led by Ms. Vinutha Naga Rallapalli, Principal Consultant at WE Hub and Founder & CEO at The Funding Office. Gained valuable insights into the startup journey, including idea validation, funding, Angel and VC investors, and the key risks founders navigate.',
    proofUrl: '/assets/aistudio/starting_client_ba9397dc.png',
    mediaUrl: '/assets/aistudio/starting_client_ba9397dc.png',
    mediaType: 'image',
    order: 3,
    published: true,
  },
];

export const INITIAL_VERIFIED_SNAPSHOT: PortfolioSnapshot = {
  profile: VERIFIED_PROFILE,
  settings: VERIFIED_SETTINGS,
  whatIDo: VERIFIED_WHAT_I_DO.filter((item) => item.published),
  socialLinks: VERIFIED_SOCIAL_LINKS,
  education: VERIFIED_EDUCATION.filter((item) => item.published),
  skills: VERIFIED_SKILLS,
  projects: VERIFIED_PROJECTS.filter((item) => item.published),
  experience: VERIFIED_EXPERIENCE.filter((item) => item.published),
  certificates: VERIFIED_CERTIFICATES_DISPLAY,
  achievements: VERIFIED_ACHIEVEMENTS.filter((item) => item.published),
  resumes: [],
};

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Pending';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatIssueDate(value: string | undefined): string {
  if (!value) return 'Date pending';
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value);
  if (!match) return value;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = match[3] ? Number(match[3]) : undefined;
  const date = new Date(Date.UTC(year, monthIndex, day ?? 1));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
