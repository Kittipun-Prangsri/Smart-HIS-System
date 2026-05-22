/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import ClaimSimulator from './components/ClaimSimulator';
import CodeWorkspace from './components/CodeWorkspace';
import TestRunner from './components/TestRunner';
import ArchitecturePlan from './components/ArchitecturePlan';
import { useLanguage } from './LanguageContext';
import { Layers, FileCode, CheckSquare, BookOpen, Cpu, ShieldAlert, FileText, ArrowUpRight, Languages, Sun, Moon } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'simulator' | 'code' | 'tests' | 'plan'>('simulator');
  const { language, setLanguage, t } = useLanguage();
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  return (
    <div id="app-root-container" className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-white transition-colors duration-200 ${!isDark ? 'light' : ''}`}>
      
      {/* Top Professional Executive Header Belt */}
      <header id="app-header" className="border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-indigo-500/10 rounded-lg flex items-center justify-center border border-indigo-500/30">
              <Cpu className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-100 font-sans tracking-tight">
                  {t.appName}
                </h1>
                <span className="px-1.5 py-0.5 text-[9px] font-mono leading-none bg-indigo-500/10 text-indigo-300 font-semibold rounded border border-indigo-500/20">
                  C# .NET 8
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-4">
            {/* Theme Toggle System Switch (Dark/White Mode) */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1">
              <button
                id="theme-dark-btn"
                onClick={() => {
                  setIsDark(true);
                  localStorage.setItem('theme', 'dark');
                }}
                className={`px-2 py-1 text-[10px] font-sans font-bold rounded cursor-pointer select-none transition flex items-center gap-1 ${
                  isDark
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>{t.darkMode}</span>
              </button>
              <button
                id="theme-light-btn"
                onClick={() => {
                  setIsDark(false);
                  localStorage.setItem('theme', 'light');
                }}
                className={`px-2 py-1 text-[10px] font-sans font-bold rounded cursor-pointer select-none transition flex items-center gap-1 ${
                  !isDark
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>{t.lightMode}</span>
              </button>
            </div>

            {/* Language Switch Dual Button Accent */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1">
              <Languages className="h-3.5 w-3.5 text-slate-500 mx-2" />
              <button
                id="lang-en-btn"
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-[10px] font-mono font-bold rounded cursor-pointer select-none transition ${
                  language === 'en'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                EN
              </button>
              <button
                id="lang-th-btn"
                onClick={() => setLanguage('th')}
                className={`px-2 py-1 text-[10px] font-mono font-bold rounded cursor-pointer select-none transition ${
                  language === 'th'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ไทย
              </button>
            </div>

            {/* Quick Active Status Indicators */}
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-slate-400">{t.ruleEngineActive}</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-slate-400">{t.rabbitMqOnline}</span>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main id="app-main-content" className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        
        {/* Navigation Tabs Bar */}
        <div id="navigation-tabs" className="flex flex-wrap items-center border-b border-slate-900 pb-[1px] gap-1 shrink-0">
          
          <button
            id="tab-btn-simulator"
            onClick={() => setActiveTab('simulator')}
            className={`px-5 py-3 text-xs font-semibold font-mono tracking-wider uppercase transition-all flex items-center gap-2.5 border-b-2 select-none -mb-[1.5px] cursor-pointer ${
              activeTab === 'simulator'
                ? 'border-indigo-500 text-indigo-300 bg-indigo-500/[0.02]'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800'
            }`}
          >
            <Layers className="h-4 w-4" />
            {t.tabs.simulator}
          </button>

          <button
            id="tab-btn-code"
            onClick={() => setActiveTab('code')}
            className={`px-5 py-3 text-xs font-semibold font-mono tracking-wider uppercase transition-all flex items-center gap-2.5 border-b-2 select-none -mb-[1.5px] cursor-pointer ${
              activeTab === 'code'
                ? 'border-indigo-500 text-indigo-300 bg-indigo-500/[0.02]'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800'
            }`}
          >
            <FileCode className="h-4 w-4" />
            {t.tabs.code}
          </button>

          <button
            id="tab-btn-tests"
            onClick={() => setActiveTab('tests')}
            className={`px-5 py-3 text-xs font-semibold font-mono tracking-wider uppercase transition-all flex items-center gap-2.5 border-b-2 select-none -mb-[1.5px] cursor-pointer ${
              activeTab === 'tests'
                ? 'border-indigo-500 text-indigo-300 bg-indigo-500/[0.02]'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800'
            }`}
          >
            <CheckSquare className="h-4 w-4" />
            {t.tabs.tests}
          </button>

          <button
            id="tab-btn-plan"
            onClick={() => setActiveTab('plan')}
            className={`px-5 py-3 text-xs font-semibold font-mono tracking-wider uppercase transition-all flex items-center gap-2.5 border-b-2 select-none -mb-[1.5px] cursor-pointer ${
              activeTab === 'plan'
                ? 'border-indigo-500 text-indigo-300 bg-indigo-500/[0.02]'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            {t.tabs.plan}
          </button>

        </div>

        {/* Tab Content Panes */}
        <div id="tab-content-render" className="min-h-[460px]">
          {activeTab === 'simulator' && <ClaimSimulator />}
          {activeTab === 'code' && <CodeWorkspace />}
          {activeTab === 'tests' && <TestRunner />}
          {activeTab === 'plan' && <ArchitecturePlan />}
        </div>

      </main>

      {/* Bottom Technical Status Footnote bar */}
      <footer id="app-footer" className="border-t border-slate-900 py-6 px-6 mt-12 shrink-0 bg-slate-950/40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-slate-600" />
            <span>{t.footerGuardText}</span>
          </div>
          <div className="flex items-center gap-3">
            <span>{t.solutionArtifact}: <strong>HIS-901B-V1</strong></span>
            <span>•</span>
            <a
              href="https://learn.microsoft.com/en-us/dotnet/core/"
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 hover:text-slate-200 flex items-center gap-1 hover:underline"
            >
              C# .NET Docs <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>

    </div>
  );
}

