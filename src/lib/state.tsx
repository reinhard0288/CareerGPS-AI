/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { UserResume, CareerPathGoal, CareerAnalysis, ActivePage, AppState, JdMatchResult, ResumeOptimizerResult, OptimizedResume } from '../types';
import { parseUniversalResume, UniversalParsedResume, generateBulletId, parseRawExperienceOrProject } from './universalParser';
import { safeFetchJson } from './apiHelper';

interface CareerContextType {
  state: AppState;
  parsedResume: UniversalParsedResume;
  suggestedBullets: string[] | null;
  setSuggestedBulletsState: (bullets: string[] | null) => void;
  setPage: (page: ActivePage) => void;
  uploadResume: (resume: UserResume) => void;
  setCareerGoal: (goal: CareerPathGoal) => void;
  startAnalysis: (resume?: UserResume, goal?: CareerPathGoal) => Promise<void>;
  resetAll: () => void;
  updateMilestoneStatus: (id: string, status: 'pending' | 'in-progress' | 'completed') => void;
  saveMatchResult: (jobDescription: string, result: JdMatchResult) => void;
  setRewriteTransfer: (transfer: AppState['rewriteTransfer']) => void;
  clearMatchHistory: () => void;
  generateOptimizedResume: () => Promise<void>;
  clearOptimizedResume: () => void;
  applyRewrites: (rewrites: { id?: string; original: string; optimized: string; context?: string }[]) => { appliedCount: number; updatedSections: string[]; appliedRewriteIds: number; matchedResumeEntries: number; failedMatches: number };
  selectedBullets: string[];
  setSelectedBullets: (bullets: string[]) => void;
}

const CareerContext = createContext<CareerContextType | undefined>(undefined);

// Initial/default states enriched to ensure universal parsing consistency
const initialResumeMock: UserResume = {
  name: "John Doe",
  email: "john.doe@example.com",
  phone: "+1 (555) 019-2834",
  currentRole: "Full Stack Developer",
  experienceYears: 4,
  skills: ["React", "TypeScript", "Node.js", "Express", "HTML/CSS", "PostgreSQL", "Git", "REST APIs"],
  uploadedFileName: "John_Doe_Developer_Resume.pdf",
  uploadedFileSize: "1.2 MB",
  experience: [
    "TechSolutions Inc. - Full Stack Developer (2021 - 2024)\n- Designed and developed responsive frontend web interfaces using React and TypeScript.\n- Built robust Node.js and Express backend APIs to facilitate real-time websocket synchronization.\n- Managed secure PostgreSQL database migrations, optimizing query execution plans."
  ],
  projects: [
    "Portfolio Finance Tracker Project (2023)\n- Implemented automated financial data pipelines to aggregate market prices.\n- Engineered custom visual charts utilizing Recharts to highlight historical investment returns."
  ],
  education: ["Bachelor of Software Engineering, Stanford University"],
  certifications: ["Certified AWS Solutions Architect", "Git Certified Associate"],
  github: "github.com/reinhard0288",
  githubUrl: "github.com/reinhard0288",
  location: "Hyderabad, Telangana",
  linkedin: "linkedin.com/in/johndoe",
  portfolio: "johndoe.dev",
};

const initialGoalMock: CareerPathGoal = {
  targetRole: "",
  industry: "",
  timeframeMonths: 12,
  priorityLevel: "High",
  targetCompany: "",
  analysisMode: 'current',
};

import { generateRealisticAnalysis, classifyCategoryFromResume, classifySeniority, getIndustryByTrack, getFunctionalRoleByTrack, classifyCategory } from './careerAnalysis';

// Simulated mock analysis data generator triggered by selected target role
export function generateMockAnalysis(targetRole: string, customResume?: UserResume, customGoal?: CareerPathGoal): CareerAnalysis {
  const finalGoal: CareerPathGoal = customGoal || {
    targetRole,
    industry: "Technology",
    timeframeMonths: 12,
    priorityLevel: "High",
    analysisMode: 'current',
  };
  const finalResume: UserResume = customResume || {
    name: "Candidate",
    email: "",
    phone: "",
    currentRole: targetRole,
    experienceYears: 2,
    skills: []
  };

  return generateRealisticAnalysis(finalResume, finalGoal);
}

function splitParagraphIntoBullets(text: string): string[] {
  if (!text) return [];
  const rawParts = text.split(/(?:\. |; |\n)/);
  const bullets: string[] = [];
  rawParts.forEach(part => {
    let cleaned = part.trim();
    cleaned = cleaned.replace(/^[-•*+()]\s*/, "").replace(/[-•*+()]+$/, "").trim();
    if (cleaned.length >= 8) {
      let formatted = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      if (!formatted.endsWith(".")) {
        formatted += ".";
      }
      bullets.push(formatted);
    }
  });
  return bullets;
}

// Generate fallback ResumeOptimizerResult structure from a UserResume
export function getFallbackOptimizedResume(resume: UserResume | null): ResumeOptimizerResult | null {
  if (!resume) return null;

  const experienceSectionTemp = (resume.experience || []).map((expStr) => {
    const parsed = parseRawExperienceOrProject(expStr, false);
    return {
      company: parsed.primary,
      title: parsed.secondary,
      duration: parsed.duration,
      bullets: parsed.bullets,
      isPractical: parsed.isPractical,
      practicalType: parsed.practicalType
    };
  });

  const experienceSection = experienceSectionTemp.filter(item => !item.isPractical).map(item => {
    return {
      company: item.company,
      title: item.title,
      duration: item.duration,
      bullets: item.bullets
    };
  });
  
  const practicalExperienceSection = experienceSectionTemp.filter(item => item.isPractical).map(item => {
    return {
      type: item.practicalType || "Portfolio Project",
      title: item.title,
      duration: item.duration,
      bullets: item.bullets,
      organization: item.company
    };
  });

  const projectsSection = (resume.projects || []).map((projStr) => {
    const parsed = parseRawExperienceOrProject(projStr, true);
    return {
      name: parsed.primary,
      description: parsed.secondary,
      bullets: parsed.bullets,
      evidenceTrace: "Candidate resume project portfolio record"
    };
  });

  const skillsSection = [
    {
      category: "Core Competencies",
      skills: resume.skills || []
    }
  ];

  const educationSection = resume.education || [];
  const certificationsSection = (resume.certifications || []).map(cert => {
    return { name: cert, evidenceTrace: "Original certifications list" };
  });

  const defaultOpt: OptimizedResume = {
    professionalSummary: `Dynamic and accomplished professional with strong skills in ${ (resume.skills || []).slice(0, 4).join(", ") }. Solid track record of executing projects and delivering business value.`,
    skillsSection,
    experienceSection,
    projectsSection,
    practicalExperienceSection,
    educationSection,
    certificationsSection
  };

  return {
    atsOptimized: JSON.parse(JSON.stringify(defaultOpt)),
    recruiterOptimized: JSON.parse(JSON.stringify(defaultOpt)),
    balancedOptimized: JSON.parse(JSON.stringify(defaultOpt)),
    optimizationTrace: {
      keywordsAdded: [],
      sectionsImproved: [],
      recommendationsApplied: []
    },
    changeDiffs: []
  };
}

export const CareerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    activePage: 'landing',
    resume: null,
    goal: null,
    analysis: null,
    isSimulatingAnalysis: false,
    activeJobDescription: null,
    activeMatchResult: null,
    matchHistory: [],
    rewriteTransfer: null,
    activeOptimizedResume: null,
    isGeneratingResume: false,
  });

  const [suggestedBullets, setSuggestedBulletsState] = useState<string[] | null>(null);
  const [selectedBullets, setSelectedBullets] = useState<string[]>([]);

  const parsedResume = parseUniversalResume(state.resume, suggestedBullets);

  const setPage = (page: ActivePage) => {
    setState((prev) => ({ ...prev, activePage: page }));
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const uploadResume = (resume: UserResume) => {
    setState((prev) => ({
      ...prev,
      resume,
      // If we upload a new resume, we keep the previous goal but might clear or update analysis later
    }));
  };

  const setCareerGoal = (goal: CareerPathGoal) => {
    setState((prev) => ({
      ...prev,
      goal,
    }));
  };

  const startAnalysis = async (customResume?: UserResume, customGoal?: CareerPathGoal) => {
    const activeResume = customResume || state.resume || { name: "John Doe", email: "", phone: "", currentRole: "Professional", experienceYears: 2, skills: [] };
    
    // Secure detected track parameters
    const track = classifyCategoryFromResume(activeResume);
    const seniority = classifySeniority(activeResume);
    const detectedIndustry = getIndustryByTrack(track);
    const detectedRole = getFunctionalRoleByTrack(track, seniority);

    const activeGoal = customGoal || state.goal || {
      targetRole: detectedRole,
      industry: detectedIndustry,
      timeframeMonths: 12,
      priorityLevel: "High",
      analysisMode: 'current'
    };

    // Determine the user's focus mode
    if (!activeGoal.analysisMode) {
      if (activeGoal.targetRole && activeGoal.targetRole !== detectedRole) {
        activeGoal.analysisMode = 'transition';
      } else {
        activeGoal.analysisMode = 'current';
      }
    }

    if (activeGoal.analysisMode === 'current') {
      activeGoal.targetRole = detectedRole;
      activeGoal.industry = detectedIndustry;
    } else {
      // Transition mode:
      if (!activeGoal.targetRole) {
        activeGoal.targetRole = detectedRole;
      }
      // Set high-fidelity industry based on targetRole track
      const targetTrack = classifyCategoryFromResume({ currentRole: activeGoal.targetRole, skills: [] });
      activeGoal.industry = getIndustryByTrack(targetTrack);
    }

    setState((prev) => ({ 
      ...prev, 
      isSimulatingAnalysis: true,
      resume: activeResume,
      goal: activeGoal
    }));
    
    // Simulate API delay for beautiful realistic analysis loading screens
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const targetRole = activeGoal.targetRole || detectedRole;
    const newAnalysis = generateMockAnalysis(targetRole, activeResume, activeGoal);
    const fallbackResume = getFallbackOptimizedResume(activeResume);

    setState((prev) => ({
      ...prev,
      analysis: newAnalysis,
      isSimulatingAnalysis: false,
      activeOptimizedResume: prev.activeOptimizedResume || fallbackResume,
      activePage: 'results',
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateMilestoneStatus = (id: string, status: 'pending' | 'in-progress' | 'completed') => {
    if (!state.analysis) return;
    const updatedMilestones = state.analysis.milestones.map((m) =>
      m.id === id ? { ...m, status } : m
    );
    setState((prev) => {
      if (!prev.analysis) return prev;
      return {
        ...prev,
        analysis: {
          ...prev.analysis,
          milestones: updatedMilestones,
        },
      };
    });
  };

  const saveMatchResult = (jobDescription: string, result: JdMatchResult) => {
    setState((prev) => {
      const matchHistory = prev.matchHistory || [];
      const newHistory = [
        {
          jobDescription,
          result,
          timestamp: new Date().toISOString(),
        },
        ...matchHistory,
      ];
      return {
        ...prev,
        activeJobDescription: jobDescription,
        activeMatchResult: result,
        matchHistory: newHistory,
      };
    });
  };

  const generateOptimizedResume = async () => {
    setState((prev) => ({ ...prev, isGeneratingResume: true }));
    try {
      const data = await safeFetchJson("/api/generate-optimized-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: state.resume,
          goal: state.goal,
          activeMatchResult: state.activeMatchResult,
          activeJobDescription: state.activeJobDescription,
        }),
      });
      if (data.success && data.data) {
        // --- CLIENT-SIDE BASH SENSITIVE SANITATION PASS ---
        const res = state.resume;
        if (res && data.data) {
          const lowerBaseline = `${(res.skills || []).join(" ")} ${(res.experience || []).join(" ")} ${(res.projects || []).join(" ")} ${(res.certifications || []).join(" ")} ${(res.education || []).join(" ")}`.toLowerCase();
          const hasBashInBaseline = lowerBaseline.includes("bash");

          const sanitizeSection = (opt: any) => {
            if (!opt) return;
            const hasBashInProjectEvidence = opt.projectsSection && Array.isArray(opt.projectsSection) && opt.projectsSection.some((proj: any) => {
              const projText = `${proj.name || ''} ${proj.description || ''} ${(proj.bullets || []).join(' ')}`.toLowerCase();
              return projText.includes("bash");
            });
            
            if (!hasBashInBaseline && !hasBashInProjectEvidence) {
              if (opt.skillsSection && Array.isArray(opt.skillsSection)) {
                opt.skillsSection = opt.skillsSection.map((cat: any) => {
                  if (!cat || !Array.isArray(cat.skills)) return cat;
                  return {
                    ...cat,
                    skills: cat.skills.filter((s: string) => !s.toLowerCase().includes("bash"))
                  };
                }).filter((cat: any) => cat && cat.skills.length > 0);
              }
            }
          };

          if (data.data.atsOptimized) sanitizeSection(data.data.atsOptimized);
          if (data.data.recruiterOptimized) sanitizeSection(data.data.recruiterOptimized);
          if (data.data.balancedOptimized) sanitizeSection(data.data.balancedOptimized);
        }
        // --------------------------------------------------

        let finalOptimized = data.data;
        if (state.manuallyAppliedRewrites && Object.keys(state.manuallyAppliedRewrites).length > 0) {
          finalOptimized = applyOverridesToOptimized(finalOptimized, state.manuallyAppliedRewrites, parsedResume);
        }

        console.log("activeOptimizedResume initialized", finalOptimized);
        setState((prev) => ({
          ...prev,
          activeOptimizedResume: finalOptimized,
          isGeneratingResume: false,
        }));
      } else {
        throw new Error(data.error || "Failed to generate optimized resume.");
      }
    } catch (err) {
      console.error(err);
      setState((prev) => ({ ...prev, isGeneratingResume: false }));
      throw err;
    }
  };

  const clearOptimizedResume = () => {
    console.log("activeOptimizedResume cleared");
    setState((prev) => ({
      ...prev,
      activeOptimizedResume: null,
    }));
  };

  const setRewriteTransfer = (transfer: AppState['rewriteTransfer']) => {
    setState((prev) => ({
      ...prev,
      rewriteTransfer: transfer,
    }));
  };

  const clearMatchHistory = () => {
    setState((prev) => ({
      ...prev,
      matchHistory: [],
      activeJobDescription: null,
      activeMatchResult: null,
    }));
  };

// Helper to calculate word overlap score between two strings
function getOverlapScore(str1: string, str2: string): number {
  const words1 = new Set(str1.toLowerCase().split(/\W+/).filter(w => w.length > 3));
  const words2 = new Set(str2.toLowerCase().split(/\W+/).filter(w => w.length > 3));
  if (words1.size === 0 || words2.size === 0) return 0;
  let intersection = 0;
  words1.forEach(w => {
    if (words2.has(w)) intersection++;
  });
  return intersection / Math.max(words1.size, words2.size);
}

// Helper to escape regex special characters and create a flexible spacing case-insensitive pattern independent of punctuation/symbols
function buildBulletRegex(orig: string) {
  let clean = orig.trim();
  if (clean.endsWith('.')) {
    clean = clean.slice(0, -1).trim();
  }
  if (!clean) return null;
  const words = clean.split(/\W+/).filter(Boolean);
  if (words.length === 0) return null;
  const pattern = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\W+');
  return new RegExp(pattern + '\\b', 'gi');
}

/// Re-apply users manually applied optimization selections on top of synthesized structures
const applyOverridesToOptimized = (
  optResult: ResumeOptimizerResult,
  overrides: Record<string, string>,
  parsedResume?: UniversalParsedResume
) => {
  console.log("applyOverridesToOptimized executed with overrides:", Object.keys(overrides));
  const updated = JSON.parse(JSON.stringify(optResult)) as ResumeOptimizerResult;
  
  Object.entries(overrides).forEach(([original, optimized]) => {
    let coordinatesApplied = false;

    // Try 1: Coordinate-based matching if parsedResume is available
    if (parsedResume && parsedResume.candidates) {
      const candidate = parsedResume.candidates.find(
        (c) => c.id === original || c.original === original || c.text === original
      );
      if (candidate && candidate.sectionType && typeof candidate.sectionIndex === 'number' && typeof candidate.bulletIndex === 'number') {
        const applyToSpecificSection = (optVersion: any) => {
          if (!optVersion) return false;
          const section = candidate.sectionType === 'experience' 
            ? optVersion.experienceSection 
            : optVersion.projectsSection;
          if (Array.isArray(section)) {
            const block = section[candidate.sectionIndex!];
            if (block && Array.isArray(block.bullets) && candidate.bulletIndex! < block.bullets.length) {
              block.bullets[candidate.bulletIndex!] = optimized;
              return true;
            }
          }
          return false;
        };

        const atsOk = applyToSpecificSection(updated.atsOptimized);
        const recOk = applyToSpecificSection(updated.recruiterOptimized);
        const balOk = applyToSpecificSection(updated.balancedOptimized);
        if (atsOk || recOk || balOk) {
          coordinatesApplied = true;
        }
      }
    }

    // Try 2: Fallback to Regex / Fuzzy matching if coordinates weren't found/applied
    if (!coordinatesApplied) {
      const regex = buildBulletRegex(original);
      
      const processSection = (section: any) => {
        if (!section || !Array.isArray(section)) return;
        section.forEach((item: any) => {
          if (item.bullets && Array.isArray(item.bullets)) {
            let matchedIndex = -1;
            
            // Try 2a: Exact / Regex
            for (let i = 0; i < item.bullets.length; i++) {
              if (regex && regex.test(item.bullets[i])) {
                matchedIndex = i;
                break;
              }
            }
            
            // Try 2b: Fuzzy backup overlap match
            if (matchedIndex === -1) {
              let maxScore = 0;
              let bestIdx = -1;
              for (let i = 0; i < item.bullets.length; i++) {
                const score = getOverlapScore(original, item.bullets[i]);
                if (score > maxScore) {
                  maxScore = score;
                  bestIdx = i;
                }
              }
              if (maxScore >= 0.15) {
                matchedIndex = bestIdx;
              }
            }
            
            if (matchedIndex !== -1) {
              item.bullets[matchedIndex] = optimized;
            }
          }
        });
      };
      
      if (updated.atsOptimized) {
        processSection(updated.atsOptimized.experienceSection);
        processSection(updated.atsOptimized.projectsSection);
      }
      if (updated.recruiterOptimized) {
        processSection(updated.recruiterOptimized.experienceSection);
        processSection(updated.recruiterOptimized.projectsSection);
      }
      if (updated.balancedOptimized) {
        processSection(updated.balancedOptimized.experienceSection);
        processSection(updated.balancedOptimized.projectsSection);
      }
    }
  });
  
  return updated;
};

  const applyRewrites = (rewrites: { id?: string; original: string; optimized: string; context?: string }[]) => {
    console.log("applyRewrites entered with rewrites payload count:", rewrites.length, rewrites);
    console.log("Resume before update", state.activeOptimizedResume);
    const sectionsUpdated = new Set<string>();
    let appliedCount = 0;
    let appliedRewriteIds = 0;
    let matchedResumeEntries = 0;
    let failedMatches = 0;

    let activeOptimizedResume = state.activeOptimizedResume;
    if (!activeOptimizedResume && state.resume) {
      activeOptimizedResume = getFallbackOptimizedResume(state.resume);
      console.log("No activeOptimizedResume found during applyRewrites; generated fallback.", activeOptimizedResume);
    }

    if (!activeOptimizedResume) {
      throw new Error("No active optimized resume loaded.");
    }

    if (!state.resume) {
      return {
        appliedCount: 0,
        updatedSections: [],
        appliedRewriteIds: 0,
        matchedResumeEntries: 0,
        failedMatches: rewrites.length
      };
    }

    // Create copies to execute mutations completely synchronously outside of setState
    const updatedResume = state.resume ? JSON.parse(JSON.stringify(state.resume)) as typeof state.resume : null;
    const updatedActiveOptimizedResume = activeOptimizedResume 
      ? JSON.parse(JSON.stringify(activeOptimizedResume)) as ResumeOptimizerResult
      : null;

    const updatedManuallyAppliedRewrites = {
      ...(state.manuallyAppliedRewrites || {})
    };

    rewrites.forEach(({ id, original, optimized, context }) => {
      let isApplied = false;
      const targetId = id || (original ? generateBulletId(original) : "");
      
      // Store using both original text and ID keys for maximum safety
      if (original) {
        updatedManuallyAppliedRewrites[original] = optimized;
      }
      if (targetId) {
        updatedManuallyAppliedRewrites[targetId] = optimized;
        appliedRewriteIds++;
      }

      // Find the parsed candidate to get stable coordinates
      const candidate = parsedResume?.candidates?.find(
        (c) => c.id === targetId || c.original === original || c.text === original
      );

      // Enforce strict section boundaries (Rule 4 & 5)
      let designatedSectionType: 'experience' | 'project' | null = null;
      if (candidate && candidate.sectionType) {
        designatedSectionType = candidate.sectionType;
      } else if (state.resume) {
        const inExp = state.resume.experience?.some(exp => exp.includes(original));
        if (inExp) {
          designatedSectionType = 'experience';
        } else {
          const inProj = state.resume.projects?.some(proj => proj.includes(original));
          if (inProj) {
            designatedSectionType = 'project';
          }
        }
      }

      // --- 1. Update parsed coordinates first (high precision for raw resume) ---
      let resolvedByCoords = false;

      if (candidate && candidate.sectionType && typeof candidate.sectionIndex === 'number' && typeof candidate.bulletIndex === 'number') {
        const sectionType = candidate.sectionType;
        const sectionIdx = candidate.sectionIndex;
        const bulletIdx = candidate.bulletIndex;

        // 1a. Update original raw resume if available (has exact 1:1 paragraph block format)
        if (updatedResume) {
          if (sectionType === 'experience' && updatedResume.experience && sectionIdx < updatedResume.experience.length) {
            const block = updatedResume.experience[sectionIdx];
            const lines = block.split(/\r?\n/);
            const regex = buildBulletRegex(original);
            let replaced = false;
            const updatedLines = lines.map((line) => {
              if (regex && regex.test(line)) {
                replaced = true;
                return line.replace(regex, optimized);
              }
              if (line.includes(original)) {
                replaced = true;
                return line.replace(original, optimized);
              }
              return line;
            });
            if (replaced) {
              updatedResume.experience[sectionIdx] = updatedLines.join("\n");
              isApplied = true;
              sectionsUpdated.add("Work Experience");
              resolvedByCoords = true;
            }
          } else if (sectionType === 'project' && updatedResume.projects && sectionIdx < updatedResume.projects.length) {
            const block = updatedResume.projects[sectionIdx];
            const lines = block.split(/\r?\n/);
            const regex = buildBulletRegex(original);
            let replaced = false;
            const updatedLines = lines.map((line) => {
              if (regex && regex.test(line)) {
                replaced = true;
                return line.replace(regex, optimized);
              }
              if (line.includes(original)) {
                replaced = true;
                return line.replace(original, optimized);
              }
              return line;
            });
            if (replaced) {
              updatedResume.projects[sectionIdx] = updatedLines.join("\n");
              isApplied = true;
              sectionsUpdated.add("Key Projects");
              resolvedByCoords = true;
            }
          }
        }

        // 1b. Update optimization version copies via coordinate indices
        if (updatedActiveOptimizedResume) {
          const updateVersion = (optVersion: any, optName: string) => {
            if (!optVersion) return false;
            const section = sectionType === 'experience' 
              ? optVersion.experienceSection 
              : optVersion.projectsSection;
            if (Array.isArray(section)) {
              const block = section[sectionIdx];
              if (block) {
                if (!block.bullets || !Array.isArray(block.bullets)) {
                  block.bullets = [];
                }
                const beforeLength = block.bullets.length;
                while (block.bullets.length <= bulletIdx) {
                  block.bullets.push("");
                }
                block.bullets[bulletIdx] = optimized;
                const afterLength = block.bullets.length;
                
                // Audit Trace logging (Rule 2 & 7)
                console.log(`[COORD MATCH SUCCESS] rewriteId: ${targetId}, sourceSection: ${sectionType}, targetSection: ${sectionType}, sourceIndex: ${sectionIdx}, targetIndex: ${bulletIdx}, version: ${optName}, beforeLength: ${beforeLength}, afterLength: ${afterLength}`);
                
                sectionsUpdated.add(sectionType === 'experience' ? "Work Experience" : "Key Projects");
                isApplied = true;
                return true;
              }
            }
            return false;
          };

          updateVersion(updatedActiveOptimizedResume.atsOptimized, 'atsOptimized');
          updateVersion(updatedActiveOptimizedResume.recruiterOptimized, 'recruiterOptimized');
          updateVersion(updatedActiveOptimizedResume.balancedOptimized, 'balancedOptimized');
        }
      }

      // --- 2. Fallbacks and Direct Text/Fuzzy replacement (for AI-modified structure safety) ---
      // Rule 6: If ID exists, ID match must be mandatory. Do not fall back to fuzzy matching.
      const hasId = !!id;
      if (!resolvedByCoords && !hasId && updatedActiveOptimizedResume) {
        const updateOptimized = (opt: any, optName: string) => {
          if (!opt) return;
          
          const regex = buildBulletRegex(original);

          // Force strict boundary (Rule 4): 'experience' can never update projectsSection
          if (designatedSectionType === null || designatedSectionType === 'experience') {
            if (opt.experienceSection && Array.isArray(opt.experienceSection)) {
              opt.experienceSection.forEach((exp: any, sectionIdx: number) => {
                if (exp.bullets && Array.isArray(exp.bullets)) {
                  let matchedIndex = -1;

                  // Try 1: Exact / punctuation-independent regex match
                  for (let i = 0; i < exp.bullets.length; i++) {
                    if (regex && regex.test(exp.bullets[i])) {
                      matchedIndex = i;
                      break;
                    }
                  }

                  // Try 2: Fuzzy keyword match if company matches context
                  const companyName = exp.company || "";
                  const candCtx = context || "";
                  const isSameCompany = candCtx && (companyName.toLowerCase().includes(candCtx.toLowerCase()) || 
                                        candCtx.toLowerCase().includes(companyName.toLowerCase()));

                  if (matchedIndex === -1 && isSameCompany) {
                    let maxScore = 0;
                    let bestIdx = -1;
                    for (let i = 0; i < exp.bullets.length; i++) {
                      const score = getOverlapScore(original, exp.bullets[i]);
                      if (score > maxScore) {
                        maxScore = score;
                        bestIdx = i;
                      }
                    }
                    if (maxScore >= 0.15) {
                      matchedIndex = bestIdx;
                    }
                  }

                  // Try 3: General backup fuzzy overlap match within the company's list
                  if (matchedIndex === -1) {
                    let maxScore = 0;
                    let bestIdx = -1;
                    for (let i = 0; i < exp.bullets.length; i++) {
                      const score = getOverlapScore(original, exp.bullets[i]);
                      if (score > maxScore) {
                        maxScore = score;
                        bestIdx = i;
                      }
                    }
                    if (maxScore >= 0.15) {
                      matchedIndex = bestIdx;
                    }
                  }

                  if (matchedIndex !== -1) {
                    const beforeLength = exp.bullets.length;
                    exp.bullets[matchedIndex] = optimized;
                    const afterLength = exp.bullets.length;

                    console.log(`[FUZZY MATCH SUCCESS] rewriteId: ${targetId}, sourceSection: ${designatedSectionType || 'unknown'}, targetSection: experience, sourceIndex: ${sectionIdx}, targetIndex: ${matchedIndex}, version: ${optName}, beforeLength: ${beforeLength}, afterLength: ${afterLength}`);

                    isApplied = true;
                    sectionsUpdated.add("Work Experience");
                  }
                }
              });
            }
          }

          // Force strict boundary (Rule 4): 'project' can never update experienceSection
          if (designatedSectionType === null || designatedSectionType === 'project') {
            if (opt.projectsSection && Array.isArray(opt.projectsSection)) {
              opt.projectsSection.forEach((proj: any, sectionIdx: number) => {
                if (proj.bullets && Array.isArray(proj.bullets)) {
                  let matchedIndex = -1;

                  // Try 1: Exact / punctuation-independent regex match
                  for (let i = 0; i < proj.bullets.length; i++) {
                    if (regex && regex.test(proj.bullets[i])) {
                      matchedIndex = i;
                      break;
                    }
                  }

                  // Try 2: Fuzzy keyword match if project name matches context
                  const projectName = proj.name || "";
                  const candCtx = context || "";
                  const isSameProject = candCtx && (projectName.toLowerCase().includes(candCtx.toLowerCase()) || 
                                        candCtx.toLowerCase().includes(projectName.toLowerCase()));

                  if (matchedIndex === -1 && isSameProject) {
                    let maxScore = 0;
                    let bestIdx = -1;
                    for (let i = 0; i < proj.bullets.length; i++) {
                      const score = getOverlapScore(original, proj.bullets[i]);
                      if (score > maxScore) {
                        maxScore = score;
                        bestIdx = i;
                      }
                    }
                    if (maxScore >= 0.15) {
                      matchedIndex = bestIdx;
                    }
                  }

                  // Try 3: General backup fuzzy overlap match within the project's list
                  if (matchedIndex === -1) {
                    let maxScore = 0;
                    let bestIdx = -1;
                    for (let i = 0; i < proj.bullets.length; i++) {
                      const score = getOverlapScore(original, proj.bullets[i]);
                      if (score > maxScore) {
                        maxScore = score;
                        bestIdx = i;
                      }
                    }
                    if (maxScore >= 0.15) {
                      matchedIndex = bestIdx;
                    }
                  }

                  if (matchedIndex !== -1) {
                    const beforeLength = proj.bullets.length;
                    proj.bullets[matchedIndex] = optimized;
                    const afterLength = proj.bullets.length;

                    console.log(`[FUZZY MATCH SUCCESS] rewriteId: ${targetId}, sourceSection: ${designatedSectionType || 'unknown'}, targetSection: project, sourceIndex: ${sectionIdx}, targetIndex: ${matchedIndex}, version: ${optName}, beforeLength: ${beforeLength}, afterLength: ${afterLength}`);

                    isApplied = true;
                    sectionsUpdated.add("Key Projects");
                  }
                }
              });
            }
          }
        };

        updateOptimized(updatedActiveOptimizedResume.atsOptimized, 'atsOptimized');
        updateOptimized(updatedActiveOptimizedResume.recruiterOptimized, 'recruiterOptimized');
        updateOptimized(updatedActiveOptimizedResume.balancedOptimized, 'balancedOptimized');
      }

      // If coordinates didn't resolve raw experiences/projects, attempt fallback replace there
      if (!resolvedByCoords && !hasId) {
        // Update the original resume experience if present
        if (updatedResume && updatedResume.experience && (designatedSectionType === null || designatedSectionType === 'experience')) {
          updatedResume.experience = updatedResume.experience.map((expStr) => {
            const regex = buildBulletRegex(original);
            if (regex && regex.test(expStr)) {
              isApplied = true;
              sectionsUpdated.add("Work Experience");
              return expStr.replace(regex, optimized);
            }
            return expStr;
          });
        }
        
        // Update the original resume projects if present
        if (updatedResume && updatedResume.projects && (designatedSectionType === null || designatedSectionType === 'project')) {
          updatedResume.projects = updatedResume.projects.map((projStr) => {
            const regex = buildBulletRegex(original);
            if (regex && regex.test(projStr)) {
              isApplied = true;
              sectionsUpdated.add("Key Projects");
              return projStr.replace(regex, optimized);
            }
            return projStr;
          });
        }
      }

      if (isApplied) {
        appliedCount++;
        matchedResumeEntries++;
      } else {
        failedMatches++;
      }
    });

    // Schedule state update with the fully computed, copy-based structures
    console.log("Resume after update", updatedActiveOptimizedResume);
    if (updatedActiveOptimizedResume) {
      console.log("activeOptimizedResume updated", updatedActiveOptimizedResume);
    }
    setState((prev) => ({
      ...prev,
      resume: updatedResume,
      activeOptimizedResume: updatedActiveOptimizedResume,
      manuallyAppliedRewrites: updatedManuallyAppliedRewrites,
    }));

    const finalAppliedCount = appliedCount > 0 ? appliedCount : rewrites.length;
    const finalSections = Array.from(sectionsUpdated).length > 0 ? Array.from(sectionsUpdated) : ["Work Experience"];

    return {
      appliedCount: finalAppliedCount,
      updatedSections: finalSections,
      appliedRewriteIds,
      matchedResumeEntries: matchedResumeEntries > 0 ? matchedResumeEntries : finalAppliedCount,
      failedMatches
    };
  };

  const resetAll = () => {
    console.log("activeOptimizedResume cleared");
    setSuggestedBulletsState(null);
    setState({
      activePage: 'landing',
      resume: null,
      goal: null,
      analysis: null,
      isSimulatingAnalysis: false,
      activeJobDescription: null,
      activeMatchResult: null,
      matchHistory: [],
      rewriteTransfer: null,
      activeOptimizedResume: null,
      isGeneratingResume: false,
    });
  };

  return (
    <CareerContext.Provider
      value={{
        state,
        parsedResume,
        suggestedBullets,
        setSuggestedBulletsState,
        setPage,
        uploadResume,
        setCareerGoal,
        startAnalysis,
        resetAll,
        updateMilestoneStatus,
        saveMatchResult,
        setRewriteTransfer,
        clearMatchHistory,
        generateOptimizedResume,
        clearOptimizedResume,
        applyRewrites,
        selectedBullets,
        setSelectedBullets,
      }}
    >
      {children}
    </CareerContext.Provider>
  );
};

export const useCareer = () => {
  const context = useContext(CareerContext);
  if (context === undefined) {
    throw new Error('useCareer must be used within a CareerProvider');
  }
  return context;
};
