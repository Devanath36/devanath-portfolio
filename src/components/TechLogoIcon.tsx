import {
  Blocks,
  Braces,
  Brain,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  Flame,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Network,
  Palette,
  Server,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
} from 'lucide-react';
import type {SkillCategoryName} from '../types/portfolio';

interface TechLogoIconProps {
  name: string;
  category: SkillCategoryName;
  className?: string;
}

/**
 * Clean recognizable inline vector marks for verified technologies in the Skills carousel,
 * paired with rose-gold styled Lucide icons for conceptual/emerging disciplines.
 */
export function TechLogoIcon({name, category, className = 'h-6 w-6'}: TechLogoIconProps) {
  const n = name.toLowerCase();

  // Recognizable monogram/mark badges using simple crisp single-color vector geometry
  if (n.includes('python')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M11.9 3C8.5 3 8.8 4.5 8.8 4.5V6.6H12.1V7.3H7.2C7.2 7.3 4.8 7 4.8 10.7C4.8 14.3 6.9 14.2 6.9 14.2H8.3V12.5C8.3 12.5 8.2 10.3 10.5 10.3H14.2C14.2 10.3 16.2 10.3 16.2 8.2V5.1C16.2 5.1 16.5 3 11.9 3Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="10.2" cy="5.1" r="0.8" fill="currentColor" />
        <path
          d="M12.1 21C15.5 21 15.2 19.5 15.2 19.5V17.4H11.9V16.7H16.8C16.8 16.7 19.2 17 19.2 13.3C19.2 9.7 17.1 9.8 17.1 9.8H15.7V11.5C15.7 11.5 15.8 13.7 13.5 13.7H9.8C9.8 13.7 7.8 13.7 7.8 15.8V18.9C7.8 18.9 7.5 21 12.1 21Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="13.8" cy="18.9" r="0.8" fill="currentColor" />
      </svg>
    );
  }

  if (n.includes('react')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.7" stroke="currentColor" strokeWidth="1.35" />
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="3.7"
          transform="rotate(60 12 12)"
          stroke="currentColor"
          strokeWidth="1.35"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="3.7"
          transform="rotate(120 12 12)"
          stroke="currentColor"
          strokeWidth="1.35"
        />
      </svg>
    );
  }

  if (n.includes('typescript')) {
    return (
      <span className="font-mono text-[13px] font-semibold tracking-tight leading-none" aria-hidden="true">
        TS
      </span>
    );
  }

  if (n.includes('javascript')) {
    return (
      <span className="font-mono text-[13px] font-semibold tracking-tight leading-none" aria-hidden="true">
        JS
      </span>
    );
  }

  if (n.includes('html')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4.5 3.5H19.5L18 18.2L12 20.5L6 18.2L4.5 3.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M8 7.5H16L15.6 10.2H8.4L8.7 13H15.2L14.7 15.8L12 16.7L9.3 15.8L9.1 14.3"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (n.includes('css')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4.5 3.5H19.5L18 18.2L12 20.5L6 18.2L4.5 3.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M8 7.5H16L15.4 11H9.5M9.5 11H15.2L14.7 15.7L12 16.6L9.3 15.7L9.1 14.2"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (n.includes('vercel') && !n.includes('ai sdk')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M12 4.5L20.5 19H3.5L12 4.5Z" fill="currentColor" />
      </svg>
    );
  }

  if (n.includes('node')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <polygon
          points="12,2.8 19.8,7.3 19.8,16.7 12,21.2 4.2,16.7 4.2,7.3"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M9.3 15V9.3L14.7 15V9.3"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (n.includes('prisma')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 3.2L19.2 17.8L10.4 20.6L4.8 16.1L12 3.2Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M12 3.2L10.4 20.6" stroke="currentColor" strokeWidth="1.35" />
      </svg>
    );
  }

  if (n.includes('gemini')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 2.5C12.9 7.8 16.2 11.1 21.5 12C16.2 12.9 12.9 16.2 12 21.5C11.1 16.2 7.8 12.9 2.5 12C7.8 11.1 11.1 7.8 12 2.5Z"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.18"
        />
      </svg>
    );
  }

  if (n.includes('supabase')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M13.2 3L5.5 13.4H11.5L10.8 21L18.5 10.6H12.5L13.2 3Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (n.includes('vite')) return <Zap className={className} aria-hidden="true" />;
  if (n.includes('tailwind')) return <Palette className={className} aria-hidden="true" />;
  if (n.includes('express')) return <Server className={className} aria-hidden="true" />;
  if (n.includes('django') || n.includes('streamlit')) return <Terminal className={className} aria-hidden="true" />;
  if (n.includes('firebase')) return <Flame className={className} aria-hidden="true" />;
  if (n.includes('sqlite') || n.includes('postgres') || n === 'sql') {
    return <HardDrive className={className} aria-hidden="true" />;
  }
  if (n.includes('mongo')) return <Database className={className} aria-hidden="true" />;
  if (n.includes('rag') || n.includes('retrieval')) return <Network className={className} aria-hidden="true" />;
  if (n.includes('protocol') || n.includes('mcp')) return <Workflow className={className} aria-hidden="true" />;
  if (n.includes('ai sdk') || n.includes('generative') || n.includes('ai-assisted')) {
    return <Sparkles className={className} aria-hidden="true" />;
  }
  if (n.includes('git')) return <GitBranch className={className} aria-hidden="true" />;
  if (n.includes('studio') || n.includes('antigravity')) return <Cloud className={className} aria-hidden="true" />;
  if (n.includes('visual studio') || n.includes('code')) return <Code2 className={className} aria-hidden="true" />;
  if (n.includes('tanstack')) return <Blocks className={className} aria-hidden="true" />;

  switch (category) {
    case 'Languages':
      return <Braces className={className} aria-hidden="true" />;
    case 'Frontend':
      return <FileCode2 className={className} aria-hidden="true" />;
    case 'Backend':
      return <Server className={className} aria-hidden="true" />;
    case 'Databases':
      return <Database className={className} aria-hidden="true" />;
    case 'AI & ML':
      return <Brain className={className} aria-hidden="true" />;
    case 'Frameworks':
      return <Layers className={className} aria-hidden="true" />;
    case 'Tools':
      return <Globe className={className} aria-hidden="true" />;
    default:
      return <Cpu className={className} aria-hidden="true" />;
  }
}
