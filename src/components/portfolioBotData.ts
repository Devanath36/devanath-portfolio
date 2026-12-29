import {INITIAL_VERIFIED_SNAPSHOT} from '../data/verifiedPortfolio';

export const NEXORA_LABS_URL = 'https://nexora-labs-creation.vercel.app/';

export interface BotActionLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface BotReplyPayload {
  text: string;
  links?: BotActionLink[];
}

export interface QuickReplyOption {
  id: string;
  label: string;
}

export const QUICK_REPLY_OPTIONS: QuickReplyOption[] = [
  {id: 'about', label: 'About Me'},
  {id: 'projects', label: 'My Projects'},
  {id: 'skills', label: 'Technical Skills'},
  {id: 'education', label: 'Education'},
  {id: 'experience', label: 'Experience'},
  {id: 'certifications', label: 'Certifications'},
  {id: 'resume', label: 'Resume'},
  {id: 'contact', label: 'Contact Me'},
];

export const WELCOME_MESSAGE =
  "Hey there! 👋 Welcome to my portfolio!\n\nI'm your little portfolio assistant. I can help you explore my projects, skills, education, experience, and more.\n\nWhat would you like to know?";

export function getQuickReplyResponse(optionId: string): BotReplyPayload {
  const {
    profile,
    projects,
    skills,
    education,
    experience,
    certificates,
    achievements,
    resumes,
    socialLinks,
  } = INITIAL_VERIFIED_SNAPSHOT;

  switch (optionId) {
    case 'about': {
      const name = profile?.fullName || 'Devanath N';
      const role = profile?.role || 'Futuristic AI Developer';
      const location = profile?.location ? ` based in ${profile.location}` : '';
      const intro = profile?.intro || '';
      return {
        text: `${name} is a ${role}${location}.\n\n${intro}`,
        links: [
          {label: 'Go to About Me', href: '#about'},
          {label: 'View Projects', href: '#projects'},
        ],
      };
    }

    case 'projects': {
      if (projects.length === 0) {
        return {
          text: 'Featured projects are currently being updated.',
          links: [{label: 'Jump to Projects', href: '#projects'}],
        };
      }
      const list = projects
        .map((p, i) => {
          const stack = (p.primaryStack ?? []).slice(0, 4).join(', ');
          return `${i + 1}. ${p.title} (${p.year ?? 'Verified'} · ${p.status ?? 'Completed'})${stack ? `\n   ${stack}` : ''}`;
        })
        .join('\n\n');
      return {
        text: `Here are the ${projects.length} completed projects featured in this portfolio:\n\n${list}`,
        links: [
          {label: 'Explore Projects Section', href: '#projects'},
          ...projects
            .filter((p) => p.liveUrl)
            .slice(0, 2)
            .map((p) => ({
              label: `${p.title.split('–')[0].trim()} Live ↗`,
              href: p.liveUrl as string,
              external: true,
            })),
        ],
      };
    }

    case 'skills': {
      const groups = new Map<string, string[]>();
      skills.forEach((s) => {
        const arr = groups.get(s.category) ?? [];
        arr.push(s.name);
        groups.set(s.category, arr);
      });
      const summary = Array.from(groups.entries())
        .map(([cat, names]) => `${cat}: ${names.slice(0, 6).join(', ')}${names.length > 6 ? '…' : ''}`)
        .join('\n');
      return {
        text: `Tracking ${skills.length} technical skills across ${groups.size} categories:\n\n${summary}`,
        links: [{label: 'Browse All Skills', href: '#skills'}],
      };
    }

    case 'education': {
      const summary = education
        .map((edu) => {
          const period = edu.period ? ` (${edu.period})` : '';
          return `• ${edu.degree}${period}\n  ${edu.institution}`;
        })
        .join('\n\n');
      return {
        text: `Academic background:\n\n${summary}`,
        links: [{label: 'View Education Timeline', href: '#education'}],
      };
    }

    case 'experience': {
      const summary = experience
        .map((exp) => {
          const period = exp.period ? ` · ${exp.period}` : '';
          return `• ${exp.role} — ${exp.organization}${period}`;
        })
        .join('\n');
      return {
        text: `Here are the ${experience.length} experience and learning records:\n\n${summary}`,
        links: [{label: 'View Experience Section', href: '#experience'}],
      };
    }

    case 'certifications': {
      const techCount = certificates.filter((c) => c.category === 'Technical Certifications').length;
      const workshopCount = certificates.filter(
        (c) => c.category === 'Workshops & Learning Programs'
      ).length;
      const highlights = certificates
        .slice(0, 4)
        .map((c) => `• ${c.title} (${c.issuer})`)
        .join('\n');
      return {
        text: `Verified credentials: ${techCount} Technical Certification${
          techCount === 1 ? '' : 's'
        }, ${workshopCount} Workshops & Learning Programs, and ${
          achievements.length
        } Achievements.\n\nHighlights:\n${highlights}`,
        links: [
          {label: 'Certifications & Workshops', href: '#certificates'},
          {label: 'Achievements', href: '#achievements'},
        ],
      };
    }

    case 'resume': {
      const resumeUrl = profile?.resumeUrl || resumes[0]?.pdfUrl || '';
      return {
        text: resumeUrl
          ? 'You can view or download the latest resume directly from the Resume section or open the hosted folder below.'
          : 'Head to the Resume section to view the latest uploaded details.',
        links: [
          {label: 'Go to Resume Section', href: '#resume'},
          ...(resumeUrl
            ? [{label: 'Open Resume Folder ↗', href: resumeUrl, external: true}]
            : []),
        ],
      };
    }

    case 'contact': {
      const links: BotActionLink[] = [{label: 'Open Contact Form', href: '#contact'}];
      socialLinks.forEach((s) => {
        links.push({label: `${s.label} ↗`, href: s.url, external: true});
      });
      return {
        text: "Want to collaborate, discuss an opportunity, or ask a specific question? Use the Contact section right here on the portfolio or connect via the verified links below.",
        links,
      };
    }

    default:
      return {
        text: "I'm not sure about that one yet! I only answer from the verified details on this portfolio. Feel free to use the quick buttons above or reach out directly through the Contact section.",
        links: [{label: 'Go to Contact Section', href: '#contact'}],
      };
  }
}

export function getTypedMessageResponse(rawInput: string): BotReplyPayload {
  const q = rawInput.trim().toLowerCase();

  if (!q) {
    return {
      text: 'Try picking one of the quick options or asking about projects, skills, education, experience, certifications, or resume!',
    };
  }

  // Greetings
  if (/^(hi|hello|hey|yo|hii|good morning|good evening|good afternoon|greetings)\b/.test(q)) {
    return {
      text: "Hey there! 👋 I'm ready to help you explore this portfolio. Tap any quick button below or ask about projects, skills, experience, education, certifications, or how to get in touch.",
    };
  }

  // Thanks
  if (/\b(thanks|thank you|thx|awesome|cool|great|nice)\b/.test(q)) {
    return {
      text: "You're very welcome! Let me know if you'd like to explore anything else—or check out Nexora Labs Creation below if you're looking for freelance services.",
    };
  }

  // Freelancing / Nexora Labs shortcut
  if (/\b(freelanc|nexora|hire me for website|build a website|agency|studio|client service|pricing)\b/.test(q)) {
    return {
      text: 'Looking for a website, AI solution, or creative build? Visit Nexora Labs Creation using the shortcut button below!',
      links: [{label: 'Explore Nexora Labs ↗', href: NEXORA_LABS_URL, external: true}],
    };
  }

  // Specific projects
  if (/\b(projexus|client management|crm)\b/.test(q)) {
    const project = INITIAL_VERIFIED_SNAPSHOT.projects.find((p) => p.id === 'projexus-crm');
    if (project) {
      const stackText = (project.primaryStack ?? []).join(', ');
      return {
        text: `${project.title} (${project.year ?? '2026'} · ${project.status ?? 'Completed'})\n\n${project.summary}${stackText ? `\n\nTech: ${stackText}` : ''}`,
        links: [
          {label: 'View in Projects', href: '#projects'},
          ...(project.liveUrl
            ? [{label: 'Live Demo ↗', href: project.liveUrl, external: true}]
            : []),
        ],
      };
    }
  }

  if (/\b(edunova|edmova|learning platform|ai tutor)\b/.test(q)) {
    const project = INITIAL_VERIFIED_SNAPSHOT.projects.find((p) => p.id === 'edunova-ai');
    if (project) {
      const stackText = (project.primaryStack ?? []).join(', ');
      return {
        text: `${project.title} (${project.year ?? '2026'} · ${project.status ?? 'Completed'})\n\n${project.summary}${stackText ? `\n\nTech: ${stackText}` : ''}`,
        links: [
          {label: 'View in Projects', href: '#projects'},
          ...(project.liveUrl
            ? [{label: 'Live Demo ↗', href: project.liveUrl, external: true}]
            : []),
        ],
      };
    }
  }

  if (/\b(chennai|transport|radar|metro|transit|map)\b/.test(q)) {
    const project = INITIAL_VERIFIED_SNAPSHOT.projects.find(
      (p) => p.id === 'chennai-transport-radar'
    );
    if (project) {
      const stackText = (project.primaryStack ?? []).join(', ');
      return {
        text: `${project.title} (${project.year ?? '2025'} · ${project.status ?? 'Completed'})\n\n${project.summary}${stackText ? `\n\nTech: ${stackText}` : ''}`,
        links: [
          {label: 'View in Projects', href: '#projects'},
          ...(project.liveUrl
            ? [{label: 'Live Demo ↗', href: project.liveUrl, external: true}]
            : []),
        ],
      };
    }
  }

  // Broad portfolio topics
  if (/\b(project|portfolio work|built|case stud|app|demo|github repo)\b/.test(q)) {
    return getQuickReplyResponse('projects');
  }
  if (/\b(skill|tech|stack|language|framework|tool|react|python|typescript|node|sql|database|mongo|tailwind)\b/.test(q)) {
    return getQuickReplyResponse('skills');
  }
  if (/\b(education|degree|college|university|mca|bsc|school|study|hcas|madras|academic)\b/.test(q)) {
    return getQuickReplyResponse('education');
  }
  if (/\b(experience|intern|work history|sadre|eduversity|extech|codebind|job|career|ccbp)\b/.test(q)) {
    return getQuickReplyResponse('experience');
  }
  if (/\b(certif|workshop|nasscom|futureskills|gold|mcp|rpa|automation anywhere|mvp|xpm|credential|badge)\b/.test(q)) {
    return getQuickReplyResponse('certifications');
  }
  if (/\b(achiev|award|hackathon|rank|codeverse|eclearnix|finalist|podcast|competition)\b/.test(q)) {
    const list = INITIAL_VERIFIED_SNAPSHOT.achievements
      .map((a) => {
        const highlight = a.rank || a.badge || a.level || '';
        const org = a.organization ? ` — ${a.organization}` : '';
        return `• ${a.title}${org}${highlight ? ` (${highlight})` : ''}`;
      })
      .join('\n');
    return {
      text: `Verified achievements and activities:\n\n${list}`,
      links: [{label: 'View Achievements Section', href: '#achievements'}],
    };
  }
  if (/\b(resume|cv|download|pdf)\b/.test(q)) {
    return getQuickReplyResponse('resume');
  }
  if (/\b(contact|email|reach|message|connect|linkedin|github|social|hire|collaborat|phone)\b/.test(q)) {
    return getQuickReplyResponse('contact');
  }
  if (/\b(about|who are you|who is|devanath|bio|intro|location|chennai)\b/.test(q)) {
    return getQuickReplyResponse('about');
  }

  // Honest fallback directing to Contact
  return {
    text: "I'm a guided portfolio assistant without a live AI backend, so I can only answer questions about the verified information here. For anything specific, please send a message through the Contact section!",
    links: [{label: 'Go to Contact Section', href: '#contact'}],
  };
}
