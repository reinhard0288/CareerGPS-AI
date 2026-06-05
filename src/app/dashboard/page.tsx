/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

"use client";

import React from 'react';
import { useCareer } from '../../lib/state';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { 
  Trophy, CheckCircle2, Circle, Clock, Flame, BookOpen, ChevronRight, 
  Sparkles, Calendar, ArrowUpRight, Upload, AlertCircle, ListTodo
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export default function DashboardPage() {
  const { state, updateMilestoneStatus, setPage } = useCareer();
  const { resume, goal, analysis } = state;

  if (!resume || !goal || !analysis) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-blue-500 animate-pulse" />
          <h2 className="font-display text-xl font-bold text-slate-800 font-display">No Registered Candidate Data</h2>
          <p className="text-slate-500 text-xs max-w-sm">
            Please import your candidate resume and define custom targeted transition landmarks to activate the dashboard telemetry.
          </p>
          <Button onClick={() => setPage('upload')} className="bg-blue-600 text-white hover:bg-blue-700 font-semibold py-2 px-4 rounded shadow-sm text-xs">
            Prepare Your Plan
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  // Calculate percentage of milestones completed and in-progress
  const completedCount = analysis.milestones.filter(m => m.status === 'completed').length;
  const totalCount = analysis.milestones.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Active milestone is the first one in-progress or pending
  const activeMilestone = analysis.milestones.find(m => m.status === 'in-progress') || analysis.milestones.find(m => m.status === 'pending');

  return (
    <div id="dashboard-layout" className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main id="dashboard-main" className="flex-1 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full text-left space-y-8">
        
        {/* Profile overview header */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            {/* Candidate Metadata Left */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-extrabold text-slate-900">
                  {resume.name}
                </h1>
                <Badge variant="outline" className="text-[11px] font-mono hover:bg-slate-50">
                  {resume.experienceYears} Years Exp
                </Badge>
                <div className="h-4 w-[1px] bg-slate-200 hidden sm:block" />
                <span className="text-xs text-slate-400 font-medium">
                  {resume.uploadedFileName || "resume.pdf"}
                </span>
              </div>

              {/* Skills Tag clouds of Candidate */}
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider">Extracted Current Stack</span>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {resume.skills.map((skill, index) => (
                    <span 
                      key={index} 
                      className="bg-slate-50 text-slate-600 border border-slate-100 px-2.5 py-0.5 rounded text-[11px] font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* Mapped Goal Right */}
            <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100/30 flex flex-col justify-between h-full min-w-[280px]">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-mono font-bold text-blue-600">
                  {goal.analysisMode === 'current' ? 'Benchmarking Target' : 'Target Career Coordinate'}
                </span>
                <div className="font-display font-black text-slate-900 text-lg leading-tight">
                  {goal.targetRole}
                </div>
                <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                  {goal.analysisMode === 'current' ? (
                    <span className="italic">Current Career Track</span>
                  ) : (
                    <span>@{goal.targetCompany || "Google"}</span>
                  )}
                  <span>•</span>
                  <span className="text-blue-700 font-semibold">{goal.timeframeMonths} Mo Plan</span>
                </div>
              </div>
              
              <div className="mt-4 flex items-center justify-between gap-4 border-t border-blue-100/50 pt-3">
                <button 
                  onClick={() => setPage('results')}
                  className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:text-blue-800 cursor-pointer"
                >
                  View Skill Gaps
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <Badge variant="destructive" className="text-[9px] font-bold tracking-wide uppercase px-1.5 py-0">
                  {goal.priorityLevel} Priority
                </Badge>
              </div>
            </div>

          </div>
        </div>

        {/* Board and Roadmaps Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main timeline tracker left (LG:Col 8) */}
          <div className="lg:col-span-8 space-y-6">
            
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-1.5">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Your Personalized Roadmap Milestones
                </h2>
                <p className="text-xs text-slate-500">
                  Track objective completions dynamically. Select a pill badge to shift status checkpoints.
                </p>
              </div>

              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-slate-400 font-mono">Progress:</span>
                <Badge variant="info" className="font-mono">{progressPercent}% Locked</Badge>
              </div>
            </div>

            {/* Custom interactive Roadmap Cards */}
            <div id="roadmap-checkpoint-list" className="space-y-5">
              {analysis.milestones.map((m, idx) => {
                const isActive = activeMilestone?.id === m.id;
                return (
                  <Card 
                    key={m.id} 
                    className={`border-slate-200 shadow-xs hover:border-slate-300 transition-all ${
                      m.status === 'completed' 
                        ? 'bg-slate-50/50 border-emerald-250' 
                        : isActive 
                        ? 'ring-1 ring-blue-500 border-blue-300' 
                        : ''
                    }`}
                  >
                    <CardHeader className="pb-3 border-b border-slate-100">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase font-mono font-bold text-slate-400">STAGE {idx + 1} • {m.duration}</span>
                            {isActive && (
                              <Badge variant="info" className="text-[9px] uppercase tracking-wide py-0 flex items-center gap-0.5 bg-blue-100 text-blue-700 border-none font-bold">
                                <Flame className="h-2.5 w-2.5 fill-blue-600 animate-pulse text-blue-600" />
                                Current Target
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                            {m.title}
                          </CardTitle>
                        </div>

                        {/* Interactive Status Switcher pills */}
                        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg shrink-0 overflow-hidden">
                          {['pending', 'in-progress', 'completed'].map((statusOption) => (
                            <button
                              key={statusOption}
                              type="button"
                              onClick={() => updateMilestoneStatus(m.id, statusOption as any)}
                              className={`rounded-md px-2.5 py-1 text-[10px] font-bold uppercase transition-all cursor-pointer ${
                                m.status === statusOption
                                  ? statusOption === 'completed'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : statusOption === 'in-progress'
                                    ? 'bg-blue-600 text-white shadow-xs'
                                    : 'bg-slate-300 text-slate-700 shadow-xs'
                                  : 'text-slate-400 hover:text-slate-700'
                              }`}
                            >
                              {statusOption === 'in-progress' ? 'Active' : statusOption}
                            </button>
                          ))}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-4">
                      
                      <p className="text-xs text-slate-500 leading-relaxed font-mono">
                        {m.description}
                      </p>

                      {/* Action items array */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">Assigned Core Targets</span>
                        {m.actionItems.map((item, iIdx) => (
                          <div key={iIdx} className="flex gap-2 items-start text-xs p-1">
                            {m.status === 'completed' ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5 fill-emerald-50" />
                            ) : (
                              <Circle className="h-4 w-4 text-slate-300 shrink-0 mt-0.5 hover:text-blue-500 transition-colors" />
                            )}
                            <span className={`leading-relaxed ${m.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Key skills focused inside stage */}
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-mono uppercase text-slate-400 font-bold mr-1">Skills:</span>
                        {m.keySkillFocus.map((s, sIdx) => (
                          <span 
                            key={sIdx} 
                            className="bg-slate-100 text-slate-600 font-semibold rounded-full px-2 py-0.5 text-[10px] border border-slate-200/50"
                          >
                            #{s}
                          </span>
                        ))}
                      </div>

                    </CardContent>
                  </Card>
                );
              })}
            </div>

          </div>

          {/* Action sidebar right (LG: Col 4) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Active stage summary widget */}
            {activeMilestone && (
              <Card className="border-slate-200 shadow-xs bg-slate-900 text-white">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="h-4 w-4 text-blue-500" />
                    Immediate Next Goal
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="text-base font-bold font-display text-white">{activeMilestone.title}</h4>
                    <span className="text-[10px] font-mono text-blue-400 font-bold">{activeMilestone.duration}</span>
                  </div>
                  
                  <p className="text-xs text-slate-300 leading-snug">
                    {activeMilestone.actionItems[0]}
                  </p>

                  <div className="pt-4 border-t border-slate-800">
                    <Button
                      id="btn-sidebar-check"
                      onClick={() => updateMilestoneStatus(activeMilestone.id, 'completed')}
                      className="w-full bg-blue-600 text-white font-semibold hover:bg-blue-700 text-xs py-2 rounded shadow-xs cursor-pointer"
                    >
                      Complete First Action Step
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Complete evaluation checklist quick summary */}
            <Card className="border-slate-200 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                  <ListTodo className="h-4.5 w-4.5 text-slate-500" />
                  Roadmap Checkpoints
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3.5">
                
                <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Completed Stages:</span>
                  <span className="font-bold text-slate-800 font-mono">{completedCount} of {totalCount}</span>
                </div>

                <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                  <span className="text-slate-500">In-progress Stages:</span>
                  <span className="font-bold text-blue-600 font-mono">
                    {analysis.milestones.filter(m => m.status === 'in-progress').length} Active
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pb-2">
                  <span className="text-slate-500">Pending Stages:</span>
                  <span className="font-bold text-slate-400 font-mono">
                    {analysis.milestones.filter(m => m.status === 'pending').length} Left
                  </span>
                </div>

                <div className="pt-2">
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all" style={{ width: `${progressPercent}%` }} />
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Standard feedback box */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-500 leading-normal bg-gradient-to-tr from-slate-50/50 to-white">
              <span className="font-semibold text-slate-800 block mb-1">💡 Tips on Career Progression:</span>
              Remember to validate acquired technical benchmarks on professional channels or direct candidate evaluation loops. Share your roadmap report with mentors as needed.
            </div>

          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
}
