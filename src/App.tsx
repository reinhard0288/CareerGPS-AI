/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CareerProvider, useCareer } from './lib/state';
import LandingPage from './app/page';
import DashboardPage from './app/dashboard/page';
import UploadPage from './app/upload/page';
import ResultsPage from './app/results/page';
import ReportPage from './app/report/page';
import RewritePage from './app/rewrite/page';
import MatchPage from './app/match/page';
import RoadmapPage from './app/roadmap/page';
import AuditPage from './app/audit/page';
import GeneratorPage from './app/generator/page';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { state } = useCareer();
  const { activePage } = state;

  const renderPage = () => {
    switch (activePage) {
      case 'landing':
        return <LandingPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'upload':
        return <UploadPage />;
      case 'results':
        return <ResultsPage />;
      case 'report':
        return <ReportPage />;
      case 'rewrite':
        return <RewritePage />;
      case 'match':
        return <MatchPage />;
      case 'roadmap':
        return <RoadmapPage />;
      case 'generator':
        return <GeneratorPage />;
      case 'audit':
        return <AuditPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activePage}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="min-h-screen bg-slate-50 font-sans antialiased text-slate-800"
      >
        {renderPage()}
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <CareerProvider>
      <AppContent />
    </CareerProvider>
  );
}
