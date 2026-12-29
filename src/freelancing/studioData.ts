import chennaiRadarImg from '../assets/images/chennai_radar_clean_1798568112805.jpg';
import dhubHeroImg from '../assets/images/dhub_obsidian_hero_1798568691066.jpg';
import dhubCraftImg from '../assets/images/dhub_studio_craft_1798568692640.jpg';
import edunovaImg from '../assets/images/edunova_ai_clean_1798568112625.jpg';
import projexusImg from '../assets/images/projexus_crm_dashboard_1798568077105.jpg';

export type DHubPageId =
  | 'home'
  | 'about'
  | 'services'
  | 'work'
  | 'process'
  | 'pricing'
  | 'contact'
  | 'dashboard';

export interface DHubNavItem {
  id: Exclude<DHubPageId, 'dashboard'>;
  label: string;
  path: string;
}

export const DHUB_ASSETS = {
  hero: dhubHeroImg,
  craft: dhubCraftImg,
};

export const DHUB_NAV_ITEMS: DHubNavItem[] = [
  {id: 'home', label: 'Home', path: '/freelancing'},
  {id: 'about', label: 'About', path: '/freelancing/about'},
  {id: 'services', label: 'Services', path: '/freelancing/services'},
  {id: 'work', label: 'Our Work', path: '/freelancing/work'},
  {id: 'process', label: 'Process', path: '/freelancing/process'},
  {id: 'pricing', label: 'Pricing', path: '/freelancing/pricing'},
  {id: 'contact', label: 'Contact', path: '/freelancing/contact'},
];

export const DHUB_DASHBOARD_PATH = '/freelancing/dashboard';

export function resolveDHubPage(pathname: string): DHubPageId {
  const clean = pathname.replace(/\/+$/, '') || '/freelancing';
  switch (clean) {
    case '/freelancing':
      return 'home';
    case '/freelancing/about':
      return 'about';
    case '/freelancing/services':
      return 'services';
    case '/freelancing/work':
      return 'work';
    case '/freelancing/process':
      return 'process';
    case '/freelancing/pricing':
      return 'pricing';
    case '/freelancing/contact':
      return 'contact';
    case '/freelancing/dashboard':
      return 'dashboard';
    default:
      return 'home';
  }
}

export interface StudioService {
  id: string;
  index: string;
  title: string;
  summary: string;
  description: string;
  deliverables: string[];
  stack: string[];
  typicalTimeline: string;
}

export const STUDIO_SERVICES: StudioService[] = [
  {
    id: 'web-platforms',
    index: '01',
    title: 'Web Application Engineering',
    summary: 'Custom React and TypeScript web apps built for daily operations and clarity.',
    description:
      'From client workspaces and internal dashboards to responsive product storefronts, every interface is engineered with maintainable component architecture and predictable state.',
    deliverables: [
      'Responsive UI system across mobile, tablet, and desktop',
      'Role-aware dashboards and structured client workflows',
      'Production deployment with clean documentation',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    typicalTimeline: '3–6 weeks',
  },
  {
    id: 'frontend-systems',
    index: '02',
    title: 'Interface & Design Systems',
    summary: 'Crisp typography, deliberate spacing, and tactile micro-interactions.',
    description:
      'Focused frontend craftsmanship that prioritizes readability, WCAG-compliant contrast, accessible keyboard flows, and fast rendering over visual clutter.',
    deliverables: [
      'Component library and visual token structure',
      'Accessible forms, modals, and responsive navigation',
      'Performance tuning and subtle motion states',
    ],
    stack: ['HTML5', 'CSS3', 'Tailwind CSS', 'React'],
    typicalTimeline: '2–4 weeks',
  },
  {
    id: 'backend-apis',
    index: '03',
    title: 'Backend APIs & Data Layer',
    summary: 'Structured server routes and persistent schemas that stay reliable.',
    description:
      'Clean REST endpoints, validation layers, and database modeling tailored for growing products—built to connect seamlessly with your frontend and third-party tools.',
    deliverables: [
      'Typed API routes with input validation',
      'Database schema setup and query layer',
      'Environment configuration and deployment handoff',
    ],
    stack: ['Node.js', 'Express.js', 'PostgreSQL', 'MongoDB'],
    typicalTimeline: '2–5 weeks',
  },
  {
    id: 'ai-integration',
    index: '04',
    title: 'Applied AI Integration',
    summary: 'Thoughtful AI workflows woven directly into real user journeys.',
    description:
      'Practical generative AI features—such as adaptive study assistants, structured automation flows, and guided content tools—integrated with calm, transparent UX.',
    deliverables: [
      'API integration with prompt and response structuring',
      'Streaming UI patterns and fallback error handling',
      'Workflow evaluation before launch',
    ],
    stack: ['Python', 'Gemini API', 'Vercel AI SDK', 'MCP'],
    typicalTimeline: '3–6 weeks',
  },
];

export interface StudioCaseStudy {
  id: string;
  title: string;
  category: string;
  year: string;
  status: string;
  image: string;
  imageAlt: string;
  summary: string;
  outcome: string;
  stack: string[];
  liveUrl: string;
  sourceUrl: string;
}

export const STUDIO_WORK: StudioCaseStudy[] = [
  {
    id: 'projexus-crm',
    title: 'Client Management System – ProjeXus',
    category: 'Web Apps',
    year: '2026',
    status: 'Completed',
    image: projexusImg,
    imageAlt: 'Client Management System – ProjeXus dashboard interface',
    summary:
      'A centralized web application designed to manage client records, projects, task assignments, deadlines, and team activities inside role-based dashboards.',
    outcome:
      'Consolidates fragmented client tracking into a single structured workspace with clean navigation across desktop and mobile.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://client-management-system-flax.vercel.app/',
    sourceUrl: 'https://github.com/Devanath36/Client-Management-System-CRM-.git',
  },
  {
    id: 'edunova-ai',
    title: 'EduNova AI',
    category: 'AI & Education',
    year: '2026',
    status: 'Completed',
    image: edunovaImg,
    imageAlt: 'EduNova AI adaptive self-learning platform workspace',
    summary:
      'An AI-powered self-learning platform blending adaptive lessons and an always-on AI tutor inside one focused environment for learners and teams.',
    outcome:
      'Unifies lesson discovery, contextual tutoring, and guided study progress inside a distraction-free learning layout.',
    stack: ['TanStack Start', 'React', 'TypeScript', 'Vercel AI SDK'],
    liveUrl: 'https://edmova-ai-platfrom.vercel.app/',
    sourceUrl: 'https://github.com/Devanath36/edmova-ai-platfrom.git',
  },
  {
    id: 'chennai-transport-radar',
    title: 'Chennai Transport Radar',
    category: 'Transit & Maps',
    year: '2025',
    status: 'Completed',
    image: chennaiRadarImg,
    imageAlt: 'Chennai Transport Radar coastal transit visualization map',
    summary:
      'A unified public transit interface bringing Chennai Metro, suburban rail, and MRTS corridors together with route clarity and commuter-first layout.',
    outcome:
      'Simplifies multi-modal route exploration through crisp corridor layers and concise journey summaries.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Maps UI'],
    liveUrl: 'https://chennai-go-one-city-every-journey.vercel.app',
    sourceUrl: 'https://github.com/Devanath36/ChennaiGo-One-City.-Every-Journey.',
  },
];

export interface ProcessStage {
  step: string;
  title: string;
  duration: string;
  description: string;
  artifact: string;
}

export const STUDIO_PROCESS: ProcessStage[] = [
  {
    step: '01',
    title: 'Discovery & Scope Alignment',
    duration: 'Week 1',
    description:
      'Clarify business goals, core user flows, technical constraints, and what a successful v1 launch looks like before a single line of code is written.',
    artifact: 'Written scope brief & milestone map',
  },
  {
    step: '02',
    title: 'Architecture & Visual Direction',
    duration: 'Week 1–2',
    description:
      'Establish the information hierarchy, component structure, database schema, and a cohesive visual language tailored specifically to your product.',
    artifact: 'Clickable layout direction & data plan',
  },
  {
    step: '03',
    title: 'Iterative Engineering',
    duration: 'Week 2–5',
    description:
      'Build in focused weekly slices with preview deployments so you can review real working software on desktop and mobile as it comes together.',
    artifact: 'Live preview links & progress notes',
  },
  {
    step: '04',
    title: 'Refinement & Verification',
    duration: 'Final week',
    description:
      'Audit responsive breakpoints, keyboard navigation, form validation, loading states, and edge cases to ensure the build holds up in daily use.',
    artifact: 'QA checklist & final polish pass',
  },
  {
    step: '05',
    title: 'Launch & Clean Handoff',
    duration: 'Launch day',
    description:
      'Deploy to production, verify live routes and integrations, and hand over a tidy repository with concise setup and maintenance notes.',
    artifact: 'Production URL & codebase documentation',
  },
];

export interface PricingTier {
  id: string;
  name: string;
  tag: string;
  scopeLabel: string;
  timeline: string;
  description: string;
  included: string[];
  idealFor: string;
  recommended?: boolean;
}

export const STUDIO_PRICING: PricingTier[] = [
  {
    id: 'starter',
    name: 'Foundation Site',
    tag: 'Scope-based quote',
    scopeLabel: 'Fixed scope',
    timeline: '1–2 weeks',
    description:
      'A refined, fast-loading marketing site or studio presence built with bespoke typography, responsive layouts, and clean contact flows.',
    included: [
      'Up to 5 tailored pages or sections',
      'Custom responsive visual system',
      'Working contact inquiry form & validation',
      'Accessibility & SEO baseline setup',
    ],
    idealFor: 'Founders, creators, and small teams launching a focused web presence.',
  },
  {
    id: 'webapp',
    name: 'Product & Web App',
    tag: 'Scope-based quote',
    scopeLabel: 'Milestone billing',
    timeline: '3–6 weeks',
    description:
      'Full-stack React and TypeScript applications including dashboards, client portals, API integration, and structured data persistence.',
    included: [
      'Interactive multi-view application architecture',
      'Backend API & database schema integration',
      'Role-aware workflows & filtered tables',
      'Weekly preview deployments & full handoff',
    ],
    idealFor: 'Startups and businesses replacing spreadsheets or building a customer-facing tool.',
    recommended: true,
  },
  {
    id: 'ai-custom',
    name: 'AI Workflow Build',
    tag: 'Tailored estimate',
    scopeLabel: 'Custom roadmap',
    timeline: '4–8 weeks',
    description:
      'Custom web applications enhanced with practical AI capabilities—adaptive assistants, guided workflows, and clean automation tooling.',
    included: [
      'AI feature scoping & prompt architecture',
      'Streaming UI with safe fallback states',
      'Full web app engineering & API integration',
      'Post-launch adjustment window',
    ],
    idealFor: 'Teams adding intelligent assistance or shipping an AI-native product MVP.',
  },
];

export type InquiryStatus = 'New' | 'Reviewing' | 'Proposal' | 'Scheduled';

export interface StudioInquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export const INQUIRY_STORAGE_KEY = 'dhub_studio_inquiries_v1';

export function loadStudioInquiries(): StudioInquiry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(INQUIRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStudioInquiries(items: StudioInquiry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or privacy-mode restrictions
  }
}

export const STUDIO_PRINCIPLES = [
  {
    title: 'Clarity before ornament',
    detail:
      'Every section, table, and interactive control serves a real user action. Visual craft highlights hierarchy rather than hiding it.',
  },
  {
    title: 'Maintainable foundations',
    detail:
      'Clean TypeScript interfaces, predictable component boundaries, and readable styling so projects stay easy to evolve after handoff.',
  },
  {
    title: 'Honest scope & communication',
    detail:
      'Direct collaboration with the engineer building your product—transparent trade-offs, realistic timelines, and working previews every week.',
  },
];

export const BUDGET_OPTIONS = [
  'Exploring options',
  'Small focused build',
  'Mid-size web app',
  'Custom / ongoing scope',
];

export const INQUIRY_STATUS_FLOW: InquiryStatus[] = [
  'New',
  'Reviewing',
  'Proposal',
  'Scheduled',
];
