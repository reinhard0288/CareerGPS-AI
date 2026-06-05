/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserResume, CareerPathGoal, AtsScoreResult } from "../types";
import { classifyCategory } from "./careerAnalysis";

const TRACK_KEYWORDS: Record<string, string[]> = {
  "AR Calling": ["medical billing", "rcm", "revenue cycle", "claims processing", "appeals", "denial management", "hipaa", "icd-10", "cpt", "insurance verification", "payer follow-up", "denials", "claims", "payer"],
  "Data Analytics": ["sql", "power bi", "excel", "python", "tableau", "pandas", "analytics", "dashboards", "business intelligence", "visualizations", "queries", "joins"],
  "DevOps": ["linux", "aws", "docker", "kubernetes", "ci/cd", "jenkins", "terraform", "ansible", "kubernetes orchestration", "shell scripting"],
  "Cloud Engineering": ["aws", "azure", "terraform", "gcp", "cloud architecture", "cloud engineering", "infrastructure", "devops", "kubernetes", "ci/cd"],
  "Cybersecurity": ["firewall", "siem", "penetration", "cyber", "security compliance", "vulnerability", "security audit", "owasp", "incident response", "network security"],
  "Customer Support": ["zendesk", "ticketing", "customer service", "customer support", "service desk", "live chat", "sla", "troubleshooting", "ticketing systems"],
  "BPO": ["call center", "bpo", "telemarketing", "voice agent", "inbound", "outbound", "voice operations", "customer support", "sla compliance"],
  "Sales": ["sales", "account executive", "business development", "cold call", "sales pipeline", "lead generation", "crm", "salesforce", "deals", "negotiation"],
  "Marketing": ["seo", "growth marketing", "brand", "marketing campaign", "google analytics", "ppc", "social media", "content marketing", "copywriting"],
  "Finance": ["finance", "accounting", "ledger", "taxation", "audit", "financial modeling", "gaap", "excel", "reconciliation", "cash flow"],
  "HR": ["human resources", "recruitment", "onboarding", "talent acquisition", "payroll", "hris", "performance management", "compliance", "employee relations"],
  "Operations": ["operations", "process optimization", "sla", "kpis", "quality assurance", "logistics", "standard operating procedures", "vendor management"],
  "Supply Chain": ["supply chain", "logistics", "procurement", "inventory", "sourcing", "warehouse", "vendor negotiations", "sap", "demand planning"],
  "Healthcare": ["healthcare", "patient care", "clinical", "nursing", "ehr", "medical", "patient assessment", "healthcare compliance", "electronic health records"],
  "Education": ["education", "curriculum", "teaching", "assessment", "pedagogy", "classroom management", "instructional design", "e-learning", "student engagement"],
  "Software Engineering": ["react", "javascript", "typescript", "node", "express", "html", "css", "postgresql", "mysql", "mongodb", "rest", "api", "graphql", "tailwind", "git", "docker", "next.js"],
  "General Business": ["management", "strategy", "collaboration", "business operations", "project management", "budgeting", "change management", "agile", "kpis"]
};

/**
 * Calculates a highly realistic ATS scorecard based strictly on actual parsed resume content
 * and the target job position criteria.
 */
export function calculateAtsScore(
  resume: UserResume,
  goal: CareerPathGoal
): AtsScoreResult {
  const recommendations: string[] = [];
  const category = classifyCategory(resume, goal);

  // ==========================================
  // 1. Contact Information Score (10% weight)
  // ==========================================
  let contact_points = 0;
  
  // Rule A: Email validation
  const hasEmail = resume.email && resume.email.includes("@");
  if (hasEmail) {
    contact_points += 40;
  } else {
    recommendations.push("Add a professional email address (e.g., name@domain.com) to your contact header.");
  }

  // Rule B: Phone validation
  const hasPhone = resume.phone && resume.phone.replace(/[^0-9]/g, "").length >= 7;
  if (hasPhone) {
    contact_points += 40;
  } else {
    recommendations.push("Include your phone number so recruiters and hiring managers can reach you for interviews.");
  }

  // Rule C: LinkedIn profile detection
  const textBlob = [
    resume.email,
    resume.phone,
    resume.currentRole,
    ...(resume.skills || []),
    ...(resume.experience || []),
    ...(resume.projects || []),
    ...(resume.certifications || []),
    ...(resume.education || [])
  ].join(" ").toLowerCase();

  const hasLinkedIn = textBlob.includes("linkedin") || textBlob.includes("linkedin.com");
  if (hasLinkedIn) {
    contact_points += 20;
  } else {
    recommendations.push("Integrate your LinkedIn profile URL in your resume's header. 87% of recruiters search for candidate LinkedIn credentials.");
  }

  const contact_score = contact_points;

  // ==========================================
  // 2. Resume Sections Score (30% weight)
  // ==========================================
  let section_points = 0;

  // Rule A: Current Role/Summary (20 points)
  const hasSummary = (resume.currentRole && resume.currentRole.trim().length > 3) || resume.experienceYears > 0;
  if (hasSummary) {
    section_points += 20;
  } else {
    recommendations.push("Compose an introductory Professional Summary or objective to guide ATS matching algorithms towards your target specialty.");
  }

  // Rule B: Skills (20 points)
  const skillsCount = resume.skills ? resume.skills.length : 0;
  if (skillsCount >= 5) {
    section_points += 20;
  } else if (skillsCount > 0) {
    section_points += 10;
    recommendations.push(`Expand your core ${category} skills list. List at least 5-8 specific industry-specific terms to thoroughly highlight your value.`);
  } else {
    recommendations.push(`Add a dedicated ${category} competencies list to leverage high-priority ATS keyword match rates.`);
  }

  // Rule C: Education (20 points)
  const hasEducation = resume.education && resume.education.length > 0;
  if (hasEducation) {
    section_points += 20;
  } else {
    recommendations.push("Insert your academic credentials including degrees, universities and graduation timeline details.");
  }

  // Rule D: Experience (20 points)
  const hasExperience = resume.experience && resume.experience.length > 0;
  if (hasExperience) {
    section_points += 20;
  } else {
    recommendations.push("Detail your core work history achievements with modern, chronological formatting.");
  }

  // Rule E: Projects / Milestones Complete (20 points)
  const hasProjects = resume.projects && resume.projects.length > 0;
  if (hasProjects) {
    section_points += 20;
  } else {
    if (category === "Software Engineering" || category === "DevOps" || category === "Cloud Engineering" || category === "Cybersecurity" || category === "Data Analytics") {
      recommendations.push("Create a Technical Projects or Analytics Case Studies section highlighting your live code repositories, data models, or cloud setups.");
    } else if (category === "AR Calling") {
      recommendations.push("Add a Case Studies or Claims Projects section detailing past accounts receivable recovery campaigns or audit milestones.");
    } else {
      recommendations.push("Incorporate a Key Milestones or Major Achievements listing to summarize high-value career contributions.");
    }
  }

  const section_score = section_points;

  // ==========================================
  // 3. Keyword Quality Score (40% weight)
  // ==========================================
  let keyword_points = 0;

  // Skill Density Component (up to 40 points)
  if (skillsCount >= 10) {
    keyword_points += 40;
  } else if (skillsCount >= 5) {
    keyword_points += 25;
  } else if (skillsCount > 0) {
    keyword_points += 10;
  }

  // Industry Overlap Component (up to 60 points) - STRICTLY from detected industry library
  const roleKeywords = TRACK_KEYWORDS[category] || TRACK_KEYWORDS["General Business"];

  // Find matches
  const lowercaseSkillsAndBullets = [
    ...(resume.skills || []).map(s => s.toLowerCase()),
    (resume.currentRole || "").toLowerCase(),
    ...(resume.experience || []).map(e => e.toLowerCase()),
    ...(resume.projects || []).map(p => p.toLowerCase())
  ];

  const matchedKeywords = roleKeywords.filter(kw =>
    lowercaseSkillsAndBullets.some(textPiece => textPiece.includes(kw))
  );

  const overlapRatio = Math.min(roleKeywords.length, 6);
  let overlapScore = 0;
  if (overlapRatio > 0) {
    overlapScore = Math.min(60, Math.round((matchedKeywords.length / overlapRatio) * 60));
  }
  keyword_points += overlapScore;

  if (matchedKeywords.length < 3) {
    recommendations.push(
      `Your resume lacks sufficient industry keyword synergy for '${category}'. Please integrate relevant technical tags like: ${roleKeywords.slice(0, 5).join(", ")}.`
    );
  }

  const keyword_score = Math.min(100, keyword_points);

  // ==========================================
  // 4. Readability Score (20% weight)
  // ==========================================
  let readability_points = 0;

  // Formatting & consistency check (up to 40 points)
  const isWellStructured = hasEmail && hasPhone && hasEducation && hasExperience;
  if (isWellStructured) {
    readability_points += 40;
  } else {
    readability_points += 20;
    recommendations.push("Ensure your ATS file format contains clean headings and avoids nesting text inside visual canvas shapes or heavy SVG icons.");
  }

  // Bullet items validation (up to 30 points)
  let bulletCount = 0;
  let actionVerbCount = 0;
  const actionVerbs = [
    "design", "build", "architect", "develop", "implement", "create", "drive", "deliver", "lead", 
    "optimize", "scale", "reduce", "increase", "improve", "write", "manage", "direct", "audit", 
    "resolve", "recover", "increase", "decrease", "analyze", "coordinate", "appeal", "communicate"
  ];
  
  const bulletPool = [
    ...(resume.experience || []),
    ...(resume.projects || [])
  ];

  bulletPool.forEach(bullet => {
    bulletCount++;
    const lowerB = bullet.toLowerCase();
    const hasVerb = actionVerbs.some(verb => lowerB.startsWith(verb) || lowerB.includes(" " + verb));
    if (hasVerb) {
      actionVerbCount++;
    }
  });

  if (bulletCount >= 3) {
    readability_points += 20;
    if (actionVerbCount >= 2) {
      readability_points += 10;
    } else {
      recommendations.push("Incorporate leading professional action verbs (e.g. 'Optimized', 'Audited', 'Resolved', 'Acheived') in your job bullet points list.");
    }
  } else if (bulletCount > 0) {
    readability_points += 15;
    recommendations.push("Provide more granular bullet achievements rather than short sentences to make it easier for parsing programs.");
  } else {
    recommendations.push("Use clear, bulleted metrics to represent job achievements and project specifications instead of blocks of text.");
  }

  // Length limits checklist (up to 30 points)
  const reasonableSkillsLength = skillsCount >= 5 && skillsCount <= 30;
  if (reasonableSkillsLength) {
    readability_points += 30;
  } else {
    readability_points += 15;
    if (skillsCount > 30) {
      recommendations.push("Refine categorized competencies list. Extreme keyword density (>30 skills) runs the risk of automated spam-filter rejections.");
    }
  }

  const readability_score = Math.min(100, readability_points);

  // ==========================================
  // Profession-Specific Resume Recommendations
  // ==========================================
  if (category === "AR Calling") {
    recommendations.push("Quantify your claim recovery metrics (e.g., 'resolved 120+ aged AR claims, recovering $45K+ in monthly revenue').");
    recommendations.push("Highlight specific claim acceptance percentages and appeal wins (e.g., 'achieved 96.5% claims resolution rate').");
    recommendations.push("Explicitly reference experience with leading US Payers (e.g., Medicare, BlueShield) and HIPAA compliance protocols.");
    recommendations.push("Reference professional team leadership, mentor training, or agent quality calibration session outcomes.");
    recommendations.push("Demonstrate exceptional average Call Quality scores or customer communication benchmarks.");
  } else if (category === "Software Engineering") {
    recommendations.push("Quantify your software performance impact (e.g., 'reduced render latency by 42% utilizing memoization').");
    recommendations.push("Insert essential technical keywords like React, TypeScript, Git, and REST APIs to clear scanning filters.");
    recommendations.push("Describe containerization and pipeline automations with Docker, Jenkins, or GitHub Actions.");
    recommendations.push("Elaborate on database optimization practices, including indexing, query tuning, and schema design.");
  } else if (category === "Data Analytics") {
    recommendations.push("Quantify analyzed dataset sizes and volume metrics (e.g., 'analyzed 2M+ customer rows utilizing optimized SQL subqueries').");
    recommendations.push("Incorporate interactive dashboarding stories with Power BI, Tableau, or complex Excel pivots.");
    recommendations.push("Document direct business revenue or conversion rate wins linked manually to analytics reporting.");
    recommendations.push("Detail your expertise in SQL dialect, data cleaning, or custom Python data manipulation scripts.");
  } else if (category === "DevOps" || category === "Cloud Engineering") {
    recommendations.push("Detail deployment frequency and performance gains (e.g., 'automated AWS microservices deployment, saving 30% compute costs').");
    recommendations.push("Reference Infrastructure-as-Code development (Terraform, CloudFormation) for continuous cluster updates.");
    recommendations.push("Spotlight Dockerized microservices orchestration experience within Kubernetes systems.");
    recommendations.push("Focus on system reliability SLAs, telemetry log monitoring, and alert configurations utilizing Grafana or CloudWatch.");
  } else if (category === "Customer Support" || category === "BPO") {
    recommendations.push("Incorporate direct SLA adherence scores (e.g., 'exceeded 98.7% SLA standard under high 90+ daily tickets volume').");
    recommendations.push("Identify expert handling of corporate ticket tracking platforms, including Zendesk, Freshdesk, and Jira.");
    recommendations.push("Highlight CSAT achievements, escalation resolution ratios, and key customer satisfaction benchmarks.");
    recommendations.push("Emphasize verbal clarity, shifting agility, voice communications, and client success interactions.");
  } else {
    recommendations.push("Integrate hard, numerical results showing direct percentage increases in productivity, sales, or efficiency.");
    recommendations.push("Demonstrate clear project ownership over business milestones, cross-functional campaigns, or vendor coordination.");
    recommendations.push("Reference proficiency in enterprise software platforms (e.g., Salesforce, SAP, Oracle, or specialized CRMs).");
    recommendations.push("Mention peer mentoring, training onboarding, or general inter-departmental advisory successes.");
  }

  // ==========================================
  // Overall Weighted Score calculation (0-100)
  // ==========================================
  const overall_points =
    contact_score * 0.1 +
    section_score * 0.3 +
    keyword_score * 0.4 +
    readability_score * 0.2;

  const ats_score = Math.max(10, Math.min(100, Math.round(overall_points)));

  return {
    ats_score,
    section_score,
    contact_score,
    keyword_score,
    readability_score,
    recommendations: recommendations.slice(0, 6) // return up to top 6 relevant, actionable recommendations
  };
}
