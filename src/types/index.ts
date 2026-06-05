export interface UserResume {
  name: string;
  email: string;
  phone: string;
  currentRole: string;
  experienceYears: number;
  skills: string[];
  uploadedFileName?: string;
  uploadedFileSize?: string;
  file?: File;
  education?: string[];
  experience?: string[];
  projects?: string[];
  certifications?: string[];
  github?: string;
  githubUrl?: string;
  location?: string;
  linkedin?: string;
  portfolio?: string;
}

export interface AtsScoreResult {
  ats_score: number;
  section_score: number;
  contact_score: number;
  keyword_score: number;
  readability_score: number;
  recommendations: string[];
}

export interface CareerPathGoal {
  targetRole: string;
  industry: string;
  timeframeMonths: number;
  priorityLevel: 'High' | 'Medium' | 'Low';
  targetCompany?: string;
  analysisMode?: 'current' | 'transition';
}

export interface SkillMatch {
  name: string;
  userScore: number;       // 0 to 100
  requiredScore: number;   // 0 to 100
  gap: number;             // required - user
  category: 'Technical' | 'Soft Skills' | 'Business & Domain';
  resources: { title: string; type: 'Course' | 'Certification' | 'Read'; link: string; provider: string }[];
  evidenceLevel?: 'Strong' | 'Moderate' | 'Limited' | 'Not Found';
  confidence?: 'High' | 'Medium' | 'Low';
  confidenceReason?: string;
  evidenceSnippets?: string[];
}

export interface CareerMilestone {
  id: string;
  title: string;
  description: string;
  duration: string; // e.g. "Month 1-2"
  status: 'pending' | 'in-progress' | 'completed';
  actionItems: string[];
  keySkillFocus: string[];
}

export interface CareerAnalysis {
  overallMatchScore: number;
  marketDemandScore: number; // 0-100
  salaryBenchmark: {
    min: number;
    median: number;
    max: number;
    currency: string;
  };
  jobFitIndex: 'Excellent' | 'Good' | 'Moderate' | 'Low';
  skillMatches: SkillMatch[];
  milestones: CareerMilestone[];
  suggestedRoles: {
    title: string;
    matchRate: number;
    openingsCount: number;
    avgSalary: string;
  }[];
}

export type ActivePage = 'landing' | 'dashboard' | 'upload' | 'results' | 'report' | 'rewrite' | 'match' | 'roadmap' | 'audit' | 'generator';

export interface RoadmapSkillGap {
  skillName: string;
  gapSeverity: 'Critical' | 'Moderate' | 'Minor';
  description: string;
}

export interface RoadmapCertification {
  name: string;
  authority: string;
  valueProp: string;
}

export interface RoadmapResource {
  title: string;
  provider: string;
  type: 'Course' | 'Certification' | 'Tutorial' | 'Book';
  url?: string;
  cost?: string;
}

export interface SalaryStep {
  targetPeriod: string;
  expectedSalary: string;
  titleLevel: string;
}

export interface TimelineMilestoneStep {
  title: string;
  duration: string;
  focusSkills: string[];
  milestones: string[];
  resources: string[];
}

export interface CareerRoadmap {
  currentProfession: string;
  desiredRole: string;
  skillsAnalyzed: string[];
  skillGaps: RoadmapSkillGap[];
  certifications: RoadmapCertification[];
  learningResources: RoadmapResource[];
  timelineSteps: TimelineMilestoneStep[];
  salaryProgression: SalaryStep[];
}

export interface JdRecommendation {
  changeType: string;
  section: string;
  description: string;
  evidence: string;
}

export interface JdMatchResult {
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  missingKeywords: string[];
  recommendedChanges: JdRecommendation[];
}

export interface AppState {
  activePage: ActivePage;
  resume: UserResume | null;
  goal: CareerPathGoal | null;
  analysis: CareerAnalysis | null;
  isSimulatingAnalysis: boolean;
  activeJobDescription?: string | null;
  activeMatchResult?: JdMatchResult | null;
  matchHistory?: {
    jobDescription: string;
    result: JdMatchResult;
    timestamp: string;
  }[];
  rewriteTransfer?: {
    bulletText: string;
    targetRole: string;
    recommendation: string;
    missingKeywords: string[];
    jdContext: string;
  } | null;
  activeOptimizedResume?: ResumeOptimizerResult | null;
  isGeneratingResume?: boolean;
  manuallyAppliedRewrites?: Record<string, string>;
}

export interface OptimizedResume {
  professionalSummary: string;
  skillsSection: { category: string; skills: string[] }[];
  experienceSection: {
    company: string;
    title: string;
    duration: string;
    bullets: string[];
  }[];
  projectsSection: {
    name: string;
    description: string;
    bullets: string[];
    evidenceTrace?: string;
  }[];
  practicalExperienceSection: {
    type: string;
    title: string;
    duration: string;
    bullets: string[];
    organization?: string;
  }[];
  educationSection: string[];
  certificationsSection: (string | { name: string; evidenceTrace: string })[];
}

export interface ResumeOptimizerResult {
  atsOptimized: OptimizedResume;
  recruiterOptimized: OptimizedResume;
  balancedOptimized: OptimizedResume;
  optimizationTrace: {
    keywordsAdded: string[];
    sectionsImproved: { sectionName: string; changesCount: number; details: string[] }[];
    recommendationsApplied: string[];
  };
  changeDiffs: {
    sectionName: string;
    original: string;
    optimized: string;
  }[];
}
