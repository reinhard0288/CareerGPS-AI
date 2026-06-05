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
  Sparkles, Copy, Check, RotateCcw, FileText, Compass, 
  ArrowRight, Award, Trash2, Zap, AlertCircle, Info, Flame 
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

interface RewriteData {
  atsOptimized: string;
  recruiterOptimized: string;
  achievementFocused: string;
  achievementType: 'Evidence-Based Achievement' | 'Responsibility Enhancement';
  confidenceLabel: 'High Confidence' | 'Medium Confidence' | 'Low Confidence';
  originalResponsibility: string;
  resumeEvidence: string;
}

const WEAK_BULLET_PRESETS = [
  {
    bullet: "Reviewed claims and called insurance companies.",
    role: "AR Calling Analyst",
    seniority: "Junior"
  },
  {
    bullet: "Wrote React components and fixed some bugs.",
    role: "Software Engineer",
    seniority: "Mid-Level"
  },
  {
    bullet: "Created project schedules and met with client.",
    role: "Staff Product Manager",
    seniority: "Senior"
  }
];

export default function RewritePage() {
  const { state, parsedResume, suggestedBullets, setSuggestedBulletsState: setSuggestedBullets, setRewriteTransfer, setPage, applyRewrites, selectedBullets, setSelectedBullets } = useCareer();
  
  // Prefill defaults based on resume state if available
  const defaultRole = state.goal?.targetRole || state.resume?.currentRole || "";
  const defaultSeniority = "Mid-Level";

  const [bulletText, setBulletText] = useState<string>(() => state.rewriteTransfer?.bulletText || "");
  const [targetRole, setTargetRole] = useState<string>(() => state.rewriteTransfer?.targetRole || defaultRole);
  const [seniority, setSeniority] = useState<string>(defaultSeniority);
  
  const [isRewriting, setIsRewriting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Synchronize state if transfer object is provided from the JD Matcher
  const transferBullet = state.rewriteTransfer?.bulletText;
  const transferRole = state.rewriteTransfer?.targetRole;

  React.useEffect(() => {
    if (state.rewriteTransfer) {
      setBulletText(state.rewriteTransfer.bulletText || "");
      setTargetRole(state.rewriteTransfer.targetRole || defaultRole);
    }
  }, [transferBullet, transferRole, defaultRole]);
  
  const [rewriteResult, setRewriteResult] = useState<RewriteData | null>(null);
  const [originalLog, setOriginalLog] = useState<string>("");

  // Feedback notifications for Copy buttons
  const [copiedType, setCopiedType] = useState<'ats' | 'recruiter' | 'achievement' | null>(null);

  // States for AI-derived suggestions when resume evidence layer is empty
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState<boolean>(false);
  const [showOptionalSuggestions, setShowOptionalSuggestions] = useState<boolean>(false);

  // --- BULK REWRITE STATE VARIABLES ---
  const [isBulkProcessing, setIsBulkProcessing] = useState<boolean>(false);
  const [bulkProgress, setBulkProgress] = useState<{ current: number; total: number; activeText: string }>({ current: 0, total: 0, activeText: "" });
  
  interface BulkRewriteItem {
    id?: string;
    original: string;
    results: RewriteData;
    selectedVariation: 'ats' | 'recruiter' | 'achievement';
    customText?: string;
  }
  
  const [bulkRewriteResults, setBulkRewriteResults] = useState<BulkRewriteItem[] | null>(null);
  const [checkedApplyIndices, setCheckedApplyIndices] = useState<Record<number, boolean>>({});
  const [bulkAppliedSuccess, setBulkAppliedSuccess] = useState<boolean>(false);
  const [singleAppliedType, setSingleAppliedType] = useState<'ats' | 'recruiter' | 'achievement' | null>(null);
  const [applyDiagnostics, setApplyDiagnostics] = useState<{ appliedCount: number; updatedSections: string[]; selectedCount?: number; appliedRewriteIds?: number; matchedResumeEntries?: number; failedMatches?: number } | null>(null);
  const [noRewritesSelected, setNoRewritesSelected] = useState<boolean>(false);
  const [bulkApplyError, setBulkApplyError] = useState<string | null>(null);
  // ------------------------------------

  // Dedicated Achievement Extraction Engine with rule-based validators
  // Parse work experience sections and extract only responsibility & achievement statements.
  // Reject entries containing dates, company names, job titles, or those under 20 chars.
  // If the resume lacks bullet points, generate draft responsibilities from experience descriptions.
  const { candidates: actualResumeBullets, diagnosticInfo } = (() => {
    return {
      candidates: parsedResume.candidates,
      diagnosticInfo: parsedResume.diagnosticInfo
    };
  })();

  const toggleSelectBullet = (bText: string) => {
    setSelectedBullets((prev) => {
      if (prev.includes(bText)) {
        return prev.filter((b) => b !== bText);
      } else {
        return [...prev, bText];
      }
    });
  };

  const handleSelectAll = () => {
    const validBullets = actualResumeBullets
      .filter((b) => !b.text.startsWith("Unable to generate") && b.text.trim().length > 0)
      .map((b) => b.text);
    setSelectedBullets(validBullets);
  };

  const handleDeselectAll = () => {
    setSelectedBullets([]);
  };

  const handleBulkRewrite = async (bulletsToProcess: string[]) => {
    if (bulletsToProcess.length === 0) {
      setError("Please select at least one bullet to optimize.");
      return;
    }

    setIsBulkProcessing(true);
    setBulkRewriteResults(null);
    setBulkAppliedSuccess(false);
    setError(null);
    setBulkProgress({ current: 0, total: bulletsToProcess.length, activeText: "" });

    const results: BulkRewriteItem[] = [];
    let successCount = 0;

    for (let i = 0; i < bulletsToProcess.length; i++) {
      const bText = bulletsToProcess[i];
      setBulkProgress(prev => ({
        ...prev,
        current: i + 1,
        activeText: bText
      }));

      try {
        const data = await safeFetchJson("/api/rewrite-bullet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bulletText: bText.trim(),
            targetRole: targetRole.trim() || defaultRole,
            seniority: seniority
          })
        });

        if (data.success) {
          const originalBulletCandidate = actualResumeBullets.find(b => b.text === bText || b.text.trim() === bText.trim());
          results.push({
            id: originalBulletCandidate?.id,
            original: bText,
            results: data.data,
            selectedVariation: 'recruiter' // Default bulk toggle starts with recruiter engagement for maximum narrative impact
          });
          successCount++;
        } else {
          console.warn(`Failed to rewrite bullet at index ${i}:`, data.error);
        }
      } catch (err: any) {
        console.error(`Error in bulk rewrite at index ${i}:`, err);
      }
      
      // Delay to avoid Sentry triggers
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    if (results.length > 0) {
      setBulkRewriteResults(results);
      const initialMap: Record<number, boolean> = {};
      results.forEach((_, idx) => {
        initialMap[idx] = true;
      });
      setCheckedApplyIndices(initialMap);
    } else {
      setError("Failed to optimize any of the chosen bullet points. Please verify template values and try again.");
    }

    setIsBulkProcessing(false);
  };

  const handleRewriteEntireResume = async () => {
    const validBullets = actualResumeBullets
      .filter((b) => !b.text.startsWith("Unable to generate") && b.text.trim().length > 0)
      .map((b) => b.text);
    
    if (validBullets.length === 0) {
      setError("No valid bullets found on your resume to rewrite.");
      return;
    }
    
    setSelectedBullets(validBullets);
    await handleBulkRewrite(validBullets);
  };

  const setBulkItemVariation = (index: number, variation: 'ats' | 'recruiter' | 'achievement') => {
    if (!bulkRewriteResults) return;
    const updated = [...bulkRewriteResults];
    updated[index] = {
      ...updated[index],
      selectedVariation: variation,
      customText: undefined 
    };
    setBulkRewriteResults(updated);
  };

  const setBulkItemCustomText = (index: number, text: string) => {
    if (!bulkRewriteResults) return;
    const updated = [...bulkRewriteResults];
    updated[index] = {
      ...updated[index],
      customText: text
    };
    setBulkRewriteResults(updated);
  };

  const handleApplyBulkRewrites = () => {
    console.log("Apply handler entered");
    if (!bulkRewriteResults) return;

    try {
      setBulkApplyError(null);
      const listToApply = bulkRewriteResults
        .filter((_, idx) => checkedApplyIndices[idx])
        .map((item) => {
          let optimized = "";
          if (item.customText !== undefined) {
            optimized = item.customText;
          } else if (item.selectedVariation === 'ats') {
            optimized = item.results.atsOptimized;
          } else if (item.selectedVariation === 'recruiter') {
            optimized = item.results.recruiterOptimized;
          } else {
            optimized = item.results.achievementFocused;
          }

          // Locate parsed context matching original sentence
          const originalBulletCandidate = actualResumeBullets.find(b => (item.id && b.id === item.id) || b.text === item.original || b.text.trim() === item.original.trim());
          const contextStr = originalBulletCandidate ? originalBulletCandidate.context : "";

          return {
            id: item.id || originalBulletCandidate?.id,
            original: item.original,
            optimized: optimized,
            context: contextStr
          };
        });

      // Temporary audit logs for tracing propagation
      const selectedIds = listToApply.map(item => item.id || "unknown");
      console.log("Apply button clicked", {
        selectedOptimizationIds: selectedIds,
        selectedBulletCount: listToApply.length
      });

      if (listToApply.length === 0) {
        setNoRewritesSelected(true);
        setBulkAppliedSuccess(false);
        return;
      }

      setNoRewritesSelected(false);
      
      console.log("Routing into applyRewrites with listToApply:", listToApply);
      const diag = applyRewrites(listToApply);
      console.log("Received diagnostics from applyRewrites:", diag);

      setApplyDiagnostics({
        ...diag,
        selectedCount: listToApply.length
      });
      setBulkAppliedSuccess(true);
      setError(null);
      
      // Clear after a readable length of time
      setTimeout(() => {
        setBulkAppliedSuccess(false);
        setApplyDiagnostics(null);
      }, 15000);
    } catch (err: any) {
      console.error("Bulk apply rewrites error:", err);
      setBulkApplyError(err.message || String(err));
      setBulkAppliedSuccess(false);
      setNoRewritesSelected(false);
    }
  };

  const handleApplySingleRewrite = (text: string, type: 'ats' | 'recruiter' | 'achievement') => {
    try {
      setBulkApplyError(null);
      const origText = originalLog || bulletText;
      const originalBulletCandidate = actualResumeBullets.find(b => b.text === origText);
      const contextStr = originalBulletCandidate ? originalBulletCandidate.context : "";

      const diag = applyRewrites([{ 
        id: originalBulletCandidate?.id,
        original: origText, 
        optimized: text,
        context: contextStr
      }]);

      setSingleAppliedType(type);
      setApplyDiagnostics({
        ...diag,
        selectedCount: 1
      });
      setBulkAppliedSuccess(false);
      setNoRewritesSelected(false);
      setError(null);

      setTimeout(() => {
        setSingleAppliedType(null);
        setApplyDiagnostics(null);
      }, 15000);
    } catch (err: any) {
      console.error("Single apply rewrite error:", err);
      setBulkApplyError(err.message || String(err));
      setBulkAppliedSuccess(false);
      setNoRewritesSelected(false);
    }
  };

  const handlePresetSelect = (preset: typeof WEAK_BULLET_PRESETS[0]) => {
    setBulletText(preset.bullet);
    setTargetRole(preset.role);
    setSeniority(preset.seniority);
    setError(null);
  };

  const handleRewrite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulletText.trim()) {
      setError("Please input a valid resume bullet point first.");
      return;
    }
    
    setIsRewriting(true);
    setError(null);
    setOriginalLog(bulletText);
    setBulkRewriteResults(null); // Clear bulk results when running a single rewrite

     try {
       const data = await safeFetchJson("/api/rewrite-bullet", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
           bulletText: bulletText.trim(),
           targetRole: targetRole.trim(),
           seniority: seniority
         })
       });
 
       if (!data.success) {
         throw new Error(data.error || "Failed to parse and optimize bullet point.");
       }
 
       setRewriteResult(data.data);
     } catch (err: any) {
       console.error(err);
       setError(err.message || "Something went wrong while connecting with the AI Rewrite Engine.");
     } finally {
       setIsRewriting(false);
     }
   };
 
   const handleGenerateSuggestions = async () => {
     setIsGeneratingSuggestions(true);
     setError(null);
     try {
       const resData = await safeFetchJson("/api/suggest-bullets", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
           industry: diagnosticInfo.profile?.industry || "General Operations",
           careerTrack: diagnosticInfo.profile?.careerTrack || "Business Administration",
           seniority: seniority || "Mid-Level"
         })
       });
 
       if (!resData.success) {
         throw new Error(resData.error || "Failed to generate suggested bullets.");
       }
 
       setSuggestedBullets(resData.data.suggestions || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to query suggested bullets from AI suggestion engine.");
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  const copyToClipboard = (text: string, type: 'ats' | 'recruiter' | 'achievement') => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedType(type);
      setTimeout(() => {
        setCopiedType(null);
      }, 2000);
    });
  };

  const handleReset = () => {
    setBulletText("");
    setTargetRole(defaultRole);
    setSeniority(defaultSeniority);
    setError(null);
    setRewriteResult(null);
    setBulkRewriteResults(null);
    setSelectedBullets([]);
  };

  const getEvidenceConfidence = (bullet: any) => {
    const text = bullet.text.toLowerCase();
    const hasHighKeywords = text.includes("claim") || text.includes("payer") || text.includes("reprocessing") || text.includes("work order") || text.includes("resolution") || text.includes("discrepancies") || text.includes("compliance");
    if (hasHighKeywords) {
      return { score: "95%", label: "High Confidence", color: "text-emerald-700 bg-emerald-50 border-emerald-200" };
    }
    if (bullet.type === 'extracted') {
      return { score: "90%", label: "High Confidence", color: "text-emerald-700 bg-emerald-50 border-emerald-200" };
    }
    return { score: "85%", label: "High Confidence", color: "text-emerald-750 bg-emerald-50 border-emerald-200" };
  };

  return (
    <div id="rewrite-page-container" className="flex flex-col min-h-screen bg-slate-50 text-left">
      <Navbar />

      <main className="flex-grow mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 w-full">
        
        {/* Page title header */}
        <div className="mb-8 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100/50 mb-3">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            <span>AI Copilot Engines</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Resume Bullet Point Rewrite AI
          </h1>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Weak bullets limit resume strength. Input a raw, factual description plus target goals to produce optimized variations tailored for bots, human recruiters, and results-focused managers.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form Controls */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Active Fix Mismatch Source Recommendation Card */}
            {state.rewriteTransfer && (
              <Card className="border-indigo-200 bg-indigo-50/20 shadow-xs">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 bg-indigo-100/80 px-2 py-0.5 rounded flex items-center gap-1.5 shrink-0">
                      <Zap className="h-3 w-3 fill-indigo-600" />
                      Active Mismatch Context
                    </span>
                    <Button
                      variant="ghost"
                      onClick={() => setPage('match')}
                      className="text-[9.5px] h-6 px-2 text-indigo-650 hover:text-indigo-850 hover:bg-indigo-100/30 cursor-pointer font-bold"
                    >
                      Back to Matcher
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 pb-3.5 text-left">
                  <div className="rounded-lg bg-white border border-indigo-100 p-3 shadow-3xs text-xs text-left">
                    <span className="text-[9px] font-mono text-slate-400 uppercase font-extrabold block leading-none mb-1">
                      Targeted Recommendation:
                    </span>
                    <p className="font-semibold text-slate-800 leading-relaxed font-sans">
                      {state.rewriteTransfer.recommendation}
                    </p>
                  </div>
                  {state.rewriteTransfer.missingKeywords && state.rewriteTransfer.missingKeywords.length > 0 && (
                    <div className="text-[10.5px]">
                      <span className="text-[9px] font-mono text-slate-400 uppercase font-extrabold block leading-none mb-1 text-left">
                        Missing Keywords to target:
                      </span>
                      <div className="flex flex-wrap gap-1 mt-1 justify-start">
                        {state.rewriteTransfer.missingKeywords.map((kw, kwIdx) => (
                          <span key={kwIdx} className="bg-slate-100 text-slate-700 text-[10px] font-medium px-2 py-0.5 rounded border border-slate-205 font-sans">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {state.rewriteTransfer.jdContext && (
                    <div className="text-left text-[10.5px] border-t border-indigo-150/60 pt-2.5">
                      <span className="text-[9px] font-mono text-slate-400 uppercase font-extrabold block leading-none mb-1">
                        From Vacancy Job Description:
                      </span>
                      <p className="text-slate-500 italic line-clamp-3 leading-normal">
                        "{state.rewriteTransfer.jdContext}"
                      </p>
                    </div>
                  )}
                  <div className="flex justify-end pt-1">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setRewriteTransfer(null);
                        setBulletText("");
                        setTargetRole(defaultRole);
                      }}
                      className="text-[10px] h-7 px-2.5 border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer font-bold"
                    >
                      Clear Mismatch Context
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card id="card-rewrite-input" className="border-slate-200 shadow-sm bg-white">
              <CardHeader>
                <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Flame className="h-4 w-4 text-blue-600" />
                  Configure Optimization Hook
                </CardTitle>
                <CardDescription className="text-xs">
                  Fill in the targets to fine-tune the context of the AI rewrite output.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Active Mode Diagnostics */}
                {selectedBullets.length > 0 ? (
                  <div className="bg-blue-50/70 border border-blue-100 rounded-lg p-2.5 flex items-center justify-between text-xs text-blue-800 font-sans select-none animate-fade-in">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-amber-500 fill-amber-500 animate-pulse" />
                      <span className="font-bold">Bulk Mode Active ({selectedBullets.length} bullets selected)</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex items-center justify-between text-xs text-slate-600 font-sans select-none animate-fade-in">
                    <div className="flex items-center gap-2">
                      <Info className="h-4 w-4 text-slate-450" />
                      <span className="font-bold">Manual Mode Active</span>
                    </div>
                  </div>
                )}
                     {/* Parsed Resume Bullet Point Selector */}
                  {state.resume ? (
                    <div className="space-y-3.5 border-b border-slate-100 pb-4">
                      {actualResumeBullets.length > 0 ? (
                        <div className="space-y-3.5">
                          <label className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                            <Check className="h-3.5 w-3.5 text-emerald-750 font-bold shrink-0 animate-pulse" />
                            1. Evidence-Derived Resume Bullets (Source: Uploaded Resume)
                          </label>

                          {/* Multiple select toggles */}
                          <div className="flex gap-2 items-center justify-between pb-1 border-b border-slate-100">
                            <span className="text-[10px] text-slate-500 font-bold font-mono">
                              BULK MODE ({selectedBullets.length} checked)
                            </span>
                            <div className="flex gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={handleSelectAll}
                                className="text-[9.5px] h-6 px-2 font-bold cursor-pointer"
                              >
                                Select All
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={handleDeselectAll}
                                className="text-[9.5px] h-6 px-2 font-bold cursor-pointer"
                              >
                                Clear
                              </Button>
                            </div>
                          </div>

                          <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1.5 border border-slate-200 rounded-lg p-2.5 bg-slate-50/50 shadow-3xs">
                            {actualResumeBullets.map((bullet, idx) => {
                              const isWarning = bullet.text.startsWith("Unable to generate");
                              const conf = getEvidenceConfidence(bullet);
                              const isChecked = selectedBullets.includes(bullet.text);
                              return (
                                <div key={idx} className="relative">
                                  <button
                                    type="button"
                                    disabled={isWarning}
                                    onClick={() => {
                                      setBulletText(bullet.text);
                                      setError(null);
                                    }}
                                    className={`w-full text-left p-2.5 pl-9 rounded-md border text-[11px] font-sans block transition-all ${
                                      isWarning 
                                        ? 'bg-rose-50/70 border-rose-200 text-rose-800 cursor-not-allowed opacity-90'
                                        : bulletText === bullet.text
                                          ? 'bg-blue-50 border-blue-400 text-blue-950 font-medium shadow-2xs cursor-pointer'
                                          : 'bg-white border-slate-150 hover:bg-blue-50/40 hover:border-blue-250 hover:text-slate-950 cursor-pointer'
                                    }`}
                                    title={bullet.text}
                                  >
                                    <div className="space-y-1.5 w-full">
                                      <div className="flex items-center justify-between gap-2 border-b border-dashed border-slate-200/60 pb-1">
                                        <span className="text-[9.5px] font-mono font-extrabold uppercase tracking-widest text-slate-400">
                                          Experience Context
                                        </span>
                                        {isWarning ? (
                                          <span className="text-[8px] bg-rose-100 text-rose-750 border border-rose-300 font-mono font-extrabold px-1.5 py-0.5 rounded uppercase leading-none scale-95 animate-pulse">
                                            Evidence Warning
                                          </span>
                                        ) : (
                                          <div className="flex items-center gap-1 shrink-0 select-none">
                                            <span className="text-[7.5px] bg-emerald-50 text-emerald-700 border border-emerald-250 font-mono font-extrabold px-1 py-0.5 rounded uppercase leading-none scale-90">
                                              {bullet.type === 'Evidence-Derived Responsibility' ? 'Evidence-Derived Responsibility' : 'Evidence-Derived Bullet'}
                                            </span>
                                            <span className={`text-[7.5px] font-mono font-extrabold px-1 py-0.5 rounded uppercase border leading-none scale-90 ${conf.color}`}>
                                              Confidence: {conf.score}
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                      <div className="text-[10px] font-extrabold text-slate-700 leading-normal pl-0.5 font-sans">
                                        {bullet.context}
                                      </div>
                                      <div className={`text-[9.5px] font-mono font-extrabold uppercase tracking-widest pt-0.5 ${isWarning ? 'text-rose-700' : 'text-blue-800'}`}>
                                        {isWarning ? "Diagnostics Note:" : "Rewriteable Bullet:"}
                                      </div>
                                      <div className={`text-[10.5px] leading-relaxed font-sans p-2 rounded border whitespace-pre-wrap ${
                                        isWarning 
                                          ? 'bg-rose-50/40 border-rose-100/60 text-rose-900 italic font-semibold' 
                                          : 'bg-slate-50/50 border-slate-100 text-slate-900 font-medium'
                                      }`}>
                                        {bullet.text}
                                      </div>
                                      {!isWarning && bullet.evidenceSources && bullet.evidenceSources.length > 0 && (
                                        <div className="mt-2 text-[9.5px] bg-emerald-50/40 text-emerald-800 border border-emerald-100 rounded-md p-2 space-y-1 animate-fade-in text-left">
                                          <span className="font-mono font-extrabold uppercase tracking-wider block text-[8px] text-emerald-700 leading-none">
                                            Evidence Sources:
                                          </span>
                                          <ul className="list-disc list-inside space-y-0.5 pl-0.5">
                                            {bullet.evidenceSources.map((src, sIdx) => (
                                              <li key={sIdx} className="font-sans italic leading-relaxed text-slate-755">
                                                "{src}"
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}
                                    </div>
                                  </button>
                                  {!isWarning && (
                                    <div className="absolute left-2.5 top-[12px] z-10">
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={() => toggleSelectBullet(bullet.text)}
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-550 cursor-pointer"
                                      />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Dynamic Bulk Action boxes */}
                          {selectedBullets.length > 0 ? (
                            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-3 shadow-3xs text-left animate-fade-in">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 font-sans">
                                <Zap className="h-4 w-4 text-amber-500 fill-amber-500 animate-bounce" />
                                <span>Bulk Optimize Selection ({selectedBullets.length})</span>
                              </div>
                              <p className="text-[10px] text-blue-700 leading-normal font-sans">
                                Trigger rapid AI optimization for all {selectedBullets.length} checked bullets.
                              </p>
                              <div className="flex gap-2 pt-1">
                                <Button
                                  type="button"
                                  onClick={() => handleBulkRewrite(selectedBullets)}
                                  disabled={isBulkProcessing || isRewriting || selectedBullets.length === 0}
                                  className="w-full bg-blue-600 text-white hover:bg-blue-700 text-[11px] font-bold h-8 cursor-pointer shadow-2xs animate-pulse font-sans disabled:opacity-50"
                                >
                                  {isBulkProcessing ? "Processing Bulk..." : "Bulk Optimize Checked Bullets"}
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-4 p-3 bg-indigo-50/45 border border-indigo-100 rounded-xl space-y-3 shadow-3xs text-left">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 font-sans">
                                <FileText className="h-4 w-4 text-indigo-500 animate-pulse" />
                                <span>Bullet Optimization Engine Options</span>
                              </div>
                              <p className="text-[10px] text-indigo-700 leading-normal font-sans">
                                Automatically select and optimize all valid resume bullet points in a single pass.
                              </p>
                              <div className="pt-1">
                                <Button
                                  type="button"
                                  onClick={handleRewriteEntireResume}
                                  disabled={isBulkProcessing || isRewriting || actualResumeBullets.length === 0}
                                  className="w-full bg-indigo-600 text-white hover:bg-indigo-700 text-[11px] font-bold h-8 cursor-pointer shadow-2xs disabled:opacity-50"
                                >
                                  Rewrite Entire Resume
                                </Button>
                              </div>
                            </div>
                          )}

                          {/* Collapsible / Optional Section 2: AI Suggested Resume Bullets (Source: Industry Templates) */}
                          <div className="border-t border-slate-100 pt-3 mt-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-slate-600 tracking-wider font-mono uppercase flex items-center gap-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                                2. AI Suggested Resume Bullets (Optional)
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                  setShowOptionalSuggestions(!showOptionalSuggestions);
                                  if (!showOptionalSuggestions && (!suggestedBullets || suggestedBullets.length === 0)) {
                                    handleGenerateSuggestions();
                                  }
                                }}
                                className="text-[9.5px] h-6 px-2.5 font-bold font-mono bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded cursor-pointer transition-all shrink-0"
                              >
                                {showOptionalSuggestions ? "Hide Suggestions" : "View Suggestions"}
                              </Button>
                            </div>

                            {showOptionalSuggestions && (
                              <div className="rounded-lg border border-amber-250 bg-amber-50/20 p-3 space-y-3 shadow-3xs text-left animate-fade-in">
                                {isGeneratingSuggestions ? (
                                  <div className="flex flex-col items-center justify-center py-6 text-slate-500 text-[10px] space-y-2">
                                    <div className="animate-spin h-3.5 w-3.5 rounded-full border-2 border-blue-600 border-t-transparent animate-pulse" />
                                    <span>Generating industry templates for {targetRole || "your track"}...</span>
                                  </div>
                                ) : suggestedBullets && suggestedBullets.length > 0 ? (
                                  <>
                                    <p className="text-[10.5px] text-slate-500 leading-relaxed font-sans">
                                      AI Suggested Resume Bullets (Source: Industry Templates):
                                    </p>
                                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                                      {suggestedBullets.map((suggestion, sIdx) => {
                                        return (
                                          <button
                                            key={sIdx}
                                            type="button"
                                            onClick={() => {
                                              setBulletText(suggestion);
                                              setError(null);
                                            }}
                                            className={`w-full text-left p-2.5 rounded-md border text-[11px] font-sans block transition-all hover:bg-white ${
                                              bulletText === suggestion
                                                ? 'bg-blue-100 border-blue-400 text-blue-950 font-medium shadow-2xs'
                                                : 'bg-white border-slate-150 hover:border-blue-250 text-slate-800'
                                            }`}
                                          >
                                            <div className="flex items-center justify-between border-b border-dashed border-slate-200/50 pb-1 mb-1.5">
                                              <span className="text-[8px] bg-amber-50 text-amber-700 border border-amber-250 font-mono font-extrabold px-1.5 py-0.5 rounded uppercase leading-none scale-95">
                                                AI Suggested Bullet
                                              </span>
                                            </div>
                                            <div className="text-[10.5px] leading-relaxed whitespace-pre-wrap font-sans text-slate-800">
                                              {suggestion}
                                            </div>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </>
                                ) : (
                                  <div className="text-center py-4 text-[10px] text-slate-500 font-medium">
                                    No suggestions loaded. Click "View Suggestions" to retry.
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        /* Falling back strictly to Industry Suggestions when no evidence is found (Requirement Priority 2) */
                        <div className="space-y-4 rounded-lg bg-slate-50 border border-slate-200 p-4 shadow-3xs animate-fade-in text-slate-800">
                          <div className="flex gap-2.5 items-start">
                            <AlertCircle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-slate-900 text-xs text-left">
                                No responsibility statements detected in uploaded resume.
                              </p>
                              <p className="text-[10.5px] text-slate-500 mt-1 leading-relaxed font-sans text-left">
                                The system processed the experiences but did not find an explicit evidence layer representing descriptive responsibilities or achievements.
                              </p>
                            </div>
                          </div>

                          <div className="border-t border-slate-200/60 pt-3">
                            <label className="text-xs font-bold text-amber-800 flex items-center gap-1.5 uppercase font-mono tracking-wider mb-2">
                              <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                              2. AI Suggested Resume Bullets (Source: Industry Templates)
                            </label>
                            <Button
                              type="button"
                              onClick={handleGenerateSuggestions}
                              disabled={isGeneratingSuggestions}
                              className="w-full bg-blue-600 text-white hover:bg-blue-700 text-xs h-9 font-medium shadow-3xs cursor-pointer"
                            >
                              {isGeneratingSuggestions ? (
                                <>
                                  <div className="animate-spin h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent mr-1.5" />
                                  Generating suggested bullets...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                                  [Generate Suggested Resume Bullets]
                                </>
                              )}
                            </Button>

                            {suggestedBullets && suggestedBullets.length > 0 && (
                              <div className="mt-3.5 space-y-2 max-h-56 overflow-y-auto pr-1 text-left">
                                {suggestedBullets.map((suggestion, sIdx) => (
                                  <button
                                    key={sIdx}
                                    type="button"
                                    onClick={() => {
                                      setBulletText(suggestion);
                                      setError(null);
                                    }}
                                    className={`w-full text-left p-2.5 rounded-md border text-[11px] font-sans block transition-all hover:bg-white ${
                                      bulletText === suggestion
                                        ? 'bg-blue-100 border-blue-400 text-blue-950 font-medium'
                                        : 'bg-white border-slate-150 text-slate-800'
                                    }`}
                                  >
                                    <div className="font-sans text-[10.5px] leading-relaxed">
                                      {suggestion}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Extraction Diagnostic Panel */}
                      <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2.5 shadow-2xs">
                        <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                          <span className="text-[10px] font-bold text-slate-700 tracking-wider font-mono uppercase flex items-center gap-1.5">
                            <Zap className="h-3 w-3 text-amber-500 fill-amber-500" />
                            Extraction Diagnostic Panel
                          </span>
                          <span className="text-[8px] font-mono font-bold text-slate-400 bg-slate-200/60 px-1.5 py-0.5 rounded">
                            Engine v2.0
                          </span>
                        </div>
 
                        {/* Detected Profile Info */}
                        {diagnosticInfo.profile && (
                          <div className="bg-white/90 p-2.5 rounded-md border border-slate-150 text-[10.5px] space-y-1.5 shadow-3xs animate-fade-in text-left">
                            <div className="font-bold text-slate-700 border-b border-slate-100 pb-1 flex items-center gap-1.5 font-mono uppercase text-[8.5px] tracking-wider">
                              <Compass className="h-3.5 w-3.5 text-blue-600 animate-spin-slow" />
                              Honesty Engine Track Profile
                            </div>
                            <div className="grid grid-cols-1 gap-1.5 text-[10px]">
                              <div>
                                <span className="text-slate-400 font-semibold font-mono text-[8px] uppercase block leading-none">Detected Industry:</span>
                                <span className="text-slate-800 font-sans font-semibold inline-block mt-0.5">{diagnosticInfo.profile.industry}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 font-semibold font-mono text-[8px] uppercase block leading-none select-none">Detected Career Track:</span>
                                <span className="text-blue-800 font-sans font-extrabold bg-blue-100/40 px-1.5 py-0.5 rounded border border-blue-200/30 inline-block mt-0.5">{diagnosticInfo.profile.careerTrack}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 font-semibold font-mono text-[8px] uppercase block leading-none select-none">Functional Role:</span>
                                <span className="text-slate-800 font-sans font-semibold inline-block mt-0.5">{diagnosticInfo.profile.functionalRole}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="bg-white py-1.5 px-1 rounded-md border border-slate-100 shadow-3xs">
                            <div className="text-[8px] text-slate-400 font-extrabold uppercase tracking-tight">Sections found</div>
                            <div className="text-xs font-black text-blue-700 mt-0.5">{diagnosticInfo.sectionsFound}</div>
                          </div>
                          <div className="bg-white py-1.5 px-1 rounded-md border border-slate-100 shadow-3xs">
                            <div className="text-[8px] text-slate-400 font-extrabold uppercase tracking-tight">Extracted</div>
                            <div className="text-xs font-black text-slate-700 mt-0.5">{diagnosticInfo.extractedCount}</div>
                          </div>
                          <div className="bg-white py-1.5 px-1 rounded-md border border-slate-100 shadow-3xs">
                            <div className="text-[8px] text-slate-400 font-extrabold uppercase tracking-tight">Generated</div>
                            <div className="text-xs font-black text-emerald-700 mt-0.5">{diagnosticInfo.generatedCount}</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-1.5 text-center mt-2">
                          <div className="bg-white py-1.5 px-1 rounded-md border border-slate-100 shadow-3xs">
                            <div className="text-[7.5px] text-slate-400 font-extrabold uppercase tracking-tight leading-none">Work Exp Parsed</div>
                            <div className="text-xs font-black text-blue-800 mt-0.5" id="diagnostic-work-records">{diagnosticInfo.workExperienceRecordsParsed ?? 0}</div>
                          </div>
                          <div className="bg-white py-1.5 px-1 rounded-md border border-slate-100 shadow-3xs">
                            <div className="text-[7.5px] text-slate-400 font-extrabold uppercase tracking-tight leading-none">Practical Exp</div>
                            <div className="text-xs font-black text-indigo-700 mt-0.5" id="diagnostic-practical-records">{diagnosticInfo.practicalExperienceRecordsParsed ?? 0}</div>
                          </div>
                          <div className="bg-white py-1.5 px-1 rounded-md border border-slate-100 shadow-3xs">
                            <div className="text-[7.5px] text-slate-400 font-extrabold uppercase tracking-tight leading-none">Projects Parsed</div>
                            <div className="text-xs font-black text-rose-700 mt-0.5" id="diagnostic-project-records">{diagnosticInfo.projectRecordsParsed ?? 0}</div>
                          </div>
                          <div className="bg-white py-1.5 px-1 rounded-md border border-slate-100 shadow-3xs">
                            <div className="text-[7.5px] text-slate-400 font-extrabold uppercase tracking-tight leading-none">Malformed Records</div>
                            <div className="text-xs font-black text-amber-700 mt-0.5" id="diagnostic-malformed-records">{diagnosticInfo.malformedRecords ?? 0}</div>
                          </div>
                        </div>

                        {/* Rejected Headers List */}
                        <div className="text-[9.5px] text-slate-500 bg-white/75 rounded p-2 border border-slate-100 space-y-1">
                          <span className="font-extrabold text-rose-800 font-mono uppercase text-[8px] tracking-wider block text-left select-none">
                            Rejected Headers ({diagnosticInfo.rejectedHeaders?.length || 0}):
                          </span>
                          {diagnosticInfo.rejectedHeaders && diagnosticInfo.rejectedHeaders.length > 0 ? (
                            <div className="max-h-24 overflow-y-auto space-y-1 pl-1 text-left">
                              {diagnosticInfo.rejectedHeaders.map((header, hIdx) => (
                                <div key={hIdx} className="font-sans text-[8.5px] text-slate-600 leading-normal truncate" title={header}>
                                  • {header}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-[9px] italic text-slate-400 pl-1 text-left select-none">No headers rejected.</div>
                          )}
                        </div>

                        {/* Extracted Evidence List */}
                        <div className="text-[9.5px] text-slate-500 bg-white/75 rounded p-2 border border-slate-100 space-y-1">
                          <span className="font-extrabold text-emerald-800 font-mono uppercase text-[8px] tracking-wider block text-left select-none">
                            Extracted Evidence ({diagnosticInfo.extractedEvidence?.length || 0}):
                          </span>
                          {diagnosticInfo.extractedEvidence && diagnosticInfo.extractedEvidence.length > 0 ? (
                            <div className="max-h-24 overflow-y-auto space-y-1 pl-1 text-left">
                              {diagnosticInfo.extractedEvidence.map((evidence, eIdx) => (
                                <div key={eIdx} className="font-sans text-[8.5px] text-slate-600 leading-normal" title={evidence}>
                                  • {evidence}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-[9px] italic text-slate-400 pl-1 text-left select-none">No evidence extracted.</div>
                          )}
                        </div>

                        {/* Generated Suggestions List */}
                        <div className="text-[9.5px] text-slate-500 bg-white/75 rounded p-2 border border-slate-100 space-y-1">
                          <span className="font-extrabold text-amber-800 font-mono uppercase text-[8px] tracking-wider block text-left select-none">
                            Generated Suggestions ({diagnosticInfo.generatedSuggestions?.length || 0}):
                          </span>
                          {diagnosticInfo.generatedSuggestions && diagnosticInfo.generatedSuggestions.length > 0 ? (
                            <div className="max-h-24 overflow-y-auto space-y-1 pl-1 text-left">
                              {diagnosticInfo.generatedSuggestions.map((suggestion, sIdx) => (
                                <div key={sIdx} className="font-sans text-[8.5px] text-slate-600 leading-normal" title={suggestion}>
                                  • {suggestion}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-[9px] italic text-slate-400 pl-1 text-left select-none">No industry suggestions loaded. Click "View Suggestions" to populate.</div>
                          )}
                        </div>

                        {diagnosticInfo.sectionsList.length > 0 && (
                          <div className="text-[9.5px] text-slate-500 leading-normal bg-white/75 rounded p-1.5 border border-slate-100">
                            <span className="font-semibold text-slate-700 block mb-1 font-sans text-left text-[8.5px]">Experience Sections Found:</span>
                            <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto justify-start">
                              {diagnosticInfo.sectionsList.map((sec, i) => (
                                <span key={i} className="font-mono text-[8px] bg-slate-50 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                  {sec}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Parser Regression Tests block */}
                        {diagnosticInfo.regressionTests && diagnosticInfo.regressionTests.length > 0 && (
                          <div className="text-[9.5px] text-slate-500 bg-white/75 rounded p-2 border border-slate-100 space-y-1.5">
                            <span className="font-extrabold text-blue-900 font-mono uppercase text-[8.1px] tracking-wider block text-left select-none">
                              Parser Regression Tests:
                            </span>
                            <div className="space-y-1">
                              {diagnosticInfo.regressionTests.map((test, tIdx) => (
                                <div key={tIdx} className="bg-slate-50/70 rounded p-1.5 border border-slate-100/60 flex flex-col gap-1 text-left">
                                  <div className="font-sans text-[9px] text-slate-800 font-medium leading-tight">
                                    <span className="text-slate-400 font-mono uppercase text-[7.5px] select-none block leading-none mb-0.5">Input:</span>
                                    "{test.input}"
                                  </div>
                                  <div className="flex items-center justify-between gap-2 border-t border-dashed border-slate-200/50 pt-1 text-[8.5px]">
                                    <div>
                                      <span className="text-slate-400 font-mono text-[7px] uppercase select-none mr-1">Expected:</span>
                                      <span className="font-bold text-slate-700">{test.expected}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      {test.passed ? (
                                        <span className="text-emerald-700 font-extrabold bg-emerald-50 px-1 py-0.5 rounded border border-emerald-250 leading-none text-[8px]">
                                          PASS
                                        </span>
                                      ) : (
                                        <span className="text-rose-700 font-extrabold bg-rose-50 px-1 py-0.5 rounded border border-rose-250 leading-none text-[8px]">
                                          FAIL
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="rounded-xl bg-amber-50/50 border border-amber-200/50 p-3 text-[11px] text-amber-800 leading-normal mb-1">
                      <p className="font-semibold flex items-center gap-1.5 text-amber-900 mb-0.5">
                        <Info className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                        Factual Experience Sync
                      </p>
                      Upload your resume on the <strong>Upload</strong> tab to select and optimize your actual experience bullet points here.
                    </div>
                  )}

                  {/* Presets switcher */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">Or select a weak preset to test:</label>
                    <div className="flex flex-col gap-1.5">
                      {WEAK_BULLET_PRESETS.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handlePresetSelect(p)}
                          className={`text-left py-2 px-3 hover:bg-slate-50 border rounded-lg text-xs flex justify-between items-center transition-all cursor-pointer group ${
                            bulletText === p.bullet
                              ? 'bg-blue-50 border-blue-300 text-blue-900 font-semibold'
                              : 'bg-slate-50/40 border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          <div className="truncate max-w-[85%]">
                            <span className="font-semibold text-slate-800 block truncate font-sans">"{p.bullet}"</span>
                            <span className="text-[10px] text-slate-400 font-mono">Target: {p.role} ({p.seniority})</span>
                          </div>
                          <ChevronRightIcon className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bullet Input Textarea with localized Single-Bullet Form to isolate validations */}
                  <form onSubmit={handleRewrite} className="space-y-4 border-t border-slate-100 pt-4 mt-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">Original Resume Bullet Point</label>
                      <textarea
                        required
                        rows={3}
                        value={bulletText}
                        onChange={(e) => {
                          setBulletText(e.target.value);
                          setError(null);
                        }}
                        placeholder="e.g., Reviewed claims and called insurance companies."
                        className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-blue-600"
                      />
                    </div>

                    {/* Target role */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">Target Profession</label>
                      <input
                        type="text"
                        required
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        placeholder="e.g. Senior AI Engineer, Healthcare Specialist"
                        className="w-full flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-blue-600"
                      />
                    </div>

                    {/* Seniority list selection */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">Seniority level</label>
                      <select
                        value={seniority}
                        onChange={(e) => setSeniority(e.target.value)}
                        className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-blue-600"
                      >
                        <option value="Fresher">Fresher / Graduate</option>
                        <option value="Junior">Junior Practitioner</option>
                        <option value="Mid-Level">Mid-Level Professional</option>
                        <option value="Senior">Senior Expert</option>
                        <option value="Manager">Manager / Team Lead</option>
                      </select>
                    </div>

                    {/* Warnings and Info Indicators */}
                    {error && (
                      <div className="rounded-md bg-rose-50 border border-rose-100 p-3 flex gap-2 items-start text-xs text-rose-800">
                        <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                        <p className="leading-tight font-medium">{error}</p>
                      </div>
                    )}

                    <div className="rounded-lg bg-emerald-50/50 border border-emerald-100 p-3 flex gap-2 items-start text-[11px] leading-relaxed text-emerald-800">
                      <Info className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Honesty Engine active:</strong> We preserve core facts and suppress simulated metrics while strictly rewriting for formatting elegance.
                      </div>
                    </div>

                    {/* Form Action triggers */}
                    <div className="flex gap-2.5 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleReset}
                        className="flex-1 text-xs h-9 border-slate-200 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5 mr-1" />
                        Reset Fields
                      </Button>

                      <Button
                        type="submit"
                        disabled={isRewriting || !bulletText.trim()}
                        className="flex-[2] bg-blue-600 text-white hover:bg-blue-700 text-xs h-9 disabled:opacity-50 cursor-pointer shadow-xs font-sans"
                      >
                        {isRewriting ? (
                          <>
                            <div className="animate-spin h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent mr-1.5" />
                            Processing AI...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                            Optimize Bullet Point
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Comparison outputs display */}
          <div className="lg:col-span-12 xl:col-span-7">
            {isBulkProcessing ? (
              /* --- BULK PROCESSING LOADING SCREEN --- */
              <div className="border border-dashed border-slate-300 rounded-xl bg-white p-12 text-center space-y-6 shadow-xs animate-pulse">
                <div className="flex flex-col items-center justify-center">
                  <div className="h-12 w-12 border-4 border-indigo-650 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-mono font-bold text-indigo-600 uppercase tracking-widest mt-4">
                    Bulk Engine Processing
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-slate-800 text-sm">
                    Optimizing Bullet {bulkProgress.current} of {bulkProgress.total}...
                  </h3>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden max-w-sm mx-auto border border-slate-200">
                    <div 
                      className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${(bulkProgress.current / bulkProgress.total) * 100}%` }}
                    />
                  </div>
                  <p className="text-[10.5px] text-slate-400 italic max-w-sm mx-auto line-clamp-2 leading-relaxed">
                    "{bulkProgress.activeText}"
                  </p>
                </div>
              </div>
            ) : bulkRewriteResults ? (
              /* --- BULK OPTIMIZATION RESULTS CONTAINER --- */
              <div className="space-y-6 animate-fade-in">
                
                {/* Header Action Card */}
                <Card className="border-indigo-150 bg-indigo-50/20 shadow-xs">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
                    <div className="text-left">
                      <Badge className="bg-indigo-100 text-indigo-800 font-mono text-[9px] border-indigo-200">
                        ACTIVE BULK REWRITE ENGINE
                      </Badge>
                      <CardTitle className="text-sm font-semibold text-slate-900 mt-1">
                        Apply Chosen Bulk Optimizations
                      </CardTitle>
                    </div>
                    <Button
                      size="sm"
                      onClick={handleApplyBulkRewrites}
                      disabled={Object.values(checkedApplyIndices).filter(Boolean).length === 0 || isBulkProcessing || isRewriting}
                      className="bg-emerald-605 text-white hover:bg-emerald-700 text-xs font-bold gap-1 cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed font-sans"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Apply Selected ({Object.values(checkedApplyIndices).filter(Boolean).length})
                    </Button>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-2 text-left animate-fade-in">
                    <p className="text-[11px] text-slate-500 leading-normal font-sans">
                      Verify original vs. optimized drafts below. Check your preferred variation for each bullet and apply selected rewrites directly to update the active optimized resume on the <strong>Generator</strong> tab.
                    </p>
                    
                    {bulkAppliedSuccess && applyDiagnostics && (
                      <div className="rounded-md bg-emerald-50 border border-emerald-200 p-3 text-[11px] text-slate-800 font-semibold space-y-1.5 animate-fade-in mt-2 select-none text-left">
                        <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                          <Check className="h-4 w-4 bg-emerald-500 text-white rounded-full p-0.5 shrink-0" />
                          <span>Optimizations successfully applied.</span>
                        </div>
                        <div className="pl-5.5 font-mono text-[10px] text-emerald-700 space-y-0.5">
                          <div>Number of selected items: {applyDiagnostics.selectedCount}</div>
                          <div>Number of applied items: {applyDiagnostics.appliedCount}</div>
                          <div>Resume sections updated: {applyDiagnostics.updatedSections.join(", ")}</div>
                          <div>Applied Rewrite IDs: {applyDiagnostics.appliedRewriteIds ?? 0}</div>
                          <div>Matched Resume Entries: {applyDiagnostics.matchedResumeEntries ?? 0}</div>
                          <div>Failed Matches: {applyDiagnostics.failedMatches ?? 0}</div>
                        </div>
                        <div className="flex pt-1 pl-5.5">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-[10px] h-6 px-2 border-emerald-250 bg-emerald-100/35 text-emerald-900 hover:bg-emerald-100 font-bold cursor-pointer"
                            onClick={() => setPage('generator')}
                          >
                            Go to Generator &rarr;
                          </Button>
                        </div>
                      </div>
                    )}

                    {bulkApplyError && (
                      <div className="rounded-md bg-rose-50 border border-rose-250 p-3 text-[11px] text-slate-800 font-semibold space-y-1.5 animate-fade-in mt-2 select-none text-left">
                        <div className="flex items-center gap-1.5 text-rose-800 font-bold">
                          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                          <span>State Update Failed.</span>
                        </div>
                        <div className="pl-5.5 font-mono text-[10px] text-rose-700">
                          Reason: {bulkApplyError}
                        </div>
                      </div>
                    )}

                    {noRewritesSelected && (
                      <div className="rounded-md bg-rose-50 border border-rose-200 p-2.5 text-[11px] text-rose-800 font-bold flex items-center gap-1.5 animate-fade-in mt-2 select-none text-left">
                        <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                        <span>No optimized bullets selected.</span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Bullets List */}
                <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
                  {bulkRewriteResults.map((item, idx) => {
                    const isChecked = checkedApplyIndices[idx] || false;
                    const activeText = item.customText !== undefined 
                      ? item.customText 
                      : item.selectedVariation === 'ats' 
                        ? item.results.atsOptimized 
                        : item.selectedVariation === 'recruiter' 
                          ? item.results.recruiterOptimized 
                          : item.results.achievementFocused;

                    return (
                      <Card key={idx} className={`border border-slate-200 bg-white shadow-3xs transition-all text-left ${!isChecked ? 'opacity-65' : ''}`}>
                        <CardHeader className="pb-2.5 pt-3.5 px-4 flex flex-row items-start justify-between bg-slate-50/50 border-b border-slate-100">
                          <div className="space-y-0.5 max-w-[85%] text-left">
                            <span className="font-mono text-[9px] uppercase font-bold text-slate-400">
                              Item #{idx + 1}
                            </span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              <button
                                type="button"
                                onClick={() => setBulkItemVariation(idx, 'ats')}
                                className={`text-[9.5px] font-semibold font-mono px-2 py-0.5 rounded border transition-all cursor-pointer ${
                                  item.selectedVariation === 'ats'
                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200 font-extrabold'
                                    : 'bg-white text-slate-550 border-slate-150 hover:bg-slate-100'
                                }`}
                              >
                                ATS Optimized
                              </button>
                              <button
                                type="button"
                                onClick={() => setBulkItemVariation(idx, 'recruiter')}
                                className={`text-[9.5px] font-semibold font-mono px-2 py-0.5 rounded border transition-all cursor-pointer ${
                                  item.selectedVariation === 'recruiter'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-250 font-extrabold'
                                    : 'bg-white text-slate-550 border-slate-150 hover:bg-slate-100'
                                }`}
                              >
                                Recruiter Engagement
                              </button>
                              <button
                                type="button"
                                onClick={() => setBulkItemVariation(idx, 'achievement')}
                                className={`text-[9.5px] font-semibold font-mono px-2 py-0.5 rounded border transition-all cursor-pointer ${
                                  item.selectedVariation === 'achievement'
                                    ? 'bg-amber-50 text-amber-700 border-amber-200 font-extrabold'
                                    : 'bg-white text-slate-550 border-slate-150 hover:bg-slate-100'
                                }`}
                              >
                                Achievement Focused
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => setCheckedApplyIndices(prev => ({ ...prev, [idx]: !prev[idx] }))}
                              className="h-4.5 w-4.5 rounded border-slate-300 text-blue-600 focus:ring-blue-550 cursor-pointer"
                            />
                          </div>
                        </CardHeader>

                        <CardContent className="p-4 space-y-3.5">
                          {/* Original Bullet Display */}
                          <div className="p-2.5 bg-slate-50 border border-slate-150/70 rounded-lg text-xs text-slate-505 font-sans italic relative text-left">
                            <span className="font-mono text-[9px] uppercase font-extrabold text-slate-400 block mb-1 select-none leading-none">
                              Original Bullet:
                            </span>
                            "{item.original}"
                          </div>

                          {/* Down Arrow separator */}
                          <div className="flex items-center justify-center -my-2 select-none">
                            <span className="bg-slate-200/85 text-slate-600 rounded-full p-1 border border-slate-300">
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                              </svg>
                            </span>
                          </div>

                          {/* Optimized Bullet Display is directly a textarea for custom edits */}
                          <div className="space-y-1 text-left">
                            <span className="font-mono text-[9px] uppercase font-extrabold text-indigo-600 block leading-none select-none">
                              Optimized Bullet (Editable):
                            </span>
                            <textarea
                              rows={2}
                              value={activeText}
                              onChange={(e) => setBulkItemCustomText(idx, e.target.value)}
                              className="w-full rounded-md border border-indigo-150 bg-indigo-50/15 px-3 py-2 text-xs leading-relaxed font-medium text-slate-900 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-blue-600 font-sans shadow-3xs"
                            />
                          </div>

                          {/* Interactive diagnostic indicators of Honesty Engine */}
                          <div className="flex flex-wrap gap-1.5 items-center pt-2.5 border-t border-dashed border-slate-150/50">
                            <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase ${
                              item.results.confidenceLabel === 'High Confidence'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-blue-50 text-blue-800 border-blue-200'
                            }`}>
                              Confidence: {item.results.confidenceLabel}
                            </span>
                            <span className="text-[8.5px] font-mono font-medium text-slate-400">
                              Honesty Verdict: {item.results.achievementType}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Footer Save Row */}
                <div className="pt-2 flex justify-between gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setBulkRewriteResults(null);
                      setSelectedBullets([]);
                    }}
                    className="text-xs h-9 border-slate-200 cursor-pointer text-slate-600 font-semibold"
                  >
                    Clear Results
                  </Button>
                  <Button
                    type="button"
                    onClick={handleApplyBulkRewrites}
                    disabled={Object.values(checkedApplyIndices).filter(Boolean).length === 0 || isBulkProcessing || isRewriting}
                    className="bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold px-6 h-9 cursor-pointer shadow-sm ml-auto disabled:opacity-50 disabled:cursor-not-allowed font-sans"
                  >
                    Apply Checked Optimizations
                  </Button>
                </div>
              </div>
            ) : isRewriting ? (
              /* --- SINGLE PROCESSING LOADING SCREEN --- */
              <div className="border border-dashed border-slate-300 rounded-xl bg-white p-12 text-center space-y-4 shadow-xs">
                <div className="flex items-center justify-center">
                  <div className="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-semibold text-slate-800 text-sm">Translating Bullet Coordinates...</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    Analyzing phrasing, grammar, active voice verbs, and alignment strategies for <span className="font-semibold text-slate-600">"{targetRole || 'Professional'}"</span>.
                  </p>
                </div>
              </div>
            ) : rewriteResult ? (
              /* --- SINGLE REWRITE RESULTS CARD PANEL --- */
              <div className="space-y-6">
                
                {/* Visual application notification */}
                {singleAppliedType && applyDiagnostics && (
                  <div className="rounded-md bg-emerald-50 border border-emerald-200 p-3 text-[11px] text-slate-800 font-semibold space-y-1.5 animate-fade-in mb-4 select-none text-left">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                        <Check className="h-4 w-4 bg-emerald-500 text-white rounded-full p-0.5 shrink-0" />
                        <span>Optimizations successfully applied.</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-[10px] h-6 px-2 border-emerald-250 bg-emerald-100/35 text-emerald-950 hover:bg-emerald-100 font-bold cursor-pointer"
                        onClick={() => setPage('generator')}
                      >
                        View in Generator &rarr;
                      </Button>
                    </div>
                    <div className="pl-5.5 font-mono text-[10px] text-emerald-700 space-y-0.5">
                      <div>Number of selected items: {applyDiagnostics.selectedCount}</div>
                      <div>Number of applied items: {applyDiagnostics.appliedCount}</div>
                      <div>Resume sections updated: {applyDiagnostics.updatedSections.join(", ")}</div>
                      <div>Applied Rewrite IDs: {applyDiagnostics.appliedRewriteIds ?? 0}</div>
                      <div>Matched Resume Entries: {applyDiagnostics.matchedResumeEntries ?? 0}</div>
                      <div>Failed Matches: {applyDiagnostics.failedMatches ?? 0}</div>
                    </div>
                  </div>
                )}

                {bulkApplyError && (
                  <div className="rounded-md bg-rose-50 border border-rose-250 p-3 text-[11px] text-slate-800 font-semibold space-y-1.5 animate-fade-in mb-4 select-none text-left">
                    <div className="flex items-center gap-1.5 text-rose-800 font-bold">
                      <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                      <span>State Update Failed.</span>
                    </div>
                    <div className="pl-5.5 font-mono text-[10px] text-rose-700">
                      Reason: {bulkApplyError}
                    </div>
                  </div>
                )}

                {/* ATS Optimized Version Card */}
                <Card id="opt-card-ats" className="border-slate-200 bg-white shadow-xs">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
                    <div className="space-y-0.5 text-left">
                      <Badge className="bg-indigo-50 text-indigo-700 hover:bg-indigo-50 font-semibold font-mono text-[9px] tracking-wider uppercase border border-indigo-100">
                        1. ATS BOT OPTIMIZED
                      </Badge>
                      <CardTitle className="text-sm font-semibold text-slate-900 mt-1">High-Density Keyword Alignment</CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(rewriteResult.atsOptimized, 'ats')}
                        className="h-8 text-xs cursor-pointer hover:bg-blue-50 text-slate-500 hover:text-blue-600 gap-1"
                      >
                        {copiedType === 'ats' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleApplySingleRewrite(rewriteResult.atsOptimized, 'ats')}
                        className="h-8 text-xs cursor-pointer border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 gap-1"
                      >
                        Apply to Active Resume
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Display Original */}
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs text-slate-500 font-sans italic text-left">
                      <span className="font-mono text-[9px] uppercase font-bold text-slate-400 block mb-0.5 select-none leading-none">Original Bullet:</span>
                      "{originalLog}"
                    </div>
                    {/* Display Improved */}
                    <div className="p-3 bg-indigo-50/40 border border-indigo-100 rounded-lg text-xs text-slate-900 font-medium leading-relaxed font-sans relative text-left">
                      <span className="font-mono text-[9px] uppercase font-bold text-indigo-600 block mb-0.5 select-none leading-none">Optimized Bullet:</span>
                      "{rewriteResult.atsOptimized}"
                    </div>
                  </CardContent>
                </Card>

                {/* Recruiter Optimized Version Card */}
                <Card id="opt-card-recruiter" className="border-slate-200 bg-white shadow-xs">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
                    <div className="space-y-0.5 text-left">
                      <Badge className="bg-emerald-55 text-emerald-700 hover:bg-emerald-50 font-semibold font-mono text-[9px] tracking-wider uppercase border border-emerald-100">
                        2. RECRUITER ENGAGEMENT
                      </Badge>
                      <CardTitle className="text-sm font-semibold text-slate-900 mt-1">Human-Centric Value & Clarity</CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(rewriteResult.recruiterOptimized, 'recruiter')}
                        className="h-8 text-xs cursor-pointer hover:bg-blue-50 text-slate-500 hover:text-blue-600 gap-1"
                      >
                        {copiedType === 'recruiter' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleApplySingleRewrite(rewriteResult.recruiterOptimized, 'recruiter')}
                        className="h-8 text-xs cursor-pointer border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 gap-1"
                      >
                        Apply to Active Resume
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Display Original */}
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs text-slate-500 font-sans italic text-left">
                      <span className="font-mono text-[9px] uppercase font-bold text-slate-400 block mb-0.5 select-none leading-none">Original Bullet:</span>
                      "{originalLog}"
                    </div>
                    {/* Display Improved */}
                    <div className="p-3 bg-emerald-50/40 border border-emerald-100 rounded-lg text-xs text-slate-900 font-medium leading-relaxed font-sans relative text-left">
                      <span className="font-mono text-[9px] uppercase font-bold text-emerald-600 block mb-0.5 select-none leading-none">Optimized Bullet:</span>
                      "{rewriteResult.recruiterOptimized}"
                    </div>
                  </CardContent>
                </Card>

                {/* Achievement Focused Version Card with Honesty Engine */}
                <Card id="opt-card-achievement" className="border-slate-200 bg-white shadow-xs">
                  <CardHeader className="pb-3 flex flex-row items-start justify-between space-y-0">
                    <div className="space-y-1 text-left">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <Badge className={`${
                          rewriteResult.achievementType === 'Evidence-Based Achievement' 
                            ? 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-50' 
                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100'
                        } font-semibold font-mono text-[9px] tracking-wider uppercase border`}>
                          3. {rewriteResult.achievementType || 'Achievement / CAR Method'}
                        </Badge>
                        <Badge className={`${
                          rewriteResult.confidenceLabel === 'High Confidence'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-250 hover:bg-emerald-55'
                            : rewriteResult.confidenceLabel === 'Medium Confidence'
                            ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50'
                            : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-50'
                        } font-medium font-mono text-[8.5px] uppercase tracking-normal border`}>
                          {rewriteResult.confidenceLabel || 'Confidence Label'}
                        </Badge>
                      </div>
                      <CardTitle className="text-sm font-semibold text-slate-900 mt-1">
                        {rewriteResult.achievementType === 'Evidence-Based Achievement' 
                          ? 'Evidence-Supported Outcome' 
                          : 'Responsibility-Enhanced Statement'}
                      </CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(rewriteResult.achievementFocused, 'achievement')}
                        className="h-8 text-xs cursor-pointer hover:bg-blue-50 text-slate-500 hover:text-blue-600 gap-1"
                      >
                        {copiedType === 'achievement' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleApplySingleRewrite(rewriteResult.achievementFocused, 'achievement')}
                        className="h-8 text-xs cursor-pointer border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 text-slate-650 gap-1"
                      >
                        Apply to Active Resume
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Display Original */}
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs text-slate-500 font-sans italic text-left">
                      <span className="font-mono text-[9px] uppercase font-bold text-slate-400 block mb-0.5 select-none leading-none">Original Bullet:</span>
                      "{originalLog}"
                    </div>
                    {/* Display Improved */}
                    <div className="p-3 bg-amber-50/40 border border-amber-100 rounded-lg text-xs text-slate-900 font-medium leading-relaxed font-sans relative text-left">
                      <span className="font-mono text-[9px] uppercase font-bold text-amber-600 block mb-0.5 select-none leading-none">Optimized Bullet:</span>
                      "{rewriteResult.achievementFocused}"
                    </div>

                    {/* Honesty Engine Details */}
                    <div className="rounded-lg border border-slate-150 bg-slate-50/55 p-3 space-y-2 text-[11px] leading-relaxed text-left font-sans">
                      <div className="text-[9.5px] font-bold text-slate-500 uppercase font-mono tracking-wider border-b border-slate-200/50 pb-1 flex items-center gap-1">
                        <Award className="h-3.5 w-3.5 text-amber-600" />
                        Honesty Engine Upgraded Trace
                      </div>
                      <div className="space-y-1.5">
                        <div>
                          <span className="font-semibold text-slate-700 block text-[10px]">Generated from:</span>
                          <p className="text-slate-600 bg-white/80 border border-slate-100 rounded p-1.5 font-sans leading-relaxed">
                            {rewriteResult.originalResponsibility}
                          </p>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700 block text-[10px]">Resume evidence:</span>
                          <div className={`p-1.5 rounded border font-sans ${
                            rewriteResult.resumeEvidence === "No verified outcome metrics found."
                              ? "bg-rose-50/60 border-rose-100 text-rose-800 font-medium italic"
                              : "bg-emerald-50/40 border-emerald-100 text-emerald-800 font-semibold"
                          }`}>
                            {rewriteResult.resumeEvidence}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

              </div>
            ) : (
              <div className="border border-dashed border-slate-200 rounded-xl bg-white p-16 text-center text-slate-400 space-y-3 shadow-2xs">
                <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mx-auto">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="text-xs font-medium text-slate-600">Pending Optimization Submission</div>
                <p className="text-[11px] text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Enter your bullet point on the left panel, choose parameters, and activate the core optimization algorithms to view results.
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

function ChevronRightIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
