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
  Sparkles, Compass, AlertCircle, Info, BookOpen, Clock, 
  DollarSign, CheckSquare, Plus, X, ArrowRight, Award, 
  Map, TrendingUp, HelpCircle, Briefcase, RefreshCw, Calendar
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { CareerRoadmap, RoadmapSkillGap, RoadmapResource, RoadmapCertification, TimelineMilestoneStep, SalaryStep } from '../../types';

const ROADMAP_TRANSITION_PRESETS = [
  {
    currentProfession: "Junior Frontend Developer",
    currentSkills: ["React", "CSS", "HTML", "JavaScript", "Git"],
    desiredRole: "Full Stack AI Engineer",
    label: "Dev to AI Engineer"
  },
  {
    currentProfession: "Claims Processing Clerk",
    currentSkills: ["Data Entry", "Insurance Verification", "Customer Service"],
    desiredRole: "Senior Revenue Cycle Analyst",
    label: "Clerk to Revenue Analyst"
  },
  {
    currentProfession: "System Administrator",
    currentSkills: ["Linux", "Bash Scripting", "Networking", "Security"],
    desiredRole: "Lead DevOps Solutions Architect",
    label: "SysAdmin to Lead DevOps"
  }
];

export default function RoadmapPage() {
  const { state } = useCareer();
  
  // Default values prefilled from parsed resume states if they exist
  const initialProfession = state.resume?.currentRole || "";
  const initialSkills = state.resume?.skills || [];
  const initialDesired = state.goal?.targetRole || "";

  const [currentProfession, setCurrentProfession] = useState<string>(initialProfession);
  const [currentSkills, setCurrentSkills] = useState<string[]>(initialSkills);
  const [newSkillText, setNewSkillText] = useState<string>("");
  const [desiredRole, setDesiredRole] = useState<string>(initialDesired);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillText.trim();
    if (trimmed && !currentSkills.includes(trimmed)) {
      setCurrentSkills([...currentSkills, trimmed]);
      setNewSkillText("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setCurrentSkills(currentSkills.filter(s => s !== skillToRemove));
  };

  const handlePresetSelect = (preset: typeof ROADMAP_TRANSITION_PRESETS[0]) => {
    setCurrentProfession(preset.currentProfession);
    setCurrentSkills(preset.currentSkills);
    setDesiredRole(preset.desiredRole);
    setError(null);
  };

  const handleGenerateRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProfession.trim()) {
      setError("Please specify your current profession or background track first.");
      return;
    }
    if (!desiredRole.trim()) {
      setError("Please input your targeted desired transition role.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const data = await safeFetchJson("/api/generate-roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentProfession: currentProfession.trim(),
          currentSkills: currentSkills,
          desiredRole: desiredRole.trim()
        })
      });

      if (!data.success) {
        throw new Error(data.error || "Failed to compile roadmap from career coaching engines.");
      }

      setRoadmap(data.data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while constructing your visual roadmap.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setCurrentProfession(initialProfession);
    setCurrentSkills(initialSkills);
    setNewSkillText("");
    setDesiredRole(initialDesired);
    setRoadmap(null);
    setError(null);
  };

  return (
    <div id="roadmap-page-container" className="flex flex-col min-h-screen bg-slate-50 text-left">
      <Navbar />

      <main className="flex-grow mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 w-full">
        
        {/* Banner header section */}
        <div className="mb-8 max-w-4xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100/50 mb-3">
            <Map className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
            <span>AI Multi-Phase Career CoPilot</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl text-left">
            Interactive Career Roadmap Generator
          </h1>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed text-left">
            Outline your current professional track and target goals to forge a fully mapped, multi-phased learning timeline. Identify skill gaps, recommended credentials, expected salary growth margins, and clear task checkpoints.
          </p>
        </div>

        {/* Global Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Panel: Configuration Form Controls */}
          <div className="lg:col-span-5 space-y-6">
            
            <Card id="card-roadmap-presets" className="border-slate-200 bg-white shadow-2xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase font-mono tracking-wider">
                  Test Transition Presets
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {ROADMAP_TRANSITION_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePresetSelect(p)}
                      className="text-left p-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50/40 hover:bg-slate-50 hover:border-blue-300 hover:text-blue-900 transition-all font-sans cursor-pointer"
                    >
                      <span className="font-bold block truncate text-slate-800">{p.label}</span>
                      <span className="text-[10px] text-slate-400 font-mono block truncate">→ {p.desiredRole}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card id="card-roadmap-builder" className="border-slate-200 bg-white shadow-sm ring-1 ring-slate-100">
              <CardHeader>
                <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Compass className="h-4.5 w-4.5 text-blue-600" />
                  Define Career Coordinates
                </CardTitle>
                <CardDescription className="text-xs">
                  Provide current settings to enable precise delta gap projections.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleGenerateRoadmap} className="space-y-4">
                  
                  {/* Current Role */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block text-left">Current Profession / Track</label>
                    <input
                      type="text"
                      required
                      value={currentProfession}
                      onChange={(e) => {
                        setCurrentProfession(e.target.value);
                        setError(null);
                      }}
                      placeholder="e.g. Frontend Developer, QA Engineer"
                      className="w-full flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-blue-600"
                    />
                  </div>

                  {/* Skills lists builder with dynamic pill removal */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block text-left">Your Current Skills</label>
                    
                    {/* Pills grid render */}
                    <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 rounded-lg min-h-[44px] border border-slate-150 mb-2">
                      {currentSkills.length === 0 ? (
                        <span className="text-[11px] text-slate-400 font-sans p-1 italic select-none">No skills added yet. Use form below to add.</span>
                      ) : (
                        currentSkills.map((sk, sIdx) => (
                          <span 
                            key={sIdx} 
                            className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 pl-2 pr-1.5 py-0.5 text-xs text-slate-800 font-medium"
                          >
                            {sk}
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(sk)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer p-0.5 rounded-full hover:bg-slate-100"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))
                      )}
                    </div>

                    {/* Skill inputs action */}
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={newSkillText}
                        onChange={(e) => setNewSkillText(e.target.value)}
                        placeholder="e.g. TypeScript, AWS"
                        className="flex-grow flex h-8 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-blue-600"
                      />
                      <Button
                        type="button"
                        onClick={(e) => handleAddSkill(e)}
                        className="h-8 bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs px-3 font-semibold cursor-pointer shrink-0"
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add Pill
                      </Button>
                    </div>
                  </div>

                  {/* Desired / target role */}
                  <div className="space-y-1.5 pb-2">
                    <label className="text-xs font-bold text-slate-700 block text-left">Target Desired Profession</label>
                    <input
                      type="text"
                      required
                      value={desiredRole}
                      onChange={(e) => {
                        setDesiredRole(e.target.value);
                        setError(null);
                      }}
                      placeholder="e.g. Principal Cloud Security Architect"
                      className="w-full flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-blue-600"
                    />
                  </div>

                  {/* Error display */}
                  {error && (
                    <div className="rounded-md bg-rose-50 border border-rose-100 p-3 flex gap-2 items-start text-xs text-rose-800 leading-tight">
                      <AlertCircle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
                      <p className="font-medium">{error}</p>
                    </div>
                  )}

                  {/* Info notification */}
                  <div className="rounded-lg bg-indigo-50/50 border border-indigo-100 p-3 flex gap-2 items-start text-[11px] leading-relaxed text-indigo-805">
                    <Info className="h-3.5 w-3.5 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      Our multi-phase engine calibrates skill delta thresholds, standardizes certification milestones, and details realistic salary bumps.
                    </div>
                  </div>

                  {/* Form button options */}
                  <div className="flex gap-2.5 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReset}
                      className="flex-1 text-xs h-9 border-slate-200 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5 mr-1" />
                      Reset Fields
                    </Button>

                    <Button
                      type="submit"
                      disabled={isGenerating || !currentProfession.trim() || !desiredRole.trim()}
                      className="flex-[2] bg-blue-600 text-white hover:bg-blue-700 text-xs h-9 disabled:opacity-50 cursor-pointer font-bold shadow-xs"
                    >
                      {isGenerating ? (
                        <>
                          <div className="animate-spin h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent mr-2" />
                          Mapping Career Path...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                          Generate Roadmap
                        </>
                      )}
                    </Button>
                  </div>

                </form>
              </CardContent>
            </Card>

          </div>

          {/* Right Panel: Output Roadmap Dashboard rendering */}
          <div className="lg:col-span-7">
            
            {isGenerating ? (
              <div className="border border-dashed border-blue-200 rounded-xl bg-white p-16 text-center space-y-4 shadow-2xs">
                <div className="flex items-center justify-center">
                  <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-semibold text-slate-800 text-sm">Synthesizing Courseware & Milestones...</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    Analyzing transitions from <span className="font-medium text-slate-600">"{currentProfession}"</span> into <span className="font-medium text-slate-600">"{desiredRole}"</span>. Preparing customized learning curriculum.
                  </p>
                </div>
              </div>
            ) : roadmap ? (
              <div className="space-y-8 animate-fade-in text-left">
                
                {/* Visual Overview header */}
                <Card className="border-blue-100 bg-gradient-to-tr from-blue-50/20 via-white to-indigo-50/20 shadow-xs">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Map className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-blue-600 block mb-0.5">Strategic Transition Target</span>
                      <h2 className="text-lg font-bold text-slate-900 leading-tight">
                        {roadmap.currentProfession} <span className="text-slate-400 font-normal">to</span> {roadmap.desiredRole}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        We have tracked skills discrepancies and compiled {roadmap.timelineSteps.length} progressive milestone phases.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Skill Gaps Analysis */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-500 pl-1 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 text-slate-400" />
                    Detected Skill Discrepancies & Gaps
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {roadmap.skillGaps.map((gap, gIdx) => (
                      <div 
                        key={gIdx} 
                        className={`border rounded-xl p-3.5 space-y-2 bg-white transition-all`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-xs font-extrabold text-slate-800 truncate block max-w-[70%] font-sans">
                            {gap.skillName}
                          </strong>
                          <Badge 
                            className={`text-[9px] font-mono tracking-wider font-bold uppercase ${
                              gap.gapSeverity === 'Critical' 
                                ? 'bg-rose-50 text-rose-700 border border-rose-100' 
                                : gap.gapSeverity === 'Moderate' 
                                ? 'bg-amber-50 text-amber-700 border border-amber-100' 
                                : 'bg-blue-50 text-blue-700 border border-blue-100'
                            }`}
                          >
                            {gap.gapSeverity}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                          {gap.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expected Salary Progression Section */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-500 pl-1 flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-slate-400" />
                    Market Salary Progression Forecast
                  </h3>

                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-3xs">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-y-0 md:divide-x divide-slate-100">
                      {roadmap.salaryProgression.map((sal, sIdx) => (
                        <div key={sIdx} className="text-center p-2.5 md:p-1 space-y-1">
                          <span className="text-[10px] font-mono uppercase tracking-wide text-slate-400 font-bold block leading-none">
                            {sal.targetPeriod}
                          </span>
                          <strong className="text-lg font-black font-sans text-indigo-600 block">
                            {sal.expectedSalary}
                          </strong>
                          <span className="text-[10px] text-slate-500 font-semibold block truncate max-w-full">
                            {sal.titleLevel}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Multi-Phase Learning Timeline (Visually Rendered) */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-500 pl-1 flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Milestone Learning Timeline & Roadmap
                  </h3>

                  <div className="relative pl-6 border-l-2 border-blue-150 space-y-6">
                    {roadmap.timelineSteps.map((step, idx) => (
                      <div key={idx} className="relative">
                        {/* Phase Circle badge */}
                        <div className="absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 border-blue-600 bg-white flex items-center justify-center shrink-0">
                          <div className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-3xs space-y-4">
                          {/* Heading phase titles */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                            <h4 className="text-sm font-bold text-slate-900 font-sans">
                              {step.title}
                            </h4>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 bg-blue-50/50 border border-blue-100/50 px-2 py-0.5 rounded-md font-sans">
                              <Clock className="h-3 w-3" />
                              {step.duration}
                            </span>
                          </div>

                          {/* Focus areas tags */}
                          <div className="space-y-1.5">
                            <span className="text-[10.5px] font-bold text-slate-400 font-mono uppercase block leading-none">Core Skill focus:</span>
                            <div className="flex flex-wrap gap-1">
                              {step.focusSkills.map((sk, skIdx) => (
                                <span key={skIdx} className="text-[10.5px] font-medium bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-md">
                                  {sk}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Action milestones checkbox items */}
                          <div className="space-y-2 bg-blue-50/20 border border-blue-100/20 p-3 rounded-lg">
                            <span className="text-[10.5px] font-bold text-blue-600 font-mono uppercase block leading-none">Exit Milestones Checklist:</span>
                            <div className="space-y-2 pt-1 text-left">
                              {step.milestones.map((mil, milIdx) => (
                                <div key={milIdx} className="flex gap-2.5 items-start text-xs text-slate-750">
                                  <input 
                                    type="checkbox" 
                                    defaultChecked={false}
                                    className="rounded border-slate-300 text-blue-600 mt-0.5 shrink-0 focus:ring-blue-500 focus:ring-1 h-3.5 w-3.5" 
                                  />
                                  <span className="leading-tight font-medium font-sans">{mil}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Study material and resources */}
                          <div className="space-y-1.5">
                            <span className="text-[10.5px] font-bold text-slate-400 font-mono uppercase block leading-none">Phase Study Material:</span>
                            <div className="space-y-1 pt-0.5">
                              {step.resources.map((res, resIdx) => (
                                <div key={resIdx} className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                                  <BookOpen className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                  <span className="truncate">{res}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Certifications & Materials */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Credentials / Certs */}
                  <Card className="border-slate-200 bg-white">
                    <CardHeader className="pb-2 flex flex-row items-center gap-2">
                      <Award className="h-5 w-5 text-amber-500" />
                      <div>
                        <CardTitle className="text-xs font-bold text-slate-500 uppercase font-mono tracking-wider">Certifications Needed</CardTitle>
                        <CardDescription className="text-[10px] leading-tight">Professional industry-recognized validations</CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {roadmap.certifications.length === 0 ? (
                        <span className="text-xs text-slate-400 italic">No certs specified.</span>
                      ) : (
                        roadmap.certifications.map((cert, cIdx) => (
                          <div key={cIdx} className="border-b border-slate-50 pb-2 last:border-0 last:pb-0 space-y-1">
                            <div className="flex justify-between items-center gap-2">
                              <span className="text-xs font-bold text-slate-800 truncate block max-w-[70%] font-sans">
                                {cert.name}
                              </span>
                              <Badge className="bg-slate-50 text-slate-500 font-semibold text-[9px] border border-slate-200 font-mono uppercase shrink-0">
                                {cert.authority}
                              </Badge>
                            </div>
                            <p className="text-[11px] text-slate-400 font-medium leading-relaxed font-sans">
                              {cert.valueProp}
                            </p>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>

                  {/* Curated Resources */}
                  <Card className="border-slate-200 bg-white">
                    <CardHeader className="pb-2 flex flex-row items-center gap-2">
                      <BookOpen className="h-5 w-5 text-indigo-500" />
                      <div>
                        <CardTitle className="text-xs font-bold text-slate-500 uppercase font-mono tracking-wider">Curated Course Resources</CardTitle>
                        <CardDescription className="text-[10px] leading-tight">Segmented guides, books, and courses</CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {roadmap.learningResources.length === 0 ? (
                        <span className="text-xs text-slate-400 italic">No specific courses recommended yet.</span>
                      ) : (
                        roadmap.learningResources.map((res, rIdx) => (
                          <div key={rIdx} className="border-b border-slate-50 pb-2 last:border-0 last:pb-0 flex items-start gap-2 justify-between">
                            <div className="space-y-0.5 max-w-[80%]">
                              <span className="text-xs font-bold text-slate-800 truncate block font-sans">
                                {res.title}
                              </span>
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
                                <span className="font-semibold text-indigo-600">{res.provider}</span>
                                <span>•</span>
                                <span>{res.type}</span>
                              </div>
                            </div>
                            {res.cost && (
                              <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0 bg-slate-100 rounded px-1.5 py-0.5">
                                {res.cost}
                              </span>
                            )}
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>

                </div>

              </div>
            ) : (
              <div className="border border-dashed border-slate-200 rounded-xl bg-white p-16 text-center text-slate-400 space-y-3 shadow-2xs">
                <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mx-auto">
                  <Map className="h-5 w-5" />
                </div>
                <div className="text-xs font-semibold text-slate-600">Pending Transition Roadmaps</div>
                <p className="text-[11px] text-slate-405 max-w-sm mx-auto leading-relaxed">
                  Provide your current background parameters and desired career goals on the left form container to construct a tailored chronological learning map.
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
