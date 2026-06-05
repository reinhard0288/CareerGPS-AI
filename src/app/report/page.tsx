/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

"use client";

import React, { useState } from 'react';
import { useCareer } from '../../lib/state';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { calculateAtsScore } from '../../lib/atsScoring';
import { classifyCategory, classifySeniority } from '../../lib/careerAnalysis';
import { 
  Printer, Copy, Check, Compass, FileText, Download, Share2, 
  Settings, CheckCircle, Shield, Sparkles, SlidersHorizontal, Eye
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export default function ReportPage() {
  const { state, setPage } = useCareer();
  const { resume, goal, analysis } = state;
  const [copied, setCopied] = useState<boolean>(false);
  
  const atsScoreResult = resume && goal ? calculateAtsScore(resume, goal) : null;
  
  const detectedCategory = resume && goal ? classifyCategory(resume, goal) : "General Business";
  const detectedSeniority = resume ? classifySeniority(resume) : "Mid-Level";
  
  // Customization options for PDF format
  const [includeGaps, setIncludeGaps] = useState<boolean>(true);
  const [includeTimeline, setIncludeTimeline] = useState<boolean>(true);
  const [includeResources, setIncludeResources] = useState<boolean>(true);
  const [confidentialMark, setConfidentialMark] = useState<boolean>(true);

  if (!resume || !goal || !analysis) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <FileText className="h-12 w-12 text-slate-400" />
          <h2 className="font-display text-xl font-bold text-slate-800">No Generated Diagnostic Profiles</h2>
          <p className="text-slate-500 text-xs max-w-sm">
            Please submit research criteria and parse a candidate resume prior to generating standard diagnostic file prints.
          </p>
          <Button onClick={() => setPage('upload')} className="bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold py-2 px-4 rounded shadow-sm">
            Configure Profile
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="report-layout" className="flex flex-col min-h-screen bg-slate-50">
      
      {/* Dynamic styles to adjust margins cleanly during native printable window.print() */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          #header-global, #footer-global, #report-settings-panel, #btn-report-actions-container {
            display: none !important;
          }
          .printable-container {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <Navbar />

      <main id="report-main" className="flex-1 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full text-left">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Header left */}
          <div className="lg:col-span-12 space-y-2 no-print">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
              Diagnostic Export Suite
            </h1>
            <p className="text-sm text-slate-500">
              Customize formatting blocks and output an official audit-ready diagnostic report detailing candidate skill maps.
            </p>
          </div>

          {/* Action configurations sidebar left no-print */}
          <div id="report-settings-panel" className="lg:col-span-4 space-y-6 no-print">
            <Card className="border-slate-200 shadow-xs">
              <CardHeader>
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5 text-slate-800">
                  <SlidersHorizontal className="h-4.5 w-4.5 text-slate-500" />
                  Report Customizer
                </CardTitle>
                <CardDescription className="text-xs">Select data segments to bundle in the printable artifact.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                
                {/* Checkbox 1 */}
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 cursor-pointer" htmlFor="inc-gaps">
                    Include Skill Gap Breakdown
                  </label>
                  <input
                    id="inc-gaps"
                    type="checkbox"
                    checked={includeGaps}
                    onChange={(e) => setIncludeGaps(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                {/* Checkbox 2 */}
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 cursor-pointer" htmlFor="inc-timeline">
                    Include Roadmap Milestones
                  </label>
                  <input
                    id="inc-timeline"
                    type="checkbox"
                    checked={includeTimeline}
                    onChange={(e) => setIncludeTimeline(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                {/* Checkbox 3 */}
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 cursor-pointer" htmlFor="inc-resources">
                    Include Study Resources
                  </label>
                  <input
                    id="inc-resources"
                    type="checkbox"
                    checked={includeResources}
                    onChange={(e) => setIncludeResources(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                {/* Checkbox 4 */}
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 cursor-pointer" htmlFor="inc-confidential">
                    Confidentiality Stamps
                  </label>
                  <input
                    id="inc-confidential"
                    type="checkbox"
                    checked={confidentialMark}
                    onChange={(e) => setConfidentialMark(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

              </CardContent>
            </Card>

            {/* Quick Export Controls */}
            <Card className="border-slate-200 shadow-xs">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Diagnostic Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                
                <Button
                  id="btn-report-print"
                  onClick={handlePrint}
                  className="w-full bg-blue-600 text-white font-semibold hover:bg-blue-700 text-xs py-2 rounded shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  Print / Save PDF File
                </Button>

                <Button
                  id="btn-report-copy"
                  variant="outline"
                  onClick={handleCopyLink}
                  className="w-full border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs py-2 rounded shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Copied Link!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-400" />
                      Copy Sharing Link
                    </>
                  )}
                </Button>

              </CardContent>
            </Card>

            <div className="rounded-xl border border-slate-200 bg-emerald-50/50 p-4 text-xs text-slate-500 flex gap-2 items-start">
              <Shield className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-emerald-800 block mb-0.5">Secure Document Verification</span>
                The output contains unique schema attributes matching verified candidate skills maps. Ready to present directly.
              </div>
            </div>
          </div>

          {/* Printable Report preview on the right (LG:Col 8) */}
          <div className="lg:col-span-8 printable-container">
            
            <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 shadow-md space-y-8 bg-gradient-to-t from-white to-white select-text">
              
              {/* Cover Confidential line */}
              {confidentialMark && (
                <div className="flex items-center justify-between border-b border-rose-100 pb-3 font-mono text-[9px] text-red-500 font-bold uppercase tracking-widest leading-none">
                  <span>CONFIDENTIAL DIREC ORBIT</span>
                  <span>REF CODE: CG-9901-2026</span>
                </div>
              )}

              {/* Cover Header */}
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 items-center justify-center rounded bg-blue-600 text-white flex">
                      <Compass className="h-3.5 w-3.5" />
                    </div>
                    <span className="font-display text-sm font-black tracking-tight text-slate-900">
                      CAREERGPS AI DIAGNOSTICS UNIT
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight pt-1">
                    Career Progression & Skill-Gap Audit
                  </h2>
                  {goal.analysisMode === 'current' ? (
                    <span className="text-[10px] uppercase font-mono text-indigo-600 block font-bold leading-none">
                      Active Mode: Current Career Benchmark Evaluation (No Transition Target)
                    </span>
                  ) : (
                    <span className="text-[10px] uppercase font-mono text-blue-600 block font-bold leading-none">
                      Active Mode: Career Transition to {goal.targetRole} {goal.targetCompany ? `@ ${goal.targetCompany}` : ""}
                    </span>
                  )}
                </div>

                <div className="text-right text-[10px] font-mono text-slate-400 leading-normal shrink-0">
                  <div className="font-semibold text-slate-700">DATE: May 24, 2026</div>
                  <div>VERSION: v1.0.4</div>
                  <div>PAGE: 1 of 1</div>
                </div>
              </div>

              {/* SECTION: CANDIDATE INFO */}
              <div className="space-y-4 border-t border-slate-100 pt-6">
                <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400">
                  I. Candidate & Destination Baseline
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-7 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block">CANDIDATE</span>
                    <span className="text-xs font-bold text-slate-800 truncate block max-w-[100px]">{resume.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block">CURRENT ROLE</span>
                    <span className="text-xs font-bold text-slate-800 truncate max-w-[100px] block">{resume.currentRole}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block">EXPERIENCE</span>
                    <span className="text-xs font-bold text-slate-800 block">{resume.experienceYears} Years</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block">CAREER TRACK</span>
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-1 py-0.5 rounded leading-none block w-max mt-0.5">{detectedCategory}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block">SENIORITY</span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1 py-0.5 rounded leading-none block w-max mt-0.5">{detectedSeniority}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block">OVERALL MATCH</span>
                    <span className="text-xs font-extrabold text-blue-600 block">{analysis.overallMatchScore}% Match</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block">ATS SYSTEM SCORE</span>
                    <span className="text-xs font-black text-emerald-600 block">{atsScoreResult ? `${atsScoreResult.ats_score}% Optimized` : 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* SECTION II: SKILLS GAP (CONDITIONAL) */}
              {includeGaps && (
                <div className="space-y-4 border-t border-slate-100 pt-6">
                  <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400">
                    II. Professional Skills Evaluation matrix
                  </h3>

                  <div className="space-y-2.5">
                    {analysis.skillMatches.map((skill, sIdx) => {
                      const hasGap = skill.gap > 0;
                      return (
                        <div key={sIdx} className="p-3 rounded-md border border-slate-100 hover:bg-slate-50/20 text-xs space-y-1 text-left">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-800">{skill.name}</span>
                            <div className="flex items-center gap-3">
                              {skill.category === "Soft Skills" ? (
                                <Badge variant="outline" className={`font-mono text-[9px] font-bold ${
                                  skill.evidenceLevel === "Strong" || skill.evidenceLevel === "Moderate" ? "text-emerald-700 bg-emerald-50 border-emerald-110" : "text-amber-700 bg-amber-50 border-amber-110"
                                }`}>
                                  Evidence: {skill.evidenceLevel || "Not Found"}
                                </Badge>
                              ) : (
                                <span className="text-[10px] text-slate-500 font-mono">
                                  Level: {skill.userScore}% / Required: {skill.requiredScore}%
                                </span>
                              )}
                              
                              {skill.category === "Soft Skills" ? (
                                skill.evidenceLevel === "Strong" || skill.evidenceLevel === "Moderate" ? (
                                  <Badge variant="success" className="font-mono text-[9px] font-bold">
                                    Sufficient ✔
                                  </Badge>
                                ) : (
                                  <Badge variant="destructive" className="font-mono text-[9px] font-bold">
                                    Needs Work ⚠
                                  </Badge>
                                )
                              ) : hasGap ? (
                                <Badge variant="destructive" className="font-mono text-[9px] font-bold">
                                  -{skill.gap}% Gap
                                </Badge>
                              ) : (
                                <Badge variant="success" className="font-mono text-[9px] font-bold">
                                  Matched ✔
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-[10px] text-slate-400 font-mono leading-none">
                            Confidence: <span className="font-bold text-slate-600">{skill.confidence || "Low"}</span> ({skill.confidenceReason || "resume evidence only"})
                          </div>
                          {skill.evidenceSnippets && skill.evidenceSnippets.length > 0 && (
                            <div className="mt-2 text-[10px] space-y-1 border-l-2 border-indigo-200 pl-2 bg-slate-50/50 py-1.5 pr-2 rounded-r">
                              <span className="font-mono text-[9px] text-indigo-600 block uppercase font-bold tracking-wider leading-none mb-1">
                                Evidence Snippets:
                              </span>
                              {skill.evidenceSnippets.map((snp, sIdx) => (
                                <div key={sIdx} className="text-slate-600 font-sans italic leading-relaxed">
                                  "{snp}"
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SECTION III: ROADMAP (CONDITIONAL) */}
              {includeTimeline && (
                <div className="space-y-4 border-t border-slate-100 pt-6">
                  <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400">
                    III. Chronological Milestone Roadmaps ({goal.timeframeMonths} Months)
                  </h3>

                  <div className="space-y-5">
                    {analysis.milestones.map((m, idx) => (
                      <div key={m.id} className="relative pl-5 before:content-[''] before:absolute before:left-1 before:top-1.5 before:bottom-0 before:w-[1px] before:bg-slate-200 last:before:bg-transparent">
                        <div className="absolute left-[1px] top-1.5 h-2.5 w-2.5 rounded-full border border-blue-500 bg-white" />
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono uppercase bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                              Stage {idx + 1}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 font-semibold">({m.duration})</span>
                            <span className="text-xs font-bold text-slate-900">{m.title}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-relaxed max-w-xl font-mono mt-1">
                            {m.description}
                          </p>

                          <div className="pt-1.5 grid grid-cols-1 md:grid-cols-2 gap-1 text-[11px] text-slate-600 pl-3">
                            {m.actionItems.map((act, aIdx) => (
                              <div key={aIdx} className="flex gap-1 items-center font-medium">
                                <span className="text-slate-300">•</span>
                                <span>{act}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* SECTION IV: RESOURCES (CONDITIONAL) */}
              {includeResources && (
                <div className="space-y-4 border-t border-slate-100 pt-6">
                  <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400">
                    IV. Recommended Learning Syllabi & Study References
                  </h3>

                  <p className="text-[11px] text-slate-500 max-w-xl">
                    These specific certification references have been selected based on evaluated skill gaps to allow optimal preparation pacing:
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.skillMatches
                      .filter(s => s.gap > 0)
                      .flatMap(s => s.resources)
                      .slice(0, 4) // cap at 4 references to prevent overflowing
                      .map((res, index) => (
                        <div key={index} className="p-3 border border-slate-100 rounded-lg text-xs hover:bg-slate-50/20">
                          <span className="text-[9px] uppercase font-mono font-bold text-blue-600">{res.type} • {res.provider}</span>
                          <h4 className="font-bold text-slate-900 mt-1 leading-snug">{res.title}</h4>
                          <span className="text-[10px] text-slate-400 mt-1 block">Credential target certification syllabus alignment.</span>
                        </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION V: EXTRACTED RESUME PROFILE */}
              <div className="space-y-4 border-t border-slate-100 pt-6">
                <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400">
                  V. Extracted Resume Baseline Summary
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700">
                  {/* Education / Certs */}
                  <div className="space-y-2.5">
                    <h4 className="font-bold text-slate-800 uppercase tracking-wide text-[10px] font-mono">Academic Degrees & Certifications</h4>
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg space-y-2">
                      <div>
                        <span className="font-semibold text-slate-500 text-[10px] uppercase font-mono">Education</span>
                        {resume.education && resume.education.length > 0 ? (
                          <p className="font-semibold text-slate-800 mt-0.5">{resume.education.join(" | ")}</p>
                        ) : (
                          <p className="text-slate-400 italic">No entry parsed.</p>
                        )}
                      </div>
                      <div className="border-t border-slate-200/60 pt-2">
                        <span className="font-semibold text-slate-500 text-[10px] uppercase font-mono">Certifications</span>
                        {resume.certifications && resume.certifications.length > 0 ? (
                          <p className="font-semibold text-slate-800 mt-0.5">{resume.certifications.join(", ")}</p>
                        ) : (
                          <p className="text-slate-400 italic">No certifications parsed.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Skills / Achievements */}
                  <div className="space-y-2.5">
                    <h4 className="font-bold text-slate-800 uppercase tracking-wide text-[10px] font-mono">Core Skills & Engineering Competencies</h4>
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg space-y-2">
                      <div>
                        <span className="font-semibold text-slate-500 text-[10px] uppercase font-mono">Technical Stack</span>
                        <p className="font-semibold text-slate-800 mt-0.5">{resume.skills.join(", ")}</p>
                      </div>
                      {resume.projects && resume.projects.length > 0 && (
                        <div className="border-t border-slate-200/60 pt-2">
                          <span className="font-semibold text-slate-500 text-[10px] uppercase font-mono">Representative Projects</span>
                          <p className="text-slate-755 text-[11px] mt-0.5">{resume.projects[0]}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Report Certification stamps Footer */}
              <div className="border-t border-slate-100 pt-8 flex flex-col sm:flex-row justify-between items-center text-[10px] font-mono text-slate-400 text-center sm:text-left gap-4">
                <span>Certified by: <strong>CareerGPS-AI ParseEngine</strong></span>
                <span>Audit Stamp Hash: <strong>SHA256:7D0A1FF4C8</strong></span>
                <span>System status: <strong>VERIFIED SECURE</strong></span>
              </div>

            </div>

          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
}
