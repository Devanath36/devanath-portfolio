export type VisibilityStatus = 'draft' | 'published' | 'hidden' | 'archived';

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  handle: string;
  order: number;
  published: boolean;
  visibility?: VisibilityStatus;
}

export interface ProfileData {
  fullName: string;
  brandLabel: string;
  role: string;
  location: string;
  tagline: string;
  intro: string;
  aboutParagraphs: string[];
  publicEmail: string;
  portraitUrl: string;
  portraitStoragePath?: string;
  logoUrl?: string;
  resumeUrl?: string;
  published: boolean;
  visibility?: VisibilityStatus;
}

export interface SiteSettings {
  siteTitle: string;
  metaDescription: string;
  copyrightLabel: string;
  showHero?: boolean;
  showAbout?: boolean;
  showEducation: boolean;
  showWhatIDo?: boolean;
  showSkills: boolean;
  showProjects: boolean;
  showExperience: boolean;
  showCertificates: boolean;
  showAchievements: boolean;
  showResume?: boolean;
  showContact?: boolean;
  freelanceEnabled?: boolean;
  freelanceTitle?: string;
  freelanceDescription?: string;
  freelanceButtonLabel?: string;
  freelanceUrl?: string;
  published: boolean;
  visibility?: VisibilityStatus;
}

export interface WhatIDoItem {
  id: string;
  title: string;
  description: string;
  capabilities?: string[];
  order: number;
  published: boolean;
  visibility?: VisibilityStatus;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  department?: string;
  period: string;
  location?: string;
  summary?: string;
  coursework?: string[];
  order: number;
  published: boolean;
  visibility?: VisibilityStatus;
}

export type SkillCategoryName =
  | 'Languages'
  | 'Frontend'
  | 'Backend'
  | 'Databases'
  | 'Tools'
  | 'Frameworks'
  | 'AI & ML'
  | 'Design'
  | 'Other';

export type SkillLevel = 'Core' | 'Proficient' | 'Familiar';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategoryName;
  level: SkillLevel;
  order: number;
  published: boolean;
  visibility?: VisibilityStatus;
}

export interface ProjectScreenshot {
  id?: string;
  url: string;
  caption: string;
  alt: string;
  storagePath?: string;
  order?: number;
  published?: boolean;
}

export interface ProjectImagePayload {
  url: string;
  caption: string;
  alt: string;
  storagePath?: string;
  order: number;
  published: boolean;
}

export interface ProjectTechGroup {
  id?: string;
  groupLabel: string;
  items: string[];
  order?: number;
  published?: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year?: string;
  role?: string;
  duration?: string;
  summary: string;
  challenge?: string;
  objectives?: string[];
  features?: string[];
  architecture?: string;
  solution?: string;
  outcomes?: string[];
  primaryStack?: string[];
  techGroups?: ProjectTechGroup[];
  coverImageUrl?: string;
  coverImageAlt?: string;
  coverStoragePath?: string;
  screenshots?: ProjectScreenshot[];
  liveUrl?: string;
  sourceUrl?: string;
  featured?: boolean;
  status?: ProjectStatus;
  order: number;
  published: boolean;
  visibility?: VisibilityStatus;
  verificationNote?: string;
}

export type ProjectStatus =
  | 'Completed'
  | 'In Development'
  | 'Planned'
  | 'Pending Verification';

export type EmploymentType =
  | 'Full-Time'
  | 'Part-Time'
  | 'Contract'
  | 'Internship'
  | 'Freelance'
  | 'Volunteer'
  | 'Training';

export type ExperienceMode = 'Online' | 'Offline' | 'On-site' | 'Hybrid' | 'Online & Offline' | '';

export type ExperienceStatus = 'Completed' | 'Ongoing' | 'Upcoming' | 'Pending Verification' | '';

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  employmentType?: EmploymentType;
  period: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  mode?: ExperienceMode;
  status?: ExperienceStatus;
  logoUrl?: string;
  logoStoragePath?: string;
  summary?: string;
  responsibilities?: string[];
  technologies?: string[];
  skillsDeveloped?: string[];
  achievements?: string[];
  documentUrl?: string;
  documentStoragePath?: string;
  documentFileName?: string;
  documentType?: 'pdf' | 'image' | '';
  certificateProvider?: string;
  internshipType?: string;
  program?: string;
  duration?: string;
  projectTitle?: string;
  domain?: string;
  performance?: string;
  certificateIssueDate?: string;
  certificateNumber?: string;
  certificateTitle?: string;
  order: number;
  published: boolean;
  visibility?: VisibilityStatus;
}

export type CertificateCategory =
  | 'Internship Experience'
  | 'Technical Certifications'
  | 'Workshops & Learning Programs'
  | 'Competitions & Achievements';

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  category?: CertificateCategory;
  issueDate?: string;
  completionDate?: string;
  credentialId?: string;
  certificateProvider?: string;
  internshipType?: string;
  program?: string;
  duration?: string;
  period?: string;
  projectTitle?: string;
  domain?: string;
  industryPartner?: string;
  performance?: string;
  score?: string;
  achievement?: string;
  nsqfLevel?: string;
  keyAreas?: string[];
  toolsUsed?: string[];
  outcome?: string;
  skills?: string[];
  level?: string;
  rank?: string;
  description?: string;
  imageUrl?: string;
  proofUrl?: string;
  verifyUrl?: string;
  fileName: string;
  fileSizeBytes: number;
  pdfUrl?: string;
  pdfStoragePath?: string;
  thumbnailUrl?: string;
  order: number;
  published: boolean;
  visibility?: VisibilityStatus;
  pendingPdf?: boolean;
}

export type AchievementCategory =
  | 'Award'
  | 'Hackathon'
  | 'Workshop'
  | 'Activity'
  | 'Other';

export interface AchievementItem {
  id: string;
  title: string;
  category: AchievementCategory;
  organization?: string;
  event?: string;
  audience?: string;
  speaker?: string;
  speakerRole?: string;
  round?: string;
  credentialId?: string;
  badge?: string;
  level?: string;
  rank?: string;
  date?: string;
  issueDate?: string;
  toolsUsed?: string[];
  outcome?: string;
  description?: string;
  proofUrl?: string;
  mediaUrl?: string;
  mediaStoragePath?: string;
  mediaType?: 'image' | 'pdf' | '';
  order: number;
  published: boolean;
  visibility?: VisibilityStatus;
}

export interface ResumeVersionItem {
  id: string;
  label: string;
  notes?: string;
  fileName: string;
  fileSizeBytes: number;
  pdfUrl: string;
  pdfStoragePath: string;
  isActive: boolean;
  order: number;
  published: boolean;
  visibility?: VisibilityStatus;
}

export interface PortfolioSnapshot {
  profile: ProfileData | null;
  settings: SiteSettings | null;
  whatIDo: WhatIDoItem[];
  socialLinks: SocialLink[];
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  certificates: CertificateItem[];
  achievements: AchievementItem[];
  resumes: ResumeVersionItem[];
}

export function resolveVisibility(record: {
  published?: boolean;
  visibility?: VisibilityStatus;
}): VisibilityStatus {
  if (
    record.visibility === 'draft' ||
    record.visibility === 'published' ||
    record.visibility === 'hidden' ||
    record.visibility === 'archived'
  ) {
    return record.visibility;
  }
  return record.published ? 'published' : 'draft';
}
