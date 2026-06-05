/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

"use client";

import React, { useState, useEffect } from 'react';
import { useCareer } from '../../lib/state';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { Button } from '../../components/ui/button';
import { 
  Sparkles, 
  Cpu, 
  Layers, 
  Download, 
  Copy, 
  Check, 
  AlertCircle, 
  ArrowRight, 
  History, 
  Eye, 
  Briefcase, 
  Code, 
  GraduationCap, 
  Award, 
  FileText,
  BadgeAlert,
  Terminal,
  Activity,
  CheckCircle2,
  BookOpen,
  ArrowDownCircle,
  TrendingUp,
  Tag,
  Settings,
  Flame,
  ArrowDown,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';

export default function GeneratorPage() {
  const { state, parsedResume, generateOptimizedResume } = useCareer();
  const { resume, activeMatchResult, activeJobDescription, isGeneratingResume, activeOptimizedResume } = state;

  console.log("Generator source resume", activeOptimizedResume);
  console.log("Preview render", activeOptimizedResume);
  console.log("Export render", activeOptimizedResume);

  const [activeTab, setActiveTab] = useState<'ats' | 'recruiter' | 'balanced'>('balanced');
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [showWarningModal, setShowWarningModal] = useState<boolean>(false);
  const [pendingExportType, setPendingExportType] = useState<'doc' | 'pdf' | 'plaintext' | null>(null);
  const [pendingExportError, setPendingExportError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setGenerationError(null);
    try {
      await generateOptimizedResume();
    } catch (err: any) {
      setGenerationError(err.message || "Failed to generate optimized resume. Please try again.");
    }
  };

  const getActiveResumeData = () => {
    if (!activeOptimizedResume) return null;
    if (activeTab === 'ats') return activeOptimizedResume.atsOptimized;
    if (activeTab === 'recruiter') return activeOptimizedResume.recruiterOptimized;
    return activeOptimizedResume.balancedOptimized;
  };

  const currentResume = getActiveResumeData();

  // Mode validation flag
  const isModeB = activeJobDescription && activeMatchResult;

  // Manual fallback simulation trigger for local sandbox testing
  const handleLocalDemoPreload = async () => {
    handleGenerate();
  };

  // Plain-text Copy Handler
  const handleCopyResumeToClipboard = (bypassWarning = false) => {
    console.log("Plaintext export clicked");
    if (!currentResume || !resume) {
      console.error("Copy failed: Resume data source is empty.");
      return;
    }
    
    try {
      console.log("Running proxy quality validation for Plaintext export...");
      const dummyDOCX = buildDOCXHtmlContent();
      const validation = runExportValidation(dummyDOCX, 'DOCX');

      const integrityFailures = validation.success ? [] : [validation.error].filter(Boolean);
      const reason = validation.success ? "None" : validation.error;
      console.log("Export requested");
      console.log("Integrity failures:", integrityFailures);
      console.log("Export blocked reason:", reason);

      if (!validation.success && !bypassWarning) {
        setPendingExportType('plaintext');
        setPendingExportError(validation.error);
        setShowWarningModal(true);
        return;
      }

      let textOutput = `${resume.name || ''}\n`;
      if (resume.location) {
        textOutput += `${resume.location}\n`;
      }
      if (resume.email) {
        textOutput += `${resume.email}\n`;
      }
      if (resume.phone) {
        textOutput += `${resume.phone}\n`;
      }
      const githubVal = resume.github || resume.githubUrl;
      if (githubVal) {
        textOutput += `${githubVal}\n`;
      }
      if (resume.linkedin) {
        textOutput += `${resume.linkedin}\n`;
      }
      if (resume.portfolio) {
        textOutput += `${resume.portfolio}\n`;
      }
      textOutput += `\n`;
      textOutput += `PROFESSIONAL SUMMARY\n${currentResume.professionalSummary || ''}\n\n`;
      
      textOutput += `SKILLS\n`;
      (currentResume.skillsSection || []).forEach(cat => {
        if (cat) {
          textOutput += `- ${cat.category || 'General'}: ${(cat.skills || []).join(', ')}\n`;
        }
      });
      textOutput += `\n`;

      textOutput += `PROFESSIONAL EXPERIENCE\n`;
      (currentResume.experienceSection || []).forEach(exp => {
        if (exp) {
          textOutput += `${exp.title || ''} - ${exp.company || ''} (${exp.duration || ''})\n`;
          (exp.bullets || []).forEach(b => {
            textOutput += `• ${b}\n`;
          });
          textOutput += `\n`;
        }
      });

      if (currentResume.practicalExperienceSection && currentResume.practicalExperienceSection.length > 0) {
        textOutput += `PRACTICAL & HANDS-ON EXPERIENCE\n`;
        currentResume.practicalExperienceSection.forEach(prac => {
          if (prac) {
            textOutput += `${prac.title || ''} - ${prac.type || "Practical Experience"} (${prac.duration || ''})\n`;
            if (prac.bullets) {
              (prac.bullets || []).forEach(b => {
                textOutput += `• ${b}\n`;
              });
            }
            textOutput += `\n`;
          }
        });
      }

      textOutput += `PROJECTS\n`;
      (currentResume.projectsSection || []).forEach(proj => {
        if (proj) {
          textOutput += `${proj.name || ''} - ${proj.description || ''}\n`;
          (proj.bullets || []).forEach(b => {
            textOutput += `• ${b}\n`;
          });
          textOutput += `\n`;
        }
      });

      if (currentResume.educationSection && currentResume.educationSection.length > 0) {
        textOutput += `EDUCATION\n`;
        currentResume.educationSection.forEach(edu => {
          textOutput += `- ${edu || ''}\n`;
        });
        textOutput += `\n`;
      }

      if (currentResume.certificationsSection && currentResume.certificationsSection.length > 0) {
        textOutput += `CERTIFICATIONS\n`;
        currentResume.certificationsSection.forEach(cert => {
          if (cert) {
            const name = typeof cert === 'string' ? cert : cert.name;
            textOutput += `- ${name || ''}\n`;
          }
        });
        textOutput += `\n`;
      }

      console.log("Assembled plain text content length:", textOutput.length);
      
      // Attempt modern clipboard API first
      navigator.clipboard.writeText(textOutput)
        .then(() => {
          console.log("Plaintext copied using modern clipboard API");
          setCopiedText(true);
          setTimeout(() => setCopiedText(false), 2000);
        })
        .catch((err) => {
          console.warn("Modern clipboard write failed. Invoking sandbox fallback copy:", err);
          fallbackCopyText(textOutput);
        });
    } catch (err: any) {
      console.error("Error formatting plaintext resume for copy:", err, err.stack);
      setActiveExportError(`Format failed: ${err.message || err}`);
    }
  };

  const fallbackCopyText = (text: string) => {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.top = "0";
      textarea.style.left = "0";
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (success) {
        console.log("Plaintext copied using legacy textarea copy command in sandbox");
        setCopiedText(true);
        setTimeout(() => setCopiedText(false), 2000);
      } else {
        throw new Error("execCommand('copy') returned false");
      }
    } catch (fallbackErr: any) {
      console.error("Iframe clipboard permission/fallback failure:", fallbackErr, fallbackErr.stack);
      setActiveExportError("Clipboard write restricted by browser sandbox.");
    }
  };

  // State for active export error reporting
  const [activeExportError, setActiveExportError] = useState<string | null>(null);
  const [exportReport, setExportReport] = useState<{
    format: 'DOCX' | 'PDF' | null;
    success: boolean;
    error: string | null;
    tests: {
      name: boolean;
      skills: boolean;
      experience: boolean;
      projects: boolean;
      education: boolean;
      unresolvedTags: boolean;
      contentSync: boolean;
      integrityAudit: boolean;
    };
    snapshot: {
      charCount: number;
      wordCount: number;
      skillsCount: number;
      experienceCount: number;
      projectsCount: number;
      educationCount: number;
    } | null;
  } | null>(null);

  // Dynamic Word Document (.doc HTML) Compiler
  const buildDOCXHtmlContent = () => {
    if (!currentResume || !resume) return '';

    const docName = resume.name || "Candidate";
    const docEmail = resume.email || "";
    const docPhone = resume.phone || "";
    const docLocation = resume.location || "";
    const docGithub = resume.github || resume.githubUrl || "";
    const docLinkedin = resume.linkedin || "";
    const docPortfolio = resume.portfolio || "";
    const docSummary = currentResume.professionalSummary || "";

    // 1. Filter out empty categories
    const validSkillsSection = (currentResume.skillsSection || [])
      .filter(cat => cat.category && cat.skills && cat.skills.filter(Boolean).length > 0);

    const skillsRows = validSkillsSection.map(cat => `
      <tr>
        <td style="width:30%; font-weight:bold; padding:4px 0; font-size:10pt; text-transform:uppercase;">${cat.category || ""}</td>
        <td style="width:70%; padding:4px 0; font-size:10pt;">${(cat.skills || []).filter(Boolean).join(', ')}</td>
      </tr>
    `).join('');

    // 2. Filter out empty experience
    const validExperienceSection = (currentResume.experienceSection || [])
      .filter(exp => exp.company?.trim() || exp.title?.trim() || (exp.bullets && exp.bullets.filter(Boolean).length > 0));

    const experienceBlocks = validExperienceSection.map(exp => {
      const bulletsHtml = (exp.bullets || []).filter(b => b && b.trim() !== '').map(b => `<li>${b}</li>`).join('');
      return `
        <div style="margin-bottom: 12pt;">
          <div>
            <span class="job-title">${exp.title || ""}</span>
            <span class="right">${exp.duration || ""}</span>
          </div>
          <div style="margin-bottom: 4pt;">
            <span class="company">${exp.company || ""}</span>
          </div>
          <div class="clear"></div>
          <ul>
            ${bulletsHtml}
          </ul>
        </div>
      `;
    }).join('');

    // 2.5. Filter out empty practical experience
    const validPracticalSection = (currentResume.practicalExperienceSection || [])
      .filter(prac => prac.title?.trim() || (prac.bullets && prac.bullets.filter(Boolean).length > 0));

    const practicalBlocks = validPracticalSection.map(prac => {
      const bulletsHtml = (prac.bullets || []).filter(b => b && b.trim() !== '').map(b => `<li>${b}</li>`).join('');
      return `
        <div style="margin-bottom: 12pt;">
          <div>
            <span class="job-title">${prac.title || ""}</span>
            <span class="right">${prac.duration || ""}</span>
          </div>
          <div style="margin-bottom: 4pt;">
            <span class="company" style="font-weight: 600; color: #4a5568;">${prac.type || "Practical Experience"}</span>
          </div>
          <div class="clear"></div>
          <ul>
            ${bulletsHtml}
          </ul>
        </div>
      `;
    }).join('');

    // 3. Filter out empty projects
    const validProjectsSection = (currentResume.projectsSection || [])
      .filter(proj => proj.name?.trim() || proj.description?.trim() || (proj.bullets && proj.bullets.filter(Boolean).length > 0));

    const projectBlocks = validProjectsSection.map(proj => {
      const bulletsHtml = (proj.bullets || []).filter(b => b && b.trim() !== '').map(b => `<li>${b}</li>`).join('');
      return `
        <div class="project-row">
          <div>
            <span class="project-name">${proj.name || ""}</span>
          </div>
          <div class="project-desc">${proj.description || ""}</div>
          <ul>
            ${bulletsHtml}
          </ul>
        </div>
      `;
    }).join('');

    let summaryBlock = '';
    if (docSummary && docSummary.trim() !== '') {
      summaryBlock = `
        <h2>Professional Summary</h2>
        <p>${docSummary}</p>
      `;
    }

    let skillsBlock = '';
    if (skillsRows && skillsRows.trim() !== '') {
      skillsBlock = `
        <h2>Core Skills & Competencies</h2>
        <table style="width:100%; border:none; margin-bottom:12pt;">
          ${skillsRows}
        </table>
      `;
    }

    let experienceSectionBlock = '';
    if (experienceBlocks && experienceBlocks.trim() !== '') {
      experienceSectionBlock = `
        <h2>Professional Experience</h2>
        ${experienceBlocks}
      `;
    }

    let practicalExperienceSectionBlock = '';
    if (practicalBlocks && practicalBlocks.trim() !== '') {
      practicalExperienceSectionBlock = `
        <h2>Practical Experience</h2>
        ${practicalBlocks}
      `;
    }

    let projectsSectionBlock = '';
    if (projectBlocks && projectBlocks.trim() !== '') {
      projectsSectionBlock = `
        <h2>Key Projects</h2>
        ${projectBlocks}
      `;
    }

    let educationBlocks = '';
    const validEducation = (currentResume.educationSection || []).filter(edu => edu && edu.trim() !== '');
    if (validEducation.length > 0) {
      educationBlocks = `<h2>Education</h2>` + validEducation.map(edu => `
        <div class="school-row">
          <div>${edu}</div>
        </div>
      `).join('');
    }

    let certificationsBlocks = '';
    const validCerts = (currentResume.certificationsSection || []).filter(cert => {
      const name = typeof cert === 'string' ? cert : cert?.name;
      return name && name.trim() !== '';
    });
    if (validCerts.length > 0) {
      const certHtmlItems = validCerts.map(cert => {
        const name = typeof cert === 'string' ? cert : cert.name;
        return `• ${name}`;
      }).join('<br/>');
      certificationsBlocks = `<h2>Certifications</h2><p style="font-size: 9.5pt; line-height: 1.4;">${certHtmlItems}</p>`;
    }

    return `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>${docName} - Resume</title>
        <style>
          body {
            font-family: 'Calibri', 'Arial', sans-serif;
            font-size: 11pt;
            line-height: 1.25;
            color: #333333;
            margin: 1in;
          }
          h1 {
            font-size: 20pt;
            text-align: center;
            text-transform: uppercase;
            font-weight: bold;
            margin-bottom: 2pt;
          }
          .sub {
            text-align: center;
            font-size: 9.5pt;
            color: #555555;
            margin-bottom: 20pt;
            border-bottom: 1.5pt solid #cccccc;
            padding-bottom: 8pt;
          }
          h2 {
            font-size: 11.5pt;
            text-transform: uppercase;
            font-weight: bold;
            color: #1a365d;
            border-bottom: 1pt solid #1a365d;
            padding-bottom: 2pt;
            margin-top: 18pt;
            margin-bottom: 8pt;
          }
          .bold { font-weight: bold; }
          .right { float: right; font-weight: bold; }
          .clear { clear: both; }
          ul {
            margin-top: 2pt;
            margin-bottom: 6pt;
            padding-left: 20pt;
          }
          li {
            margin-bottom: 3.5pt;
          }
          .job-title { font-weight: bold; font-size: 11pt; }
          .company { font-weight: bold; color: #4a5568; }
          .project-row { margin-bottom: 12pt; }
          .project-name { font-weight: bold; font-size: 11pt; }
          .project-desc { font-style: italic; color: #4a5568; margin-bottom: 2pt; }
          .school-row { margin-bottom: 8pt; }
        </style>
      </head>
      <body>
        <h1>${docName}</h1>
        <div class="sub">
          ${[
            docLocation,
            docEmail,
            docPhone,
            docGithub,
            docLinkedin,
            docPortfolio
          ].filter(Boolean).join(' &nbsp;|&nbsp; ')}
        </div>

        ${summaryBlock}

        ${skillsBlock}

        ${experienceSectionBlock}

        ${practicalExperienceSectionBlock}

        ${projectsSectionBlock}

        ${educationBlocks}

        ${certificationsBlocks}
      </body>
      </html>
    `;
  };

  // Dynamic PDF Webpage Layout Compiler
  const buildPDFHtmlContent = () => {
    if (!currentResume || !resume) return '';

    const pdfName = resume.name || "Candidate";
    const pdfEmail = resume.email || "";
    const pdfPhone = resume.phone || "";
    const pdfLocation = resume.location || "";
    const pdfGithub = resume.github || resume.githubUrl || "";
    const pdfLinkedin = resume.linkedin || "";
    const pdfPortfolio = resume.portfolio || "";
    const pdfSummary = currentResume.professionalSummary || "";

    const isRecruiter = activeTab === 'recruiter';
    
    // Sizing and Spacing Optimization for One-Page Recruiter Layouts
    const bodyPadding = isRecruiter ? "14px 20px" : "24px 30px";
    const bodyLineHeight = isRecruiter ? "1.22" : "1.35";
    const headerMargin = isRecruiter ? "6px" : "14px";
    const sectionMargin = isRecruiter ? "7px" : "14px";
    const h2Margin = isRecruiter ? "4px" : "8px";
    const pMargin = isRecruiter ? "3px" : "6px";
    const liMargin = isRecruiter ? "1.5px" : "3px";
    const expMargin = isRecruiter ? "6px" : "10px";
    const skillsGap = isRecruiter ? "6px" : "10px";
    const skillPadding = isRecruiter ? "4px 8px" : "6px 12px";

    // 1. Filter out empty categories
    const validSkillsSection = (currentResume.skillsSection || [])
      .filter(cat => cat.category && cat.skills && cat.skills.filter(Boolean).length > 0);

    const pdfSkillsBlocks = validSkillsSection.map(cat => `
      <div class="skill-cat">
        <div class="skill-cat-title">${cat.category || ""}</div>
        <div class="skill-list">${(cat.skills || []).filter(Boolean).join(', ')}</div>
      </div>
    `).join('');

    // 2. Filter out empty experiences
    const validExperienceSection = (currentResume.experienceSection || [])
      .filter(exp => exp.company?.trim() || exp.title?.trim() || (exp.bullets && exp.bullets.filter(Boolean).length > 0));

    const pdfExperienceBlocks = validExperienceSection.map(exp => {
      const bulletsHtml = (exp.bullets || []).filter(Boolean).map(b => `<li>${b}</li>`).join('');
      return `
        <div class="experience-item">
          <div class="experience-header">
            <span class="job-title">${exp.title || ""}</span>
            <span class="duration">${exp.duration || ""}</span>
          </div>
          <div style="font-size: 11px; font-weight:600; color:#475569; margin-bottom:2px;">${exp.company || ""}</div>
          <ul>
            ${bulletsHtml}
          </ul>
        </div>
      `;
    }).join('');

    // 2.5. Filter out empty practical experiences
    const validPracticalSection = (currentResume.practicalExperienceSection || [])
      .filter(prac => prac.title?.trim() || (prac.bullets && prac.bullets.filter(Boolean).length > 0));

    const pdfPracticalBlocks = validPracticalSection.map(prac => {
      const bulletsHtml = (prac.bullets || []).filter(Boolean).map(b => `<li>${b}</li>`).join('');
      return `
        <div class="experience-item">
          <div class="experience-header">
            <span class="job-title">${prac.title || ""}</span>
            <span class="duration">${prac.duration || ""}</span>
          </div>
          <div style="font-size: 11px; font-weight:600; color:#475569; margin-bottom:2px;">${prac.type || "Practical Experience"}</div>
          <ul>
            ${bulletsHtml}
          </ul>
        </div>
      `;
    }).join('');

    // 3. Filter out empty projects
    const validProjectsSection = (currentResume.projectsSection || [])
      .filter(proj => proj.name?.trim() || proj.description?.trim() || (proj.bullets && proj.bullets.filter(Boolean).length > 0));

    const pdfProjectBlocks = validProjectsSection.map(proj => {
      const bulletsHtml = (proj.bullets || []).filter(Boolean).map(b => `<li>${b}</li>`).join('');
      return `
        <div class="experience-item">
          <div class="experience-header">
            <span class="job-title">${proj.name || ""}</span>
          </div>
          <div style="font-size: 10.5px; font-style:italic; color:#475569; margin-bottom:2px;">${proj.description || ""}</div>
          <ul>
            ${bulletsHtml}
          </ul>
        </div>
      `;
    }).join('');

    let pdfSummarySection = '';
    if (pdfSummary && pdfSummary.trim() !== '') {
      pdfSummarySection = `
        <section>
          <h2>Professional Summary</h2>
          <p>${pdfSummary}</p>
        </section>
      `;
    }

    let pdfSkillsSection = '';
    if (pdfSkillsBlocks && pdfSkillsBlocks.trim() !== '') {
      pdfSkillsSection = `
        <section>
          <h2>Skills & Competencies</h2>
          <div class="skills-grid">
            ${pdfSkillsBlocks}
          </div>
        </section>
      `;
    }

    let pdfExperienceSection = '';
    if (pdfExperienceBlocks && pdfExperienceBlocks.trim() !== '') {
      pdfExperienceSection = `
        <section>
          <h2>Professional Experience</h2>
          ${pdfExperienceBlocks}
        </section>
      `;
    }

    let pdfPracticalSection = '';
    if (pdfPracticalBlocks && pdfPracticalBlocks.trim() !== '') {
      pdfPracticalSection = `
        <section>
          <h2>Practical Experience</h2>
          ${pdfPracticalBlocks}
        </section>
      `;
    }

    let pdfProjectSection = '';
    if (pdfProjectBlocks && pdfProjectBlocks.trim() !== '') {
      pdfProjectSection = `
        <section>
          <h2>Key Projects</h2>
          ${pdfProjectBlocks}
        </section>
      `;
    }

    let pdfEducationBlock = '';
    const validEducationList = (currentResume.educationSection || []).filter(edu => edu && edu.trim() !== '');
    if (validEducationList.length > 0) {
      pdfEducationBlock = `
        <section>
          <h2>Education</h2>
          ${validEducationList.map(edu => `
            <p style="font-size: 11px; font-weight:600; margin-bottom:2px; color: #334155;">• ${edu}</p>
          `).join('')}
        </section>
      `;
    }

    let pdfCertificationsBlock = '';
    const validCertificationsList = (currentResume.certificationsSection || []).filter(cert => {
      const name = typeof cert === 'string' ? cert : cert?.name;
      return name && name.trim() !== '';
    });
    if (validCertificationsList.length > 0) {
      pdfCertificationsBlock = `
        <section>
          <h2>Certifications</h2>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${validCertificationsList.map(cert => {
              const name = typeof cert === 'string' ? cert : cert.name;
              return `<span class="badge">${name}</span>`;
            }).join('')}
          </div>
        </section>
      `;
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${pdfName} - Professional Print Resume</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          body {
            font-family: 'Inter', sans-serif;
            color: #1e293b;
            line-height: ${bodyLineHeight};
            margin: 0;
            padding: ${bodyPadding};
            background: #ffffff;
          }
          .resume-container {
            max-w: 800px;
            margin: 0 auto;
          }
          header {
            text-align: center;
            border-bottom: 1.5px solid #cbd5e1;
            padding-bottom: 8px;
            margin-bottom: ${headerMargin};
          }
          h1 {
            font-size: 21px;
            font-weight: 700;
            color: #0f172a;
            margin: 0 0 3px 0;
            letter-spacing: -0.025em;
          }
          .contact-info {
            font-size: 11.5px;
            color: #64748b;
          }
          .contact-info span {
            margin: 0 8px;
          }
          section {
            margin-bottom: ${sectionMargin};
          }
          h2 {
            font-size: 10.5px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.07em;
            color: #1e3a8a;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 3px;
            margin: 0 0 ${h2Margin} 0;
          }
          p {
            font-size: 11px;
            color: #334155;
            margin: 0 0 ${pMargin} 0;
            line-height: ${bodyLineHeight};
          }
          .skills-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: ${skillsGap};
          }
          .skill-cat {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 4px;
            padding: ${skillPadding};
          }
          .skill-cat-title {
            font-size: 9px;
            font-weight: 750;
            text-transform: uppercase;
            color: #2563eb;
            margin-bottom: 2px;
            letter-spacing: 0.05em;
          }
          .skill-list {
            font-size: 11px;
            color: #334155;
            line-height: ${bodyLineHeight};
          }
          .experience-item {
            margin-bottom: ${expMargin};
          }
          .experience-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            margin-bottom: 1px;
          }
          .job-title {
            font-size: 12px;
            font-weight: 700;
            color: #0f172a;
          }
          .company-name {
            font-size: 11px;
            font-weight: 600;
            color: #475569;
          }
          .duration {
            font-size: 10px;
            font-weight: 600;
            color: #64748b;
          }
          ul {
            margin: 0;
            padding-left: 14px;
          }
          li {
            font-size: 11px;
            color: #334155;
            margin-bottom: ${liMargin};
            line-height: ${bodyLineHeight};
          }
          .badge {
            font-size: 10px;
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            padding: 3px 6px;
            border-radius: 4px;
            color: #334155;
            font-weight: 550;
            margin-bottom: 3px;
          }
          @media print {
            body {
              padding: 0;
              font-size: 10.5px;
            }
            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body onload="window.print();">
        <div class="no-print" style="background:#f1f5f9; border:1px solid #cbd5e1; padding:12px; border-radius:8px; margin-bottom:24px; text-align:center; font-family:sans-serif; font-size:13px;">
          <p style="margin:0 0 8px 0; font-weight:bold; color:#0f172a;">Print-Ready Layout Downloaded Successfully!</p>
          <button onclick="window.print();" style="background:#2563eb; color:#ffffff; border:none; padding:6px 16px; border-radius:6px; font-weight:600; cursor:pointer;">OpenFile & Save as PDF Now</button>
        </div>

        <div class="resume-container">
          <header>
            <h1>${pdfName}</h1>
            <div class="contact-info">
              ${[
                pdfLocation ? `<span>${pdfLocation}</span>` : '',
                pdfEmail ? `<span>${pdfEmail}</span>` : '',
                pdfPhone ? `<span>${pdfPhone}</span>` : '',
                pdfGithub ? `<span>${pdfGithub}</span>` : '',
                pdfLinkedin ? `<span>${pdfLinkedin}</span>` : '',
                pdfPortfolio ? `<span>${pdfPortfolio}</span>` : ''
              ].filter(Boolean).join('|')}
            </div>
          </header>

          ${pdfSummarySection}

          ${pdfSkillsSection}

          ${pdfExperienceSection}

          ${pdfPracticalSection}

          ${pdfProjectSection}

          ${pdfEducationBlock}
          ${pdfCertificationsBlock}
        </div>
      </body>
      </html>
    `;
  };

  // Real-Time Resume Integrity Audit Engine (No-Fabrication Policy Enforcer)
  interface IntegrityReport {
    success: boolean;
    violations: string[];
    certificationsVerified: { name: string; traceable: boolean; source: string; evidenceTrace?: string }[];
    projectsVerified: { name: string; traceable: boolean; source: string; evidenceTrace?: string }[];
    experienceVerified: { company: string; title: string; traceable: boolean; source: string }[];
    datesVerified: { company: string; duration: string; traceable: boolean }[];
    skillsVerified?: { name: string; category: 'explicit' | 'derived' | 'unverified'; traceable: boolean; source?: string }[];
    explicitSkillsCount?: number;
    derivedSkillsCount?: number;
    projectBulletsCount?: number;
    experienceBulletsCount?: number;
  }

  const generateIntegrityReport = (res: any, opt: any): IntegrityReport => {
    const report: IntegrityReport = {
      success: true,
      violations: [],
      certificationsVerified: [],
      projectsVerified: [],
      experienceVerified: [],
      datesVerified: [],
      skillsVerified: [],
      explicitSkillsCount: 0,
      derivedSkillsCount: 0,
      projectBulletsCount: 0,
      experienceBulletsCount: 0
    };

    if (!res || !opt) {
      report.success = false;
      return report;
    }

    // Calculate project and experience bullets counts for diagnostics
    let projBullets = 0;
    if (opt.projectsSection && Array.isArray(opt.projectsSection)) {
      opt.projectsSection.forEach((p: any) => {
        if (p.bullets && Array.isArray(p.bullets)) {
          projBullets += p.bullets.filter(Boolean).length;
        }
      });
    }

    let expBullets = 0;
    if (opt.experienceSection && Array.isArray(opt.experienceSection)) {
      opt.experienceSection.forEach((e: any) => {
        if (e.bullets && Array.isArray(e.bullets)) {
          expBullets += e.bullets.filter(Boolean).length;
        }
      });
    }
    if (opt.practicalExperienceSection && Array.isArray(opt.practicalExperienceSection)) {
      opt.practicalExperienceSection.forEach((p: any) => {
        if (p.bullets && Array.isArray(p.bullets)) {
          expBullets += p.bullets.filter(Boolean).length;
        }
      });
    }

    report.projectBulletsCount = projBullets;
    report.experienceBulletsCount = expBullets;

    const baselineExperienceText = (res.experience || []).join(" ").toLowerCase();
    const baselineProjectsText = (res.projects || []).join(" ").toLowerCase();
    const baselineSkillsText = (res.skills || []).join(" ").toLowerCase();
    const baselineCertsText = (res.certifications || []).join(" ").toLowerCase();
    const baselineEduText = (res.education || []).join(" ").toLowerCase();
    const allBaselineText = `${baselineExperienceText} ${baselineProjectsText} ${baselineSkillsText} ${baselineCertsText} ${baselineEduText}`.trim().toLowerCase();

    // 1. Verify Certifications: strictly no fabrication, no incomplete recommendations/todo actions
    if (opt.certificationsSection && opt.certificationsSection.length > 0) {
      opt.certificationsSection.forEach((cert: any) => {
        const isObj = typeof cert === 'object' && cert !== null;
        const certName = isObj ? cert.name : cert;
        const certTrace = isObj ? cert.evidenceTrace : undefined;

        let traceable = false;
        let source = "Not Found / Fabrication Warning";

        const lowerName = certName.toLowerCase().trim();
        const hasWarningVerb = lowerName.startsWith("complete ") || 
                               lowerName.startsWith("study ") || 
                               lowerName.startsWith("get ") || 
                               lowerName.startsWith("obtain ") ||
                               lowerName.startsWith("prepare ") ||
                               lowerName.startsWith("should ") ||
                               lowerName.startsWith("learn ") ||
                               lowerName.includes("certification recommendation") ||
                               lowerName.includes("highly recommended");

        if (hasWarningVerb) {
          traceable = false;
          source = "Rejected (Incomplete action recommendation rather than verified earned credential)";
          report.violations.push(`Fabricated Certification Warning: "${certName}" is an action item, which violates our No-Fabrication policies.`);
        } else {
          // Compare with candidate's original cert list
          if (res.certifications && res.certifications.length > 0) {
            const matchedOrig = res.certifications.find((orig: string) => {
              const origClean = orig.toLowerCase().replace(/[^a-z0-9]/g, "");
              const certClean = certName.toLowerCase().replace(/[^a-z0-9]/g, "");
              return origClean.includes(certClean) || certClean.includes(origClean);
            });
            if (matchedOrig) {
              traceable = true;
              source = `Original Certifications (${matchedOrig})`;
            }
          }

          // Fallback verify raw text
          if (!traceable) {
            if (baselineExperienceText.includes(lowerName)) {
              traceable = true;
              source = "Original Work Experience Text";
            } else if (baselineProjectsText.includes(lowerName)) {
              traceable = true;
              source = "Original Projects Text";
            } else if (baselineSkillsText.includes(lowerName)) {
              traceable = true;
              source = "Baseline Skills Profile";
            } else if (baselineEduText.includes(lowerName)) {
              traceable = true;
              source = "Original Education Records";
            }
          }

          if (!traceable) {
            report.violations.push(`Certification Fabrication: Cert "${certName}" cannot be traced back to any raw resume facts.`);
          }
        }

        report.certificationsVerified.push({
          name: certName,
          traceable,
          source,
          evidenceTrace: certTrace
        });
      });
    }

    // 2. Verify Key Projects (no brand new fabricated projects allowed)
    if (opt.projectsSection && opt.projectsSection.length > 0) {
      opt.projectsSection.forEach((proj: any) => {
        let traceable = false;
        let source = "Not Found / Fabrication Warning";

        const projNameClean = proj.name.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
        const words = projNameClean.split(/\s+/).filter((w: string) => w.length > 3);

        if (res.projects && res.projects.length > 0) {
          const matchedOrig = res.projects.find((orig: string) => {
            const origLow = orig.toLowerCase();
            return origLow.includes(proj.name.toLowerCase()) || words.some((w: string) => origLow.includes(w));
          });
          if (matchedOrig) {
            traceable = true;
            source = `Original Projects Grid (${matchedOrig.substring(0, 45)}...)`;
          }
        }

        if (!traceable && res.experience && res.experience.length > 0) {
          const matchedOrigExp = res.experience.find((orig: string) => {
            const origLow = orig.toLowerCase();
            return origLow.includes(proj.name.toLowerCase()) || words.some((w: string) => origLow.includes(w));
          });
          if (matchedOrigExp) {
            traceable = true;
            source = `Original Work Experience Bullet (${matchedOrigExp.substring(0, 45)}...)`;
          }
        }

        if (!traceable) {
          report.violations.push(`Project Fabrication: Key Project "${proj.name}" is not traceable to any raw resume records.`);
        }

        report.projectsVerified.push({
          name: proj.name,
          traceable,
          source,
          evidenceTrace: proj.evidenceTrace
        });
      });
    }

    // 3. Verify Experience
    if (opt.experienceSection && opt.experienceSection.length > 0) {
      opt.experienceSection.forEach((exp: any) => {
        let traceable = false;
        let source = "Not Found / Fabrication Warning";

        if (res.experience && res.experience.length > 0) {
          const matchedOrig = res.experience.find((orig: string) => {
            const origLow = orig.toLowerCase();
            return origLow.includes(exp.company.toLowerCase()) || 
                   exp.company.toLowerCase().includes(origLow) ||
                   exp.title.toLowerCase().split(/\s+/).some((w: string) => w.length > 3 && origLow.includes(w));
          });
          if (matchedOrig) {
            traceable = true;
            source = `Original Work History Element (${matchedOrig.substring(0, 45)}...)`;
          }
        }

        if (!traceable) {
          report.violations.push(`Experience Fabrication: Work record with company "${exp.company}" is not verifiable on initial resume record.`);
        }

        report.experienceVerified.push({
          company: exp.company,
          title: exp.title,
          traceable,
          source
        });

        // 4. Verify Durations/Dates
        let dateTraceable = false;
        if (res.experience && res.experience.length > 0) {
          const cleanDur = exp.duration.toLowerCase();
          const matchedDate = res.experience.find((orig: string) => {
            return orig.toLowerCase().includes(cleanDur);
          });
          if (matchedDate) {
            dateTraceable = true;
          }
        }

        if (!dateTraceable && exp.duration) {
          const digitMatches = exp.duration.match(/\d{4}/g);
          if (digitMatches && digitMatches.every((y: string) => allBaselineText.includes(y))) {
            dateTraceable = true;
          }
        }

        if (!dateTraceable) {
          report.violations.push(`Timeline Fabrication: Dates "${exp.duration}" for ${exp.company} cannot be traced back to candidate timeline.`);
        }

        report.datesVerified.push({
          company: exp.company,
          duration: exp.duration,
          traceable: dateTraceable
        });
      });
    }

    // 3.5. Verify Practical Experience (no physical employer required, no fabrication flags, only trace to facts)
    if (opt.practicalExperienceSection && opt.practicalExperienceSection.length > 0) {
      opt.practicalExperienceSection.forEach((prac: any) => {
        const titleClean = (prac.title || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        const words = titleClean.split(/\s+/).filter((w: string) => w.length > 3);
        const traceable = words.length > 0 && (words.some((w: string) => allBaselineText.includes(w)) || allBaselineText.includes(titleClean));
        // No fabrication violation checks are performed here as per:
        // "Do not flag practical experience as fabrication. Only flag fabricated employers."
      });
    }

    // 5. Verify Skills Sections (strictly traceable, no ungrounded skills)
    const normalizeAndExpandSkill = (skillName: string): string[] => {
      const normalizedSkill = skillName.toLowerCase().trim();
      const list: string[] = [normalizedSkill];

      // Cleaned version (alphanumeric and spaces)
      const cleanSkill = normalizedSkill.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
      if (cleanSkill !== normalizedSkill && cleanSkill.length > 2) {
        list.push(cleanSkill);
      }

      const semanticGroups: string[][] = [
        [
          "windows task scheduler / cron job concepts",
          "cron scheduling",
          "cron jobs",
          "task scheduling",
          "cron schedulers",
          "task scheduler",
          "cron job",
          "cron job concepts",
          "windows task scheduler",
          "cron",
          "scheduling"
        ],
        [
          "git & github",
          "git",
          "github",
          "version control",
          "git/github",
          "gitlab"
        ],
        [
          "aws basics",
          "aws ec2",
          "cloud infrastructure fundamentals",
          "cloud infrastructure",
          "aws",
          "amazon web services",
          "ec2"
        ],
        [
          "ci/cd",
          "ci-cd",
          "continuous integration",
          "continuous deployment",
          "ci/cd pipeline",
          "github actions",
          "pipelines"
        ],
        [
          "log monitoring",
          "log monitoring systems",
          "logging and monitoring",
          "log analysis",
          "logs",
          "log",
          "monitoring"
        ],
        [
          "linux",
          "unix",
          "centos",
          "ubuntu",
          "redhat",
          "system administration",
          "administration",
          "system admin",
          "system-administration"
        ],
        [
          "sdlc",
          "stlc",
          "software development life cycle",
          "sdlc / stlc basics",
          "sdlc/stlc",
          "software development life cycle basics"
        ],
        [
          "debugging",
          "troubleshooting",
          "debugging and troubleshooting",
          "fixing bugs"
        ],
        [
          "network security",
          "network security basics",
          "security basics",
          "ssh",
          "security groups",
          "access control",
          "firewalls"
        ]
      ];

      for (const group of semanticGroups) {
        // Does this skill name match or belong to any member of this group?
        const isMember = group.some(member => {
          const mClean = member.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
          return cleanSkill === mClean || 
                 cleanSkill === member || 
                 normalizedSkill === member || 
                 normalizedSkill.includes(member) || 
                 member.includes(normalizedSkill);
        });

        if (isMember) {
          group.forEach(gMember => {
            if (!list.includes(gMember)) {
              list.push(gMember);
            }
            const gMemberClean = gMember.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
            if (!list.includes(gMemberClean)) {
              list.push(gMemberClean);
            }
          });
        }
      }

      return list;
    };

    const checkDerivedSkillMatch = (lowerSkill: string, projText: string): boolean => {
      const expandedSkillForms = normalizeAndExpandSkill(lowerSkill);

      // --- CUSTOM BASH SENSITIVE DERIVATION LOCK ---
      // Requirement 2: Do not infer Bash knowledge from Linux Fundamentals, Cron Jobs, Ubuntu Administration
      // Requirement 3: Only include Bash if explicitly demonstrated in project evidence (literally contains "bash")
      const isBashConcept = expandedSkillForms.some(f => f.includes("bash")) || lowerSkill.includes("bash");
      if (isBashConcept) {
        return projText.includes("bash");
      }
      // ----------------------------------------------

      // Check if any normalized/expanded skill form matches
      for (const form of expandedSkillForms) {
        if (projText.includes(form)) {
          return true;
        }
      }

      // 1. Log Monitoring (and variations)
      const isLogConcept = expandedSkillForms.some(f => f.includes("log") || f.includes("logging") || f.includes("monitor"));
      if (isLogConcept) {
        if (projText.includes("log") && (projText.includes("monitor") || projText.includes("systems") || projText.includes("system") || projText.includes("analysis"))) {
          return true;
        }
      }

      // 2. CI/CD (and variations)
      const isCiCd = expandedSkillForms.some(f => f.includes("ci/cd") || f.includes("ci-cd") || f.includes("continuous integration") || f.includes("pipeline"));
      if (isCiCd) {
        if (projText.includes("ci/cd") || projText.includes("ci-cd") || projText.includes("pipeline") || projText.includes("continuous integration") || projText.includes("github actions") || projText.includes("gitlab") || projText.includes("jenkins") || projText.includes("deploy")) {
          return true;
        }
      }

      // 3. Cloud Deployment (and variations)
      const isCloudDeploy = expandedSkillForms.some(f => f.includes("cloud deployment") || f.includes("deployment") || f.includes("cloud") || f.includes("aws"));
      if (isCloudDeploy) {
        if (projText.includes("deploy") || projText.includes("pipeline") || projText.includes("ci/cd") || projText.includes("cloud") || projText.includes("aws") || projText.includes("gcp") || projText.includes("azure") || projText.includes("docker") || projText.includes("kubernetes")) {
          return true;
        }
      }

      // 4. System Administration (and variations)
      const isSysAdmin = expandedSkillForms.some(f => f.includes("system administration") || f.includes("administration") || f.includes("system admin") || f.includes("linux"));
      if (isSysAdmin) {
        if (projText.includes("linux") || projText.includes("system") || projText.includes("administration") || projText.includes("admin") || projText.includes("sysadmin") || projText.includes("server") || projText.includes("ubuntu") || projText.includes("debian") || projText.includes("infrastructure")) {
          return true;
        }
      }

      // 5. Network Security Basics / Security (and variations)
      const isSecurityConcept = expandedSkillForms.some(f => f.includes("security") || f.includes("encryption") || f.includes("ssh") || f.includes("access control") || f.includes("firewall"));
      if (isSecurityConcept) {
        const hasProjectSecurityEvidence = 
          projText.includes("security group") || 
          projText.includes("ssh") || 
          projText.includes("access control") || 
          projText.includes("aws ec2") || 
          projText.includes("firewall") || 
          projText.includes("network security") ||
          projText.includes("subnet") ||
          projText.includes("port");
        if (hasProjectSecurityEvidence) {
          return true;
        }
      }

      // Fuzzy/keyword matching for general word overlap
      const stopwords = ["and", "or", "the", "with", "for", "system", "systems", "development", "developer", "practices", "core", "basics", "concepts"];
      for (const form of expandedSkillForms) {
        const skillWords = form.split(/[\s/\-,_]+/).filter(w => w.length > 2 && !stopwords.includes(w));
        if (skillWords.length > 0) {
          const matchedCount = skillWords.filter(w => projText.includes(w)).length;
          if (matchedCount === skillWords.length || (skillWords.length >= 2 && matchedCount >= skillWords.length * 0.7)) {
            return true;
          }
        }
      }

      return false;
    };

    // Assemble all traceable projects
    const verifiedProjectsRoster: { name: string; text: string }[] = [];

    // Check baseline projects in res.projects (which are always verified)
    if (res.projects && Array.isArray(res.projects)) {
      res.projects.forEach((proj: any) => {
        const textStr = typeof proj === 'string' ? proj : JSON.stringify(proj);
        let name = "Original Project";
        if (typeof proj === 'object' && proj !== null && proj.name) {
          name = proj.name;
        } else if (typeof proj === 'string') {
          name = proj.substring(0, 30);
        }
        verifiedProjectsRoster.push({
          name: name,
          text: textStr.toLowerCase()
        });
      });
    }

    // Now let's calculate and collect verified projects in opt.projectsSection
    if (opt.projectsSection && opt.projectsSection.length > 0) {
      opt.projectsSection.forEach((proj: any) => {
        let traceable = false;
        const projNameClean = proj.name.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
        const words = projNameClean.split(/\s+/).filter((w: string) => w.length > 3);

        if (res.projects && res.projects.length > 0) {
          const matchedOrig = res.projects.find((orig: string) => {
            const origLow = orig.toLowerCase();
            return origLow.includes(proj.name.toLowerCase()) || words.some((w: string) => origLow.includes(w));
          });
          if (matchedOrig) {
            traceable = true;
          }
        }

        if (!traceable && res.experience && res.experience.length > 0) {
          const matchedOrigExp = res.experience.find((orig: string) => {
            const origLow = orig.toLowerCase();
            return origLow.includes(proj.name.toLowerCase()) || words.some((w: string) => origLow.includes(w));
          });
          if (matchedOrigExp) {
            traceable = true;
          }
        }

        if (traceable) {
          const fullText = `${proj.name} ${proj.description || ''} ${(proj.bullets || []).join(' ')}`.toLowerCase();
          verifiedProjectsRoster.push({
            name: proj.name,
            text: fullText
          });
        }
      });
    }

    report.skillsVerified = [];
    let explicitCount = 0;
    let derivedCount = 0;

    const checkExplicitMatch = (skill: string): boolean => {
      const targetNormalizations = normalizeAndExpandSkill(skill);

      // We inspect all skills in the parsed resume (res.skills)
      const parsedBaselineNormalizations: string[] = [];
      const rawBaselineSkills = res.skills || [];
      rawBaselineSkills.forEach((s: string) => {
        parsedBaselineNormalizations.push(...normalizeAndExpandSkill(s));
      });

      // intersection check:
      const hasDirectIntersection = targetNormalizations.some(norm => 
        parsedBaselineNormalizations.includes(norm)
      );
      if (hasDirectIntersection) {
        return true;
      }

      // Also search individual words or the entire normalized string under baseline general text
      const allBaselineLower = allBaselineText.toLowerCase();
      const inBaseline = targetNormalizations.some(norm => {
        if (allBaselineLower.includes(norm)) return true;
        
        // Also check if words in norm exist
        const words = norm.split(/\s+/).filter(w => w.length > 3);
        if (words.length > 0 && words.every(w => allBaselineLower.includes(w))) {
          return true;
        }
        return false;
      });
      if (inBaseline) {
        return true;
      }

      return false;
    };

    if (opt.skillsSection && opt.skillsSection.length > 0) {
      opt.skillsSection.forEach((group: any) => {
        group.skills.forEach((skill: string) => {
          const lowerSkill = skill.toLowerCase().trim();
          
          // Validation Order:
          // 1. Explicit Skill (found directly in baseline resume skills, text or parts) -> PASS
          const isExplicit = checkExplicitMatch(skill);

          if (isExplicit) {
            explicitCount++;
            report.skillsVerified!.push({
              name: skill,
              category: 'explicit',
              traceable: true,
              source: 'Baseline Resume Record'
            });
          } else {
            // 2. Derived Skill with evidence (from verified projects) -> PASS
            let matchedProject: typeof verifiedProjectsRoster[0] | undefined;
            for (const proj of verifiedProjectsRoster) {
              if (checkDerivedSkillMatch(lowerSkill, proj.text)) {
                matchedProject = proj;
                break;
              }
            }

            if (matchedProject) {
              derivedCount++;
              report.skillsVerified!.push({
                name: skill,
                category: 'derived',
                traceable: true,
                source: `Derived from Project: ${matchedProject.name}`
              });
            } else {
              // 3. No evidence -> FAIL (Unverified)
              report.violations.push(`Skill Fabrication Warning: The skill "${skill}" cannot be traced to raw resume facts or verified projects.`);
              report.skillsVerified!.push({
                name: skill,
                category: 'unverified',
                traceable: false
              });
            }
          }
        });
      });
    }

    report.explicitSkillsCount = explicitCount;
    report.derivedSkillsCount = derivedCount;

    // 6. Verify Education Sections (strictly traceable, no ungrounded schools)
    if (opt.educationSection && opt.educationSection.length > 0) {
      opt.educationSection.forEach((edu: string) => {
        const lowerEdu = edu.toLowerCase().trim();
        const words = lowerEdu.replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(w => w.length > 4 && !["university", "college", "degree", "science", "bachelor", "master", "school"].includes(w));
        const traceable = (res.education || []).some((orig: string) => {
          const origLow = orig.toLowerCase();
          return origLow.includes(lowerEdu) || words.some(w => origLow.includes(w));
        });

        if (!traceable) {
          report.violations.push(`Education Fabrication Warning: The education credential "${edu}" is not traceable to original candidate education history.`);
        }
      });
    }

    // 7. Verify Achievements (Numeric Metrics & Accomplishments Fabrication Check)
    const rawNumbers = allBaselineText.match(/\b\d+(?:\.\d+)?%?\b|\$\d+[\d,kKmM]*/g) || [];
    const normalizedRawNums = rawNumbers.map((n: string) => n.replace(/[^a-zA-Z0-9$%]/g, "").toLowerCase());

    const checkBulletsForMetricFabrication = (bullets: string[], sectionName: string) => {
      bullets.forEach((bullet: string) => {
        const bulletNumbers = bullet.match(/\b\d+(?:\.\d+)?%?\b|\$\d+[\d,kKmM]*/g) || [];
        bulletNumbers.forEach((num: string) => {
          const normNum = num.replace(/[^a-zA-Z0-9$%]/g, "").toLowerCase();
          if (/^\d{4}$/.test(normNum)) {
            return; // allowed timeline dates/years
          }
          const isNumericGrounded = normalizedRawNums.some(rawNum => rawNum.includes(normNum) || normNum.includes(rawNum));
          if (!isNumericGrounded) {
             report.violations.push(`Metric Fabrication Warning inside ${sectionName}: Bullet "${bullet}" introduces ungrounded numeric metrics "${num}" missing from raw resume facts.`);
          }
        });
      });
    };

    if (opt.experienceSection) {
      opt.experienceSection.forEach((exp: any) => {
        if (exp.bullets) {
          checkBulletsForMetricFabrication(exp.bullets, `Experience [${exp.company}]`);
        }
      });
    }
    if (opt.projectsSection) {
      opt.projectsSection.forEach((proj: any) => {
        if (proj.bullets) {
          checkBulletsForMetricFabrication(proj.bullets, `Project [${proj.name}]`);
        }
      });
    }

    report.success = report.violations.length === 0;
    return report;
  };

  // Integrity Auditing & Content Synchronization Engine
  const runExportValidation = (htmlContent: string, format: 'DOCX' | 'PDF') => {
    if (!resume || !currentResume) {
      return {
        success: false,
        error: "Missing resume data structures",
        tests: { name: false, skills: false, experience: false, projects: false, education: false, unresolvedTags: false, contentSync: false, integrityAudit: false },
        snapshot: null
      };
    }

    const tests = {
      name: false,
      skills: false,
      experience: false,
      projects: false,
      education: false,
      unresolvedTags: false,
      contentSync: false,
      integrityAudit: false
    };

    // Run Critical Resume Integrity Check
    const integrity = generateIntegrityReport(parsedResume, currentResume);
    tests.integrityAudit = integrity.success;

    // 1. Unresolved template tags scan
    const unresolvedMarker = htmlContent.includes('${') || htmlContent.includes('\\${');
    tests.unresolvedTags = !unresolvedMarker;

    // 2. Name check
    const candidateName = resume.name || "";
    tests.name = htmlContent.toLowerCase().includes(candidateName.toLowerCase().trim());

    // 3. Skills render test
    let skillsPassed = true;
    let skillsCount = 0;
    if (currentResume.skillsSection && currentResume.skillsSection.length > 0) {
      currentResume.skillsSection.forEach(cat => {
        skillsCount += cat.skills.length;
        if (!htmlContent.toLowerCase().includes((cat.category || "").toLowerCase().trim())) {
          skillsPassed = false;
        }
        cat.skills.forEach(skill => {
          if (!htmlContent.toLowerCase().includes(skill.toLowerCase().trim())) {
            skillsPassed = false;
          }
        });
      });
    } else {
      skillsPassed = true;
    }
    tests.skills = skillsPassed;

    // 4. Experience render test
    let experiencePassed = true;
    let experienceCount = 0;
    if (currentResume.experienceSection && currentResume.experienceSection.length > 0) {
      experienceCount = currentResume.experienceSection.length;
      currentResume.experienceSection.forEach(exp => {
        if (!htmlContent.toLowerCase().includes((exp.company || "").toLowerCase().trim()) ||
            !htmlContent.toLowerCase().includes((exp.title || "").toLowerCase().trim())) {
          experiencePassed = false;
        }
        if (exp.bullets) {
          exp.bullets.forEach(b => {
            const subset = b.trim().substring(0, 15).toLowerCase().trim();
            if (subset && !htmlContent.toLowerCase().includes(subset)) {
              experiencePassed = false;
            }
          });
        }
      });
    }

    if (currentResume.practicalExperienceSection && currentResume.practicalExperienceSection.length > 0) {
      experienceCount += currentResume.practicalExperienceSection.length;
      currentResume.practicalExperienceSection.forEach(prac => {
        if (!htmlContent.toLowerCase().includes((prac.title || "").toLowerCase().trim())) {
          experiencePassed = false;
        }
        if (prac.bullets) {
          prac.bullets.forEach(b => {
            const subset = b.trim().substring(0, 15).toLowerCase().trim();
            if (subset && !htmlContent.toLowerCase().includes(subset)) {
              experiencePassed = false;
            }
          });
        }
      });
    }
    
    tests.experience = experiencePassed;

    // 5. Projects render test
    let projectsPassed = true;
    let projectsCount = 0;
    if (currentResume.projectsSection && currentResume.projectsSection.length > 0) {
      projectsCount = currentResume.projectsSection.length;
      currentResume.projectsSection.forEach(proj => {
        if (!htmlContent.toLowerCase().includes((proj.name || "").toLowerCase().trim())) {
          projectsPassed = false;
        }
        if (proj.bullets) {
          proj.bullets.forEach(b => {
            const subset = b.trim().substring(0, 15).toLowerCase().trim();
            if (subset && !htmlContent.toLowerCase().includes(subset)) {
              projectsPassed = false;
            }
          });
        }
      });
    } else {
      projectsPassed = true;
    }
    tests.projects = projectsPassed;

    // 6. Education render test
    let educationPassed = true;
    let educationCount = 0;
    if (currentResume.educationSection && currentResume.educationSection.length > 0) {
      educationCount = currentResume.educationSection.length;
      currentResume.educationSection.forEach(edu => {
        if (!htmlContent.toLowerCase().includes((edu || "").toLowerCase().trim())) {
          educationPassed = false;
        }
      });
    } else {
      educationPassed = true;
    }
    tests.education = educationPassed;

    // 7. UI rendering content vs Exported content synchronicity check
    const cleanHtml = htmlContent
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '') 
      .replace(/<[^>]+>/g, ' ') 
      .replace(/\s+/g, ' ') 
      .trim();

    let contentSyncPassed = true;
    if (resume.name && !cleanHtml.toLowerCase().includes(resume.name.toLowerCase().trim())) {
      contentSyncPassed = false;
    }
    if (currentResume.professionalSummary) {
      const summaryPrefix = currentResume.professionalSummary.substring(0, 20).toLowerCase().trim();
      if (!cleanHtml.toLowerCase().includes(summaryPrefix)) {
        contentSyncPassed = false;
      }
    }

    tests.contentSync = contentSyncPassed && tests.name && tests.skills && tests.experience && tests.projects && tests.education;

    const charCount = cleanHtml.length;
    const wordCount = cleanHtml.split(/\s+/).filter(Boolean).length;

    let success = true;
    let error: string | null = null;

    if (!tests.unresolvedTags) {
      success = false;
      error = "Unresolved template variable detected.";
    } else if (!integrity.success) {
      success = false;
      error = `Integrity Failure: ${integrity.violations[0]}`;
    } else if (!tests.contentSync) {
      success = false;
      error = "Export content validation mismatch.";
    }

    return {
      success,
      error,
      tests,
      snapshot: {
        charCount,
        wordCount,
        skillsCount,
        experienceCount,
        projectsCount,
        educationCount
      }
    };
  };

  // Real-time Export Health Sentinel Hook
  useEffect(() => {
    if (!currentResume || !resume) return;

    const docxHtml = buildDOCXHtmlContent();
    const result = runExportValidation(docxHtml, 'DOCX');

    setExportReport({
      format: 'DOCX',
      success: result.success,
      error: result.error,
      tests: result.tests,
      snapshot: result.snapshot
    });
  }, [currentResume, resume, activeTab]);

  // Word Document (.doc) Export Trigger Handlers
  const handleDownloadDOCX = (bypassWarning = false) => {
    console.log("DOC export clicked");
    if (!currentResume || !resume) {
      console.error("DOCX download failed: Resume data source is empty.");
      return;
    }

    try {
      console.log("Export source resume", currentResume);
      setActiveExportError(null);
      const htmlContent = buildDOCXHtmlContent();
      
      if (!htmlContent || htmlContent.trim().length === 0) {
        throw new Error("Generated DOCX content is empty.");
      }

      console.log("Running quality validation on DOCX content...");
      const validation = runExportValidation(htmlContent, 'DOCX');

      const integrityFailures = validation.success ? [] : [validation.error].filter(Boolean);
      const reason = validation.success ? "None" : validation.error;
      console.log("Export requested");
      console.log("Integrity failures:", integrityFailures);
      console.log("Export blocked reason:", reason);

      if (!validation.success && !bypassWarning) {
        setPendingExportType('doc');
        setPendingExportError(validation.error);
        setShowWarningModal(true);
        return;
      }

      if (!validation.success) {
        console.warn("Quality warning: DOCX export did not pass integrity checks:", validation.error);
        setActiveExportError(validation.error); // Set non-blocking warning for user awareness
      }

      console.log("Generating DOC Blob...");
      const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${resume.name.replace(/\s+/g, '_')}_Optimized_Resume.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      console.log("DOC export file download triggered successfully");
    } catch (err: any) {
      console.error("Fatal error during DOCX export:", err, err.stack);
      setActiveExportError(`Export failed: ${err.message || err}`);
    }
  };

  // Printable Webpage PDF Export Trigger Handlers
  const handleDownloadPDF = (bypassWarning = false) => {
    console.log("PDF export clicked");
    if (!currentResume || !resume) {
      console.error("PDF download failed: Resume data source is empty.");
      return;
    }

    try {
      console.log("Export source resume", currentResume);
      setActiveExportError(null);
      const htmlContent = buildPDFHtmlContent();

      if (!htmlContent || htmlContent.trim().length === 0) {
        throw new Error("Generated PDF HTML content is empty.");
      }

      console.log("Running quality validation on PDF content...");
      const validation = runExportValidation(htmlContent, 'PDF');

      const integrityFailures = validation.success ? [] : [validation.error].filter(Boolean);
      const reason = validation.success ? "None" : validation.error;
      console.log("Export requested");
      console.log("Integrity failures:", integrityFailures);
      console.log("Export blocked reason:", reason);

      if (!validation.success && !bypassWarning) {
        setPendingExportType('pdf');
        setPendingExportError(validation.error);
        setShowWarningModal(true);
        return;
      }

      if (!validation.success) {
        console.warn("Quality warning: PDF export did not pass integrity checks:", validation.error);
        setActiveExportError(validation.error); // Set non-blocking warning for user awareness
      }

      console.log("Generating printable PDF HTML Blob...");
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${resume.name.replace(/\s+/g, '_')}_Printable_Resume.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      console.log("PDF/HTML export file download triggered successfully");
    } catch (err: any) {
      console.error("Fatal error during PDF export:", err, err.stack);
      setActiveExportError(`Export failed: ${err.message || err}`);
    }
  };

  return (
    <div id="generator-container" className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      <Navbar />

      <main className="flex-grow mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Empty State Fallback */}
        {!resume ? (
          <div id="generator-empty-state" className="flex flex-col items-center justify-center text-center bg-white border border-slate-200 rounded-2xl p-12 shadow-sm max-w-2xl mx-auto my-12">
            <div className="h-14 w-14 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-6">
              <BadgeAlert className="h-7 w-7" />
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">No Parsed Resume Detected</h2>
            <p className="text-slate-500 mt-2 max-w-md">
              Please upload your resume file first so CareerGPS can extract your experiences, skills, and background data.
            </p>
            <div className="mt-8 flex gap-4">
              <a href="/upload" className="inline-flex">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white font-medium">
                  Go to Upload Resume
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Header Title Section */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-slate-200 pb-6">
              <div className="space-y-2 text-left">
                <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-100/50 rounded-full px-3 py-1 text-xs font-semibold text-rose-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Resume Optimizer Module AI</span>
                </div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                  ATS Resume Generator
                </h1>
                <p className="text-slate-500 text-sm max-w-2xl">
                  {isModeB 
                    ? `Mode B: Job Description Targeted Optimization. Structuring keywords, correcting matching scores, and targeting the specific requirements of the Job Description.` 
                    : `Mode A: General Resume Optimization. Elevating phrasing, styling structure, inserting industry terms, and building strategic tech representations.`}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Button
                  id="btn-trigger-optimize"
                  onClick={handleGenerate}
                  disabled={isGeneratingResume}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-md shadow-blue-500/10 px-5"
                >
                  {isGeneratingResume ? (
                    <span className="flex items-center gap-2">
                      <Cpu className="h-4 w-4 animate-spin" />
                      Optimizing CV State...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      Generate Optimized Resumes
                    </span>
                  )}
                </Button>
              </div>
            </div>

            {/* Error banner */}
            {generationError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-left">
                <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold text-red-900">Optimization Failed</h4>
                  <p className="text-xs text-red-500 mt-1">{generationError}</p>
                </div>
              </div>
            )}

            {/* Loading Panel State */}
            {isGeneratingResume ? (
              <div id="generator-loading" className="flex flex-col items-center justify-center py-24 bg-white border border-slate-200 rounded-2xl min-h-[450px]">
                <div className="relative flex items-center justify-center">
                  <div className="absolute h-18 w-18 bg-blue-100 rounded-full animate-ping opacity-40 animate-duration-1000" />
                  <div className="h-14 w-14 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 z-10">
                    <Cpu className="h-6 w-6 animate-spin-slow" />
                  </div>
                </div>
                <h3 className="text-slate-900 font-bold font-display text-lg mt-6">Synthesizing Core Experiences</h3>
                <p className="text-slate-400 text-xs mt-1.5 max-w-sm text-center px-4 leading-relaxed">
                  Analyzing resume data against targets, rewriting with high action-verbs, injecting industry-standard vocabularies, and constructing clean layout configurations.
                </p>
                
                <div className="mt-8 flex gap-2 max-w-lg flex-wrap justify-center px-4">
                  <span className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-full text-[10px] text-slate-500 font-mono">Preserving Company Names</span>
                  <span className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-full text-[10px] text-slate-500 font-mono">Preserving Certifications</span>
                  <span className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-full text-[10px] text-slate-500 font-mono">Preserving Education Dates</span>
                  <span className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-full text-[10px] text-slate-500 font-mono">Structuring Experience Objects</span>
                </div>
              </div>
            ) : !currentResume ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center max-w-3xl mx-auto shadow-xs text-left">
                <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6 mx-auto">
                  <Cpu className="h-6 w-6" />
                </div>
                <h3 className="text-slate-900 font-bold text-xl text-center font-display">Generate Your Optimized Resume</h3>
                <p className="text-slate-500 text-sm mt-2 max-w-md mx-auto text-center leading-relaxed">
                  Ready to optimize your CV? Click the button below to generate ATS, Recruiter, and Balanced configurations with detailed step-by-side comparative verification highlights in real-time.
                </p>
                
                {isModeB ? (
                  <div className="mt-6 p-4 bg-amber-50/50 border border-amber-250/30 rounded-xl flex items-start gap-3 max-w-xl mx-auto">
                    <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
                    <p className="text-xs text-amber-700 leading-relaxed">
                      <strong>JD Match Active:</strong> I detected missing keywords (such as <span className="font-mono font-bold bg-amber-100 px-1 py-0.5 rounded text-amber-800">{(activeMatchResult?.missingKeywords || []).slice(0, 3).join(', ') || 'N/A'}</span>) and will strategically deploy them without altering any physical experience facts.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 p-4 bg-blue-50/30 border border-blue-200/20 rounded-xl flex items-start gap-3 max-w-xl mx-auto">
                    <BookOpen className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                    <p className="text-xs text-blue-700 leading-relaxed">
                      <strong>General Mode Active:</strong> We will reconstruct your phrasing to highlight leadership, quantitative metrics, and resolve architectural bullet syntax readability issues.
                    </p>
                  </div>
                )}

                <div className="mt-8 flex justify-center">
                  <Button 
                    onClick={handleGenerate}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
                  >
                    Start AI Resume Synthesis
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
                
                {/* Mode Select Tabs & Mode Banner */}
                <div className="lg:col-span-12 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 border border-slate-200 rounded-2xl shadow-xs">
                  
                  {/* Switch between modes */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
                    <button
                      onClick={() => setActiveTab('balanced')}
                      className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                        activeTab === 'balanced'
                          ? 'bg-blue-600 text-white shadow font-semibold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      Balanced Resume
                    </button>
                    <button
                      onClick={() => setActiveTab('ats')}
                      className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                        activeTab === 'ats'
                          ? 'bg-indigo-650 text-white shadow font-semibold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      ATS Optimized
                    </button>
                    <button
                      onClick={() => setActiveTab('recruiter')}
                      className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                        activeTab === 'recruiter'
                          ? 'bg-rose-600 text-white shadow font-semibold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      Recruiter Optimized
                    </button>
                  </div>

                  {/* Mode details */}
                  <div className="flex items-center justify-between md:justify-end gap-3 font-mono text-[11px]">
                    <div className="text-right hidden sm:block">
                      <span className="text-slate-400">Selected variant:</span>{' '}
                      <span className="font-bold text-slate-800 uppercase">
                        {activeTab === 'balanced' ? 'Balanced Layout' : activeTab === 'ats' ? 'ATS Crawler Focused' : 'Hiring Recruiter Eye Focus'}
                      </span>
                    </div>
                    {isModeB ? (
                      <span className="px-3 py-1 bg-amber-50 text-amber-700 font-semibold rounded-full border border-amber-200/50">
                        Mode B (JD Targeted)
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 font-semibold rounded-full border border-blue-200/40">
                        Mode A (General Optimization)
                      </span>
                    )}
                  </div>
                </div>

                {/* Left Panel: Resume Preview Render (Take 7/12 layout) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Mode Card Description Helper */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-start gap-3.5">
                    <div className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${
                      activeTab === 'balanced' ? 'bg-blue-50 text-blue-600' : activeTab === 'ats' ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-600'
                    }`}>
                      {activeTab === 'balanced' ? <Layers className="h-5 w-5" /> : activeTab === 'ats' ? <Cpu className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-900 capitalize">
                        {activeTab} Optimization Configuration
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {activeTab === 'balanced' && "Flawless harmonization: combines tech keyword density with strong outcomes-oriented accomplishments for human reading."}
                        {activeTab === 'ats' && "Maximum keyword concentration: designed explicitly for parsing machines to index and bypass technical crawler gating algorithms."}
                        {activeTab === 'recruiter' && "Hiring-manager focus: leading with achievements first, incorporating dynamic action words, and highlighting continuous growth traits."}
                      </p>
                    </div>
                  </div>

                  {/* Physical Preview Document Render */}
                  <div className={`bg-white border border-slate-250 rounded-2xl shadow-sm relative overflow-hidden transition-all duration-200 ${
                    activeTab === 'recruiter' 
                      ? 'p-5 sm:p-7 space-y-6 text-sm' 
                      : 'p-6 sm:p-10 space-y-8'
                  }`}>
                    
                    {/* Visual Page Tag Border depending on Type */}
                    <div className={`absolute top-0 inset-x-0 h-1.5 ${
                      activeTab === 'balanced' ? 'bg-blue-600' : activeTab === 'ats' ? 'bg-indigo-600' : 'bg-rose-600'
                    }`} />

                    {/* Floating Export Controls Panel */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-4 text-left">
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">
                        Optimized Export Hub
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Download Word */}
                        <Button
                          onClick={handleDownloadDOCX}
                          variant="outline"
                          size="sm"
                          className="h-8 text-[11px] font-bold cursor-pointer border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        >
                          <Download className="h-3.5 w-3.5 mr-1 text-blue-500" />
                          Word (.doc)
                        </Button>

                        {/* Download PDF Webpage */}
                        <Button
                          onClick={handleDownloadPDF}
                          variant="outline"
                          size="sm"
                          className="h-8 text-[11px] font-bold cursor-pointer border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        >
                          <FileText className="h-3.5 w-3.5 mr-1 text-emerald-500" />
                          Printable PDF
                        </Button>

                        {/* Copy Text */}
                        <Button
                          onClick={handleCopyResumeToClipboard}
                          variant="outline"
                          size="sm"
                          className="h-8 text-[11px] font-bold cursor-pointer border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        >
                          {copiedText ? (
                            <span className="flex items-center gap-1 text-emerald-600">
                                <Check className="h-3.5 w-3.5 animate-pulse" />
                                Copied!
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <Copy className="h-3.5 w-3.5 text-slate-400" />
                              Copy Plaintext
                            </span>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Name Header */}
                    <div className={`text-center border-b border-slate-100 space-y-2 ${activeTab === 'recruiter' ? 'pb-4' : 'pb-6'}`}>
                      <h2 className="font-display text-2xl font-extrabold text-slate-950 uppercase tracking-tight leading-none">
                        {resume.name}
                      </h2>
                       <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-slate-500 font-mono">
                        {[
                          resume.location,
                          resume.email,
                          resume.phone,
                          resume.github || resume.githubUrl,
                          resume.linkedin,
                          resume.portfolio
                        ].filter(Boolean).map((text, idx, arr) => (
                          <React.Fragment key={idx}>
                            <span>{text}</span>
                            {idx < arr.length - 1 && <span className="text-slate-300">•</span>}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* Professional Summary Block */}
                    {currentResume.professionalSummary && currentResume.professionalSummary.trim() !== '' && (
                      <div className={activeTab === 'recruiter' ? 'space-y-1.5' : 'space-y-2.5'}>
                        <h3 className={`font-display text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-100 ${
                          activeTab === 'balanced' ? 'text-blue-600' : activeTab === 'ats' ? 'text-indigo-600' : 'text-rose-600'
                        }`}>
                          Professional Summary
                        </h3>
                        <p className="text-slate-650 text-xs sm:text-xs leading-relaxed text-left">
                          {currentResume.professionalSummary}
                        </p>
                      </div>
                    )}

                    {/* Skills Category Grid */}
                    {currentResume.skillsSection && currentResume.skillsSection.some(cat => cat.category && cat.skills && cat.skills.filter(Boolean).length > 0) && (
                      <div className={activeTab === 'recruiter' ? 'space-y-2' : 'space-y-3'}>
                        <h3 className={`font-display text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-100 ${
                          activeTab === 'balanced' ? 'text-blue-600' : activeTab === 'ats' ? 'text-indigo-600' : 'text-rose-600'
                        }`}>
                          Skills & Competencies
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
                          {currentResume.skillsSection
                            .filter(cat => cat.category && cat.skills && cat.skills.filter(Boolean).length > 0)
                            .map((cat, idx) => (
                              <div key={idx} className="bg-slate-50/50 border border-slate-100 rounded-lg p-3 space-y-1.5">
                                <h4 className="text-[10px] font-extrabold text-slate-500 uppercase font-mono tracking-wider">
                                  {cat.category}
                                </h4>
                                <div className="flex flex-wrap gap-1">
                                  {cat.skills.filter(Boolean).map((skill, sIdx) => (
                                    <span key={sIdx} className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[11px] font-medium text-slate-700">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Work Experience Section */}
                    {currentResume.experienceSection && currentResume.experienceSection.filter(exp => exp.company?.trim() || exp.title?.trim() || (exp.bullets && exp.bullets.filter(Boolean).length > 0)).length > 0 && (
                      <div className={activeTab === 'recruiter' ? 'space-y-3' : 'space-y-4'}>
                        <h3 className={`font-display text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-100 ${
                          activeTab === 'balanced' ? 'text-blue-600' : activeTab === 'ats' ? 'text-indigo-600' : 'text-rose-600'
                        }`}>
                          Professional Experience
                        </h3>
                        <div className={activeTab === 'recruiter' ? 'space-y-4' : 'space-y-5'}>
                          {currentResume.experienceSection
                            .filter(exp => exp.company?.trim() || exp.title?.trim() || (exp.bullets && exp.bullets.filter(Boolean).length > 0))
                            .map((exp, idx) => (
                              <div key={idx} className="space-y-1.5">
                                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                                    {exp.title} <span className="font-semibold text-slate-300 font-mono">/</span> <span className="text-slate-750">{exp.company}</span>
                                  </h4>
                                  <span className="text-[10px] text-slate-450 font-mono font-bold shrink-0">{exp.duration}</span>
                                </div>
                                <ul className={`list-disc list-outside pl-4 text-slate-650 text-xs leading-relaxed text-left ${activeTab === 'recruiter' ? 'space-y-0.5' : 'space-y-1'}`}>
                                  {exp.bullets.filter(Boolean).map((b, bIdx) => (
                                    <li key={bIdx}>{b}</li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Practical Experience Section */}
                    {currentResume.practicalExperienceSection && currentResume.practicalExperienceSection.filter(prac => prac.title?.trim() || (prac.bullets && prac.bullets.filter(Boolean).length > 0)).length > 0 && (
                      <div className={activeTab === 'recruiter' ? 'space-y-3' : 'space-y-4'}>
                        <h3 className={`font-display text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-100 ${
                          activeTab === 'balanced' ? 'text-blue-600' : activeTab === 'ats' ? 'text-indigo-600' : 'text-rose-600'
                        }`}>
                          Practical & Hands-on Experience
                        </h3>
                        <div className={activeTab === 'recruiter' ? 'space-y-4' : 'space-y-5'}>
                          {currentResume.practicalExperienceSection
                            .filter(prac => prac.title?.trim() || (prac.bullets && prac.bullets.filter(Boolean).length > 0))
                            .map((prac, idx) => (
                              <div key={idx} className="space-y-1.5 text-left">
                                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                                    {prac.title} <span className="font-semibold text-slate-300 font-mono">/</span> <span className="text-slate-500 font-mono text-[10px] sm:text-[11px] font-semibold uppercase">{prac.type || "Practical Experience"}</span>
                                  </h4>
                                  <span className="text-[10px] text-slate-450 font-mono font-bold shrink-0">{prac.duration}</span>
                                </div>
                                <ul className={`list-disc list-outside pl-4 text-slate-650 text-xs leading-relaxed text-left ${activeTab === 'recruiter' ? 'space-y-0.5' : 'space-y-1'}`}>
                                  {prac.bullets.filter(Boolean).map((b, bIdx) => (
                                    <li key={bIdx}>{b}</li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Projects Section */}
                    {currentResume.projectsSection && currentResume.projectsSection.filter(proj => proj.name?.trim() || proj.description?.trim() || (proj.bullets && proj.bullets.filter(Boolean).length > 0)).length > 0 && (
                      <div className={activeTab === 'recruiter' ? 'space-y-3' : 'space-y-4'}>
                        <h3 className={`font-display text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-100 ${
                          activeTab === 'balanced' ? 'text-blue-600' : activeTab === 'ats' ? 'text-indigo-600' : 'text-rose-600'
                        }`}>
                          Key Projects
                        </h3>
                        <div className={activeTab === 'recruiter' ? 'space-y-4' : 'space-y-5'}>
                          {currentResume.projectsSection
                            .filter(proj => proj.name?.trim() || proj.description?.trim() || (proj.bullets && proj.bullets.filter(Boolean).length > 0))
                            .map((proj, idx) => (
                              <div key={idx} className="space-y-1.5 text-left">
                                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                                    {proj.name}
                                  </h4>
                                  <span className="text-[10px] text-slate-450 italic max-w-sm truncate">{proj.description}</span>
                                </div>
                                <ul className={`list-disc list-outside pl-4 text-slate-650 text-xs leading-relaxed text-left ${activeTab === 'recruiter' ? 'space-y-0.5' : 'space-y-1'}`}>
                                  {proj.bullets.filter(Boolean).map((b, bIdx) => (
                                    <li key={bIdx}>{b}</li>
                                  ))}
                                </ul>
                                {proj.evidenceTrace && (
                                  <div className="mt-1 flex items-center gap-1 text-[10px] font-mono text-emerald-600 bg-emerald-50/50 border border-emerald-100/30 px-2 py-0.5 rounded w-fit">
                                    <span className="font-extrabold uppercase text-[9px] tracking-wider">Evidence Trace:</span> {proj.evidenceTrace}
                                  </div>
                                )}
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Education list */}
                    {currentResume.educationSection && currentResume.educationSection.filter(edu => edu && edu.trim() !== '').length > 0 && (
                      <div className="space-y-2.5">
                        <h3 className={`font-display text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-100 ${
                          activeTab === 'balanced' ? 'text-blue-600' : activeTab === 'ats' ? 'text-indigo-600' : 'text-rose-600'
                        }`}>
                          Education
                        </h3>
                        <div className="space-y-1 text-left">
                          {currentResume.educationSection
                            .filter(edu => edu && edu.trim() !== '')
                            .map((edu, idx) => (
                              <div key={idx} className="text-xs text-slate-700 leading-relaxed font-semibold">
                                • {edu}
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Certifications list */}
                    {currentResume.certificationsSection && currentResume.certificationsSection.filter(cert => {
                      const name = typeof cert === 'string' ? cert : cert?.name;
                      return name && name.trim() !== '';
                    }).length > 0 && (
                      <div className="space-y-2.5">
                        <h3 className={`font-display text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-100 ${
                          activeTab === 'balanced' ? 'text-blue-600' : activeTab === 'ats' ? 'text-indigo-600' : 'text-rose-600'
                        }`}>
                          Certifications
                        </h3>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {currentResume.certificationsSection
                            .filter(cert => {
                              const name = typeof cert === 'string' ? cert : cert?.name;
                              return name && name.trim() !== '';
                            })
                            .map((cert, idx) => {
                              const name = typeof cert === 'string' ? cert : cert.name;
                              const trace = typeof cert === 'object' && cert !== null ? cert.evidenceTrace : undefined;
                              return (
                                <div key={idx} className="flex flex-col gap-0.5 bg-slate-50 border border-slate-200 p-2 rounded text-left">
                                  <span className="text-slate-700 text-[10px] font-mono font-bold">
                                    {name}
                                  </span>
                                  {trace && (
                                    <span className="text-[9px] text-emerald-600 font-mono">
                                      → Trace: {trace}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}

                  </div>
                </div>

                {/* Right Panel: Optimization Tracking & Change Diffs (Take 5/12 layout) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Export Quality Integrity Shield & Testing report */}
                  {currentResume && exportReport && (
                    <div id="export-diagnostic-card" className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-6 text-left relative overflow-hidden">
                      {/* Top Accent banner */}
                      <div className={`absolute top-0 inset-x-0 h-1.5 ${exportReport.success ? 'bg-emerald-500' : 'bg-rose-500'}`} />

                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                          {exportReport.success ? (
                            <ShieldCheck className="h-5 w-5 text-emerald-600 animate-pulse" />
                          ) : (
                            <ShieldAlert className="h-5 w-5 text-rose-600 animate-bounce" />
                          )}
                          <div>
                            <h3 className="font-display font-bold text-sm text-slate-950 uppercase tracking-wider block">
                              Export Audit Sentinel
                            </h3>
                            <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                              Real-Time Integrity Verification Engine
                            </span>
                          </div>
                        </div>

                        <div>
                          {exportReport.success ? (
                            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200/20 px-2.5 py-1 text-[11px] font-bold tracking-tight rounded-full">
                              7/7 Checks Passed
                            </span>
                          ) : (
                            <span className="bg-rose-50 text-rose-800 border border-rose-200 px-2.5 py-1 text-[11px] font-bold tracking-tight rounded-full">
                              System Checks Failed
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Display active export warning banner if block was tripped */}
                      {(activeExportError || exportReport.error) && (
                        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs">
                          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-rose-900 block font-display">
                              Audit Sentinel Flagged (Non-blocking)
                            </span>
                            <span className="text-rose-650 leading-relaxed font-mono font-medium block mt-0.5 text-[11px]">
                              {activeExportError || exportReport.error}
                            </span>
                            <span className="text-slate-500 text-[10px] leading-normal block mt-1">
                              Notice: Integrity alerts are advisory. Exports are fully allowed &mdash; simply click any export format and select &ldquo;Continue Export&rdquo;.
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Diagnostic Checklist */}
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-extrabold text-slate-500 uppercase font-mono tracking-wider">
                          Automated Quality Validation Tests
                        </h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {/* Test 1 */}
                          <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                            <span className="text-slate-650 font-medium">1. Name Rendered</span>
                            {exportReport.tests.name ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </div>

                          {/* Test 2 */}
                          <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                            <span className="text-slate-650 font-medium">2. Skills List Rendered</span>
                            {exportReport.tests.skills ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </div>

                          {/* Test 3 */}
                          <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                            <span className="text-slate-650 font-medium">3. Experience Rendered</span>
                            {exportReport.tests.experience ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </div>

                          {/* Test 4 */}
                          <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                            <span className="text-slate-650 font-medium">4. Key Projects Rendered</span>
                            {exportReport.tests.projects ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </div>

                          {/* Test 5 */}
                          <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                            <span className="text-slate-655 font-medium">5. Education Rendered</span>
                            {exportReport.tests.education ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </div>

                          {/* Test 6 */}
                          <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                            <span className="text-slate-650 font-medium">6. No Raw Placeholders</span>
                            {exportReport.tests.unresolvedTags ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </div>

                          {/* Test 7 */}
                          <div className="flex items-center justify-between sm:col-span-2 p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-slate-650 font-medium">7. UI vs DOC Content Coherence Check</span>
                              <span className="text-[9px] text-slate-400 font-mono">Comparing raw information across model and export stream</span>
                            </div>
                            {exportReport.tests.contentSync ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </div>

                          {/* Test 8 */}
                          <div className="flex items-center justify-between sm:col-span-2 p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-slate-650 font-medium">8. Facts & Evidence Integrity Audit</span>
                              <span className="text-[9px] text-slate-400 font-mono">Verifying all optimized items trace cleanly without fabrication</span>
                            </div>
                            {exportReport.tests.integrityAudit ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Fact-Check & Integrity Compliance Report */}
                      {(() => {
                        const integrityReport = generateIntegrityReport(parsedResume, currentResume);
                        return (
                          <div id="integrity-report" className="space-y-3 border-t border-slate-100 pt-5">
                            <div className="flex items-center justify-between">
                              <h4 className="text-[10px] font-extrabold text-slate-500 uppercase font-mono tracking-wider">
                                Facts Verification & Integrity Audit Report
                              </h4>
                              {integrityReport.success ? (
                                <span className="bg-emerald-50 text-emerald-700 text-[9.5px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                                  Anti-Fabrication Compliant
                                </span>
                              ) : (
                                <span className="bg-rose-50 text-rose-700 text-[9.5px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                                  Inbound Fabrication Blocked
                                </span>
                              )}
                            </div>

                            {/* Bullet Counts Diagnostics */}
                            <div id="bullets-diagnostics-metrics" className="grid grid-cols-2 gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-100 font-mono text-[10px] shadow-sm">
                              <div className="flex flex-col gap-1 items-start text-left">
                                <span className="text-zinc-400 uppercase font-extrabold tracking-wider text-[8px]">Project Bullets:</span>
                                <span className="text-emerald-400 font-bold text-xs sm:text-sm">
                                  Project bullets count: {integrityReport.projectBulletsCount || 0}
                                </span>
                              </div>
                              <div className="flex flex-col gap-1 items-start text-left">
                                <span className="text-zinc-400 uppercase font-extrabold tracking-wider text-[8px]">Experience Bullets:</span>
                                <span className="text-cyan-400 font-bold text-xs sm:text-sm">
                                  Experience bullets count: {integrityReport.experienceBulletsCount || 0}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-2 text-xs">
                              {/* Certifications Verification */}
                              {integrityReport.certificationsVerified.length > 0 && (
                                <div className="space-y-1">
                                  <span className="text-[10px] font-semibold text-slate-400 font-mono block">★ Certifications Trace Check:</span>
                                  <div className="space-y-1 pl-2">
                                    {integrityReport.certificationsVerified.map((c, i) => (
                                      <div key={i} className="flex flex-col gap-0.5 p-2 bg-slate-50 border border-slate-200/50 rounded-lg">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-semibold text-slate-700 text-[11px] truncate max-w-[200px] sm:max-w-xs">{c.name}</span>
                                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                            c.traceable ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                                          }`}>
                                            {c.traceable ? 'Verified' : 'Unverified / Blocked'}
                                          </span>
                                        </div>
                                        <div className="flex flex-col gap-0.5 text-[10px] text-slate-450 font-mono italic mt-0.5">
                                          <span>→ Source: {c.source}</span>
                                          {c.evidenceTrace && <span className="text-emerald-650">→ Evidence Trace: {c.evidenceTrace}</span>}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Skills Trace Check */}
                              {integrityReport.skillsVerified && integrityReport.skillsVerified.length > 0 && (
                                <div className="space-y-4 pt-1 pb-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-semibold text-slate-400 font-mono block">★ Skills Trace Check & Consistency Audit:</span>
                                    <div className="flex gap-2 text-[10px] font-mono font-bold text-slate-500">
                                      <span>Explicit Skills: {integrityReport.explicitSkillsCount || 0}</span>
                                      <span>|</span>
                                      <span>Derived Skills: {integrityReport.derivedSkillsCount || 0}</span>
                                    </div>
                                  </div>

                                  {/* Parser vs Integrity Engine Consistency Audit Report */}
                                  <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-[11px] space-y-3 shadow-md border border-slate-800">
                                    <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2">
                                      <Activity className="h-4.5 w-4.5 text-cyan-400 shrink-0" />
                                      <span className="font-bold text-slate-200 uppercase tracking-tight">Parser vs Integrity Engine Consistency Audit</span>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      {/* Parsed Skills */}
                                      <div className="space-y-1.5">
                                        <div className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider bg-zinc-800/50 px-2 py-0.5 rounded border border-zinc-700/30">
                                          Parsed Skills ({parsedResume.skills.length})
                                        </div>
                                        <div className="max-h-36 overflow-y-auto pr-1 space-y-1 scrollbar-thin scrollbar-thumb-zinc-750">
                                          {parsedResume.skills.length > 0 ? (
                                            parsedResume.skills.map((s, idx) => (
                                              <div key={idx} className="bg-zinc-800/40 px-2 py-1 rounded text-[10px] text-zinc-300 border border-zinc-800/60 truncate" title={s}>
                                                • {s}
                                              </div>
                                            ))
                                          ) : (
                                            <span className="text-zinc-500 italic text-[10px] block p-1">No skills parsed</span>
                                          )}
                                        </div>
                                      </div>

                                      {/* ATS Skills */}
                                      <div className="space-y-1.5">
                                        <div className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider bg-zinc-800/50 px-2 py-0.5 rounded border border-zinc-700/30">
                                          ATS Skills ({(() => {
                                            let count = 0;
                                            if (currentResume.skillsSection) {
                                              currentResume.skillsSection.forEach(g => count += g.skills.length);
                                            }
                                            return count;
                                          })()})
                                        </div>
                                        <div className="max-h-36 overflow-y-auto pr-1 space-y-1 scrollbar-thin scrollbar-thumb-zinc-750">
                                          {currentResume.skillsSection && currentResume.skillsSection.length > 0 ? (
                                            currentResume.skillsSection.flatMap(g => g.skills).map((s, idx) => (
                                              <div key={idx} className="bg-zinc-800/40 px-2 py-1 rounded text-[10px] text-zinc-300 border border-zinc-800/60 truncate" title={s}>
                                                ★ {s}
                                              </div>
                                            ))
                                          ) : (
                                            <span className="text-zinc-500 italic text-[10px] block p-1">No optimized skills</span>
                                          )}
                                        </div>
                                      </div>

                                      {/* Integrity Engine Skills */}
                                      <div className="space-y-1.5">
                                        <div className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider bg-zinc-800/50 px-2 py-0.5 rounded border border-zinc-700/30">
                                          Integrity Engine Skills
                                        </div>
                                        <div className="max-h-36 overflow-y-auto pr-1 space-y-1 scrollbar-thin scrollbar-thumb-zinc-750">
                                          {integrityReport.skillsVerified.map((s, idx) => (
                                            <div key={idx} className="flex justify-between items-center bg-zinc-800/40 border border-zinc-800/80 px-2 py-1 rounded text-[10px] gap-2">
                                              <span className="truncate max-w-[100px] text-zinc-300" title={s.name}>{s.name}</span>
                                              <span className={`text-[8px] px-1 rounded font-bold uppercase shrink-0 ${
                                                s.category === 'explicit' 
                                                  ? 'text-blue-400 bg-blue-950/40' 
                                                  : s.category === 'derived' 
                                                    ? 'text-emerald-400 bg-emerald-950/40' 
                                                    : 'text-rose-400 bg-rose-950/40'
                                              }`}>
                                                {s.category}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="space-y-1 pl-2">
                                    {integrityReport.skillsVerified.map((s, i) => (
                                      <div key={i} className="flex flex-col gap-0.5 p-2 bg-slate-50 border border-slate-200/50 rounded-lg">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-semibold text-slate-700 text-[11px] truncate max-w-[200px] sm:max-w-xs">{s.name}</span>
                                          <span className={`text-[9.5px] px-1.5 py-0.5 rounded font-bold uppercase font-mono ${
                                            s.category === 'explicit' 
                                              ? 'text-blue-700 bg-blue-50' 
                                              : s.category === 'derived' 
                                                ? 'text-emerald-700 bg-emerald-50' 
                                                : 'text-rose-700 bg-rose-50'
                                          }`}>
                                            {s.category === 'explicit' ? 'Explicit' : s.category === 'derived' ? 'Derived' : 'Unverified'}
                                          </span>
                                        </div>
                                        {s.source && (
                                          <span className="text-[10px] text-slate-450 font-mono italic mt-0.5 font-medium">
                                            → Source: {s.source}
                                          </span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Projects Verification */}
                              {integrityReport.projectsVerified.length > 0 && (
                                <div className="space-y-1 pt-1">
                                  <span className="text-[10px] font-semibold text-slate-400 font-mono block">★ Key Projects Trace Check:</span>
                                  <div className="space-y-1 pl-2">
                                    {integrityReport.projectsVerified.map((p, i) => (
                                      <div key={i} className="flex flex-col gap-0.5 p-2 bg-slate-50 border border-slate-200/50 rounded-lg">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-semibold text-slate-700 text-[11px] truncate max-w-[200px] sm:max-w-xs">{p.name}</span>
                                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                            p.traceable ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                                          }`}>
                                            {p.traceable ? 'Verified' : 'Unverified / Blocked'}
                                          </span>
                                        </div>
                                        <div className="flex flex-col gap-0.5 text-[10px] text-slate-450 font-mono italic mt-0.5">
                                          <span>→ Source: {p.source}</span>
                                          {p.evidenceTrace && <span className="text-emerald-650">→ Evidence Trace: {p.evidenceTrace}</span>}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Experience & Timelines Check */}
                              {integrityReport.experienceVerified.length > 0 && (
                                <div className="space-y-1 pt-1">
                                  <span className="text-[10px] font-semibold text-slate-400 font-mono block">★ Professional Placements & Timelines Check:</span>
                                  <div className="space-y-1 pl-2">
                                    {integrityReport.experienceVerified.map((e, i) => {
                                      const d = integrityReport.datesVerified.find(dv => dv.company === e.company);
                                      const dTraceable = d ? d.traceable : false;
                                      return (
                                        <div key={i} className="flex flex-col gap-0.5 p-2 bg-slate-50 border border-slate-200/50 rounded-lg">
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="font-semibold text-slate-700 text-[11px] truncate">{e.company} ({e.title})</span>
                                            <div className="flex items-center gap-1 shrink-0">
                                              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                                e.traceable ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                                              }`}>
                                                Role: {e.traceable ? 'OK' : 'Untraced'}
                                              </span>
                                              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                                dTraceable ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                                              }`}>
                                                Dates: {dTraceable ? 'OK' : 'Untraced'}
                                              </span>
                                            </div>
                                          </div>
                                          <span className="text-[10px] text-slate-450 font-mono italic mt-0.5">→ Source: {e.source}</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Preview Snapshot Report Section */}
                      {exportReport.snapshot && (
                        <div className="space-y-3 border-t border-slate-100 pt-5">
                          <h4 className="text-[10px] font-extrabold text-slate-500 uppercase font-mono tracking-wider">
                            Pre-Export Document Snapshot Diagnostics
                          </h4>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-mono text-center">
                              <span className="text-[9px] font-bold text-slate-400 uppercase block">Characters</span>
                              <span className="text-sm font-extrabold text-slate-800 block mt-1">{exportReport.snapshot.charCount}</span>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-mono text-center">
                              <span className="text-[9px] font-bold text-slate-400 uppercase block">Words Count</span>
                              <span className="text-sm font-extrabold text-slate-800 block mt-1">{exportReport.snapshot.wordCount}</span>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-mono text-center">
                              <span className="text-[9px] font-bold text-slate-400 uppercase block">Skills Loaded</span>
                              <span className="text-sm font-extrabold text-slate-800 block mt-1">{exportReport.snapshot.skillsCount}</span>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-mono text-center">
                              <span className="text-[9px] font-bold text-slate-400 uppercase block">Experiences</span>
                              <span className="text-sm font-extrabold text-slate-800 block mt-1">{exportReport.snapshot.experienceCount}</span>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-mono text-center">
                              <span className="text-[9px] font-bold text-slate-400 uppercase block">Key Projects</span>
                              <span className="text-sm font-extrabold text-slate-800 block mt-1">{exportReport.snapshot.projectsCount}</span>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-mono text-center">
                              <span className="text-[9px] font-bold text-slate-400 uppercase block">Education</span>
                              <span className="text-sm font-extrabold text-slate-800 block mt-1">{exportReport.snapshot.educationCount}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Trace Card: Keywords, Sections, Applied Recommendations */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 text-left">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                      <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">AI Optimization Trace</h3>
                    </div>

                    {/* Keywords Section */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5 text-blue-500" />
                        <h4 className="text-xs font-bold text-slate-850 uppercase font-mono tracking-wide">Target Keywords Injected</h4>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {(activeOptimizedResume?.optimizationTrace.keywordsAdded && activeOptimizedResume.optimizationTrace.keywordsAdded.length > 0) ? (
                          activeOptimizedResume.optimizationTrace.keywordsAdded.map((key, idx) => (
                            <span key={idx} className="bg-blue-50 border border-blue-200 px-2 py-0.5 rounded text-[10px] font-mono font-semibold text-blue-700">
                              + {key}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 text-xs italic">No new keywords injected (profile matches target industry thoroughly).</span>
                        )}
                      </div>
                    </div>

                    {/* Sections Improved */}
                    <div className="space-y-2.5 pt-1">
                      <div className="flex items-center gap-1.5">
                        <Activity className="h-3.5 w-3.5 text-indigo-500" />
                        <h4 className="text-xs font-bold text-slate-850 uppercase font-mono tracking-wide">Sections Improved</h4>
                      </div>
                      <div className="space-y-2">
                        {activeOptimizedResume?.optimizationTrace.sectionsImproved && activeOptimizedResume.optimizationTrace.sectionsImproved.map((sec, idx) => (
                          <div key={idx} className="text-xs border-l-2 border-indigo-200 pl-3 py-0.5 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-800">{sec.sectionName}</span>
                              <span className="bg-slate-100 text-slate-650 px-1.5 py-0.5 font-mono text-[9px] rounded font-extrabold">{sec.changesCount} optimizations</span>
                            </div>
                            <ul className="list-disc pl-3 text-[10.5px] text-slate-500 space-y-0.5">
                              {sec.details.map((dt, dIdx) => (
                                <li key={dIdx}>{dt}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommendations Applied */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        <h4 className="text-xs font-bold text-slate-850 uppercase font-mono tracking-wide">Matcher Recommendations Integrated</h4>
                      </div>
                      <div className="space-y-1.5">
                        {activeOptimizedResume?.optimizationTrace.recommendationsApplied && activeOptimizedResume.optimizationTrace.recommendationsApplied.length > 0 ? (
                          activeOptimizedResume.optimizationTrace.recommendationsApplied.map((rec, idx) => (
                            <div key={idx} className="flex gap-2 p-2 bg-slate-50/50 border border-slate-100 rounded-lg text-xs">
                              <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                              <span className="text-slate-600 leading-relaxed">{rec}</span>
                            </div>
                          ))
                        ) : (
                          <div className="flex gap-2 p-2 bg-slate-50/50 border border-slate-100 rounded-lg text-xs leading-relaxed text-slate-400 italic">
                            Integrated global standards including active performance verb corrections, styling readability, and formatting rules.
                          </div>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* Change Diff Panel: Original Content ↓ Optimized Content for modified items */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5 text-left">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <History className="h-4 w-4 text-rose-500" />
                      <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">Resume Change Diff Trace</h3>
                    </div>

                    <div className="space-y-5 max-h-[600px] overflow-y-auto pr-1">
                      {activeOptimizedResume?.changeDiffs && activeOptimizedResume.changeDiffs.length > 0 ? (
                        activeOptimizedResume.changeDiffs.map((diff, idx) => (
                          <div key={idx} className="space-y-2 bg-slate-50/40 border border-slate-100 rounded-xl p-3.5 text-xs">
                            <h4 className="font-extrabold text-[11px] text-slate-700 uppercase font-mono tracking-wider">
                              {diff.sectionName}
                            </h4>

                            {/* Original */}
                            <div className="space-y-1">
                              <div className="text-[10px] uppercase font-mono font-bold text-red-500">Original Content</div>
                              <div className="bg-red-50/40 border border-red-100/50 text-red-750 p-2.5 rounded-lg whitespace-pre-line text-[11px] line-through leading-relaxed">
                                {diff.original}
                              </div>
                            </div>

                            {/* Divider arrow depicting "Original Content ↓ Optimized Content" */}
                            <div className="flex justify-center py-1">
                              <ArrowDown className="h-4 w-4 text-indigo-400 animate-bounce" />
                            </div>

                            {/* Optimized */}
                            <div className="space-y-1">
                              <div className="text-[10px] uppercase font-mono font-bold text-emerald-600">Optimized Content</div>
                              <div className="bg-emerald-50/30 border border-emerald-100/40 text-emerald-850 p-2.5 rounded-lg whitespace-pre-line text-[11px] leading-relaxed">
                                {diff.optimized}
                              </div>
                            </div>

                          </div>
                        ))
                      ) : (
                        <div className="text-slate-400 text-xs italic py-4 text-center">
                          Generate optimizations to view change trace differences.
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* Confirmation Warning Modal for potential integrity issues */}
      {showWarningModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 text-amber-600 bg-amber-50 border border-amber-100 p-3.5 rounded-xl">
                <AlertCircle className="h-5 w-5 shrink-0 text-amber-500" />
                <div className="text-left">
                  <h4 className="font-display font-semibold text-xs sm:text-sm text-amber-950">
                    Potential integrity issues detected
                  </h4>
                  <p className="text-amber-700 font-mono text-[10.5px] leading-tight mt-0.5">
                    {pendingExportError || "System Checks Failed"}
                  </p>
                </div>
              </div>
              
              <div className="text-slate-600 text-xs sm:text-sm leading-relaxed text-left space-y-2">
                <p className="font-medium text-slate-800">
                  Potential integrity issues have been detected. Continue export anyway?
                </p>
                <p className="text-slate-400 text-xs">
                  This check ensures your optimized resume has perfect alignment with baseline facts.
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-2 bg-slate-50 border-t border-slate-100 px-6 py-4">
              <Button
                onClick={() => {
                  setShowWarningModal(false);
                  setPendingExportType(null);
                  setPendingExportError(null);
                }}
                variant="outline"
                size="sm"
                className="h-9 px-4 text-xs font-bold font-display cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setShowWarningModal(false);
                  const type = pendingExportType;
                  setPendingExportType(null);
                  setPendingExportError(null);
                  if (type === 'doc') {
                    handleDownloadDOCX(true);
                  } else if (type === 'pdf') {
                    handleDownloadPDF(true);
                  } else if (type === 'plaintext') {
                    handleCopyResumeToClipboard(true);
                  }
                }}
                size="sm"
                className="h-9 px-4 text-xs font-bold font-display bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
              >
                Continue Export
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
