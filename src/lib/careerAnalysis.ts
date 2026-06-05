/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserResume, CareerPathGoal, CareerAnalysis, SkillMatch, CareerMilestone } from "../types";

// Supported categories as requested by USER:
export type CareerCategory =
  | "Software Engineering"
  | "Data Analytics"
  | "DevOps"
  | "Cloud Engineering"
  | "Cybersecurity"
  | "AR Calling"
  | "Customer Support"
  | "BPO"
  | "Sales"
  | "Marketing"
  | "Finance"
  | "HR"
  | "Operations"
  | "Supply Chain"
  | "Healthcare"
  | "Education"
  | "General Business";

export type SeniorityLevel = "Fresher" | "Junior" | "Mid-Level" | "Senior" | "Manager";

/**
 * Helper to classify category from resume content only
 */
export function classifyCategoryFromResume(resume: Partial<UserResume>): CareerCategory {
  const resumeRole = (resume.currentRole || "").toLowerCase();
  const skillsText = (resume.skills || []).map(s => s.toLowerCase()).join(" ");
  const combined = `${resumeRole} ${skillsText}`.toLowerCase();
  
  if (
    combined.includes("ar call") ||
    combined.includes("calling") ||
    combined.includes("billing") ||
    combined.includes("revenue cycle") ||
    combined.includes("denial") ||
    combined.includes("payer") ||
    combined.includes("rcm") ||
    combined.includes("claims") ||
    combined.includes("healthcare") ||
    combined.includes("medical")
  ) {
    return "AR Calling";
  }
  if (
    combined.includes("data analyst") ||
    combined.includes("analytics") ||
    combined.includes("power bi") ||
    combined.includes("tableau") ||
    (combined.includes("excel") && (combined.includes("data") || combined.includes("analysis")))
  ) {
    return "Data Analytics";
  }
  if (
    combined.includes("devops") ||
    combined.includes("site reliability") ||
    combined.includes("sre") ||
    combined.includes("ci/cd") ||
    (combined.includes("kubernetes") && combined.includes("docker"))
  ) {
    return "DevOps";
  }
  if (
    combined.includes("cloud") ||
    combined.includes("aws") ||
    combined.includes("gcp") ||
    combined.includes("azure") ||
    combined.includes("terraform")
  ) {
    return "Cloud Engineering";
  }
  if (
    combined.includes("cyber") ||
    combined.includes("security") ||
    combined.includes("infosec") ||
    combined.includes("penetration") ||
    combined.includes("firewall") ||
    combined.includes("siem")
  ) {
    return "Cybersecurity";
  }
  if (
    combined.includes("support") ||
    combined.includes("customer success") ||
    combined.includes("helpdesk") ||
    combined.includes("zendesk") ||
    combined.includes("ticketing")
  ) {
    return "Customer Support";
  }
  if (
    combined.includes("bpo") ||
    combined.includes("call center") ||
    combined.includes("telemarketing") ||
    combined.includes("voice agent")
  ) {
    return "BPO";
  }
  if (
    combined.includes("sales") ||
    combined.includes("account executive") ||
    combined.includes("business development") ||
    combined.includes("salesperson") ||
    combined.includes("cold call")
  ) {
    return "Sales";
  }
  if (
    combined.includes("marketing") ||
    combined.includes("seo") ||
    combined.includes("growth") ||
    combined.includes("brand")
  ) {
    return "Marketing";
  }
  if (
    combined.includes("finance") ||
    combined.includes("accountant") ||
    combined.includes("auditor") ||
    combined.includes("financial")
  ) {
    return "Finance";
  }
  if (
    combined.includes("hr") ||
    combined.includes("human resources") ||
    combined.includes("recruiter") ||
    combined.includes("talent acquisition")
  ) {
    return "HR";
  }
  if (
    combined.includes("operations") ||
    combined.includes("ops") ||
    combined.includes("process manager")
  ) {
    return "Operations";
  }
  if (
    combined.includes("supply chain") ||
    combined.includes("logistics") ||
    combined.includes("procurement") ||
    combined.includes("inventory")
  ) {
    return "Supply Chain";
  }
  if (
    combined.includes("education") ||
    combined.includes("teacher") ||
    combined.includes("educator") ||
    combined.includes("instructor")
  ) {
    return "Education";
  }
  if (
    combined.includes("software") ||
    combined.includes("developer") ||
    combined.includes("programmer") ||
    combined.includes("web") ||
    combined.includes("frontend") ||
    combined.includes("backend") ||
    combined.includes("full stack") ||
    combined.includes("react") ||
    combined.includes("javascript") ||
    combined.includes("html")
  ) {
    return "Software Engineering";
  }
  
  return "General Business";
}

/**
 * Gets the industry by track
 */
export function getIndustryByTrack(track: CareerCategory): string {
  switch (track) {
    case "AR Calling":
    case "Healthcare":
      return "Healthcare";
    case "Software Engineering":
    case "Data Analytics":
    case "DevOps":
    case "Cloud Engineering":
    case "Cybersecurity":
      return "Technology";
    case "Customer Support":
    case "BPO":
      return "Customer Services";
    case "Finance":
      return "Finance";
    case "Sales":
    case "Marketing":
      return "Sales & Marketing";
    case "HR":
      return "Human Resources";
    case "Education":
      return "Education";
    default:
      return "General Business";
  }
}

/**
 * Gets the functional role/title by track and seniority
 */
export function getFunctionalRoleByTrack(track: CareerCategory, seniority: SeniorityLevel): string {
  if (track === "Software Engineering") {
    if (seniority === "Fresher" || seniority === "Junior") return "Junior Software Engineer";
    if (seniority === "Mid-Level") return "Software Engineer";
    if (seniority === "Senior") return "Senior Software Engineer";
    return "Engineering Manager";
  }
  if (track === "AR Calling") {
    if (seniority === "Fresher" || seniority === "Junior") return "AR Caller Associate";
    if (seniority === "Mid-Level") return "AR Calling Specialist";
    if (seniority === "Senior") return "Senior AR Calling Analyst";
    return "AR Operations Manager";
  }
  if (track === "Data Analytics") {
    if (seniority === "Fresher" || seniority === "Junior") return "Junior Data Analyst";
    if (seniority === "Mid-Level") return "Data Analyst";
    if (seniority === "Senior") return "Senior Data Analyst";
    return "Analytics Manager";
  }
  if (track === "DevOps") {
    if (seniority === "Fresher" || seniority === "Junior") return "Associate DevOps Engineer";
    if (seniority === "Mid-Level") return "DevOps Engineer";
    if (seniority === "Senior") return "Senior DevOps Engineer";
    return "DevOps Manager";
  }
  // Standard fallback
  if (seniority === "Fresher" || seniority === "Junior") return `Associate ${track} Specialist`;
  if (seniority === "Mid-Level") return `${track} Specialist`;
  if (seniority === "Senior") return `Senior ${track} Specialist`;
  return `${track} Manager`;
}

/**
 * 1. CLASSIFY CATEGORY
 */
export function classifyCategory(resume: UserResume, goal: CareerPathGoal): CareerCategory {
  // Always try to detect first strictly from the parsed resume content.
  const resumeCategory = classifyCategoryFromResume(resume);
  if (resumeCategory !== "General Business") {
    return resumeCategory;
  }
  
  // Custom fallback checks on goal
  const goalRole = (goal.targetRole || "").toLowerCase();
  const industry = (goal.industry || "").toLowerCase();
  const combinedGoal = `${goalRole} ${industry}`.toLowerCase();

  if (
    combinedGoal.includes("ar call") ||
    combinedGoal.includes("calling") ||
    combinedGoal.includes("billing") ||
    combinedGoal.includes("revenue cycle") ||
    combinedGoal.includes("denial")
  ) {
    return "AR Calling";
  }
  if (
    combinedGoal.includes("data analyst") ||
    combinedGoal.includes("analytics") ||
    combinedGoal.includes("power bi") ||
    combinedGoal.includes("tableau")
  ) {
    return "Data Analytics";
  }
  if (
    combinedGoal.includes("devops") ||
    combinedGoal.includes("site reliability") ||
    combinedGoal.includes("sre")
  ) {
    return "DevOps";
  }
  if (
    combinedGoal.includes("cloud") ||
    combinedGoal.includes("aws") ||
    combinedGoal.includes("gcp") ||
    combinedGoal.includes("azure")
  ) {
    return "Cloud Engineering";
  }
  if (
    combinedGoal.includes("cyber") ||
    combinedGoal.includes("security") ||
    combinedGoal.includes("infosec") ||
    combinedGoal.includes("penetration")
  ) {
    return "Cybersecurity";
  }
  if (
    combinedGoal.includes("support") ||
    combinedGoal.includes("customer success") ||
    combinedGoal.includes("helpdesk")
  ) {
    return "Customer Support";
  }
  if (
    combinedGoal.includes("bpo") ||
    combinedGoal.includes("call center") ||
    combinedGoal.includes("telemarketing") ||
    combinedGoal.includes("voice")
  ) {
    return "BPO";
  }
  if (
    combinedGoal.includes("sales") ||
    combinedGoal.includes("account executive") ||
    combinedGoal.includes("business development") ||
    combinedGoal.includes("salesperson")
  ) {
    return "Sales";
  }
  if (
    combinedGoal.includes("marketing") ||
    combinedGoal.includes("seo") ||
    combinedGoal.includes("growth") ||
    combinedGoal.includes("brand")
  ) {
    return "Marketing";
  }
  if (
    combinedGoal.includes("finance") ||
    combinedGoal.includes("accountant") ||
    combinedGoal.includes("auditor") ||
    combinedGoal.includes("financial")
  ) {
    return "Finance";
  }
  if (
    combinedGoal.includes("hr") ||
    combinedGoal.includes("human resources") ||
    combinedGoal.includes("recruiter") ||
    combinedGoal.includes("talent acquisition")
  ) {
    return "HR";
  }
  if (
    combinedGoal.includes("operations") ||
    combinedGoal.includes("ops") ||
    combinedGoal.includes("process manager")
  ) {
    return "Operations";
  }
  if (
    combinedGoal.includes("supply chain") ||
    combinedGoal.includes("logistics") ||
    combinedGoal.includes("procurement")
  ) {
    return "Supply Chain";
  }
  if (
    combinedGoal.includes("healthcare") ||
    combinedGoal.includes("nurse") ||
    combinedGoal.includes("medical") ||
    combinedGoal.includes("clinical")
  ) {
    return "Healthcare";
  }
  if (
    combinedGoal.includes("education") ||
    combinedGoal.includes("teacher") ||
    combinedGoal.includes("educator") ||
    combinedGoal.includes("instructor")
  ) {
    return "Education";
  }
  if (
    combinedGoal.includes("software") ||
    combinedGoal.includes("developer") ||
    combinedGoal.includes("programmer") ||
    combinedGoal.includes("web") ||
    combinedGoal.includes("frontend") ||
    combinedGoal.includes("backend") ||
    combinedGoal.includes("full stack")
  ) {
    return "Software Engineering";
  }

  return "General Business";
}

/**
 * 2. CLASSIFY SENIORITY
 */
export function classifySeniority(resume: UserResume): SeniorityLevel {
  const normRole = (resume.currentRole || "").toLowerCase();
  const years = Number(resume.experienceYears) || 0;

  if (
    normRole.includes("director") ||
    normRole.includes("head") ||
    normRole.includes("vp") ||
    normRole.includes("chief") ||
    normRole.includes("manager") ||
    normRole.includes("lead") ||
    normRole.includes("principal") ||
    years >= 8
  ) {
    return "Manager";
  }

  if (normRole.includes("senior") || normRole.includes("sr.") || normRole.includes("sr ") || years >= 5) {
    return "Senior";
  }

  if (years >= 2.5 && years < 5) {
    return "Mid-Level";
  }

  if (
    normRole.includes("junior") ||
    normRole.includes("jr.") ||
    normRole.includes("jr ") ||
    normRole.includes("intern") ||
    normRole.includes("trainee") ||
    years < 1
  ) {
    if (years === 0 && (normRole.includes("fresher") || normRole.includes("student"))) {
      return "Fresher";
    }
    return "Junior";
  }

  return "Mid-Level";
}

/**
 * Static structures representing precise Benchmarks and Resources for each category
 */
interface SkillTemplate {
  name: string;
  category: "Technical" | "Soft Skills" | "Business & Domain";
  synonyms: string[];
  resources: { title: string; type: "Course" | "Certification" | "Read"; provider: string; link: string }[];
}

const CATEGORY_SKILL_TEMPLATES: Record<CareerCategory, SkillTemplate[]> = {
  "AR Calling": [
    {
      name: "Medical Billing",
      category: "Business & Domain",
      synonyms: ["medical billing", "billing", "claims", "healthcare billing"],
      resources: [{ title: "Comprehensive Medical Billing Masterclass", type: "Course", provider: "AAPRA", link: "#" }]
    },
    {
      name: "Revenue Cycle Management",
      category: "Business & Domain",
      synonyms: ["rcm", "revenue cycle", "claims cycle", "accounts receivable management"],
      resources: [{ title: "CRCS Certified Revenue Cycle Specialist Study", type: "Certification", provider: "AAHAM", link: "#" }]
    },
    {
      name: "Denial Management",
      category: "Technical",
      synonyms: ["denial", "denials", "appeals", "rejections", "denial management"],
      resources: [{ title: "Best Practices to Solve Claims Denials Thoroughly", type: "Read", provider: "HFMA Journals", link: "#" }]
    },
    {
      name: "Customer Communication",
      category: "Soft Skills",
      synonyms: ["communication", "calling", "voice", "accent", "customer communication", "assertive speaking"],
      resources: [{ title: "Assertive Telephone Dialogue & Empathy Skills", type: "Course", provider: "LinkedIn Learning", link: "#" }]
    },
    {
      name: "US Healthcare Knowledge",
      category: "Business & Domain",
      synonyms: ["hipaa", "healthcare", "us healthcare", "us medical", "medicare", "medicaid"],
      resources: [{ title: "HIPAA Security Master Certification Course", type: "Certification", provider: "HIPAA Training", link: "#" }]
    },
    {
      name: "Payer Interaction",
      category: "Soft Skills",
      synonyms: ["payer", "payer interaction", "insurance company", "payers", "payer follow-up"],
      resources: [{ title: "Negotiating with Insurance Payers Effectively", type: "Read", provider: "Medical Economics", link: "#" }]
    },
    {
      name: "Claims Resolution",
      category: "Technical",
      synonyms: ["claims", "claims resolution", "resolution", "dispute", "disputes"],
      resources: [{ title: "Advanced AR Claims Dispute Resolutions Procedures", type: "Course", provider: "HFMA", link: "#" }]
    }
  ],
  "Data Analytics": [
    {
      name: "Excel",
      category: "Technical",
      synonyms: ["excel", "vlookup", "spreadsheet", "macros", "pivots", "formulas"],
      resources: [{ title: "Advanced Microsoft Excel masterclass for Analytics", type: "Course", provider: "Pluralsight", link: "#" }]
    },
    {
      name: "SQL",
      category: "Technical",
      synonyms: ["sql", "mysql", "postgresql", "queries", "joins", "t-sql", "subqueries"],
      resources: [{ title: "Complete SQL Database Master Bootcamp", type: "Course", provider: "Udemy", link: "#" }]
    },
    {
      name: "Power BI",
      category: "Technical",
      synonyms: ["power bi", "tableau", "dashboard", "dashboards", "business intelligence", "bi", "visualizations"],
      resources: [{ title: "Microsoft Certified: Power BI Data Analyst Associate", type: "Certification", provider: "Microsoft Academy", link: "#" }]
    },
    {
      name: "Python",
      category: "Technical",
      synonyms: ["python", "pandas", "numpy", "matplotlib", "scripting", "jupyter", "scikit"],
      resources: [{ title: "Google Advanced Python Data Analytics Professional", type: "Course", provider: "Coursera", link: "#" }]
    }
  ],
  DevOps: [
    {
      name: "Linux",
      category: "Technical",
      synonyms: ["linux", "bash", "shell", "ubuntu", "centos", "redhat"],
      resources: [{ title: "Linux SysAdmin Preparation and Kernel Core Suite", type: "Course", provider: "Linux Foundation", link: "#" }]
    },
    {
      name: "AWS",
      category: "Technical",
      synonyms: ["aws", "cloud", "amazon", "gcp", "azure", "cloud engineering"],
      resources: [{ title: "AWS Solutions Architect Associate Level study", type: "Certification", provider: "AWS Academy", link: "#" }]
    },
    {
      name: "Docker",
      category: "Technical",
      synonyms: ["docker", "containers", "container", "images", "dockerfile"],
      resources: [{ title: "Docker Deep Dive Complete Container Engineering", type: "Course", provider: "Pluralsight", link: "#" }]
    },
    {
      name: "Kubernetes",
      category: "Technical",
      synonyms: ["kubernetes", "k8s", "helm", "pods", "orchestration"],
      resources: [{ title: "Certified Kubernetes Administrator (CKA) Blueprint", type: "Certification", provider: "CNCF", link: "#" }]
    }
  ],
  "Cloud Engineering": [
    {
      name: "Cloud Architecture Models",
      category: "Technical",
      synonyms: ["architecture", "systems", "aws", "azure", "gcp"],
      resources: [{ title: "AWS Solutions Architect Certified Study Guide", type: "Certification", provider: "Amazon", link: "#" }]
    },
    {
      name: "Identity & Access Management (IAM)",
      category: "Technical",
      synonyms: ["iam", "governance", "roles", "policies", "saml"],
      resources: [{ title: "Securing Identity boundaries in AWS/GCP", type: "Read", provider: "Pluralsight", link: "#" }]
    },
    {
      name: "Cloud Network Designs",
      category: "Technical",
      synonyms: ["vpc", "subnets", "dns", "route53", "networks"],
      resources: [{ title: "Google Associate Cloud Network Specialist Study Core", type: "Course", provider: "Google Cloud", link: "#" }]
    },
    {
      name: "Serverless Compute Implementations",
      category: "Technical",
      synonyms: ["serverless", "lambda", "cloud functions", "fargate"],
      resources: [{ title: "Serverless Architectures for Modern Enterprises", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "FinOps Infrastructure Governance",
      category: "Business & Domain",
      synonyms: ["finops", "budgeting", "cost optimization", "savings plan"],
      resources: [{ title: "Cloud FinOps Principles", type: "Read", provider: "O'Reilly", link: "#" }]
    },
    {
      name: "Change Control Governance",
      category: "Soft Skills",
      synonyms: ["governance", "incident management", "communication"],
      resources: []
    }
  ],
  Cybersecurity: [
    {
      name: "Firewalls & Cryptography Foundations",
      category: "Technical",
      synonyms: ["firewall", "cryptography", "tls", "pki", "ssh"],
      resources: [{ title: "CompTIA Security+ Blueprint Guide", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "Security Operations Center Monitoring",
      category: "Technical",
      synonyms: ["soc", "siem", "splunk", "sentinel", "alerts"],
      resources: [{ title: "Securing modern Enterprise Endpoints with Splunk", type: "Course", provider: "Splunk Academy", link: "#" }]
    },
    {
      name: "Penetration Testing & Vulnerabilities",
      category: "Technical",
      synonyms: ["pentesting", "vulnerability master", "nmap", "metasploit"],
      resources: [{ title: "Offensive Security Certified Professional (OSCP) Course", type: "Certification", provider: "OffSec", link: "#" }]
    },
    {
      name: "Zero Trust Network Controls",
      category: "Business & Domain",
      synonyms: ["zero trust", "network zoning", "proxies"],
      resources: [{ title: "Zero Trust Architecture blueprint standards", type: "Read", provider: "NIST Publication", link: "#" }]
    },
    {
      name: "Cyber Security Compliance (SOC 2)",
      category: "Business & Domain",
      synonyms: ["soc 2", "iso 27001", "hipaa compliance", "pci-dss"],
      resources: [{ title: "Auditing Security Controls for ISO 27001 Standards", type: "Certification", provider: "ISACA", link: "#" }]
    },
    {
      name: "Incident Coordination Management",
      category: "Soft Skills",
      synonyms: ["incident response", "disaster recovery", "coordination"],
      resources: []
    }
  ],
  "Customer Support": [
    {
      name: "Voice Intonation & Empathy",
      category: "Soft Skills",
      synonyms: ["empathy", "listening", "patience", "intonation"],
      resources: [{ title: "De-escalating High Tension Customer Chats", type: "Course", provider: "LinkedIn Learning", link: "#" }]
    },
    {
      name: "Zendesk/Helpdesk ticketing system",
      category: "Technical",
      synonyms: ["zendesk", "intercom", "ticketing", "freshdesk", "jira"],
      resources: [{ title: "Zendesk Certified Administrator Track", type: "Certification", provider: "Zendesk Training", link: "#" }]
    },
    {
      name: "SLA Guidelines Performance Compliance",
      category: "Business & Domain",
      synonyms: ["sla", "first reply time", "satisfaction rate", "csat"],
      resources: [{ title: "CSAT Maximization Strategies in Tech Enterprises", type: "Read", provider: "HubSpot Academy", link: "#" }]
    },
    {
      name: "Technical Troubleshooting Procedures",
      category: "Technical",
      synonyms: ["troubleshooting", "diagnostics", "logs", "browser tools"],
      resources: [{ title: "Help Desk Support Specialist Fundamentals", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "Help Center Content Documentation",
      category: "Technical",
      synonyms: ["documentation", "kb article", "writing", "guide"],
      resources: [{ title: "Writing technical knowledgebase summaries", type: "Course", provider: "Technical Writers Guild", link: "#" }]
    },
    {
      name: "Cross functional escalation pathing",
      category: "Soft Skills",
      synonyms: ["escalation", "product feedback", "engineering sync"],
      resources: []
    }
  ],
  BPO: [
    {
      name: "Call Resolution De-escalation",
      category: "Soft Skills",
      synonyms: ["de-escalation", "customer service", "voice escalation", "listening"],
      resources: [{ title: "Active De-escalation & Resolution Strategies", type: "Course", provider: "Udemy", link: "#" }]
    },
    {
      name: "Operational Voice accent quality",
      category: "Soft Skills",
      synonyms: ["voice", "accent", "neutrality", "communication"],
      resources: [{ title: "BPO Accent Neutralization Core Course", type: "Course", provider: "Udemy", link: "#" }]
    },
    {
      name: "Voice System (Avaya/Vicidial)",
      category: "Technical",
      synonyms: ["avaya", "vicidial", "softphone", "dialers", "system dialer"],
      resources: [{ title: "Administering modern Cloud Voice dialers", type: "Read", provider: "Avaya Docs", link: "#" }]
    },
    {
      name: "Fast Data Entry Typing",
      category: "Technical",
      synonyms: ["typing", "wpm", "data entry", "transcription"],
      resources: [{ title: "Data keyboarding competence metrics", type: "Course", provider: "TypingClub", link: "#" }]
    },
    {
      name: "Compliance and Script Compliance",
      category: "Business & Domain",
      synonyms: ["compliance", "script", "customer validation", "dnc guidelines"],
      resources: [{ title: "DNC and Opt-out Regulatory guidelines for outbound calls", type: "Read", provider: "FCC Board", link: "#" }]
    },
    {
      name: "Core Metric Compliance (FRT/AHT)",
      category: "Business & Domain",
      synonyms: ["aht", "csat", "sla", "evaluation framework"],
      resources: []
    }
  ],
  Sales: [
    {
      name: "Solution Consultative Selling",
      category: "Soft Skills",
      synonyms: ["selling", "consultative", "negotiation", "prospecting"],
      resources: [{ title: "SPIN Selling Masterclass", type: "Read", provider: "Neil Rackham Study", link: "#" }]
    },
    {
      name: "Pipeline Pipeline CRM operations",
      category: "Technical",
      synonyms: ["crm", "salesforce", "hubspot", "pipeline", "deals"],
      resources: [{ title: "HubSpot Sales Software Qualification", type: "Certification", provider: "HubSpot Academy", link: "#" }]
    },
    {
      name: "Product Pitch presentation",
      category: "Soft Skills",
      synonyms: ["presentation", "pitching", "demos", "slide design"],
      resources: [{ title: "Dynamic Product Demo Playbook", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "Target Prospect Outbound outreach",
      category: "Technical",
      synonyms: ["prospecting", "cold email", "outreach", "apollo", "linkedin sales navigator"],
      resources: [{ title: "Enterprise B2B prospecting sequences", type: "Course", provider: "LinkedIn Learning", link: "#" }]
    },
    {
      name: "Contracts & Pricing Structures",
      category: "Business & Domain",
      synonyms: ["pricing", "reconcile", "discount", "margin", "proposals"],
      resources: [{ title: "Price Structuring & Margin optimizations in SME sectors", type: "Read", provider: "HBR", link: "#" }]
    },
    {
      name: "SaaS Sales Cycle Funnel KPI Compliance",
      category: "Business & Domain",
      synonyms: ["sales funnel", "kpis", "quota", "arr", "mrr"],
      resources: []
    }
  ],
  Marketing: [
    {
      name: "Search Engine Optimization (SEO)",
      category: "Technical",
      synonyms: ["seo", "keyword research", "semrush", "ahrefs", "organic"],
      resources: [{ title: "SEO Fundamentals Certification", type: "Certification", provider: "SEMrush Academy", link: "#" }]
    },
    {
      name: "Google Analytics & ROI tracker",
      category: "Technical",
      synonyms: ["google analytics", "ga4", "roi", "adwords", "google ads"],
      resources: [{ title: "Google Digital Marketing Certificate", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "Creative Copywriting & Storytelling",
      category: "Soft Skills",
      synonyms: ["copywriting", "writing", "blogging", "content strategy"],
      resources: [{ title: "Building a StoryBrand Masterclass handbook", type: "Read", provider: "Donald Miller Study", link: "#" }]
    },
    {
      name: "Social Media Campaign Automation",
      category: "Technical",
      synonyms: ["automation", "buffer", "hootsuite", "mailchimp", "social media"],
      resources: [{ title: "HubSpot Inbound Marketing Certificate", type: "Certification", provider: "HubSpot Academy", link: "#" }]
    },
    {
      name: "A/B Conversion Testing designs",
      category: "Technical",
      synonyms: ["conversion", "cro", "ab testing", "click-through"],
      resources: [{ title: "Conversion Rate Optimization Best Practices", type: "Course", provider: "CXL Institute", link: "#" }]
    },
    {
      name: "Customer Acquisition Cost metric",
      category: "Business & Domain",
      synonyms: ["cac", "ltv", "funnel", "analytics", "churn"],
      resources: []
    }
  ],
  Finance: [
    {
      name: "Excel Spreadsheet Model Construction",
      category: "Technical",
      synonyms: ["excel", "vlookup", "modeling", "vba", "formulas"],
      resources: [{ title: "Financial Modeling & Valuation Analyst (FMVA)", type: "Certification", provider: "CFI Certification", link: "#" }]
    },
    {
      name: "GAAP / IFRS bookkeeping rules",
      category: "Business & Domain",
      synonyms: ["gaap", "ifrs", "bookkeeping", "ledger", "accrual"],
      resources: [{ title: "GAAP vs IFRS comparative rules module", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "Statement Audit & Valuation reviews",
      category: "Business & Domain",
      synonyms: ["audit", "valuation", "taxation", "balances", "statement"],
      resources: [{ title: "Financial Statements Audit Masterclass", type: "Course", provider: "LinkedIn Learning", link: "#" }]
    },
    {
      name: "ERP ledger operations (SAP/Oracle)",
      category: "Technical",
      synonyms: ["sap", "oracle", "quickbooks", "xero", "erp"],
      resources: [{ title: "ERP Accounting operations in Quickbooks", type: "Course", provider: "Udemy", link: "#" }]
    },
    {
      name: "Budget forecasting calculations",
      category: "Technical",
      synonyms: ["budgeting", "forecasting", "variance analysis", "cashflow"],
      resources: [{ title: "Corporate Budgeting & Cash Analysis Guide", type: "Read", provider: "Wiley Finance", link: "#" }]
    },
    {
      name: "Collaborative Finance presentations",
      category: "Soft Skills",
      synonyms: ["collaboration", "client management", "reports"],
      resources: []
    }
  ],
  HR: [
    {
      name: "Applicant Tracking Tool Mastery",
      category: "Technical",
      synonyms: ["ats", "greenhouse", "lever", "workday", "breezy"],
      resources: [{ title: "Modern ATS Integration Workflows", type: "Course", provider: "LinkedIn Learning", link: "#" }]
    },
    {
      name: "Behavioral interview screening",
      category: "Soft Skills",
      synonyms: ["interviewing", "screening", "selection", "talent"],
      resources: [{ title: "Structured Behavioral Interview Evaluation structures", type: "Read", provider: "SHRM Org", link: "#" }]
    },
    {
      name: "Compliance Employment legal rules",
      category: "Business & Domain",
      synonyms: ["legal", "eeoc", "labor laws", "compliance", "visa"],
      resources: [{ title: "Society of HR Management (SHRM-CP)", type: "Certification", provider: "SHRM Board", link: "#" }]
    },
    {
      name: "Employee Engagement initiative setup",
      category: "Soft Skills",
      synonyms: ["engagement", "culture", "onboarding", "retention"],
      resources: [{ title: "Work Rules! Insights from inside Google", type: "Read", provider: "Twelve Books", link: "#" }]
    },
    {
      name: "Payroll benefits tool operations",
      category: "Technical",
      synonyms: ["payroll", "gusto", "bamboohr", "benefits", "compensation"],
      resources: [{ title: "SME Payroll systems administration best practices", type: "Course", provider: "Udemy", link: "#" }]
    },
    {
      name: "Performance evaluation matrices",
      category: "Business & Domain",
      synonyms: ["performance evaluation", "reviews", "okrs", "competency model"],
      resources: []
    }
  ],
  Operations: [
    {
      name: "Project Operations management structure",
      category: "Business & Domain",
      synonyms: ["opmanagement", "project management", "delivery", "processes"],
      resources: [{ title: "SME Operations Manager Course", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "Resource allocation workflow models",
      category: "Business & Domain",
      synonyms: ["resource planning", "allocation", "scheduling", "capacity"],
      resources: [{ title: "Project Management Professional (PMP)", type: "Certification", provider: "Project Management Institute", link: "#" }]
    },
    {
      name: "Process Optimization & Lean principles",
      category: "Technical",
      synonyms: ["lean", "six sigma", "kaizen", "optimization", "automation"],
      resources: [{ title: "The Goal: A Process of Ongoing Improvement", type: "Read", provider: "North River Press", link: "#" }]
    },
    {
      name: "Enterprise ERP coordination systems",
      category: "Technical",
      synonyms: ["erp", "sap", "jira", "asana", "project tracker"],
      resources: [{ title: "Enterprise systems administration strategies", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "Operations metrics analysis",
      category: "Technical",
      synonyms: ["kpi", "ops report", "efficiency", "dashboard tracker"],
      resources: [{ title: "Operations Analytics foundations study", type: "Course", provider: "U-Wharton Academy", link: "#" }]
    },
    {
      name: "Vendor Negotiations management",
      category: "Soft Skills",
      synonyms: ["vendors", "billing", "negotiation", "relationship"],
      resources: []
    }
  ],
  "Supply Chain": [
    {
      name: "Logistics shipping optimization",
      category: "Technical",
      synonyms: ["logistics", "shipping", "distribution", "routes"],
      resources: [{ title: "Logistics Optimization Systems Foundations Study", type: "Course", provider: "Georgia Tech / Coursera", link: "#" }]
    },
    {
      name: "Inventory stock management rules",
      category: "Business & Domain",
      synonyms: ["inventory", "stock", "warehouse", "sku", "jit"],
      resources: [{ title: "APICS Certified in Planning and Inventory (CPIM)", type: "Certification", provider: "ASCM Organization", link: "#" }]
    },
    {
      name: "Procurement Vendor coordination negotiations",
      category: "Soft Skills",
      synonyms: ["negotiating", "vendors", "procurement", "contracts"],
      resources: [{ title: "Procurement Management Strategic Guides", type: "Course", provider: "LinkedIn Learning", link: "#" }]
    },
    {
      name: "SAP ERP SCM module actions",
      category: "Technical",
      synonyms: ["sap", "oracle scm", "jda", "erp system"],
      resources: [{ title: "SAP Supply Chain Operations Study Guide", type: "Course", provider: "Udemy", link: "#" }]
    },
    {
      name: "Demand Forecasting statistics",
      category: "Technical",
      synonyms: ["demand forecasting", "analytics", "moving average", "trends"],
      resources: [{ title: "Introduction to Materials Management Guide", type: "Read", provider: "Pearson", link: "#" }]
    },
    {
      name: "Cross-border Customs rules compliance",
      category: "Business & Domain",
      synonyms: ["customs", "export", "import", "tariffs", "compliance"],
      resources: []
    }
  ],
  Healthcare: [
    {
      name: "Primary Clinical Nursing Care",
      category: "Technical",
      synonyms: ["nursing", "clinical", "medication", "iv", "patient care"],
      resources: [{ title: "Nursing Clinical Standards Practice Reviews", type: "Course", provider: "Elsevier Learning", link: "#" }]
    },
    {
      name: "HIPAA Patient Privacy Compliance",
      category: "Business & Domain",
      synonyms: ["hipaa", "privacy", "confidentiality", "compliance"],
      resources: [{ title: "Certified Professional in Patient Safety (CPPS)", type: "Certification", provider: "IHI Board", link: "#" }]
    },
    {
      name: "Interdisciplinary Medical Coordination",
      category: "Soft Skills",
      synonyms: ["coordination", "care team", "physician sync"],
      resources: []
    },
    {
      name: "EHR Electronic Health Records entry",
      category: "Technical",
      synonyms: ["ehr", "emr", "epic", "cerner", "records"],
      resources: [{ title: "Mastering Epic EMR system administration", type: "Course", provider: "Epic System Training", link: "#" }]
    },
    {
      name: "Emergency life-saving emergency systems",
      category: "Technical",
      synonyms: ["cpr", "bls", "acls", "emergency action", "code blue"],
      resources: [{ title: "AHA ACLS Certified Life Saver Credentials", type: "Certification", provider: "American Heart Association", link: "#" }]
    },
    {
      name: "Clinical Diagnostic chart analysis",
      category: "Technical",
      synonyms: ["diagnostics", "labs", "testing data", "vitals assessment"],
      resources: [{ title: "Evaluating Clinical diagnostic values safely", type: "Read", provider: "Mayo Clinic Docs", link: "#" }]
    }
  ],
  Education: [
    {
      name: "Curriculum Syllabus Design Planning",
      category: "Technical",
      synonyms: ["curriculum", "syllabus", "planning", "lessons", "rubrics"],
      resources: [{ title: "Advanced Course Syllabus & Lesson Planning Guides", type: "Course", provider: "edX", link: "#" }]
    },
    {
      name: "Virtual Classroom operations (GSuite)",
      category: "Technical",
      synonyms: ["classroom", "canvas", "blackboard", "zoom", "google classroom"],
      resources: [{ title: "Google Certified Educator Level 1 Study Suite", type: "Certification", provider: "Google Education", link: "#" }]
    },
    {
      name: "Interactive child de-escalation methods",
      category: "Soft Skills",
      synonyms: ["behavior management", "de-escalation", "listening", "empathy"],
      resources: [{ title: "The First Days of School Principles handbook", type: "Read", provider: "Harry Wong Study", link: "#" }]
    },
    {
      name: "Differentiated Inclusive teaching styles",
      category: "Business & Domain",
      synonyms: ["differentiated learning", "inclusive", "special ed", "iep"],
      resources: [{ title: "Teaching with Universal Design models", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "Student Grading metric assessments",
      category: "Business & Domain",
      synonyms: ["grading", "testing", "evaluations", "quizzes"],
      resources: [{ title: "Student performance grading models and validation", type: "Read", provider: "ASCD Hub", link: "#" }]
    },
    {
      name: "Interdisciplinary Parent teacher briefings",
      category: "Soft Skills",
      synonyms: ["parent brief", "relationship management", "communication"],
      resources: []
    }
  ],
  "Software Engineering": [
    {
      name: "Frontend UI systems (React/CSS)",
      category: "Technical",
      synonyms: ["react", "javascript", "typescript", "frontend", "html/css"],
      resources: [{ title: "Full Stack Open Track Series", type: "Course", provider: "University of Helsinki", link: "#" }]
    },
    {
      name: "Server backend architecture (Node/Express)",
      category: "Technical",
      synonyms: ["node", "express", "backend", "apis", "fastapi"],
      resources: [{ title: "Meta Backend Development Certificate", type: "Course", provider: "Coursera", link: "#" }]
    },
    {
      name: "Relational database schema structure",
      category: "Technical",
      synonyms: ["postgresql", "sql", "mysql", "mongodb", "databases"],
      resources: [{ title: "Complete design rules for Databasing", type: "Read", provider: "O'Reilly", link: "#" }]
    },
    {
      name: "Secure System Design structures",
      category: "Technical",
      synonyms: ["architecture", "systems", "microservices", "distributed systems"],
      resources: [{ title: "Designing Data-Intensive Applications handbook", type: "Read", provider: "Martin Kleppmann", link: "#" }]
    },
    {
      name: "Git Repository Version boundaries",
      category: "Technical",
      synonyms: ["git", "github", "vcs", "prs", "actions"],
      resources: [{ title: "Git Mastery and CI deployment lines", type: "Course", provider: "Educative", link: "#" }]
    },
    {
      name: "Team Collaboration code-review lines",
      category: "Soft Skills",
      synonyms: ["agile", "collaboration", "review", "scrum"],
      resources: []
    }
  ],
  "General Business": [
    {
      name: "Milestone planning strategic alignment",
      category: "Business & Domain",
      synonyms: ["strategy", "planning", "roadmap", "goals", "milestones"],
      resources: [{ title: "Business Strategy and Execution foundations", type: "Course", provider: "LinkedIn Learning", link: "#" }]
    },
    {
      name: "Agile Project Operations tracker",
      category: "Technical",
      synonyms: ["scrum", "agile", "jira", "asana", "trello", "gantt"],
      resources: [{ title: "Professional Agile Scrum Master study Prep", type: "Certification", provider: "Scrum Alliance", link: "#" }]
    },
    {
      name: "Dynamic Executive slide deck creation",
      category: "Technical",
      synonyms: ["slides", "gslides", "ppt", "powerpoint", "keynote"],
      resources: [{ title: "Designing beautiful high impact slides", type: "Course", provider: "Udemy", link: "#" }]
    },
    {
      name: "Strategic Corporate financial awareness",
      category: "Business & Domain",
      synonyms: ["revenue", "billing", "profit margin", "costs", "margin"],
      resources: [{ title: "The Lean Startup Framework and validations", type: "Read", provider: "Crown Business", link: "#" }]
    },
    {
      name: "Professional Human relations negotiations",
      category: "Soft Skills",
      synonyms: ["communications", "contracts", "negotiation", "relationship"],
      resources: []
    },
    {
      name: "Structured Business metric support",
      category: "Business & Domain",
      synonyms: ["kpis", "analytics", "decisions", "business models"],
      resources: []
    }
  ]
};

/**
 * 3. DETECT REGION
 */
export function detectRegion(resume: UserResume): { name: string; currency: string } {
  const textMatches = [
    resume.email,
    resume.phone,
    resume.currentRole,
    ...(resume.skills || []),
    ...(resume.experience || []),
    ...(resume.education || [])
  ].join(" ").toLowerCase();

  const phoneStr = resume.phone || "";

  if (phoneStr.startsWith("+91") || textMatches.includes("india") || textMatches.includes("inr") || textMatches.includes("mumbai") || textMatches.includes("bangalore") || textMatches.includes("delhi") || textMatches.includes("chennai") || textMatches.includes("hyderabad")) {
    return { name: "India", currency: "INR" };
  }
  if (phoneStr.startsWith("+63") || textMatches.includes("philippines") || textMatches.includes("manila") || textMatches.includes("cebu") || textMatches.includes("quezon")) {
    return { name: "Philippines", currency: "PHP" };
  }
  if (phoneStr.startsWith("+44") || textMatches.includes("united kingdom") || textMatches.includes("london") || textMatches.includes("uk ") || textMatches.includes("scotland")) {
    return { name: "United Kingdom", currency: "GBP" };
  }
  if (phoneStr.startsWith("+65") || textMatches.includes("singapore")) {
    return { name: "Singapore", currency: "SGD" };
  }
  
  return { name: "United States", currency: "USD" };
}

export const TRACK_CONFIDENCE_KEYWORDS: Record<CareerCategory, string[]> = {
  "AR Calling": ["medical billing", "denial management", "claims resolution", "us payer", "rcm", "revenue cycle", "denial", "hipaa", "payer interaction", "cpt", "claims", "insurance verification", "billing", "appeals"],
  "Data Analytics": ["sql", "power bi", "excel", "python", "tableau", "pandas", "analytics", "dashboards", "business intelligence"],
  "DevOps": ["linux", "aws", "docker", "kubernetes", "ci/cd", "jenkins", "terraform", "ansible"],
  "Cloud Engineering": ["aws", "azure", "gcp", "terraform", "cloud engineering", "cloud architecture", "infrastructure"],
  "Cybersecurity": ["firewall", "siem", "penetration", "cyber", "security compliance", "vulnerability", "security audit"],
  "Customer Support": ["zendesk", "ticketing", "customer support", "customer service", "helpdesk", "sla"],
  "BPO": ["call center", "bpo", "telemarketing", "voice agent", "inbound", "outbound"],
  "Sales": ["sales", "account executive", "business development", "cold call", "sales pipeline", "lead generation"],
  "Marketing": ["seo", "growth marketing", "brand", "marketing campaign", "google analytics", "ppc"],
  "Finance": ["finance", "accounting", "ledger", "taxation", "audit", "financial modeling"],
  "HR": ["human resources", "recruitment", "onboarding", "talent acquisition", "payroll", "hris"],
  "Operations": ["operations", "process optimization", "sla", "kpis", "quality assurance"],
  "Supply Chain": ["supply chain", "logistics", "procurement", "inventory", "sourcing"],
  "Healthcare": ["healthcare", "patient care", "clinical", "nursing", "ehr", "medical"],
  "Education": ["education", "curriculum", "teaching", "assessment", "pedagogy"],
  "Software Engineering": ["software", "developer", "frontend", "backend", "full stack", "react", "javascript", "typescript", "git", "html"],
  "General Business": ["management", "strategy", "collaboration", "business operations", "project management"]
};

export function calculateIndustryConfidenceScore(
  resume: Partial<UserResume>,
  category: CareerCategory
): { score: number; reason: string; matchedKeywords: string[] } {
  const resumeRole = (resume.currentRole || "").toLowerCase();
  const skillsText = (resume.skills || []).map(s => s.toLowerCase()).join(" ");
  const experienceText = (resume.experience || []).map(e => e.toLowerCase()).join(" ");
  const combined = `${resumeRole} ${skillsText} ${experienceText}`.toLowerCase();

  const keywords = TRACK_CONFIDENCE_KEYWORDS[category] || TRACK_CONFIDENCE_KEYWORDS["General Business"];
  const matched = keywords.filter(kw => combined.includes(kw));

  let score = 40;
  let reason = "";

  if (matched.length >= 4) {
    score = Math.min(98, 80 + matched.length * 4);
  } else if (matched.length >= 2) {
    score = 65 + matched.length * 5;
  } else if (matched.length === 1) {
    score = 52;
  } else {
    score = 35;
  }

  if (matched.length > 0) {
    const capitalizedMatched = matched.map(m =>
      m.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
    );
    reason = `Detected indicators: ${capitalizedMatched.slice(0, 4).join(", ")}`;
  } else {
    reason = "No track-specific terms found in parsed candidate profile";
  }

  return {
    score,
    reason,
    matchedKeywords: matched
  };
}

/**
 * 4. GET REALISTIC SALARY BENCHMARK FOR REGION & CATEGORY & SENIORITY
 */
export function calculateSalaryBenchmark(
  category: CareerCategory,
  seniority: SeniorityLevel,
  region: { name: string; currency: string }
): { min: number; median: number; max: number; currency: string } {
  const currency = region.currency;
  
  // Base ranges mapped for US (USD)
  let baseMin = 45000;
  let baseMed = 60000;
  let baseMax = 75000;

  if (category === "Software Engineering" || category === "DevOps" || category === "Cloud Engineering" || category === "Cybersecurity") {
    if (seniority === "Fresher") {
      baseMin = 65000; baseMed = 80000; baseMax = 95000;
    } else if (seniority === "Junior") {
      baseMin = 75000; baseMed = 95000; baseMax = 115000;
    } else if (seniority === "Mid-Level") {
      baseMin = 105000; baseMed = 125000; baseMax = 150000;
    } else if (seniority === "Senior") {
      baseMin = 135000; baseMed = 165000; baseMax = 200000;
    } else { // Manager
      baseMin = 160000; baseMed = 210000; baseMax = 270000;
    }
  } else if (category === "Data Analytics" || category === "Finance" || category === "Supply Chain") {
    if (seniority === "Fresher") {
      baseMin = 50000; baseMed = 62000; baseMax = 75000;
    } else if (seniority === "Junior") {
      baseMin = 60000; baseMed = 78000; baseMax = 92000;
    } else if (seniority === "Mid-Level") {
      baseMin = 82000; baseMed = 100000; baseMax = 120000;
    } else if (seniority === "Senior") {
      baseMin = 105000; baseMed = 130000; baseMax = 155000;
    } else { // Manager
      baseMin = 130000; baseMed = 160000; baseMax = 210000;
    }
  } else if (category === "AR Calling" || category === "Customer Support" || category === "BPO") {
    if (seniority === "Fresher") {
      baseMin = 30000; baseMed = 36000; baseMax = 42000;
    } else if (seniority === "Junior") {
      baseMin = 35000; baseMed = 42000; baseMax = 50000;
    } else if (seniority === "Mid-Level") {
      baseMin = 45000; baseMed = 54000; baseMax = 65000;
    } else if (seniority === "Senior") {
      baseMin = 55000; baseMed = 68000; baseMax = 82000;
    } else { // Manager
      baseMin = 75000; baseMed = 95000; baseMax = 125000;
    }
  } else { // Sales, Marketing, HR, Operations, Healthcare, Education, General Business
    if (seniority === "Fresher") {
      baseMin = 40000; baseMed = 48000; baseMax = 58000;
    } else if (seniority === "Junior") {
      baseMin = 48000; baseMed = 58000; baseMax = 70000;
    } else if (seniority === "Mid-Level") {
      baseMin = 65000; baseMed = 80000; baseMax = 100000;
    } else if (seniority === "Senior") {
      baseMin = 90000; baseMed = 115000; baseMax = 145000;
    } else { // Manager
      baseMin = 115000; baseMed = 150000; baseMax = 195000;
    }
  }

  // Adjust mathematically base on local region cost indices
  let multiplier = 1.0;
  if (currency === "INR") {
    // 1 USD approx 83 INR, purchasing power parity standard: multiply by 8 for LPA
    multiplier = 8.0; 
  } else if (currency === "PHP") {
    // 1 USD approx 57 PHP Monthly standard: multiply by 14 for Philippine PHP standard annual
    multiplier = 14.0;
  } else if (currency === "GBP") {
    multiplier = 0.8;
  } else if (currency === "SGD") {
    multiplier = 1.25;
  }

  // Round values cleanly
  const roundFactor = currency === "INR" || currency === "PHP" ? 10000 : 1000;
  const minVal = Math.round((baseMin * multiplier) / roundFactor) * roundFactor;
  const medVal = Math.round((baseMed * multiplier) / roundFactor) * roundFactor;
  const maxVal = Math.round((baseMax * multiplier) / roundFactor) * roundFactor;

  return {
    min: minVal,
    median: medVal,
    max: maxVal,
    currency
  };
}

/**
 * 5. GENERATE MILESTONES (4 phases representing actual career progression)
 */
export function generateMilestonesForCategory(
  category: CareerCategory,
  seniority: SeniorityLevel,
  goal: CareerPathGoal
): CareerMilestone[] {
  const targetRole = goal.targetRole || `Associate in ${category}`;
  
  // Custom phases
  return [
    {
      id: "mile_phase_1",
      title: "Phase I: Standard Core Skills Realignment",
      description: `Bridge immediate technical tools and methodologies needed for standard evaluation as a ${seniority} ${category} professional.`,
      duration: "Month 1-3",
      status: "in-progress",
      actionItems: [
        `Review evaluated technical gaps against general '${category}' benchmarks.`,
        `Integrate categorized core competencies on your resume to fit structural ATS parameters.`,
        `Conduct 3 self-assessments verifying basic tool layouts and SLA performance models.`
      ],
      keySkillFocus: [category, "ATS Compliance", "Basic Tools Layout"]
    },
    {
      id: "mile_phase_2",
      title: "Phase II: Advanced Training & Credential Acquisition",
      description: "Secure validated industry accreditations. Establish absolute evidence of your competence to recruiters.",
      duration: "Month 4-6",
      status: "pending",
      actionItems: [
        `Register for the recommended industry-recognized courses and certification syllabus.`,
        `Create 2 portfolio highlights illustrating your execution (e.g., custom audits, case worksheets, or software repositories).`,
        "Formally update your LinkedIn profile section with newly accredited skills."
      ],
      keySkillFocus: ["Industry Certification", "Portfolio Deliverables", "LinkedIn SEO"]
    },
    {
      id: "mile_phase_3",
      title: "Phase III: Automation, Workflow Metrics & SLA Excellence",
      description: "Scale your output efficiency. Learn processes, KPIs, metrics optimization, and de-escalation scripts.",
      duration: "Month 7-9",
      status: "pending",
      actionItems: [
        `Evaluate standard work performance metrics (e.g., CSAT, FRT, response ratios, error margin reductions).`,
        "Deploy ticketing macros, automation script logs, or custom spreadsheets to optimize execution times.",
        `Study leading ${category} management workflows to prepare for operational escalations.`
      ],
      keySkillFocus: ["KPI Performance Indicators", "Workflow Optimization", "Operations Escalation"]
    },
    {
      id: "mile_phase_4",
      title: "Phase IV: Competitive Professional Positioning & Interviewing",
      description: `Fine-tune your personal brand, target interview rounds for ${targetRole}, and secure professional job positioning.`,
      duration: "Month 10-12",
      status: "pending",
      actionItems: [
        `Format your experience accomplishments using action verbs (e.g., 'Optimized', 'Scaled', 'Architected').`,
        `Practice responding to complex behavioral cases using the STAR structural review model.`,
        `Submit applications targeting your objective goal company (${goal.targetCompany || "Selected Employers"}).`
      ],
      keySkillFocus: ["Interview Preparation (STAR)", "Personal Branding", "Offer Negotiation"]
    }
  ];
}

export const SEMANTIC_SKILL_SYNONYMS: Record<string, string[]> = {
  "Medical Billing": [
    "claims processing", "insurance claims", "denial management", "ar calling", "claim review", "claim reprocessing", "billing disputes", "medical billing", "billing", "claims", "healthcare billing"
  ],
  "Revenue Cycle Management": [
    "accounts receivable", "ar follow-up", "claim recovery", "reimbursement", "payment posting", "aging reports", "revenue cycle management", "rcm", "revenue cycle", "claims cycle", "accounts receivable management",
    "ar processing", "denial management", "claims resolution", "payer follow-up", "claim reprocessing", "insurance collections"
  ],
  "Claims Resolution": [
    "denial resolution", "appeals", "claim correction", "payer escalation", "reprocessing requests", "claims resolution", "resolution", "dispute", "disputes"
  ],
  "Payer Interaction": [
    "insurance calls", "payer communication", "payer follow-up", "carrier discussions", "payer interaction", "payer", "insurance company", "payers"
  ]
};

/**
 * 6. GENERATE FULL REALISTIC ANALYSES
 */
export function generateRealisticAnalysis(
  resume: UserResume,
  goal: CareerPathGoal
): CareerAnalysis {
  const category = classifyCategory(resume, goal);
  const seniority = classifySeniority(resume);
  const region = detectRegion(resume);
  
  // Overall match score calculates overlap ratio between candidate skills and category skills
  const skillsTemplates = CATEGORY_SKILL_TEMPLATES[category] || CATEGORY_SKILL_TEMPLATES["General Business"];
  
  const resumeTextBlob = [
    resume.currentRole,
    ...(resume.skills || []),
    ...(resume.experience || []),
    ...(resume.projects || []),
    ...(resume.education || [])
  ].join(" ").toLowerCase();

// Create Skill matches dynamically based on actual resume content!
  // Pre-tokenize resume parts into single sentence-like bullets to serve as elegant evidence snippets
  const resumeParts: { text: string; source: string }[] = [];
  if (resume.currentRole) {
    resumeParts.push({ text: `Current Role: ${resume.currentRole}`, source: "Current Role" });
  }
  if (resume.skills && resume.skills.length > 0) {
    resume.skills.forEach(sk => {
      resumeParts.push({ text: sk, source: "Listed Skills" });
    });
  }
  if (resume.experience && resume.experience.length > 0) {
    resume.experience.forEach(exp => {
      const segments = exp.split(/[.\n•]/);
      segments.forEach(seg => {
        const trimmed = seg.trim();
        if (trimmed.length > 8) {
          resumeParts.push({ text: trimmed, source: "Work Experience" });
        }
      });
    });
  }
  if (resume.projects && resume.projects.length > 0) {
    resume.projects.forEach(proj => {
      const segments = proj.split(/[.\n•]/);
      segments.forEach(seg => {
        const trimmed = seg.trim();
        if (trimmed.length > 8) {
          resumeParts.push({ text: trimmed, source: "Projects" });
        }
      });
    });
  }

  const skillMatches: SkillMatch[] = skillsTemplates.map((tpl) => {
    // 1. Determine local synonyms
    const semanticSynonyms = SEMANTIC_SKILL_SYNONYMS[tpl.name] || tpl.synonyms || [tpl.name];
    
    // 2. Identify exact matched synonyms and extract direct sentence snippets
    const matchedSynsSet = new Set<string>();
    const snippetsSet = new Set<string>();

    semanticSynonyms.forEach(syn => {
      const synLower = syn.toLowerCase();
      resumeParts.forEach(part => {
        const partTextLower = part.text.toLowerCase();
        if (partTextLower.includes(synLower)) {
          matchedSynsSet.add(syn);
          snippetsSet.add(`${part.text} (${part.source})`);
        }
      });
    });

    const matchedSynonymsList = Array.from(matchedSynsSet);
    const evidenceSnippets = Array.from(snippetsSet);
    const matchCount = matchedSynonymsList.length;

    // 3. Score determination & high-fidelity Evidence / Confidence Scores
    let userScore = 30; // floor base
    let evidenceLevel: "Strong" | "Moderate" | "Limited" | "Not Found" = "Not Found";
    let confidence: "High" | "Medium" | "Low" = "Low";
    let confidenceReason = "";

    if (matchCount >= 3) {
      evidenceLevel = "Strong";
      confidence = "High";
      userScore = 90 + Math.min(10, (matchCount - 3) * 2);
      confidenceReason = `Found multiple associated keywords (${matchedSynonymsList.slice(0, 3).join(", ")}) demonstrating strong semantic confidence.`;
    } else if (matchCount === 2) {
      evidenceLevel = "Moderate";
      confidence = "Medium";
      userScore = 75 + Math.floor(Math.random() * 6);
      confidenceReason = `Detected related phrases (${matchedSynonymsList.join(" & ")}) providing clear semantic evidence.`;
    } else if (matchCount === 1) {
      evidenceLevel = "Limited";
      confidence = "Low";
      userScore = 55 + Math.floor(Math.random() * 10);
      confidenceReason = `Single semantic indicator ('${matchedSynonymsList[0]}') parsed from profile.`;
    } else {
      evidenceLevel = "Not Found";
      confidence = "Low";
      userScore = 15 + Math.floor(Math.random() * 15);
      confidenceReason = "No matching terminology or synonym benchmarks discovered in profile.";
    }

    // Direct soft skill normalization (often less direct keywords, let's bump it slightly if it's moderate)
    if (tpl.category === "Soft Skills" && matchCount > 0) {
      evidenceLevel = matchCount >= 2 ? "Strong" : "Moderate";
      confidence = matchCount >= 2 ? "High" : "Medium";
    }

    // Apply strict requirement ceilings base on seniority
    let requiredScore = 80;
    if (seniority === "Junior" || seniority === "Fresher") requiredScore = 70;
    if (seniority === "Senior") requiredScore = 85;
    if (seniority === "Manager") requiredScore = 90;

    const gap = Math.max(-30, requiredScore - userScore);

    return {
      name: tpl.name,
      userScore,
      requiredScore,
      gap,
      category: tpl.category,
      resources: gap > 0 ? tpl.resources : [],
      evidenceLevel,
      confidence,
      confidenceReason,
      evidenceSnippets
    };
  });

  // Post-process to adjust "Revenue Cycle Management" confidence based on child skills
  const rcmMatchIndex = skillMatches.findIndex(sm => sm.name === "Revenue Cycle Management");
  if (rcmMatchIndex !== -1) {
    const rcmMatch = skillMatches[rcmMatchIndex];
    
    const childSkillsList = [
      "Accounts Receivable",
      "AR Processing",
      "Denial Management",
      "Claims Resolution",
      "Aging Reports",
      "Payer Follow-Up",
      "Claim Reprocessing",
      "Insurance Collections"
    ];
    
    const lowerResumeBlob = resumeTextBlob.toLowerCase();
    
    const detectedChildren = childSkillsList.filter(child => {
      // Direct template-match checks
      if (child === "Denial Management") {
        const m = skillMatches.find(x => x.name === "Denial Management");
        if (m && (m.confidence === "High" || m.confidence === "Medium")) return true;
      }
      if (child === "Claims Resolution") {
        const m = skillMatches.find(x => x.name === "Claims Resolution");
        if (m && (m.confidence === "High" || m.confidence === "Medium")) return true;
      }
      if (child === "Payer Follow-Up") {
        const m = skillMatches.find(x => x.name === "Payer Interaction");
        if (m && (m.confidence === "High" || m.confidence === "Medium")) return true;
      }
      
      // Fallback keyword checks
      if (child === "Accounts Receivable") {
        return lowerResumeBlob.includes("accounts receivable") || lowerResumeBlob.includes("accounts receivables") || lowerResumeBlob.includes("ar calling") || lowerResumeBlob.includes("ar follow-up") || lowerResumeBlob.includes("ar follow up");
      }
      if (child === "AR Processing") {
        return lowerResumeBlob.includes("ar processing") || lowerResumeBlob.includes("accounts receivable processing") || lowerResumeBlob.includes("ar analyst") || lowerResumeBlob.includes("accounts receivable analyst");
      }
      if (child === "Denial Management") {
        return lowerResumeBlob.includes("denial") || lowerResumeBlob.includes("denials") || lowerResumeBlob.includes("denial management") || lowerResumeBlob.includes("denial resolution");
      }
      if (child === "Claims Resolution") {
        return lowerResumeBlob.includes("claims resolution") || lowerResumeBlob.includes("claim resolution") || lowerResumeBlob.includes("resolving claim") || lowerResumeBlob.includes("claims dispute") || lowerResumeBlob.includes("claim dispute");
      }
      if (child === "Aging Reports") {
        return lowerResumeBlob.includes("aging report") || lowerResumeBlob.includes("aging reports") || lowerResumeBlob.includes("aging accounts") || lowerResumeBlob.includes("aging analysis") || lowerResumeBlob.includes("aging bucket") || lowerResumeBlob.includes("aging dashboard");
      }
      if (child === "Payer Follow-Up") {
        return lowerResumeBlob.includes("payer follow-up") || lowerResumeBlob.includes("payer follow up") || lowerResumeBlob.includes("follow up with payer") || lowerResumeBlob.includes("follow-up with payer") || lowerResumeBlob.includes("insurance follow up") || lowerResumeBlob.includes("insurance follow-up");
      }
      if (child === "Claim Reprocessing") {
        return lowerResumeBlob.includes("claim reprocessing") || lowerResumeBlob.includes("reprocessing claim") || lowerResumeBlob.includes("claim correction") || lowerResumeBlob.includes("reprocessing requests") || lowerResumeBlob.includes("reprocess claim");
      }
      if (child === "Insurance Collections") {
        return lowerResumeBlob.includes("insurance collections") || lowerResumeBlob.includes("collections") || lowerResumeBlob.includes("collecting from insurance") || lowerResumeBlob.includes("insurance recovery") || lowerResumeBlob.includes("claim recovery") || lowerResumeBlob.includes("ar collections");
      }
      return false;
    });

    if (detectedChildren.length >= 2) {
      let boostedConfidence: "High" | "Medium" | "Low" = "Low";
      let boostedScore = rcmMatch.userScore;
      let boostedEvidence: "Strong" | "Moderate" | "Limited" | "Not Found" = rcmMatch.evidenceLevel;
      
      if (detectedChildren.length >= 4) {
        boostedConfidence = "High";
        boostedEvidence = "Strong";
        boostedScore = Math.max(93, rcmMatch.userScore);
      } else {
        boostedConfidence = "Medium";
        boostedEvidence = "Moderate";
        boostedScore = Math.max(78, rcmMatch.userScore);
      }
      
      const boostedGap = Math.max(-30, rcmMatch.requiredScore - boostedScore);
      
      skillMatches[rcmMatchIndex] = {
        ...rcmMatch,
        confidence: boostedConfidence,
        evidenceLevel: boostedEvidence,
        userScore: boostedScore,
        gap: boostedGap,
        confidenceReason: `Confidence increased to ${boostedConfidence} due to detection of multiple related child skills: ${detectedChildren.join(", ")}.`
      };
    }
  }

  // Calculate overall match score dynamically!
  const matchedCount = skillMatches.filter(sm => sm.gap <= 0).length;
  const matchRatio = matchedCount / skillMatches.length;
  
  // Base overall score (0 to 100)
  let overallMatchScore = Math.round(40 + matchRatio * 50);
  
  // Adjust base on experience mismatch
  const targetLower = (goal.targetRole || "").toLowerCase();
  const isTargetSenior = targetLower.includes("senior") || targetLower.includes("sr") || targetLower.includes("lead") || targetLower.includes("manager");
  if (isTargetSenior && seniority !== "Senior" && seniority !== "Manager") {
    overallMatchScore = Math.max(35, overallMatchScore - 15); // penalize slightly for role-seniority gap
  } else if (!isTargetSenior && (seniority === "Senior" || seniority === "Manager")) {
    overallMatchScore = Math.min(95, overallMatchScore + 10); // boost for overqualified
  }
  
  overallMatchScore = Math.max(25, Math.min(98, overallMatchScore));

  // Market Demand score matches target position
  let marketDemandScore = 72;
  if (category === "Software Engineering" || category === "DevOps" || category === "Cloud Engineering") {
    marketDemandScore = 92;
  } else if (category === "AR Calling" || category === "Healthcare") {
    marketDemandScore = 88;
  } else if (category === "Data Analytics" || category === "Cybersecurity") {
    marketDemandScore = 85;
  } else if (category === "Sales" || category === "Marketing" || category === "Finance") {
    marketDemandScore = 78;
  }

  // Job fit index thresholds
  let jobFitIndex: "Excellent" | "Good" | "Moderate" | "Low" = "Moderate";
  if (overallMatchScore >= 85) jobFitIndex = "Excellent";
  else if (overallMatchScore >= 70) jobFitIndex = "Good";
  else if (overallMatchScore >= 50) jobFitIndex = "Moderate";
  else jobFitIndex = "Low";

  // Dynamic salary benchmarks
  const salaryBenchmark = calculateSalaryBenchmark(category, seniority, region);

  // Dynamic milestones
  const milestones = generateMilestonesForCategory(category, seniority, goal);

  // Dynamic suggested roles in hierarchy
  const multiplier = region.currency === "INR" ? " LPA" : region.currency === "PHP" ? " PHP" : currencyToSymbol(region.currency);
  const formatter = new Intl.NumberFormat(region.currency === "India" ? "en-IN" : "en-US", { maximumFractionDigits: 0 });

  function currencyToSymbol(cur: string): string {
    if (cur === "USD") return "$";
    if (cur === "GBP") return "£";
    if (cur === "SGD") return "S$";
    return "";
  }

  function formatSalary(val: number): string {
    if (region.currency === "INR") {
      return `${(val / 100000).toFixed(1)} LPA`;
    }
    if (region.currency === "PHP") {
      return `${formatter.format(val)} PHP`;
    }
    return `${currencyToSymbol(region.currency)}${formatter.format(val)}`;
  }

  const suggestedRoles = [
    {
      title: `${seniority === "Fresher" ? "Junior" : seniority === "Junior" ? "Associate" : "Senior"} ${category} Specialist`,
      matchRate: Math.min(98, overallMatchScore + 12),
      openingsCount: category === "AR Calling" ? 240 : 420,
      avgSalary: formatSalary(salaryBenchmark.median * 0.9)
    },
    {
      title: `${goal.targetRole || `Staff ${category} Lead`}`,
      matchRate: overallMatchScore,
      openingsCount: category === "AR Calling" ? 85 : 124,
      avgSalary: formatSalary(salaryBenchmark.median)
    },
    {
      title: `${seniority === "Manager" ? "Director of" : "Operations Manager -"} ${category}`,
      matchRate: Math.max(30, overallMatchScore - 18),
      openingsCount: category === "AR Calling" ? 34 : 56,
      avgSalary: formatSalary(salaryBenchmark.max * 1.15)
    }
  ];

  return {
    overallMatchScore,
    marketDemandScore,
    salaryBenchmark,
    jobFitIndex,
    skillMatches,
    milestones,
    suggestedRoles
  };
}
