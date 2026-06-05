/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useCareer } from '../lib/state';
import { Compass, LayoutDashboard, Upload, Sparkles, FileText, RefreshCw, Milestone, Target, Map, ShieldCheck } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

export const Navbar: React.FC = () => {
  const { state, setPage, resetAll } = useCareer();
  const { activePage, resume, goal } = state;

  return (
    <header id="header-global" className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <div 
          id="nav-logo" 
          onClick={() => setPage('landing')} 
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20 group-hover:bg-blue-700 transition-colors">
            <Compass className="h-5 w-5 animate-spin-slow" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              Career<span className="text-blue-600">GPS</span>
            </span>
            <span className="ml-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 font-mono">
              AI
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav id="nav-tabs" className="hidden md:flex items-center gap-1.5">
          <button
            id="nav-tab-landing"
            onClick={() => setPage('landing')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              activePage === 'landing' 
                ? 'bg-slate-100 text-slate-900 font-semibold' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            Home
          </button>

          <button
            id="nav-tab-dashboard"
            onClick={() => setPage('dashboard')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              activePage === 'dashboard'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>

          <button
            id="nav-tab-upload"
            onClick={() => setPage('upload')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              activePage === 'upload'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Upload className="h-4 w-4" />
            Upload
          </button>

          <button
            id="nav-tab-results"
            disabled={!state.analysis}
            onClick={() => setPage('results')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              !state.analysis ? 'opacity-40 cursor-not-allowed' : ''
            } ${
              activePage === 'results'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="h-4 w-4 text-blue-600" />
            AI Analysis
          </button>

          <button
            id="nav-tab-report"
            disabled={!state.analysis}
            onClick={() => setPage('report')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              !state.analysis ? 'opacity-40 cursor-not-allowed' : ''
            } ${
              activePage === 'report'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <FileText className="h-4 w-4 text-emerald-600" />
            Report
          </button>

          <button
            id="nav-tab-rewrite"
            onClick={() => setPage('rewrite')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              activePage === 'rewrite'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
            Rewrite AI
          </button>

          <button
            id="nav-tab-match"
            onClick={() => setPage('match')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              activePage === 'match'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Target className="h-4 w-4 text-indigo-500 animate-bounce-slow" />
            JD Matcher
          </button>

          <button
            id="nav-tab-generator"
            onClick={() => setPage('generator')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              activePage === 'generator'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="h-4 w-4 text-rose-500 animate-pulse" />
            ATS Generator
          </button>

          <button
            id="nav-tab-roadmap"
            onClick={() => setPage('roadmap')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              activePage === 'roadmap'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Map className="h-4 w-4 text-blue-500 animate-pulse" />
            Roadmap AI
          </button>

          <button
            id="nav-tab-audit"
            onClick={() => setPage('audit')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              activePage === 'audit'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-purple-500 animate-pulse" />
            Parser Audit
          </button>
        </nav>

        {/* Dynamic Context Actions */}
        <div id="nav-actions" className="flex items-center gap-3">
          {resume && goal ? (
            <div className="hidden lg:flex flex-col items-end text-right">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                  {goal.analysisMode === 'current' ? 'Benchmark' : 'Active Goal'}
                </span>
                <span className="text-xs font-semibold text-slate-900 max-w-[120px] truncate">
                  {goal.targetRole}
                </span>
              </div>
              <span className="text-[10px] text-slate-400 max-w-[140px] truncate">
                {resume.name}
              </span>
            </div>
          ) : null}

          {resume ? (
            <Button
              id="btn-nav-reset"
              variant="outline"
              size="sm"
              onClick={resetAll}
              className="text-xs h-8 text-slate-500 border-slate-200"
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1" />
              Reset
            </Button>
          ) : (
            <Button
              id="btn-nav-getstarted"
              size="sm"
              onClick={() => setPage('upload')}
              className="bg-blue-600 text-white font-medium hover:bg-blue-700 h-8 text-xs"
            >
              Get Started
            </Button>
          )}
        </div>

      </div>
    </header>
  );
};
