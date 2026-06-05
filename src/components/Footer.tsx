/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useCareer } from '../lib/state';
import { Compass, Github, Twitter, Linkedin, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setPage } = useCareer();

  return (
    <footer id="footer-global" className="border-t border-slate-200 bg-white py-12 text-slate-600">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          
          {/* Brand block */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setPage('landing')}>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
                <Compass className="h-4.5 w-4.5" />
              </div>
              <span className="font-display text-base font-bold tracking-tight text-slate-900">
                Career<span className="text-blue-600">GPS</span> AI
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Transforming career exploration with production-grade skills-gap analysis, interactive timeline plans, and resume keyword tuning.
            </p>
            <div className="flex items-center gap-3 text-slate-400">
              <a href="#" className="hover:text-blue-600 transition-colors"><Twitter className="h-4 w-4" /></a>
              <a href="#" className="hover:text-blue-600 transition-colors"><Linkedin className="h-4 w-4" /></a>
              <a href="#" className="hover:text-blue-600 transition-colors"><Github className="h-4 w-4" /></a>
            </div>
          </div>

          {/* Solutions / Pages */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 font-mono">
              Core Modules
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setPage('upload')} className="hover:text-blue-600 transition-colors pointer cursor-pointer">
                  Resume Parsing Engine
                </button>
              </li>
              <li>
                <button onClick={() => setPage('results')} className="hover:text-blue-600 transition-colors pointer cursor-pointer">
                  AI Skill Gap Matrix
                </button>
              </li>
              <li>
                <button onClick={() => setPage('dashboard')} className="hover:text-blue-600 transition-colors pointer cursor-pointer">
                  Roadmap Milestone Tracker
                </button>
              </li>
              <li>
                <button onClick={() => setPage('report')} className="hover:text-blue-600 transition-colors pointer cursor-pointer">
                  Exportable PDF Reports
                </button>
              </li>
            </ul>
          </div>

          {/* Professional Frameworks */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 font-mono">
              Next.js Architecture
            </h4>
            <div className="text-xs text-slate-400 leading-relaxed font-mono space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <div>• Next.js 15 App Router</div>
              <div>• React Server Components</div>
              <div>• Shared State Management</div>
              <div>• Tailwind CSS v4 Theme</div>
              <div>• React Strict Type-Safety</div>
            </div>
          </div>

          {/* Legal / Policy */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 font-mono">
              Product Settings
            </h4>
            <p className="text-xs text-slate-400">
              Ready to download or push directly to production under Next.js 15. Standardized schema configuration allows rapid scaling.
            </p>
            <div className="text-[11px] font-semibold text-slate-500">
              Powered by Google AI Studio
            </div>
          </div>

        </div>

        {/* Legal Footer Bottom */}
        <div className="mt-12 flex flex-col items-center justify-between border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row gap-4">
          <div>
            &copy; {new Date().getFullYear()} CareerGPS AI. All rights reserved. Registered under Apache-2.0.
          </div>
          <div className="flex items-center gap-1">
            Made with <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" /> for seniors, professionals, and job seekers.
          </div>
        </div>
      </div>
    </footer>
  );
};
