/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

"use client";

import React, { useState, useEffect } from 'react';
import { useCareer } from '../../lib/state';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { calculateAtsScore } from '../../lib/atsScoring';
import { classifyCategory, classifySeniority, calculateIndustryConfidenceScore } from '../../lib/careerAnalysis';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  Sparkles, TrendingUp, DollarSign, Briefcase, BookOpen, ExternalLink, 
  ArrowRight, CheckCircle2, ChevronRight, AlertTriangle, PlayCircle, HelpCircle, Eye, FileText,
  ShieldCheck, Check, AlertCircle, Award, ListChecks, Search, Compass
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';

export default function ResultsPage() {
  const { state, setPage } = useCareer();
  const { resume, goal, analysis } = state;
  const [mounted, setMounted] = useState<boolean>(false);

  // Set mounted state to bypass Next SSR hydration discrepancies on recharts
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!analysis || !goal || !resume) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <AlertTriangle className="h-12 w-12 text-amber-500 animate-bounce" />
          <h2 className="font-display text-xl font-bold text-slate-800">No Career Analysis Exists</h2>
          <p className="text-slate-500 text-xs max-w-sm">
            Please navigate to the resume upload wizard and define your specific career destination goals first.
          </p>
          <Button onClick={() => setPage('upload')} className="bg-blue-600 text-white hover:bg-blue-700 font-semibold py-2 px-4 rounded shadow-sm">
            Configure Analysis
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const atsScoreResult = calculateAtsScore(resume, goal);
  const detectedCategory = classifyCategory(resume, goal);
  const detectedSeniority = classifySeniority(resume);
  const industryConfidence = calculateIndustryConfidenceScore(resume, detectedCategory);

  const formatCurrency = (val: number, cur: string) => {
    if (cur === "INR") {
      return `${(val / 100000).toFixed(1)} LPA`;
    }
    if (cur === "PHP") {
      return `₱${val.toLocaleString()}`;
    }
    if (cur === "GBP") {
      return `£${val.toLocaleString()}`;
    }
    if (cur === "SGD") {
      return `S$${val.toLocaleString()}`;
    }
    return `$${val.toLocaleString()}`;
  };

  // Preprocess chart data structure for comparative Recharts
  const chartData = analysis.skillMatches.map(skill => ({
    name: skill.name,
    "Your Level": skill.userScore,
    "Required Level": skill.requiredScore,
    gap: skill.gap > 0 ? skill.gap : 0,
  }));

  // Helper text styling for job fits
  const getFitBadgeVariant = (fit: string) => {
    switch (fit) {
      case 'Excellent': return 'success';
      case 'Good': return 'info';
      case 'Moderate': return 'warning';
      default: return 'destructive';
    }
  };

  return (
    <div id="results-layout" className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main id="results-main" className="flex-1 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full text-left">
        
        {/* Page title header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info" className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800 border-blue-200">
                {detectedCategory} Track
              </Badge>
              <Badge variant="info" className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border-emerald-200">
                Seniority: {detectedSeniority}
              </Badge>
              <span className="text-xs text-slate-400 font-mono">
                Evaluated 2026-05-24
              </span>
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
              AI Career Vectors & Gap Analysis
            </h1>
            <p className="text-sm text-slate-500">
              {goal.analysisMode === 'current' ? (
                <span>A complete benchmark match report analyzing your skills, market demand, and learning trajectory within your <strong>detected current profession track</strong>.</span>
              ) : (
                <span>A comprehensive overlay of your background against standard requirements for <strong className="text-slate-800 font-semibold">{goal.targetRole}</strong> {goal.targetCompany ? `at ` : ""}<strong className="text-slate-800 font-semibold">{goal.targetCompany || ""}</strong>.</span>
              )}
            </p>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            <Button
              id="btn-results-roadmap"
              onClick={() => setPage('dashboard')}
              className="bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow-sm text-xs py-2 px-4"
            >
              View Milestone Roadmap
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Button>
            
            <Button
              id="btn-results-pdf"
              variant="outline"
              onClick={() => setPage('report')}
              className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs py-2 px-4 shadow-xs"
            >
              Export Report
            </Button>
          </div>
        </div>

        {/* Source Resume Metadata Banner showing passed uploaded file data */}
        <div id="results-resume-banner" className="mt-6 p-4 bg-blue-50/50 border border-blue-100 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 animate-fade-in shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="font-semibold text-slate-800 block">Analyzed Resume Source File</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="font-mono text-blue-700 bg-white border border-blue-100 px-1.5 py-0.5 rounded text-[11px] font-bold">
                  {resume.uploadedFileName || "resume.pdf"}
                </span>
                <span className="text-slate-400 font-mono text-[10px] bg-slate-100 whitespace-nowrap px-1 rounded">
                  {resume.uploadedFileSize || "Unknown Size"}
                </span>
              </div>
            </div>
          </div>
          <div className="border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-150 flex items-center justify-between sm:justify-end gap-2 text-right">
            <div>
              <span className="text-slate-400 block text-[10px] font-semibold uppercase tracking-wider font-mono">Candidate Profile</span>
              <strong className="text-slate-800 text-sm font-semibold">{resume.name}</strong>
            </div>
          </div>
        </div>

        {/* Benchmarking Mode Configuration Summary showing Current vs Target Profession clearly and never mixing them */}
        <div id="results-benchmark-summary" className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider font-mono">Current Profession</span>
              <strong className="text-slate-800 text-sm font-bold">{resume.currentRole || "Profession Detected from Resume"}</strong>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider font-mono">Target Profession</span>
              <strong className="text-slate-800 text-sm font-bold">
                {goal.analysisMode === 'current' ? (
                  <span className="text-indigo-600 italic">None - Current Career Benchmark Analysis</span>
                ) : (
                  <span>{goal.targetRole} {goal.targetCompany ? `at ${goal.targetCompany}` : ""}</span>
                )}
              </strong>
            </div>
          </div>
        </div>

        {/* ATS Real-time Optimizer Engine Score Card */}
        {atsScoreResult && (
          <div id="results-ats-scoring-section" className="mt-8 animate-fade-in text-left">
            <Card className="border-blue-150 bg-white shadow-xs overflow-hidden rounded-xl">
              <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-950 p-5 text-white flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 block" />
                    ATS Resume Evaluation Matrix
                  </h2>
                  <p className="text-blue-200 text-xs mt-0.5 font-medium">
                    Real-time structure scanner matching algorithm, strictly scored against professional recruiter criteria.
                  </p>
                </div>
                <Badge className="bg-blue-800 text-blue-100 border-none font-semibold text-[10px] tracking-wider uppercase font-mono px-2 py-1">
                  LIVE ATS ENGINE v2.6
                </Badge>
              </div>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* Circle score chart */}
                  <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 bg-slate-50 border border-slate-100 rounded-xl text-center space-y-4">
                    <div className="relative flex items-center justify-center">
                      <svg className="w-32 h-32 transform -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="52"
                          stroke="#e1e8f0"
                          strokeWidth="8"
                          fill="transparent"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="52"
                          stroke={atsScoreResult.ats_score >= 80 ? "#10b981" : atsScoreResult.ats_score >= 60 ? "#3b82f6" : "#f59e0b"}
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray={2 * Math.PI * 52}
                          strokeDashoffset={2 * Math.PI * 52 * (1 - atsScoreResult.ats_score / 100)}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <div className="absolute text-center flex flex-col items-center justify-center">
                        <span className="text-4xl font-extrabold text-slate-900 font-display block leading-none">
                          {atsScoreResult.ats_score}%
                        </span>
                        <span className="text-[9px] text-slate-400 select-none uppercase tracking-wider font-extrabold block mt-1.5 font-mono">
                          ATS MATCH
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold shadow-xs ${
                        atsScoreResult.ats_score >= 80 
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : atsScoreResult.ats_score >= 60 
                            ? "bg-blue-50 text-blue-800 border border-blue-250"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}>
                        {atsScoreResult.ats_score >= 80 
                          ? "Highly Optimized (ATS Approved)" 
                          : atsScoreResult.ats_score >= 60 
                            ? "Review Gaps (Good Potential)" 
                            : "Essential Revisions Required"}
                      </span>
                      <p className="text-[10px] text-slate-500 italic max-w-xs leading-relaxed mt-1 font-medium">
                        {atsScoreResult.ats_score >= 80 
                          ? "Fabulous! Your parsed resume features proper layout compliance, technical skills density, and email/phone structure." 
                          : atsScoreResult.ats_score >= 60 
                            ? "Your resume has correct layout vectors, but we suggest integrating target keys to improve ranking scores."
                            : "Some essential content milestones (education, projects, email, or experience tags) seem thin or unparsed."}
                      </p>
                    </div>
                  </div>

                  {/* Four Progressive Bars */}
                  <div className="lg:col-span-8 space-y-5">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2">
                      Weighted Category Breakdown
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 font-sans">
                      {/* Metric 1: Contact Info */}
                      <div id="ats-metric-contact" className="space-y-1.5 text-left">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 block shrink-0" />
                            Contact Information <span className="text-[10px] text-slate-400 font-normal font-mono">(10%)</span>
                          </span>
                          <span className="font-mono font-bold text-slate-800">{atsScoreResult.contact_score}%</span>
                        </div>
                        <Progress value={atsScoreResult.contact_score} indicatorClassName="bg-indigo-600 h-2" />
                      </div>

                      {/* Metric 2: Sections */}
                      <div id="ats-metric-sections" className="space-y-1.5 text-left">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 block shrink-0" />
                            Resume Section Completeness <span className="text-[10px] text-slate-400 font-normal font-mono">(30%)</span>
                          </span>
                          <span className="font-mono font-bold text-slate-800">{atsScoreResult.section_score}%</span>
                        </div>
                        <Progress value={atsScoreResult.section_score} indicatorClassName="bg-blue-600 h-2" />
                      </div>

                      {/* Metric 3: Keywords */}
                      <div id="ats-metric-keywords" className="space-y-1.5 text-left">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 block shrink-0" />
                            Keyword Density Quality <span className="text-[10px] text-slate-400 font-normal font-mono">(40%)</span>
                          </span>
                          <span className="font-mono font-bold text-slate-800">{atsScoreResult.keyword_score}%</span>
                        </div>
                        <Progress value={atsScoreResult.keyword_score} indicatorClassName="bg-emerald-500 h-2" />
                      </div>

                      {/* Metric 4: Readability */}
                      <div id="ats-metric-readability" className="space-y-1.5 text-left">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 block shrink-0" />
                            Formatting & Readability <span className="text-[10px] text-slate-400 font-normal font-mono">(20%)</span>
                          </span>
                          <span className="font-mono font-bold text-slate-800">{atsScoreResult.readability_score}%</span>
                        </div>
                        <Progress value={atsScoreResult.readability_score} indicatorClassName="bg-amber-500 h-2" />
                      </div>
                    </div>

                    {/* Recommendations inside card */}
                    {atsScoreResult.recommendations.length > 0 && (
                      <div className="pt-4 border-t border-slate-100 text-left">
                        <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                          <Award className="h-3.5 w-3.5 text-amber-500 shrink-0 block" />
                          Targeted Improvement Recommendations ({atsScoreResult.recommendations.length})
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] leading-relaxed text-slate-600">
                          {atsScoreResult.recommendations.map((rec, rIdx) => (
                            <div key={rIdx} className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg flex items-start gap-2 text-slate-700 font-medium">
                              <span className="text-blue-600 text-[11px] shrink-0 font-bold font-mono">&rarr;</span>
                              <span>{rec}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Hero stat cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 pt-8">
          
          {/* Fit score Card */}
          <Card className="border-slate-200 shadow-xs md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                Overall Match Index
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-5xl font-extrabold text-slate-900 font-display">
                  {analysis.overallMatchScore}%
                </span>
                <span className="text-xs text-slate-400 font-mono">Fit</span>
              </div>
              <Progress value={analysis.overallMatchScore} indicatorClassName="bg-blue-600 h-2" />
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-500">Tier Matrix Fit:</span>
                <Badge variant={getFitBadgeVariant(analysis.jobFitIndex)}>
                  {analysis.jobFitIndex}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Market demand Index */}
          <Card className="border-slate-200 shadow-xs md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                Market Velocity Score
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-5xl font-extrabold text-slate-900 font-display">
                  {analysis.marketDemandScore}%
                </span>
                <TrendingUp className="h-5 w-5 text-emerald-500" />
              </div>
              <Progress value={analysis.marketDemandScore} indicatorClassName="bg-emerald-500 h-2" />
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>Active Open Roles:</span>
                <span className="font-semibold text-slate-800 font-mono">High Velocity</span>
              </div>
            </CardContent>
          </Card>

          {/* Industry Confidence Card */}
          <Card className="border-slate-200 shadow-xs md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                Industry Confidence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-5xl font-extrabold text-slate-900 font-display">
                  {industryConfidence.score}%
                </span>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1 py-0.5 rounded font-mono font-bold leading-none select-none uppercase">
                  ACTIVE
                </span>
              </div>
              <Progress value={industryConfidence.score} indicatorClassName="bg-indigo-600 h-2" />
              <div className="text-[10px] text-slate-500 leading-normal pt-1">
                <span className="font-semibold block text-[9px] uppercase tracking-wider font-mono text-slate-400">Detected Keywords</span>
                {industryConfidence.matchedKeywords.length > 0 ? (
                  <div className="flex flex-wrap gap-1 mt-1 font-mono text-[9px]">
                    {industryConfidence.matchedKeywords.slice(0, 4).map((kw, idx) => (
                      <span key={idx} className="bg-slate-100 px-1 py-0.5 rounded capitalize text-slate-700 font-bold border border-slate-200">
                        {kw}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="italic block mt-1 text-slate-400">Resume evidence only</span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Salary Benchmark list */}
          <Card className="border-slate-200 shadow-xs md:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono flex items-center justify-between">
                <span>Salary Benchmarks ({analysis.salaryBenchmark.currency || "USD"})</span>
                <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold">
                  Target Company Matrix
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100/50">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Min Limit</div>
                  <div className="text-sm font-extrabold text-slate-800 font-display mt-0.5">
                    {formatCurrency(analysis.salaryBenchmark.min, analysis.salaryBenchmark.currency)}
                  </div>
                </div>
                <div className="bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/30">
                  <div className="text-[10px] font-mono text-blue-600 uppercase font-semibold">Median Salary</div>
                  <div className="text-sm font-extrabold text-blue-800 font-display mt-0.5 font-sans">
                    {formatCurrency(analysis.salaryBenchmark.median, analysis.salaryBenchmark.currency)}
                  </div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100/50">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Peak Limit</div>
                  <div className="text-sm font-extrabold text-slate-800 font-display mt-0.5">
                    {formatCurrency(analysis.salaryBenchmark.max, analysis.salaryBenchmark.currency)}
                  </div>
                </div>
              </div>

              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <DollarSign className="h-3 w-3 animate-pulse" /> Based on 240+ verified salaries mapped dynamically via sector industry reports.
              </span>
            </CardContent>
          </Card>

        </div>

        {/* Skill Gap chart Recharts row */}
        <div id="skills-chart-row" className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
          
          <Card className="border-slate-200 shadow-xs lg:col-span-7">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">Comparative Skills Competency Dial</CardTitle>
                  <CardDescription className="text-xs">Your Current Competence vs Destination Goal expectations.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full pt-2">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      barGap={3}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} stroke="#f1f5f9" />
                      <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={11} fontStyle="italic" />
                      <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={90} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                        cursor={{ fill: '#f8fafc' }}
                      />
                      <Legend verticalAlign="top" height={36} iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="Your Level" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={8} />
                      <Bar dataKey="Required Level" fill="#94a3b8" radius={[0, 4, 4, 0]} barSize={8} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-xs text-slate-400">
                    Loading comparative skill vectors...
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats sidebar mapping alternative roles */}
          <Card className="border-slate-200 shadow-xs lg:col-span-5 flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Alternative Trajectory Matches</CardTitle>
              <CardDescription className="text-xs">Identified adjacent paths matching your current background skills.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
              {analysis.suggestedRoles.map((role, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-100/80 transition-all">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-800 leading-none flex items-center gap-1.5">
                      {role.title}
                      {role.title.includes('Target') && (
                        <Badge variant="info" className="text-[8px] tracking-[0.05em] uppercase font-bold py-0.5 px-1 bg-blue-100 text-blue-700 border-none">
                          Goal
                        </Badge>
                      )}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-2">
                      <span>Open Opportunities: <strong className="font-mono">{role.openingsCount}</strong></span>
                      <span>•</span>
                      <span>Avg: <strong className="font-mono">{role.avgSalary}</strong></span>
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-400 font-mono block">Match Rate</span>
                    <span className="text-sm font-extrabold text-blue-600 font-mono">
                      {role.matchRate}%
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

        </div>

        {/* Detailed Skills Matrix lists grouped by category */}
        <div id="skills-matrix-row" className="pt-8">
          <Card className="border-slate-200 shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base font-semibold">Skill Breakdown Matrix & Learning Resources</CardTitle>
                  <CardDescription className="text-xs">Explicit list of core gaps matched against industry-specific training plans.</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-[10px] font-mono">Gaps: {analysis.skillMatches.filter(s => s.gap > 0).length}</Badge>
                  <Badge variant="outline" className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border-emerald-100">Satisfied: {analysis.skillMatches.filter(s => s.gap <= 0).length}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-mono font-bold">
                      <th className="p-4">SKILL NAME</th>
                      <th className="p-4">CATEGORY</th>
                      <th className="p-4">EVALUATION</th>
                      <th className="p-4">GAP MARGIN</th>
                      <th className="p-4">RECOMMENDED STUDIES</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analysis.skillMatches.map((skill, index) => {
                      const hasGap = skill.gap > 0;
                      return (
                        <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                          {/* name info */}
                          <td className="p-4 font-semibold text-slate-950">
                            <div>{skill.name}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1 font-mono font-normal">
                              <span>Confidence:</span>
                              <span className={`font-semibold uppercase tracking-wider text-[9px] ${
                                skill.confidence === "High" ? "text-emerald-600" : skill.confidence === "Medium" ? "text-blue-600" : "text-amber-600"
                              }`}>
                                {skill.confidence || "Low"}
                              </span>
                              <span className="text-[10px] text-slate-400 font-sans italic">
                                ({skill.confidenceReason || "resume evidence only"})
                              </span>
                            </div>
                            {skill.evidenceSnippets && skill.evidenceSnippets.length > 0 && (
                              <div className="mt-2 text-[10px] space-y-1 border-l-2 border-indigo-200 pl-2 bg-slate-50/60 py-1.5 pr-2 rounded-r max-w-sm">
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
                          </td>
                          {/* category */}
                          <td className="p-4">
                            <Badge variant="secondary" className="text-[10px] bg-slate-100 text-slate-700">
                              {skill.category}
                            </Badge>
                          </td>
                          {/* progress score of evaluation */}
                          <td className="p-4">
                            {skill.category === "Soft Skills" ? (
                              <div className="flex flex-col gap-1">
                                <span className="text-[8px] uppercase tracking-wider font-mono text-slate-400 font-bold leading-none">Evidence Level</span>
                                <span className={`inline-flex items-center rounded px-2 py-0.5 font-bold text-[10px] font-mono leading-none max-w-max border ${
                                  skill.evidenceLevel === "Strong" 
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
                                    : skill.evidenceLevel === "Moderate"
                                      ? "bg-blue-50 text-blue-800 border-blue-200"
                                      : skill.evidenceLevel === "Limited"
                                        ? "bg-amber-50 text-amber-800 border-amber-200"
                                        : "bg-slate-50 text-slate-600 border-slate-200"
                                }`}>
                                  {skill.evidenceLevel || "Not Found"}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 max-w-[140px]">
                                <span className="font-mono text-slate-500 min-w-[36px] text-right">{skill.userScore}%</span>
                                <Progress value={skill.userScore} indicatorClassName={hasGap ? "bg-amber-500" : "bg-blue-600"} className="h-1.5" />
                                <span className="font-mono text-slate-400">({skill.requiredScore}%)</span>
                              </div>
                            )}
                          </td>
                          {/* Gap level indicators */}
                          <td className="p-4 font-mono font-semibold">
                            {skill.category === "Soft Skills" ? (
                              skill.evidenceLevel === "Strong" || skill.evidenceLevel === "Moderate" ? (
                                <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded font-mono text-[10px]">
                                  Sufficient ✔
                                </span>
                              ) : (
                                <span className="text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded font-mono text-[10px]">
                                  Review Needed ⚠
                                </span>
                              )
                            ) : hasGap ? (
                              <span className="text-red-500 bg-red-50 border border-red-100 px-2 py-0.5 rounded font-mono text-[10px]">
                                -{skill.gap}% Gap
                              </span>
                            ) : (
                              <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded font-mono text-[10px]">
                                Satisfied ✔
                              </span>
                            )}
                          </td>
                          {/* resource list */}
                          <td className="p-4">
                            {skill.resources && skill.resources.length > 0 ? (
                              <div className="space-y-1.5">
                                {skill.resources.map((res, rIdx) => (
                                  <a
                                    key={rIdx}
                                    href={res.link}
                                    className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors max-w-[280px] break-words leading-snug group"
                                  >
                                    <BookOpen className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                    <span>{res.provider}: <strong className="font-medium">{res.title}</strong></span>
                                    <Badge variant="outline" className="text-[8px] px-1 py-0 h-4 border-slate-100 bg-slate-50 text-slate-400 leading-none translate-y-[1px]">
                                      {res.type}
                                    </Badge>
                                  </a>
                                ))}
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">No resources needed. Skill matched.</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Extracted Resume Details Grid Column Section */}
        <div id="results-resume-extracted-details" className="pt-8">
          <Card className="border-slate-200 shadow-xs">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-semibold flex items-center gap-1.5">
                <FileText className="h-5 w-5 text-blue-600 block" />
                Parsed Resume Comprehensive Profile
              </CardTitle>
              <CardDescription className="text-xs">
                Detailed extraction matrix parsed directly from your uploaded {resume.uploadedFileName || "document"}.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Education */}
                <div className="space-y-3">
                  <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400 border-b border-slate-100 pb-1.5 flex items-center gap-2">
                    🎓 Education Highlights
                  </h3>
                  {resume.education && resume.education.length > 0 ? (
                    <ul className="space-y-2 list-disc pl-4 text-xs text-slate-600">
                      {resume.education.map((edu, idx) => (
                        <li key={idx} className="leading-relaxed font-medium text-slate-800">{edu}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No education records found or parsed.</p>
                  )}
                </div>

                {/* Certifications */}
                <div className="space-y-3">
                  <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400 border-b border-slate-100 pb-1.5 flex items-center gap-2">
                    🎖️ Certifications & Credentials
                  </h3>
                  {resume.certifications && resume.certifications.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {resume.certifications.map((certs, idx) => (
                        <span key={idx} className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-xs">
                          {certs}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No certifications listed.</p>
                  )}
                </div>

                {/* Experience History */}
                <div className="space-y-3 md:col-span-2">
                  <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                    💼 Work History & Industry Milestones
                  </h3>
                  {resume.experience && resume.experience.length > 0 ? (
                    <div className="space-y-4">
                      {resume.experience.map((exp, idx) => (
                        <div key={idx} className="p-3.5 bg-slate-50/50 border border-slate-100 rounded-lg flex items-start gap-3">
                          <div className="h-5 w-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-[10px] font-bold shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <p className="text-xs leading-relaxed text-slate-700 whitespace-pre-line font-medium text-slate-800">
                            {exp}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No professional milestone entries parsed.</p>
                  )}
                </div>

                {/* Projects */}
                <div className="space-y-3 md:col-span-2">
                  <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                    ⚙️ Key Projects & Engineering Contributions
                  </h3>
                  {resume.projects && resume.projects.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {resume.projects.map((proj, idx) => (
                        <div key={idx} className="p-3.5 bg-sky-50/20 border border-sky-100/50 rounded-lg text-xs leading-relaxed text-slate-600 block font-medium">
                          <span className="font-semibold text-slate-800 block mb-1">Project Highlight #{idx+1}</span>
                          {proj}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No project highlights extracted.</p>
                  )}
                </div>

              </div>
            </CardContent>
          </Card>
        </div>

      </main>

      <Footer />
    </div>
  );
}
