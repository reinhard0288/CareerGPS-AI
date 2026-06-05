/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

"use client";

import React, { useState } from 'react';
import { useCareer } from '../../lib/state';
import { safeFetchJson } from '../../lib/apiHelper';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { 
  Sparkles, FileText, CheckCircle2, AlertTriangle, HelpCircle, 
  ArrowRight, Award, Trash2, Zap, AlertCircle, Info, Copy, Check,
  Target, PlusCircle, Bookmark, Compass, RefreshCw
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { JdMatchResult } from '../../types';

const SAMPLE_JOB_DESCRIPTIONS = [
  {
    title: "Senior React & Node Developer",
    company: "Stripe",
    text: `About the Role:
We are looking for a Senior React Developer to join our dashboard team. 
Key Requirements:
- 5+ years of active experience with React, TypeScript, and state management (Zustand/Redux).
- Strong command of server side API proxies, Node.js, and Express.
- Experience with Tailwind CSS and creating high-performance interactive charts.
- Passion for visual polish, CSS variables, and accessibility.`
  },
  {
    title: "Healthcare AR Calling Specialist",
    company: "Optum Health",
    text: `Job Description:
We are hiring an Accounts Receivable (AR) Calling professional to expedite payer collection lifecycles.
Responsibilities:
- Call insurance companies to resolve invoice gridlocks and claim edits.
- Negotiate denials and re-verify primary/secondary coordination of benefits (COB).
- Knowledge of ICD-10 medical coding terminologies and standard clearinghouse portals.`
  },
  {
    title: "AI & Machine Learning Engineer",
    company: "Google",
    text: `Role Summary:
Google AI Studio Labs is seeking an AI/ML Software Engineer to build agentic coding assistants.
Minimum Qualifications:
- Proficiency in Python, TypeScript, and prompt engineering with Google Gemini models.
- Exposure to Vector Databases (Pinecone/ChromaDB), RAG (Retrieval-Augmented Generation), and langchain architectures.
- Background in optimizing LLM context window limits and system prompt parameters.`
  }
];

export default function MatchPage() {
  const { state, setPage, saveMatchResult, setRewriteTransfer, clearMatchHistory } = useCareer();
  
  const [jobDescription, setJobDescription] = useState<string>(() => state.activeJobDescription || "");
  const [isMatching, setIsMatching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const [matchResult, setMatchResult] = useState<JdMatchResult | null>(() => state.activeMatchResult || null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handlePresetSelect = (text: string) => {
    setJobDescription(text);
    setError(null);
  };

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.resume) {
      setError("Please go to the Upload section and parse a resume first to run the Match comparison.");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please input or select a Job Description to proceed.");
      return;
    }

    setIsMatching(true);
    setError(null);

    try {
      const data = await safeFetchJson("/api/match-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: state.resume,
          jobDescription: jobDescription.trim()
        })
      });

      if (!data.success) {
        throw new Error(data.error || "Failed to make comparison against Job Description.");
      }

      setMatchResult(data.data);
      saveMatchResult(jobDescription.trim(), data.data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong while executing the matching engine.");
    } finally {
      setIsMatching(false);
    }
  };

  const copyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1500);
    });
  };

  const handleReset = () => {
    setJobDescription("");
    setMatchResult(null);
    setError(null);
  };

  const handleFixMismatch = (rec: any) => {
    setRewriteTransfer({
      bulletText: rec.description,
      targetRole: state.goal?.targetRole || state.resume?.currentRole || "Professional",
      recommendation: rec.description,
      missingKeywords: matchResult?.missingKeywords || [],
      jdContext: jobDescription,
    });
    setPage('rewrite');
  };

  return (
    <div id="match-page-container" className="flex flex-col min-h-screen bg-slate-50 text-left">
      <Navbar />

      <main className="flex-grow mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 w-full">
        
        {/* Header section */}
        <div className="mb-8 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-100/50 mb-3 animate-pulse">
            <Target className="h-3.5 w-3.5 text-indigo-600" />
            <span>AI Resume Relevance Matcher</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Job Description Target Matcher
          </h1>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Paste any professional job description to scan skill congruencies, identify missing keywords, and reveal tailored resume improvements backstopped by exact evidence citation.
          </p>
        </div>

        {/* Outer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Panel: Input Coordinates */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Status indicators and checks */}
            {!state.resume ? (
              <Card id="card-match-warning" className="border-amber-200 bg-amber-50/50 shadow-2xs">
                <CardContent className="pt-5 space-y-3.5 text-xs text-amber-800 leading-relaxed">
                  <div className="flex items-center gap-2 font-bold text-amber-900">
                    <AlertTriangle className="h-4.5 w-4.5 text-amber-600" />
                    <span>Active Resume Profile Missing</span>
                  </div>
                  <p>
                    The matching engine requires parsed resume parameters to perform semantic vector alignment. Please upload a PDF or DOCX file first.
                  </p>
                  <Button
                    onClick={() => setPage('upload')}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs h-9 shadow-xs shrink-0 cursor-pointer"
                  >
                    Go Upload Resume First
                    <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-emerald-200 bg-emerald-50/30">
                <CardContent className="pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold">Resume Active: </span>
                      <span className="font-mono text-[11px] bg-emerald-100/80 px-1.5 py-0.5 rounded text-emerald-900 truncate max-w-[140px] inline-block align-bottom">
                        {state.resume.uploadedFileName || state.resume.name || "Parsed Resume"}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPage('upload')}
                    className="text-xs h-8 text-emerald-700 hover:bg-emerald-100/50 cursor-pointer"
                  >
                    Change Resume
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card id="card-match-inputs" className="border-slate-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold text-slate-900">1. Paste Target Job Description</CardTitle>
                <CardDescription className="text-xs">
                  Copy and paste the vacancy specification or pick a preset sample below to verify accuracy.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                
                {/* Presets Grid */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-slate-500 block">Select vacancies from premium companies:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SAMPLE_JOB_DESCRIPTIONS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handlePresetSelect(preset.text)}
                        className={`text-left p-2.5 rounded-lg border text-xs cursor-pointer transition-all hover:bg-slate-50 ${
                          jobDescription === preset.text
                            ? 'bg-indigo-50/80 border-indigo-300 text-indigo-900 shadow-2xs font-semibold'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        <span className="block font-bold truncate">{preset.title}</span>
                        <span className="text-[10px] text-slate-400 font-mono block">@{preset.company}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleCompare} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">Full Job Description text:</label>
                    <textarea
                      required
                      rows={8}
                      value={jobDescription}
                      onChange={(e) => {
                        setJobDescription(e.target.value);
                        setError(null);
                      }}
                      placeholder="Paste the role summary, qualifications, core components, and skills criteria..."
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-indigo-600"
                    />
                  </div>

                  {error && (
                    <div className="rounded-md bg-rose-50 border border-rose-100 p-3 flex gap-2 items-start text-xs text-rose-800 leading-tight">
                      <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                      <p className="font-medium">{error}</p>
                    </div>
                  )}

                  <div className="flex gap-2.5 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReset}
                      className="flex-1 text-xs h-9 border-slate-200 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5 mr-1" />
                      Clear
                    </Button>

                    <Button
                      type="submit"
                      disabled={isMatching || !state.resume || !jobDescription.trim()}
                      className="flex-[2] bg-indigo-600 text-white hover:bg-indigo-700 text-xs h-9 disabled:opacity-50 cursor-pointer shadow-xs font-bold"
                    >
                      {isMatching ? (
                        <>
                          <div className="animate-spin h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent mr-2" />
                          Matching Vector Skills...
                        </>
                      ) : (
                        <>
                          <Target className="h-3.5 w-3.5 mr-1.5" />
                          Compare & Match Resume
                        </>
                      )}
                    </Button>
                  </div>
                </form>

              </CardContent>
            </Card>

            {/* Recent Match History */}
            {state.matchHistory && state.matchHistory.length > 0 && (
              <Card className="border-slate-200 bg-white shadow-xs">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xs font-bold text-slate-600 uppercase font-mono tracking-wider flex items-center gap-1.5">
                      <Bookmark className="h-4 w-4 text-indigo-550" />
                      Recent Match History ({state.matchHistory.length})
                    </CardTitle>
                    <Button 
                      variant="ghost" 
                      onClick={clearMatchHistory} 
                      className="text-[10px] h-6 px-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 cursor-pointer font-bold"
                    >
                      Clear All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 pb-4">
                  <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1">
                    {state.matchHistory.map((historyItem, idx) => {
                      const snippet = historyItem.jobDescription.length > 80 
                        ? historyItem.jobDescription.substring(0, 80) + "..." 
                        : historyItem.jobDescription;
                      
                      return (
                        <div 
                          key={idx}
                          role="button"
                          onClick={() => {
                            setJobDescription(historyItem.jobDescription);
                            setMatchResult(historyItem.result);
                          }}
                          className={`p-2.5 rounded-lg border text-xs cursor-pointer text-left transition-all hover:bg-slate-50 ${
                            jobDescription === historyItem.jobDescription
                              ? 'bg-indigo-50 border-indigo-300 text-indigo-950 font-semibold'
                              : 'bg-white border-slate-100 text-slate-600'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2.5 border-b border-dashed border-slate-100 pb-1 mb-1.5 font-mono text-[9px] text-slate-400">
                            <span>{new Date(historyItem.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            <Badge className={`${
                              historyItem.result.matchScore >= 80 
                                ? 'bg-emerald-50 text-emerald-705 hover:bg-emerald-50 hover:text-emerald-705 border border-emerald-100' 
                                : historyItem.result.matchScore >= 60 
                                  ? 'bg-amber-55 text-amber-705 hover:bg-amber-55 hover:text-amber-750 border border-amber-100' 
                                  : 'bg-indigo-50 text-indigo-705 hover:bg-indigo-50 hover:text-indigo-705 border border-indigo-100'
                            } text-[8px] font-bold font-mono tracking-wide px-1.5 py-0.5 rounded`}>
                              Score: {historyItem.result.matchScore}%
                            </Badge>
                          </div>
                          <p className="line-clamp-2 text-[10px] text-slate-500 font-sans italic leading-normal">
                            "{snippet}"
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

          </div>

          {/* Right Panel: Scoring & Semantic Evaluation Output */}
          <div className="lg:col-span-7">
            
            {isMatching ? (
              <div className="border border-dashed border-indigo-200 rounded-xl bg-white p-16 text-center space-y-4 shadow-xs">
                <div className="flex items-center justify-center">
                  <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-semibold text-slate-800 text-sm">Orchestrating Vector Comparison...</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    Analyzing keyword densities, missing skills matrices, and establishing recommended revision logs with grounded evidence tags.
                  </p>
                </div>
              </div>
            ) : matchResult ? (
              <div className="space-y-6 animate-fade-in">
                
                {/* Scoring Header Banner */}
                <Card id="match-card-score" className="border-indigo-100 bg-gradient-to-br from-indigo-50/40 via-white to-blue-50/30 shadow-xs overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                      <div className="space-y-1.5 text-center sm:text-left">
                        <span className="text-[10px] font-mono uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold">
                          Alignment Index
                        </span>
                        <h2 className="text-xl font-bold text-slate-900 font-display">
                          Semantic Role Compatibility Score
                        </h2>
                        <p className="text-xs text-slate-500 max-w-md">
                          Calculated directly out of required overlap between parsed experience items and explicit JD credentials.
                        </p>
                      </div>

                      {/* Score circle gauge */}
                      <div className="relative flex items-center justify-center shrink-0">
                        <svg className="w-24 h-24 transform -rotate-90">
                          <circle
                            cx="48"
                            cy="48"
                            r="42"
                            stroke="#e2e8f0"
                            strokeWidth="8"
                            fill="transparent"
                          />
                          <circle
                            cx="48"
                            cy="48"
                            r="42"
                            stroke={matchResult.matchScore >= 80 ? "#10b981" : matchResult.matchScore >= 60 ? "#d97706" : "#4f46e5"}
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={`${2 * Math.PI * 42}`}
                            strokeDashoffset={`${2 * Math.PI * 42 * (1 - matchResult.matchScore / 100)}`}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-2xl font-black text-slate-800 font-sans tracking-tight">
                            {matchResult.matchScore}%
                          </span>
                          <span className="text-[9px] font-mono text-slate-400 font-bold uppercase leading-none">
                            {matchResult.matchScore >= 80 ? 'Strong' : matchResult.matchScore >= 60 ? 'Moderate' : 'Low'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Grid for Skills overlapping details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Matching Skills */}
                  <Card className="border-slate-200 bg-white">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        <span>Matching Resume Skills ({matchResult.matchingSkills.length})</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {matchResult.matchingSkills.length === 0 ? (
                        <span className="text-xs text-slate-400 italic font-sans block">No explicit skill overlap identified.</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {matchResult.matchingSkills.map((sk, sId) => (
                            <span key={sId} className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 font-sans">
                              {sk}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Missing Skills */}
                  <Card className="border-slate-200 bg-white">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <span>Missing Required Skills ({matchResult.missingSkills.length})</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {matchResult.missingSkills.length === 0 ? (
                        <span className="text-xs text-emerald-600 font-sans font-medium block">Complete skill set match reached!</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {matchResult.missingSkills.map((sk, sId) => (
                            <span key={sId} className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-100 font-sans">
                              {sk}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                </div>

                {/* Missing Keywords Section */}
                <Card className="border-slate-200 bg-white">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold text-slate-600 uppercase font-mono tracking-wider">
                      Missing Terminology & Critical Keywords ({matchResult.missingKeywords.length})
                    </CardTitle>
                    <CardDescription className="text-[11px] leading-tight text-slate-400">
                      These specific nouns, platforms, or process keywords were identified in the Job Description but do not form a semantic match within your resume segments.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {matchResult.missingKeywords.length === 0 ? (
                      <div className="text-xs text-slate-400 italic">No missing critical keywords.</div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {matchResult.missingKeywords.map((kw, kwId) => (
                          <span key={kwId} className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 rounded-md border border-slate-200 font-sans">
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Recommended Resume Changes & Evidence Logs */}
                <div className="space-y-3.5">
                  <h3 className="text-sm font-bold text-slate-800 uppercase font-mono tracking-wider pl-1 flex items-center gap-1.5">
                    <Info className="h-4.5 w-4.5 text-indigo-500" />
                    Recommended Resume Adaptations
                  </h3>
                  
                  {matchResult.recommendedChanges.length === 0 ? (
                    <div className="border border-slate-200 rounded-xl p-6 bg-white text-center text-xs text-slate-500 italic">
                      No adaptation suggestions - your current profile maps exceptionally well!
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {matchResult.recommendedChanges.map((rec, rIdx) => (
                        <div 
                          key={rIdx} 
                          className="bg-white border border-slate-200 hover:border-indigo-100 rounded-xl p-4 shadow-3xs hover:shadow-2xs transition-all space-y-3 text-left"
                        >
                          {/* Title & Tag Row */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 block shrink-0" />
                              Recommendation #{rIdx + 1}:
                            </span>
                            <div className="flex items-center gap-1.5">
                              <Badge className="bg-indigo-50 text-indigo-700 hover:bg-indigo-50 font-bold text-[9px] font-mono tracking-wide uppercase border border-indigo-100">
                                {rec.changeType}
                              </Badge>
                              <Badge className="bg-slate-50 text-slate-500 hover:bg-slate-50 text-[10px] font-semibold border border-slate-200">
                                {rec.section}
                              </Badge>
                            </div>
                          </div>

                          {/* Recommendation Details */}
                          <div className="space-y-2">
                            <div className="text-xs text-slate-800 leading-relaxed font-sans font-medium">
                              {rec.description}
                            </div>
                            
                            {/* Copy helper */}
                            <div className="flex justify-end pr-1">
                              <button
                                type="button"
                                onClick={() => copyText(rec.description, rIdx)}
                                className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                              >
                                {copiedIndex === rIdx ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                                    Copied!
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" />
                                    Copy instructions
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* JD Evidence Grounding Statement */}
                          <div className="p-2.5 bg-slate-50/70 border border-slate-100/80 rounded-lg text-[10px] space-y-1">
                            <span className="font-mono text-[9px] text-indigo-600 block uppercase font-black tracking-wider leading-none">
                              Job Description Evidence:
                            </span>
                            <p className="text-slate-500 italic leading-normal">
                              "{rec.evidence}"
                            </p>
                          </div>

                          {/* Fix Mismatch Actions */}
                          <div className="flex justify-between items-center pt-2 border-t border-slate-150 mt-2">
                            <span className="text-[10px] text-slate-400 font-mono">
                              Transfer contextual match fields directly
                            </span>
                            <Button
                              onClick={() => handleFixMismatch(rec)}
                              size="sm"
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-8 px-3 gap-1.5 cursor-pointer shadow-xs"
                            >
                              <Zap className="h-3 w-3 fill-amber-300 stroke-amber-300" />
                              Fix Mismatch
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>

              </div>
            ) : (
              <div className="border border-dashed border-slate-200 rounded-xl bg-white p-16 text-center text-slate-400 space-y-3 shadow-2xs">
                <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mx-auto">
                  <Target className="h-5 w-5" />
                </div>
                <div className="text-xs font-semibold text-slate-600">Pending Matching Evaluation</div>
                <p className="text-[11px] text-slate-405 max-w-sm mx-auto leading-relaxed">
                  Input or select a professional vacancy spec on the left panel, and click Compare to compute scoring metrics and targeted resume improvements.
                </p>
              </div>
            )}

          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
}
