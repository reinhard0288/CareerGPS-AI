/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

"use client";

import React from 'react';
import { useCareer } from '../lib/state';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Compass, Sparkles, Shield, Rocket, ArrowRight, BarChart3, LineChart, FileText, CheckCircle2, Trophy, ArrowRightLeft } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function LandingPage() {
  const { setPage, uploadResume, setCareerGoal, startAnalysis } = useCareer();

  const handleSandboxDemo = async () => {
    // Sandbox pre-loader
    uploadResume({
      name: "Alex Rivera",
      email: "alex.rivera@example.com",
      phone: "+1 (555) 762-9901",
      currentRole: "Mid-level Frontend Engineer",
      experienceYears: 3,
      skills: ["React", "JavaScript", "HTML/CSS", "Git", "Tailwind CSS", "Redux", "Jest"],
      uploadedFileName: "Alex_Rivera_Frontend_Resume.pdf",
      uploadedFileSize: "890 KB",
      experience: [
        "InnoTech Systems LLC - Frontend Engineer (2022 - 2025)\n- Developed high-fidelity user interface interactions using React, JavaScript, and Tailwind CSS.\n- Collaborated with UX designers to establish unified, accessible component libraries.\n- Wrote unit tests using Jest to maintain robust CI/CD code qualities."
      ],
      projects: [
        "Interactive Kanban UI Engine (2024)\n- Developed drag-and-drop workflow tracking tools using pure CSS and HTML5 primitives.\n- Engineered dynamic state synchronization engines using Redux Toolkit to cache user sessions."
      ],
      education: ["B.Sc in Computer Science, University of California, Berkeley"],
      certifications: ["React Advanced Certification"]
    });
    setCareerGoal({
      targetRole: "Senior AI Engineer",
      industry: "Artificial Intelligence & Cloud Systems",
      timeframeMonths: 12,
      priorityLevel: "High",
      targetCompany: "Google",
      analysisMode: 'transition'
    });
    await startAnalysis(); // will transit to results automatically
  };

  return (
    <div id="landing-container" className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero section */}
      <section id="hero-section" className="relative overflow-hidden bg-white py-20 lg:py-28">
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-1/2 -z-10 h-[400px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/30 blur-3xl" />
        <div className="absolute top-10 right-10 -z-10 h-72 w-72 rounded-full bg-emerald-50/40 blur-3xl" />
        
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 text-left">
            
            {/* Hero Left Info */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100/50">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                <span>Next.js 15 + Shadcn Production Template</span>
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.1]">
                Navigate and Check Your Path to <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Senior Tech Roles</span>
              </h1>

              <p className="text-base text-slate-500 sm:text-lg max-w-xl leading-relaxed">
                Connect your skills with direct market benchmarks. CareerGPS AI parses your resume against specific target architectures to provide definitive milestones, skill validation resources, and progress tracking.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Button 
                  id="btn-hero-build"
                  size="lg"
                  onClick={() => setPage('upload')}
                  className="bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-md shadow-blue-500/15"
                >
                  Analyze Your Resume
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
                
                <Button
                  id="btn-hero-sandbox"
                  variant="outline"
                  size="lg"
                  onClick={handleSandboxDemo}
                  className="border-slate-200 bg-white shadow-xs text-slate-800 hover:bg-slate-50 hover:text-slate-900"
                >
                  Load Sandbox Demo
                  <ArrowRightLeft className="ml-1.5 h-4 w-4 text-slate-400" />
                </Button>
              </div>

              {/* Status bullet block */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-100">
                <div>
                  <div className="font-display text-2xl font-bold text-slate-900">100%</div>
                  <div className="text-xs text-slate-400 mt-0.5">Type-Safe Structure</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-slate-900">Next.js 15</div>
                  <div className="text-xs text-slate-400 mt-0.5">Production-Ready</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-slate-900">Tailwind</div>
                  <div className="text-xs text-slate-400 mt-0.5">Custom V4 Styles</div>
                </div>
              </div>

            </div>

            {/* Hero Right Visual Preview */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-100 lg:p-6">
                
                <div className="flex items-center justify-between border-b border-rose-50/50 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 font-mono text-xs text-slate-400 font-medium">career_vector.json</span>
                  </div>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-500 font-bold uppercase">
                    Live Analyzer Output
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {/* Skill item 1 */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">Deep Learning & Foundation Models</span>
                      <span className="font-mono text-blue-600 font-bold">15% vs 85% required</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: '18%' }} />
                    </div>
                    <span className="text-[10px] text-red-500 font-semibold block">⚠️ Skill gap critical: -70% gap</span>
                  </div>

                  {/* Skill item 2 */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">Enterprise Orchestration (Kubernetes)</span>
                      <span className="font-mono text-blue-600 font-bold">45% vs 75% required</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: '45%' }} />
                    </div>
                    <span className="text-[10px] text-amber-600 font-semibold block">⚡ Skills gap moderate: -30% gap</span>
                  </div>

                  {/* Roadmap visualization snippet */}
                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                      <div className="flex items-center gap-1.5 text-blue-700">
                        <Trophy className="h-4 w-4 text-yellow-500" />
                        <span>Recommended Roadmap Path</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Stage 1 of 4</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 font-mono">
                      "Develop basic AI micro-engines inside FastAPI frameworks, targeting GPU-distributed container patterns."
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Feature block */}
      <section id="features-section" className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl text-center">
              A Complete Architectural Pipeline for Career Change
            </h2>
            <p className="text-slate-500 text-sm sm:text-base text-center leading-relaxed max-w-xl mx-auto">
              Skip traditional counseling. Deploy our Next.js-aligned pipeline to process your skills, identify gaps, and design structural timelines.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            
            {/* Feature 1 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs group hover:shadow-md transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <BarChart3 className="h-5.5 w-5.5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                Skills Gap Matrix
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Map your current stack against specific, user-selected target roles. Track gaps categorized by technical competency, business domain, and leadership credentials.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs group hover:shadow-md transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                <LineChart className="h-5.5 w-5.5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                Dynamic Timeline Roadmap
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Generate structured monthly milestonse complete with actionable core objectives, estimation targets, learning checklists, and recommended study resources.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs group hover:shadow-md transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <FileText className="h-5.5 w-5.5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                Exportable PDFs & Audits
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Convert roadmaps and evaluation stats to comprehensive, cleanly structured reports suitable for HR syncs, internal promos, and recruiter reference.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Sandboxed Demo CTA */}
      <section id="cta-section" className="bg-blue-600 py-16 text-white text-left relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -z-10 h-[300px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500 blur-2xl opacity-60" />
        
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl tracking-tight text-white leading-tight">
              Ready to explore CareerGPS AI structure?
            </h2>
            <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
              Skip complex configurations. Load our pre-curated Sandbox dataset with full skill matrices, progress roadmaps, and mock analysis states immediately.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 shrink-0 w-full md:w-auto">
            <Button
              id="cta-run-demo"
              onClick={handleSandboxDemo}
              className="bg-white text-blue-600 font-semibold hover:bg-slate-50 h-11 px-6 shadow-md"
            >
              Launch Sandbox Demo
              <Rocket className="ml-1.5 h-4 w-4" />
            </Button>
            
            <Button
              id="cta-go-upload"
              variant="ghost"
              onClick={() => setPage('upload')}
              className="text-white hover:bg-white/10 h-11 px-6 border border-white/20"
            >
              Upload Your Own Resume
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
