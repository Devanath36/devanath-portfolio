import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  VERIFIED_ACHIEVEMENTS,
  VERIFIED_EDUCATION,
  VERIFIED_EXPERIENCE,
  VERIFIED_PROFILE,
  VERIFIED_PROJECTS,
  VERIFIED_SETTINGS,
  VERIFIED_SKILLS,
  VERIFIED_SOCIAL_LINKS,
  VERIFIED_WHAT_I_DO,
} from '../data/verifiedPortfolio';
import {
  auth,
  db,
  FIREBASE_PROJECT_INFO,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import {PORTFOLIO_LIMITS} from '../lib/validation';
import {
  resolveVisibility,
  type AchievementItem,
  type CertificateItem,
  type EducationItem,
  type ExperienceItem,
  type PortfolioSnapshot,
  type ProfileData,
  type ProjectImagePayload,
  type ProjectItem,
  type ProjectScreenshot,
  type ProjectTechGroup,
  type RecommendationItem,
  type ResearchPaperItem,
  type ResumeVersionItem,
  type SiteSettings,
  type SkillItem,
  type SocialLink,
  type VisibilityStatus,
  type WhatIDoItem,
} from '../types/portfolio';

export type ProgressCallback = (percent: number) => void;

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error(
      `Firebase write session is not connected for project "${FIREBASE_PROJECT_INFO.projectId}". Verify the target Firebase project and sign in under Account & Security → Database & Storage Access before saving or uploading.`
    );
  }
  return uid;
}

function makeDocId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function sanitizeStorageFileName(name: string): string {
  return (name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'file';
}

function cleanOptionalHttpsUrl(url?: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  return PORTFOLIO_LIMITS.httpsUrlPattern.test(trimmed) ? trimmed : '';
}

function sortByOrder<T extends {order: number}>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function normalizeVisibility(
  published: boolean | undefined,
  visibility: VisibilityStatus | undefined
): {published: boolean; visibility: VisibilityStatus} {
  if (visibility) {
    return {
      visibility,
      published: visibility === 'published',
    };
  }
  const pub = Boolean(published);
  return {
    published: pub,
    visibility: pub ? 'published' : 'draft',
  };
}

// --- Public Reads (Strictly where('published', '==', true) + bounded limits) ---
export async function fetchPublicPortfolio(): Promise<PortfolioSnapshot> {
  const safeGet = async <T,>(path: string, fallback: T, fn: () => Promise<T>): Promise<T> => {
    try {
      return await fn();
    } catch (error) {
      console.error(`Public Firestore read notice (${path}):`, error);
      return fallback;
    }
  };

  const [
    profile,
    settings,
    whatIDo,
    socialLinks,
    education,
    skills,
    projects,
    experience,
    certificates,
    achievements,
    researchPapers,
    resumes,
    recommendations,
  ] = await Promise.all([
    safeGet<ProfileData | null>('siteConfig/profile', null, async () => {
      const snap = await getDoc(doc(db, 'siteConfig', 'profile'));
      if (!snap.exists()) return null;
      const data = snap.data() as ProfileData;
      return data.published ? data : null;
    }),
    safeGet<SiteSettings | null>('siteConfig/settings', null, async () => {
      const snap = await getDoc(doc(db, 'siteConfig', 'settings'));
      if (!snap.exists()) return null;
      const data = snap.data() as SiteSettings;
      return data.published ? data : null;
    }),
    safeGet<WhatIDoItem[]>('whatIDo', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'whatIDo'), where('published', '==', true), limit(20))
      );
      return sortByOrder(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<WhatIDoItem, 'id'>)})));
    }),
    safeGet<SocialLink[]>('socialLinks', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'socialLinks'), where('published', '==', true), limit(20))
      );
      return sortByOrder(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<SocialLink, 'id'>)})));
    }),
    safeGet<EducationItem[]>('education', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'education'), where('published', '==', true), limit(20))
      );
      return sortByOrder(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<EducationItem, 'id'>)})));
    }),
    safeGet<SkillItem[]>('skills', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'skills'), where('published', '==', true), limit(100))
      );
      return sortByOrder(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<SkillItem, 'id'>)})));
    }),
    safeGet<ProjectItem[]>('projects', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'projects'), where('published', '==', true), limit(50))
      );
      const list = sortByOrder(
        snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>)}))
      );
      return Promise.all(
        list.map(async (proj) => {
          const [techSnap, imgSnap] = await Promise.all([
            getDocs(
              query(
                collection(db, 'projects', proj.id, 'technologies'),
                where('published', '==', true),
                limit(20)
              )
            ).catch(() => null),
            getDocs(
              query(
                collection(db, 'projects', proj.id, 'images'),
                where('published', '==', true),
                limit(20)
              )
            ).catch(() => null),
          ]);
          const techGroups = techSnap
            ? sortByOrder(
                techSnap.docs.map((d) => ({
                  id: d.id,
                  order: (d.data().order as number) ?? 0,
                  groupLabel: String(d.data().groupLabel ?? ''),
                  items: Array.isArray(d.data().items) ? (d.data().items as string[]) : [],
                  published: Boolean(d.data().published),
                }))
              )
            : [];
          const screenshots = imgSnap
            ? sortByOrder(
                imgSnap.docs.map((d) => ({
                  id: d.id,
                  order: (d.data().order as number) ?? 0,
                  url: String(d.data().url ?? ''),
                  caption: String(d.data().caption ?? ''),
                  alt: String(d.data().alt ?? ''),
                  storagePath: d.data().storagePath ? String(d.data().storagePath) : undefined,
                  published: Boolean(d.data().published),
                }))
              )
            : [];
          return {...proj, techGroups, screenshots};
        })
      );
    }),
    safeGet<ExperienceItem[]>('experience', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'experience'), where('published', '==', true), limit(30))
      );
      return sortByOrder(
        snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ExperienceItem, 'id'>)}))
      );
    }),
    safeGet<CertificateItem[]>('certificates', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'certificates'), where('published', '==', true), limit(50))
      );
      return sortByOrder(
        snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<CertificateItem, 'id'>)}))
      );
    }),
    safeGet<AchievementItem[]>('achievements', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'achievements'), where('published', '==', true), limit(50))
      );
      return sortByOrder(
        snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<AchievementItem, 'id'>)}))
      );
    }),
    safeGet<ResearchPaperItem[]>('researchPapers', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'researchPapers'), where('published', '==', true), limit(50))
      );
      return sortByOrder(
        snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ResearchPaperItem, 'id'>)}))
      );
    }),
    safeGet<ResumeVersionItem[]>('resumes', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'resumes'), where('published', '==', true), limit(20))
      );
      return sortByOrder(
        snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ResumeVersionItem, 'id'>)}))
      );
    }),
    safeGet<RecommendationItem[]>('recommendations', [], async () => {
      const snap = await getDocs(
        query(collection(db, 'recommendations'), where('published', '==', true), limit(30))
      );
      return sortByOrder(
        snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<RecommendationItem, 'id'>)}))
      );
    }),
  ]);

  return {
    profile,
    settings,
    whatIDo,
    socialLinks,
    education,
    skills,
    projects,
    experience,
    certificates,
    achievements,
    researchPapers,
    resumes,
    recommendations,
  };
}

// --- Admin Reads (All records including drafts, hidden, and archived) ---
export async function fetchAdminPortfolio(): Promise<PortfolioSnapshot> {
  try {
    const [
      profileSnap,
      settingsSnap,
      whatIDoSnap,
      socialSnap,
      eduSnap,
      skillSnap,
      projSnap,
      expSnap,
      certSnap,
      achSnap,
      researchSnap,
      resumeSnap,
      recSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'siteConfig', 'profile')),
      getDoc(doc(db, 'siteConfig', 'settings')),
      getDocs(query(collection(db, 'whatIDo'), limit(30))),
      getDocs(query(collection(db, 'socialLinks'), limit(50))),
      getDocs(query(collection(db, 'education'), limit(50))),
      getDocs(query(collection(db, 'skills'), limit(150))),
      getDocs(query(collection(db, 'projects'), limit(50))),
      getDocs(query(collection(db, 'experience'), limit(50))),
      getDocs(query(collection(db, 'certificates'), limit(50))),
      getDocs(query(collection(db, 'achievements'), limit(50))),
      getDocs(query(collection(db, 'researchPapers'), limit(50))),
      getDocs(query(collection(db, 'resumes'), limit(30))),
      getDocs(query(collection(db, 'recommendations'), limit(50))),
    ]);

    const projects = await Promise.all(
      sortByOrder(
        projSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>)}))
      ).map(async (proj) => {
        const [techSnap, imgSnap] = await Promise.all([
          getDocs(query(collection(db, 'projects', proj.id, 'technologies'), limit(20))),
          getDocs(query(collection(db, 'projects', proj.id, 'images'), limit(20))),
        ]);
        return {
          ...proj,
          techGroups: sortByOrder(
            techSnap.docs.map((d) => ({
              id: d.id,
              order: (d.data().order as number) ?? 0,
              groupLabel: String(d.data().groupLabel ?? ''),
              items: Array.isArray(d.data().items) ? (d.data().items as string[]) : [],
              published: Boolean(d.data().published),
            }))
          ),
          screenshots: sortByOrder(
            imgSnap.docs.map((d) => ({
              id: d.id,
              order: (d.data().order as number) ?? 0,
              url: String(d.data().url ?? ''),
              caption: String(d.data().caption ?? ''),
              alt: String(d.data().alt ?? ''),
              storagePath: d.data().storagePath ? String(d.data().storagePath) : undefined,
              published: Boolean(d.data().published),
            }))
          ),
        };
      })
    );

    return {
      profile: profileSnap.exists() ? (profileSnap.data() as ProfileData) : null,
      settings: settingsSnap.exists() ? (settingsSnap.data() as SiteSettings) : null,
      whatIDo: sortByOrder(
        whatIDoSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<WhatIDoItem, 'id'>)}))
      ),
      socialLinks: sortByOrder(
        socialSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<SocialLink, 'id'>)}))
      ),
      education: sortByOrder(
        eduSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<EducationItem, 'id'>)}))
      ),
      skills: sortByOrder(
        skillSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<SkillItem, 'id'>)}))
      ),
      projects,
      experience: sortByOrder(
        expSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ExperienceItem, 'id'>)}))
      ),
      certificates: sortByOrder(
        certSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<CertificateItem, 'id'>)}))
      ),
      achievements: sortByOrder(
        achSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<AchievementItem, 'id'>)}))
      ),
      researchPapers: sortByOrder(
        researchSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ResearchPaperItem, 'id'>)}))
      ),
      resumes: sortByOrder(
        resumeSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ResumeVersionItem, 'id'>)}))
      ),
      recommendations: sortByOrder(
        recSnap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<RecommendationItem, 'id'>)}))
      ),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-portfolio');
  }
}

// --- Explicit, Idempotent Verified Data Import (Never overwrites existing docs) ---
export async function importVerifiedInventoryToFirestore(): Promise<{created: number; skipped: number}> {
  const uid = requireUid();
  let created = 0;
  let skipped = 0;

  const createIfMissing = async (path: string, data: Record<string, unknown>) => {
    const segments = path.split('/');
    const docRef = doc(db, ...(segments as [string, ...string[]]));
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      skipped += 1;
      return;
    }
    await setDoc(docRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    created += 1;
  };

  try {
    await createIfMissing('siteConfig/profile', {
      fullName: VERIFIED_PROFILE.fullName.slice(0, PORTFOLIO_LIMITS.profile.fullNameMax),
      brandLabel: VERIFIED_PROFILE.brandLabel.slice(0, PORTFOLIO_LIMITS.profile.brandLabelMax),
      role: VERIFIED_PROFILE.role.slice(0, PORTFOLIO_LIMITS.profile.roleMax),
      location: VERIFIED_PROFILE.location,
      tagline: VERIFIED_PROFILE.tagline,
      intro: VERIFIED_PROFILE.intro,
      aboutParagraphs: VERIFIED_PROFILE.aboutParagraphs,
      publicEmail: '',
      portraitUrl: '',
      portraitStoragePath: '',
      logoUrl: '',
      resumeUrl: '',
      published: true,
      visibility: 'published',
    });

    await createIfMissing('siteConfig/settings', {
      ...VERIFIED_SETTINGS,
      showHero: true,
      showAbout: true,
      showPublications: true,
      showContact: true,
      visibility: 'published',
    });

    for (const item of VERIFIED_WHAT_I_DO) {
      await createIfMissing(`whatIDo/${item.id}`, {
        title: item.title,
        description: item.description,
        capabilities: (item.capabilities || []).slice(0, PORTFOLIO_LIMITS.whatIDo.capabilitiesMaxItems),
        order: item.order,
        published: item.published,
        visibility: item.published ? 'published' : 'draft',
      });
    }

    for (const link of VERIFIED_SOCIAL_LINKS) {
      await createIfMissing(`socialLinks/${link.id}`, {
        label: link.label,
        url: link.url,
        handle: link.handle,
        order: link.order,
        published: link.published,
        visibility: link.published ? 'published' : 'draft',
      });
    }

    for (const edu of VERIFIED_EDUCATION) {
      if (edu.id === 'edu-hsc') {
        const eduRef = doc(db, 'education', edu.id);
        const existing = await getDoc(eduRef);
        if (existing.exists()) {
          const data = existing.data();
          const currentSummary = typeof data.summary === 'string' ? data.summary : '';
          const hasPlaceholder =
            currentSummary.toLowerCase().includes('pending verification') &&
            !/percentage\s*[:\-]?\s*\d/i.test(currentSummary);
          if (hasPlaceholder) {
            await updateDoc(eduRef, {
              institution: edu.institution,
              period: edu.period,
              location: edu.location || '',
              summary: edu.summary || '',
              updatedAt: serverTimestamp(),
              updatedBy: uid,
            });
            created += 1;
            continue;
          }
          skipped += 1;
          continue;
        }
      }
      await createIfMissing(`education/${edu.id}`, {
        degree: edu.degree,
        institution: edu.institution,
        department: edu.department || '',
        period: edu.period,
        location: edu.location || '',
        summary: edu.summary || '',
        coursework: edu.coursework || [],
        order: edu.order,
        published: edu.published,
        visibility: edu.published ? 'published' : 'draft',
      });
    }

    for (const skill of VERIFIED_SKILLS) {
      await createIfMissing(`skills/${skill.id}`, {
        name: skill.name,
        category: skill.category,
        level: skill.level ?? 'Familiar',
        order: skill.order,
        published: skill.published,
        visibility: skill.published ? 'published' : 'draft',
      });
    }

    for (const proj of VERIFIED_PROJECTS) {
      await createIfMissing(`projects/${proj.id}`, {
        title: proj.title,
        category: proj.category,
        year: proj.year || '',
        role: proj.role || '',
        duration: proj.duration || '',
        summary: proj.summary,
        challenge: proj.challenge || '',
        objectives: (proj.objectives || []).slice(0, PORTFOLIO_LIMITS.project.objectivesMaxItems),
        features: (proj.features || []).slice(0, PORTFOLIO_LIMITS.project.featuresMaxItems),
        architecture: proj.architecture || '',
        solution: proj.solution || '',
        outcomes: (proj.outcomes || []).slice(0, PORTFOLIO_LIMITS.project.outcomesMaxItems),
        primaryStack: (proj.primaryStack || []).slice(0, PORTFOLIO_LIMITS.project.primaryStackMaxItems),
        liveUrl: cleanOptionalHttpsUrl(proj.liveUrl),
        sourceUrl: cleanOptionalHttpsUrl(proj.sourceUrl),
        coverImageUrl: cleanOptionalHttpsUrl(proj.coverImageUrl),
        coverImageAlt: proj.coverImageAlt || '',
        coverStoragePath: '',
        featured: Boolean(proj.featured),
        status: proj.status || 'Pending Verification',
        order: proj.order,
        published: proj.published,
        visibility: proj.published ? 'published' : 'draft',
      });

      for (const group of proj.techGroups || []) {
        const groupId = group.id || makeDocId('tech');
        await createIfMissing(`projects/${proj.id}/technologies/${groupId}`, {
          projectId: proj.id,
          groupLabel: group.groupLabel,
          items: group.items.slice(0, PORTFOLIO_LIMITS.project.techItemsMaxItems),
          order: group.order ?? 1,
          published: group.published ?? proj.published,
        });
      }
    }

    for (const exp of VERIFIED_EXPERIENCE) {
      if (exp.id === 'exp-eduversity' || exp.id === 'exp-codebind') {
        const expRef = doc(db, 'experience', exp.id);
        const existing = await getDoc(expRef);
        if (existing.exists()) {
          const data = existing.data();
          const currentLocation = typeof data.location === 'string' ? data.location.trim().toLowerCase() : '';
          const oldLocation = exp.id === 'exp-eduversity' ? 'chennai' : 'bengaluru';
          const needsLocationSwap = currentLocation === oldLocation;
          if (needsLocationSwap) {
            const currentSummary = typeof data.summary === 'string' ? data.summary : '';
            const nextSummary =
              exp.id === 'exp-eduversity'
                ? currentSummary.replace(/\bChennai\b/g, 'Bengaluru')
                : currentSummary.replace(/\bBengaluru\b/g, 'Chennai');
            await updateDoc(expRef, {
              location: exp.location || '',
              summary: nextSummary,
              updatedAt: serverTimestamp(),
              updatedBy: uid,
            });
            created += 1;
            continue;
          }
          skipped += 1;
          continue;
        }
      }
      await createIfMissing(`experience/${exp.id}`, {
        organization: exp.organization,
        role: exp.role,
        employmentType: exp.employmentType || 'Internship',
        period: exp.period,
        startDate: exp.startDate || '',
        endDate: exp.endDate || '',
        location: exp.location || '',
        mode: exp.mode || '',
        status: exp.status || '',
        logoUrl: cleanOptionalHttpsUrl(exp.logoUrl),
        logoStoragePath: '',
        summary: exp.summary || '',
        responsibilities: exp.responsibilities || [],
        technologies: exp.technologies || [],
        skillsDeveloped: exp.skillsDeveloped || [],
        achievements: exp.achievements || [],
        documentUrl: cleanOptionalHttpsUrl(exp.documentUrl),
        documentStoragePath: '',
        documentFileName: '',
        documentType: '',
        order: exp.order,
        published: exp.published,
        visibility: exp.published ? 'published' : 'draft',
      });
    }

    for (const ach of VERIFIED_ACHIEVEMENTS) {
      await createIfMissing(`achievements/${ach.id}`, {
        title: ach.title,
        category: ach.category,
        organization: ach.organization || '',
        date: ach.date || '',
        description: ach.description || '',
        proofUrl: cleanOptionalHttpsUrl(ach.proofUrl),
        mediaUrl: '',
        mediaStoragePath: '',
        mediaType: '',
        order: ach.order,
        published: ach.published,
        visibility: ach.published ? 'published' : 'draft',
      });
    }

    return {created, skipped};
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'verified-inventory-import');
  }
}

// --- Shared Quick Visibility & Reorder Helpers ---
export async function updateRecordVisibility(
  collectionName: string,
  id: string,
  visibility: VisibilityStatus
): Promise<void> {
  const uid = requireUid();
  try {
    await updateDoc(doc(db, collectionName, id), {
      visibility,
      published: visibility === 'published',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${collectionName}/${id}`);
  }
}

export async function swapRecordOrder(
  collectionName: string,
  first: {id: string; order: number},
  second: {id: string; order: number}
): Promise<void> {
  const uid = requireUid();
  const nextFirstOrder = second.order === first.order ? first.order + 1 : second.order;
  const nextSecondOrder = first.order;
  try {
    await Promise.all([
      updateDoc(doc(db, collectionName, first.id), {
        order: nextFirstOrder,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      }),
      updateDoc(doc(db, collectionName, second.id), {
        order: nextSecondOrder,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      }),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${collectionName}/reorder`);
  }
}

export async function toggleProjectFeatured(id: string, featured: boolean): Promise<void> {
  const uid = requireUid();
  try {
    await updateDoc(doc(db, 'projects', id), {
      featured,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `projects/${id}`);
  }
}

// --- Admin Profile & Settings ---
export async function saveProfile(profile: ProfileData): Promise<void> {
  const uid = requireUid();
  const refDoc = doc(db, 'siteConfig', 'profile');
  const vis = normalizeVisibility(profile.published, profile.visibility);
  const payload = {
    fullName: profile.fullName.trim().slice(0, PORTFOLIO_LIMITS.profile.fullNameMax),
    brandLabel: profile.brandLabel.trim().slice(0, PORTFOLIO_LIMITS.profile.brandLabelMax),
    role: profile.role.trim().slice(0, PORTFOLIO_LIMITS.profile.roleMax),
    location: profile.location.trim().slice(0, PORTFOLIO_LIMITS.profile.locationMax),
    tagline: profile.tagline.trim().slice(0, PORTFOLIO_LIMITS.profile.taglineMax),
    intro: profile.intro.trim().slice(0, PORTFOLIO_LIMITS.profile.introMax),
    aboutParagraphs: profile.aboutParagraphs
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, PORTFOLIO_LIMITS.profile.aboutParagraphsMaxItems),
    publicEmail: profile.publicEmail.trim().slice(0, PORTFOLIO_LIMITS.profile.publicEmailMax),
    portraitUrl: cleanOptionalHttpsUrl(profile.portraitUrl),
    portraitStoragePath: (profile.portraitStoragePath || '').trim().slice(0, PORTFOLIO_LIMITS.profile.storagePathMax),
    logoUrl: cleanOptionalHttpsUrl(profile.logoUrl),
    resumeUrl: cleanOptionalHttpsUrl(profile.resumeUrl),
    published: vis.published,
    visibility: vis.visibility,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  try {
    const snap = await getDoc(refDoc);
    if (snap.exists()) {
      await updateDoc(refDoc, payload);
    } else {
      await setDoc(refDoc, {...payload, createdAt: serverTimestamp()});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/profile');
  }
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  const uid = requireUid();
  const refDoc = doc(db, 'siteConfig', 'settings');
  const vis = normalizeVisibility(
    settings.published !== false,
    settings.visibility ?? 'published'
  );
  const payload = {
    siteTitle: (settings.siteTitle || 'Devanath N — Futuristic AI Developer')
      .trim()
      .slice(0, PORTFOLIO_LIMITS.settings.siteTitleMax),
    metaDescription: (settings.metaDescription || '')
      .trim()
      .slice(0, PORTFOLIO_LIMITS.settings.metaDescriptionMax),
    copyrightLabel: (settings.copyrightLabel || '')
      .trim()
      .slice(0, PORTFOLIO_LIMITS.settings.copyrightLabelMax),
    showHero: settings.showHero !== false,
    showAbout: settings.showAbout !== false,
    showEducation: settings.showEducation !== false,
    showWhatIDo: settings.showWhatIDo !== false,
    showSkills: settings.showSkills !== false,
    showProjects: settings.showProjects !== false,
    showExperience: settings.showExperience !== false,
    showCertificates: settings.showCertificates !== false,
    showAchievements: settings.showAchievements !== false,
    showPublications: settings.showPublications !== false,
    showRecommendations: settings.showRecommendations !== false,
    showResume: settings.showResume !== false,
    showContact: settings.showContact !== false,
    freelanceEnabled: settings.freelanceEnabled !== false,
    freelanceTitle: (settings.freelanceTitle ?? '')
      .trim()
      .slice(0, PORTFOLIO_LIMITS.settings.freelanceTitleMax),
    freelanceDescription: (settings.freelanceDescription ?? '')
      .trim()
      .slice(0, PORTFOLIO_LIMITS.settings.freelanceDescriptionMax),
    freelanceButtonLabel: (settings.freelanceButtonLabel ?? '')
      .trim()
      .slice(0, PORTFOLIO_LIMITS.settings.freelanceButtonLabelMax),
    freelanceUrl: cleanOptionalHttpsUrl(settings.freelanceUrl).slice(
      0,
      PORTFOLIO_LIMITS.settings.freelanceUrlMax
    ),
    published: vis.published,
    visibility: vis.visibility,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  try {
    const snap = await getDoc(refDoc);
    if (snap.exists()) {
      await updateDoc(refDoc, payload);
    } else {
      await setDoc(refDoc, {...payload, createdAt: serverTimestamp()});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/settings');
  }
}

// --- Generic Collection CRUD Helpers ---
async function upsertRecord(
  collectionName: string,
  id: string,
  data: Record<string, unknown>,
  isNew: boolean
) {
  const uid = requireUid();
  const docRef = doc(db, collectionName, id);
  try {
    if (isNew) {
      await setDoc(docRef, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    } else {
      const existing = await getDoc(docRef);
      if (existing.exists()) {
        await updateDoc(docRef, {
          ...data,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      } else {
        await setDoc(docRef, {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `${collectionName}/${id}`
    );
  }
}

async function deleteRecord(collectionName: string, id: string) {
  requireUid();
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

export const saveWhatIDo = (item: Omit<WhatIDoItem, 'id'> & {id?: string}) => {
  const id = item.id || makeDocId('wid');
  const vis = normalizeVisibility(item.published, item.visibility);
  return upsertRecord(
    'whatIDo',
    id,
    {
      title: item.title.trim().slice(0, PORTFOLIO_LIMITS.whatIDo.titleMax),
      description: item.description.trim().slice(0, PORTFOLIO_LIMITS.whatIDo.descriptionMax),
      capabilities: (item.capabilities || [])
        .map((c) => c.trim())
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.whatIDo.capabilitiesMaxItems),
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );
};
export const deleteWhatIDo = (id: string) => deleteRecord('whatIDo', id);

export const saveSocialLink = (item: Omit<SocialLink, 'id'> & {id?: string}) => {
  const id = item.id || makeDocId('social');
  const vis = normalizeVisibility(item.published, item.visibility);
  return upsertRecord(
    'socialLinks',
    id,
    {
      label: item.label.trim().slice(0, PORTFOLIO_LIMITS.socialLink.labelMax),
      url: item.url.trim().slice(0, PORTFOLIO_LIMITS.socialLink.urlMax),
      handle: (item.handle || '').trim().slice(0, PORTFOLIO_LIMITS.socialLink.handleMax),
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );
};
export const deleteSocialLink = (id: string) => deleteRecord('socialLinks', id);

export const saveEducation = (item: Omit<EducationItem, 'id'> & {id?: string}) => {
  const id = item.id || makeDocId('edu');
  const vis = normalizeVisibility(item.published, item.visibility);
  return upsertRecord(
    'education',
    id,
    {
      degree: item.degree.trim().slice(0, PORTFOLIO_LIMITS.education.degreeMax),
      institution: item.institution.trim().slice(0, PORTFOLIO_LIMITS.education.institutionMax),
      department: (item.department || '').trim().slice(0, PORTFOLIO_LIMITS.education.departmentMax),
      period: item.period.trim().slice(0, PORTFOLIO_LIMITS.education.periodMax),
      location: (item.location || '').trim().slice(0, PORTFOLIO_LIMITS.education.locationMax),
      summary: (item.summary || '').trim().slice(0, PORTFOLIO_LIMITS.education.summaryMax),
      coursework: (item.coursework || [])
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.education.courseworkMaxItems),
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );
};
export const deleteEducation = (id: string) => deleteRecord('education', id);

export const saveSkill = (item: Omit<SkillItem, 'id'> & {id?: string}) => {
  const id = item.id || makeDocId('skill');
  const vis = normalizeVisibility(item.published, item.visibility);
  return upsertRecord(
    'skills',
    id,
    {
      name: item.name.trim().slice(0, PORTFOLIO_LIMITS.skill.nameMax),
      category: item.category,
      level: item.level ?? 'Familiar',
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );
};
export const deleteSkill = (id: string) => deleteRecord('skills', id);

export const saveProject = async (
  item: Omit<ProjectItem, 'id'> & {id?: string}
): Promise<string> => {
  const id = item.id || makeDocId('proj');
  const vis = normalizeVisibility(item.published, item.visibility);
  await upsertRecord(
    'projects',
    id,
    {
      title: item.title.trim().slice(0, PORTFOLIO_LIMITS.project.titleMax),
      category: item.category.trim().slice(0, PORTFOLIO_LIMITS.project.categoryMax),
      year: (item.year || '').trim().slice(0, PORTFOLIO_LIMITS.project.yearMax),
      role: (item.role || '').trim().slice(0, PORTFOLIO_LIMITS.project.roleMax),
      duration: (item.duration || '').trim().slice(0, PORTFOLIO_LIMITS.project.durationMax),
      summary: item.summary.trim().slice(0, PORTFOLIO_LIMITS.project.summaryMax),
      challenge: (item.challenge || '').trim().slice(0, PORTFOLIO_LIMITS.project.challengeMax),
      objectives: (item.objectives || [])
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.project.objectivesMaxItems),
      features: (item.features || [])
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.project.featuresMaxItems),
      architecture: (item.architecture || '').trim().slice(0, PORTFOLIO_LIMITS.project.architectureMax),
      solution: (item.solution || '').trim().slice(0, PORTFOLIO_LIMITS.project.solutionMax),
      outcomes: (item.outcomes || [])
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.project.outcomesMaxItems),
      primaryStack: (item.primaryStack || [])
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.project.primaryStackMaxItems),
      liveUrl: cleanOptionalHttpsUrl(item.liveUrl),
      sourceUrl: cleanOptionalHttpsUrl(item.sourceUrl),
      coverImageUrl: cleanOptionalHttpsUrl(item.coverImageUrl),
      coverImageAlt: (item.coverImageAlt || '').trim().slice(0, PORTFOLIO_LIMITS.project.imageAltMax),
      coverStoragePath: (item.coverStoragePath || '').trim().slice(0, PORTFOLIO_LIMITS.project.storagePathMax),
      featured: Boolean(item.featured),
      status: item.status || 'Pending Verification',
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );
  return id;
};
export const deleteProject = (id: string) => deleteRecord('projects', id);

export async function addProjectScreenshot(
  projectId: string,
  payload: ProjectImagePayload
): Promise<ProjectScreenshot> {
  const uid = requireUid();
  const imageId = makeDocId('img');
  const docRef = doc(db, 'projects', projectId, 'images', imageId);
  try {
    await setDoc(docRef, {
      projectId,
      url: payload.url,
      caption: (payload.caption || '').trim().slice(0, PORTFOLIO_LIMITS.project.captionMax),
      alt: (payload.alt || '').trim().slice(0, PORTFOLIO_LIMITS.project.imageAltMax),
      storagePath: payload.storagePath || '',
      order: payload.order,
      published: payload.published,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    return {
      id: imageId,
      url: payload.url,
      caption: payload.caption,
      alt: payload.alt,
      storagePath: payload.storagePath,
      order: payload.order,
      published: payload.published,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/images/${imageId}`);
  }
}

export async function deleteProjectScreenshot(
  projectId: string,
  imageId: string,
  storagePath?: string
) {
  requireUid();
  if (storagePath) {
    try {
      await deleteObject(ref(storage, storagePath));
    } catch {
      // Storage object may already be removed or bucket not enabled
    }
  }
  try {
    await deleteDoc(doc(db, 'projects', projectId, 'images', imageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}/images/${imageId}`);
  }
}

export async function saveProjectTechGroup(projectId: string, group: ProjectTechGroup) {
  const uid = requireUid();
  const techId = group.id || makeDocId('tech');
  const docRef = doc(db, 'projects', projectId, 'technologies', techId);
  try {
    const payload = {
      projectId,
      groupLabel: group.groupLabel.trim().slice(0, PORTFOLIO_LIMITS.project.techGroupLabelMax),
      items: group.items.filter(Boolean).slice(0, PORTFOLIO_LIMITS.project.techItemsMaxItems),
      order: group.order ?? 1,
      published: group.published ?? true,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    };
    if (group.id) {
      await updateDoc(docRef, payload);
    } else {
      await setDoc(docRef, {...payload, createdAt: serverTimestamp()});
    }
    return techId;
  } catch (error) {
    handleFirestoreError(
      error,
      group.id ? OperationType.UPDATE : OperationType.CREATE,
      `projects/${projectId}/technologies/${techId}`
    );
  }
}

export async function deleteProjectTechGroup(projectId: string, techId: string) {
  requireUid();
  try {
    await deleteDoc(doc(db, 'projects', projectId, 'technologies', techId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}/technologies/${techId}`);
  }
}

export const saveExperience = (item: Omit<ExperienceItem, 'id'> & {id?: string}) => {
  const id = item.id || makeDocId('exp');
  const vis = normalizeVisibility(item.published, item.visibility);
  return upsertRecord(
    'experience',
    id,
    {
      organization: item.organization.trim().slice(0, PORTFOLIO_LIMITS.experience.organizationMax),
      role: item.role.trim().slice(0, PORTFOLIO_LIMITS.experience.roleMax),
      employmentType: item.employmentType || 'Internship',
      period: item.period.trim().slice(0, PORTFOLIO_LIMITS.experience.periodMax),
      startDate: (item.startDate || '').trim().slice(0, PORTFOLIO_LIMITS.experience.dateMax),
      endDate: (item.endDate || '').trim().slice(0, PORTFOLIO_LIMITS.experience.dateMax),
      location: (item.location || '').trim().slice(0, PORTFOLIO_LIMITS.experience.locationMax),
      mode: item.mode || '',
      status: item.status || '',
      logoUrl: cleanOptionalHttpsUrl(item.logoUrl),
      logoStoragePath: (item.logoStoragePath || '').trim().slice(0, PORTFOLIO_LIMITS.experience.storagePathMax),
      summary: (item.summary || '').trim().slice(0, PORTFOLIO_LIMITS.experience.summaryMax),
      responsibilities: (item.responsibilities || [])
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.experience.responsibilitiesMaxItems),
      technologies: (item.technologies || [])
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.experience.technologiesMaxItems),
      skillsDeveloped: (item.skillsDeveloped || [])
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.experience.skillsDevelopedMaxItems),
      achievements: (item.achievements || [])
        .filter(Boolean)
        .slice(0, PORTFOLIO_LIMITS.experience.achievementsMaxItems),
      documentUrl: cleanOptionalHttpsUrl(item.documentUrl),
      documentStoragePath: (item.documentStoragePath || '').trim().slice(0, PORTFOLIO_LIMITS.experience.storagePathMax),
      documentFileName: (item.documentFileName || '').trim().slice(0, PORTFOLIO_LIMITS.experience.fileNameMax),
      documentType: item.documentType || '',
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );
};

export async function deleteExperience(
  id: string,
  logoStoragePath?: string,
  documentStoragePath?: string
) {
  requireUid();
  for (const path of [logoStoragePath, documentStoragePath]) {
    if (path && path !== 'external-link') {
      try {
        await deleteObject(ref(storage, path));
      } catch {
        // Storage object may already be removed or bucket not yet enabled
      }
    }
  }
  return deleteRecord('experience', id);
}

export const saveCertificateRecord = (
  item: Omit<CertificateItem, 'id' | 'pendingPdf'> & {id?: string}
) => {
  const id = item.id || makeDocId('cert');
  const vis = normalizeVisibility(item.published, item.visibility);
  const payload: Record<string, unknown> = {
    title: item.title.trim().slice(0, PORTFOLIO_LIMITS.certificate.titleMax),
    issuer: item.issuer.trim().slice(0, PORTFOLIO_LIMITS.certificate.issuerMax),
    credentialId: (item.credentialId || '').trim().slice(0, PORTFOLIO_LIMITS.certificate.credentialIdMax),
    fileName: item.fileName.trim().slice(0, PORTFOLIO_LIMITS.certificate.fileNameMax),
    fileSizeBytes: Math.max(1, Math.min(Number(item.fileSizeBytes) || 1, PORTFOLIO_LIMITS.maxPdfBytes)),
    pdfUrl: item.pdfUrl || '',
    pdfStoragePath: (item.pdfStoragePath || '').trim().slice(0, PORTFOLIO_LIMITS.certificate.storagePathMax),
    thumbnailUrl: cleanOptionalHttpsUrl(item.thumbnailUrl),
    order: Number(item.order) || 1,
    published: vis.published,
    visibility: vis.visibility,
  };
  if (item.issueDate && PORTFOLIO_LIMITS.issueDatePattern.test(item.issueDate)) {
    payload.issueDate = item.issueDate;
  }
  return upsertRecord('certificates', id, payload, !item.id);
};

export async function deleteCertificateRecord(id: string, pdfStoragePath?: string) {
  requireUid();
  if (pdfStoragePath && pdfStoragePath !== 'external-link') {
    try {
      await deleteObject(ref(storage, pdfStoragePath));
    } catch {
      // Storage object may already be removed
    }
  }
  return deleteRecord('certificates', id);
}

export const saveAchievement = (item: Omit<AchievementItem, 'id'> & {id?: string}) => {
  const id = item.id || makeDocId('ach');
  const vis = normalizeVisibility(item.published, item.visibility);
  return upsertRecord(
    'achievements',
    id,
    {
      title: item.title.trim().slice(0, PORTFOLIO_LIMITS.achievement.titleMax),
      category: item.category,
      organization: (item.organization || '').trim().slice(0, PORTFOLIO_LIMITS.achievement.organizationMax),
      date: (item.date || '').trim().slice(0, PORTFOLIO_LIMITS.achievement.dateMax),
      description: (item.description || '').trim().slice(0, PORTFOLIO_LIMITS.achievement.descriptionMax),
      proofUrl: cleanOptionalHttpsUrl(item.proofUrl),
      mediaUrl: cleanOptionalHttpsUrl(item.mediaUrl),
      mediaStoragePath: (item.mediaStoragePath || '').trim().slice(0, PORTFOLIO_LIMITS.achievement.storagePathMax),
      mediaType: item.mediaType || '',
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );
};
export async function deleteAchievement(id: string, mediaStoragePath?: string) {
  requireUid();
  if (mediaStoragePath) {
    try {
      await deleteObject(ref(storage, mediaStoragePath));
    } catch {
      // Ignore missing storage object
    }
  }
  return deleteRecord('achievements', id);
}

export const saveResearchPaper = (item: Omit<ResearchPaperItem, 'id'> & {id?: string}) => {
  const id = item.id || makeDocId('paper');
  const vis = normalizeVisibility(item.published, item.visibility);
  const cleanedChapters = (item.chapters || [])
    .map((ch) => ({
      title: ch.title.trim().slice(0, PORTFOLIO_LIMITS.research.chapterTitleMax),
      content: ch.content.trim().slice(0, PORTFOLIO_LIMITS.research.chapterContentMax),
    }))
    .filter((ch) => ch.title && ch.content)
    .slice(0, PORTFOLIO_LIMITS.research.chaptersMaxItems);

  return upsertRecord(
    'researchPapers',
    id,
    {
      title: item.title.trim().slice(0, PORTFOLIO_LIMITS.research.titleMax),
      abstract: (item.abstract || '').trim().slice(0, PORTFOLIO_LIMITS.research.abstractMax),
      authors: (item.authors || []).filter(Boolean).slice(0, PORTFOLIO_LIMITS.research.authorsMaxItems),
      publicationInfo: (item.publicationInfo || '').trim().slice(0, PORTFOLIO_LIMITS.research.publicationInfoMax),
      category: (item.category || 'Research Paper').trim().slice(0, PORTFOLIO_LIMITS.research.categoryMax),
      keywords: (item.keywords || []).filter(Boolean).slice(0, PORTFOLIO_LIMITS.research.keywordsMaxItems),
      publicationDate: (item.publicationDate || '').trim().slice(0, PORTFOLIO_LIMITS.research.publicationDateMax),
      methodology: (item.methodology || '').trim().slice(0, PORTFOLIO_LIMITS.research.methodologyMax),
      tableOfContents: (item.tableOfContents || []).filter(Boolean).slice(0, PORTFOLIO_LIMITS.research.tocMaxItems),
      chapters: cleanedChapters,
      references: (item.references || []).filter(Boolean).slice(0, PORTFOLIO_LIMITS.research.referencesMaxItems),
      pdfUrl: cleanOptionalHttpsUrl(item.pdfUrl),
      pdfStoragePath: (item.pdfStoragePath || '').trim().slice(0, PORTFOLIO_LIMITS.research.storagePathMax),
      fileName: (item.fileName || '').trim().slice(0, PORTFOLIO_LIMITS.research.fileNameMax),
      fileSizeBytes: Math.max(0, Math.min(Number(item.fileSizeBytes) || 0, PORTFOLIO_LIMITS.maxPdfBytes)),
      coverImageUrl: cleanOptionalHttpsUrl(item.coverImageUrl),
      coverStoragePath: (item.coverStoragePath || '').trim().slice(0, PORTFOLIO_LIMITS.research.storagePathMax),
      doiOrUrl: cleanOptionalHttpsUrl(item.doiOrUrl),
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );
};

export async function deleteResearchPaper(
  id: string,
  pdfStoragePath?: string,
  coverStoragePath?: string
) {
  requireUid();
  for (const path of [pdfStoragePath, coverStoragePath]) {
    if (path && path !== 'external-link') {
      try {
        await deleteObject(ref(storage, path));
      } catch {
        // Ignore missing storage object
      }
    }
  }
  return deleteRecord('researchPapers', id);
}

export async function saveResumeVersion(
  item: Omit<ResumeVersionItem, 'id'> & {id?: string},
  existingVersions: ResumeVersionItem[]
): Promise<string> {
  const uid = requireUid();
  const id = item.id || makeDocId('resume');
  const vis = normalizeVisibility(item.isActive ? true : item.published, item.isActive ? 'published' : item.visibility);

  await upsertRecord(
    'resumes',
    id,
    {
      label: item.label.trim().slice(0, PORTFOLIO_LIMITS.resume.labelMax),
      notes: (item.notes || '').trim().slice(0, PORTFOLIO_LIMITS.resume.notesMax),
      fileName: item.fileName.trim().slice(0, PORTFOLIO_LIMITS.resume.fileNameMax),
      fileSizeBytes: Math.max(1, Math.min(Number(item.fileSizeBytes) || 1, PORTFOLIO_LIMITS.maxPdfBytes)),
      pdfUrl: item.pdfUrl.trim(),
      pdfStoragePath: item.pdfStoragePath.trim().slice(0, PORTFOLIO_LIMITS.resume.storagePathMax),
      isActive: Boolean(item.isActive),
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );

  if (item.isActive) {
    // Deactivate previous active versions while keeping them safely stored privately
    const others = existingVersions.filter((v) => v.id !== id && v.isActive);
    await Promise.all(
      others.map((other) =>
        updateDoc(doc(db, 'resumes', other.id), {
          isActive: false,
          visibility: 'hidden',
          published: false,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        })
      )
    );
    // Sync active public resume URL to siteConfig/profile if profile exists
    const profileRef = doc(db, 'siteConfig', 'profile');
    const profileSnap = await getDoc(profileRef);
    if (profileSnap.exists()) {
      await updateDoc(profileRef, {
        resumeUrl: item.pdfUrl.trim(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }
  }
  return id;
}

export async function setActiveResumeVersion(
  target: ResumeVersionItem,
  allVersions: ResumeVersionItem[]
): Promise<void> {
  const uid = requireUid();
  try {
    await Promise.all(
      allVersions.map((ver) => {
        const active = ver.id === target.id;
        return updateDoc(doc(db, 'resumes', ver.id), {
          isActive: active,
          published: active,
          visibility: active ? 'published' : resolveVisibility(ver) === 'archived' ? 'archived' : 'hidden',
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      })
    );
    const profileRef = doc(db, 'siteConfig', 'profile');
    const profileSnap = await getDoc(profileRef);
    if (profileSnap.exists()) {
      await updateDoc(profileRef, {
        resumeUrl: target.pdfUrl,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `resumes/${target.id}/activate`);
  }
}

export async function deleteResumeVersion(id: string, pdfStoragePath?: string) {
  requireUid();
  if (pdfStoragePath && pdfStoragePath !== 'external-link') {
    try {
      await deleteObject(ref(storage, pdfStoragePath));
    } catch {
      // Ignore missing storage object
    }
  }
  return deleteRecord('resumes', id);
}

export const saveRecommendation = (item: Omit<RecommendationItem, 'id'> & {id?: string}) => {
  const id = item.id || makeDocId('rec');
  const vis = normalizeVisibility(item.published, item.visibility);
  return upsertRecord(
    'recommendations',
    id,
    {
      authorName: item.authorName.trim().slice(0, PORTFOLIO_LIMITS.recommendation.authorNameMax),
      authorRole: (item.authorRole || '').trim().slice(0, PORTFOLIO_LIMITS.recommendation.authorRoleMax),
      organization: (item.organization || '').trim().slice(0, PORTFOLIO_LIMITS.recommendation.organizationMax),
      relationship: (item.relationship || '').trim().slice(0, PORTFOLIO_LIMITS.recommendation.relationshipMax),
      quote: item.quote.trim().slice(0, PORTFOLIO_LIMITS.recommendation.quoteMax),
      date: (item.date || '').trim().slice(0, PORTFOLIO_LIMITS.recommendation.dateMax),
      order: Number(item.order) || 1,
      published: vis.published,
      visibility: vis.visibility,
    },
    !item.id
  );
};
export const deleteRecommendation = (id: string) => deleteRecord('recommendations', id);

// --- Firebase Storage Resumable Uploads with Progress ---
async function verifyPdfMagicBytes(file: File): Promise<void> {
  const header = await file.slice(0, 5).text();
  if (header !== '%PDF-') {
    throw new Error('The selected file does not have a valid PDF header (%PDF-).');
  }
}

function validatePdfFile(file: File, label = 'PDF'): void {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error(`${label} must be a PDF file (.pdf).`);
  }
  if (file.size <= 0 || file.size > PORTFOLIO_LIMITS.maxPdfBytes) {
    throw new Error(`${label} must be between 1 byte and 10 MB.`);
  }
}

function validateImageFile(file: File): void {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new Error('Only JPEG, PNG, or WebP images are supported.');
  }
  if (file.size <= 0 || file.size > PORTFOLIO_LIMITS.maxImageBytes) {
    throw new Error('Image must be 5 MB or smaller.');
  }
}

function uploadWithProgress(
  storagePath: string,
  file: File,
  contentType: string,
  published: boolean,
  onProgress?: ProgressCallback
): Promise<string> {
  const storageRef = ref(storage, storagePath);
  const task = uploadBytesResumable(storageRef, file, {
    contentType,
    customMetadata: {published: published ? 'true' : 'false'},
  });
  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          onProgress?.(100);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function uploadCertificatePdfToStorage(
  file: File,
  published: boolean,
  onProgress?: ProgressCallback
): Promise<{url: string; storagePath: string; fileName: string; fileSizeBytes: number}> {
  requireUid();
  validatePdfFile(file, 'Certificate PDF');
  await verifyPdfMagicBytes(file);
  const safeName = sanitizeStorageFileName(file.name);
  const storagePath = `portfolio/certificates/${Date.now()}-${safeName}`;
  const url = await uploadWithProgress(storagePath, file, 'application/pdf', published, onProgress);
  return {url, storagePath, fileName: safeName, fileSizeBytes: file.size};
}

export async function uploadResumePdfToStorage(
  file: File,
  published: boolean,
  onProgress?: ProgressCallback
): Promise<{url: string; storagePath: string; fileName: string; fileSizeBytes: number}> {
  requireUid();
  validatePdfFile(file, 'Resume PDF');
  await verifyPdfMagicBytes(file);
  const safeName = sanitizeStorageFileName(file.name);
  const storagePath = `portfolio/resumes/${Date.now()}-${safeName}`;
  const url = await uploadWithProgress(storagePath, file, 'application/pdf', published, onProgress);
  return {url, storagePath, fileName: safeName, fileSizeBytes: file.size};
}

export async function uploadResearchPdfToStorage(
  file: File,
  published: boolean,
  onProgress?: ProgressCallback
): Promise<{url: string; storagePath: string; fileName: string; fileSizeBytes: number}> {
  requireUid();
  validatePdfFile(file, 'Research PDF');
  await verifyPdfMagicBytes(file);
  const safeName = sanitizeStorageFileName(file.name);
  const storagePath = `portfolio/research/${Date.now()}-${safeName}`;
  const url = await uploadWithProgress(storagePath, file, 'application/pdf', published, onProgress);
  return {url, storagePath, fileName: safeName, fileSizeBytes: file.size};
}

export async function uploadResearchCoverToStorage(
  file: File,
  published: boolean,
  onProgress?: ProgressCallback
): Promise<{url: string; storagePath: string}> {
  requireUid();
  validateImageFile(file);
  const safeName = sanitizeStorageFileName(file.name);
  const storagePath = `portfolio/research/cover-${Date.now()}-${safeName}`;
  const url = await uploadWithProgress(storagePath, file, file.type, published, onProgress);
  return {url, storagePath};
}

export async function uploadAchievementAssetToStorage(
  file: File,
  published: boolean,
  onProgress?: ProgressCallback
): Promise<{url: string; storagePath: string; mediaType: 'image' | 'pdf'}> {
  requireUid();
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (isPdf) {
    validatePdfFile(file, 'Supporting PDF');
    await verifyPdfMagicBytes(file);
  } else {
    validateImageFile(file);
  }
  const safeName = sanitizeStorageFileName(file.name);
  const storagePath = `portfolio/achievements/${Date.now()}-${safeName}`;
  const url = await uploadWithProgress(
    storagePath,
    file,
    isPdf ? 'application/pdf' : file.type,
    published,
    onProgress
  );
  return {url, storagePath, mediaType: isPdf ? 'pdf' : 'image'};
}

export async function uploadProfileAssetToStorage(
  file: File,
  kind: 'portrait' | 'resume',
  published: boolean,
  onProgress?: ProgressCallback
): Promise<{url: string; storagePath: string}> {
  requireUid();
  if (kind === 'resume') {
    validatePdfFile(file, 'Resume PDF');
    await verifyPdfMagicBytes(file);
  } else {
    validateImageFile(file);
  }
  const safeName = sanitizeStorageFileName(file.name);
  const storagePath = `portfolio/profile/${kind}-${Date.now()}-${safeName}`;
  const url = await uploadWithProgress(
    storagePath,
    file,
    kind === 'resume' ? 'application/pdf' : file.type,
    published,
    onProgress
  );
  return {url, storagePath};
}

export async function uploadProjectImageToStorage(
  projectId: string,
  file: File,
  published: boolean,
  onProgress?: ProgressCallback
): Promise<{url: string; storagePath: string}> {
  requireUid();
  validateImageFile(file);
  const safeName = sanitizeStorageFileName(file.name);
  const storagePath = `portfolio/projects/${projectId}/${Date.now()}-${safeName}`;
  const url = await uploadWithProgress(storagePath, file, file.type, published, onProgress);
  return {url, storagePath};
}

export async function uploadExperienceLogoToStorage(
  file: File,
  published: boolean,
  onProgress?: ProgressCallback
): Promise<{url: string; storagePath: string}> {
  requireUid();
  validateImageFile(file);
  const safeName = sanitizeStorageFileName(file.name);
  const storagePath = `portfolio/experience/logo-${Date.now()}-${safeName}`;
  const url = await uploadWithProgress(storagePath, file, file.type, published, onProgress);
  return {url, storagePath};
}

export async function uploadExperienceDocumentToStorage(
  file: File,
  published: boolean,
  onProgress?: ProgressCallback
): Promise<{url: string; storagePath: string; fileName: string; documentType: 'pdf' | 'image'}> {
  requireUid();
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (isPdf) {
    validatePdfFile(file, 'Supporting PDF');
    await verifyPdfMagicBytes(file);
  } else {
    validateImageFile(file);
  }
  const safeName = sanitizeStorageFileName(file.name);
  const storagePath = `portfolio/experience/doc-${Date.now()}-${safeName}`;
  const url = await uploadWithProgress(
    storagePath,
    file,
    isPdf ? 'application/pdf' : file.type,
    published,
    onProgress
  );
  return {url, storagePath, fileName: safeName, documentType: isPdf ? 'pdf' : 'image'};
}
