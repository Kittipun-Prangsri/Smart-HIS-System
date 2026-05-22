import React from 'react';
import { Layers, Network, Server, Settings, Database, ArrowRight, ShieldCheck, Cpu } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function ArchitecturePlan() {
  const { t } = useLanguage();
  return (
    <div id="arch-plan-container" className="space-y-6 animate-fade-in">
      <div id="arch-intro" className="bg-gradient-to-r from-blue-900/40 via-indigo-950/30 to-slate-900 border border-indigo-500/30 p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-semibold text-indigo-200 flex items-center gap-2 font-sans tracking-tight">
          <Layers className="h-5 w-5 text-indigo-400" />
          {t.plan.introTitle}
        </h3>
        <p className="text-sm text-slate-300 mt-2 leading-relaxed">
          {t.plan.introDesc}
        </p>
      </div>

      <div id="arch-diagram" className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4 font-mono text-center">
          {t.plan.flowTitle}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center relative text-center">
          
          {/* Component 1: Entry API */}
          <div className="bg-slate-950 border border-indigo-500/20 p-4 rounded-lg flex flex-col items-center justify-center space-y-2 relative shadow-md">
            <div className="h-10 w-10 bg-indigo-500/10 rounded-full flex items-center justify-center border border-indigo-500/20">
              <Server className="h-5 w-5 text-indigo-400" />
            </div>
            <span className="font-mono text-xs text-indigo-300 font-bold">{t.plan.steps.step1Name}</span>
            <span className="text-[11px] text-slate-400 font-sans">
              {t.plan.steps.step1Desc}
            </span>
          </div>

          <div className="hidden md:flex justify-center text-slate-600">
            <ArrowRight className="h-6 w-6 animate-pulse text-indigo-500/70" />
          </div>

          {/* Component 2: Rule Engine */}
          <div className="bg-slate-950 border border-amber-500/20 p-4 rounded-lg flex flex-col items-center justify-center space-y-2 relative shadow-md">
            <div className="h-10 w-10 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/20 animate-pulse">
              <Cpu className="h-5 w-5 text-amber-400" />
            </div>
            <span className="font-mono text-xs text-amber-300 font-bold">{t.plan.steps.step2Name}</span>
            <span className="text-[11px] text-slate-400 font-sans">
              {t.plan.steps.step2Desc}
            </span>
          </div>

          <div className="hidden md:flex justify-center text-slate-600">
            <ArrowRight className="h-6 w-6 animate-pulse text-emerald-500/70" />
          </div>

          {/* Component 3: Queue Broker */}
          <div className="bg-slate-950 border border-emerald-500/20 p-4 rounded-lg flex flex-col items-center justify-center space-y-2 relative shadow-md">
            <div className="h-10 w-10 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 animate-bounce">
              <Network className="h-5 w-5 text-emerald-400" />
            </div>
            <span className="font-mono text-xs text-emerald-300 font-bold">{t.plan.steps.step3Name}</span>
            <span className="text-[11px] text-slate-400 font-sans">
              {t.plan.steps.step3Desc}
            </span>
          </div>

          <div className="hidden md:flex justify-center text-slate-600">
            <ArrowRight className="h-6 w-6 text-emerald-500/50" />
          </div>

          {/* Component 4: Client Code */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg flex flex-col items-center justify-center space-y-2 shadow-md">
            <div className="h-10 w-10 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
              <ShieldCheck className="h-5 w-5 text-slate-300" />
            </div>
            <span className="font-mono text-xs text-slate-300 font-bold">{t.plan.steps.step4Name}</span>
            <span className="text-[11px] text-slate-400 font-sans">
              {t.plan.steps.step4Desc}
            </span>
          </div>

        </div>
      </div>

      <div id="arch-details" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div id="folder-structure" className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 shadow-md">
          <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2 font-mono">
            <Settings className="h-4 w-4 text-blue-400" />
            {t.plan.structureTitle}
          </h4>
          <div className="font-mono text-xs text-slate-300 space-y-1 bg-slate-950 p-4 rounded-lg border border-slate-800 leading-relaxed overflow-x-auto">
            <div>📂 ClaimSystem/ <span className="text-slate-500">// C# Solution Root</span></div>
            <div className="pl-4">├── ClaimSystem.sln <span className="text-slate-500">// Visual Studio Solution</span></div>
            <div className="pl-4">├── 📂 ClaimSystem.Api/ <span className="text-slate-500">// Web API Project</span></div>
            <div className="pl-8">├── ClaimSystem.Api.csproj <span className="text-slate-500">// Project packages</span></div>
            <div className="pl-8">├── Program.cs <span className="text-slate-500">// Application Entry &amp; DI Container</span></div>
            <div className="pl-8">├── appsettings.json <span className="text-slate-500">// Logging &amp; Queue settings</span></div>
            <div className="pl-8">├── 📂 Models/ <span className="text-slate-500">// Rich Domain Entities</span></div>
            <div className="pl-12">├── Claim.cs <span className="text-slate-500">// Patient Billing Envelope</span></div>
            <div className="pl-12">├── ChargeItem.cs <span className="text-slate-500">// Procedures/Supplies detail</span></div>
            <div className="pl-12">└── Diagnosis.cs <span className="text-slate-500">// ICD-10 clinical diagnoses</span></div>
            <div className="pl-8">├── 📂 Services/ <span className="text-slate-500">// Business Logics</span></div>
            <div className="pl-12">├── IClaimValidationService.cs</div>
            <div className="pl-12">├── ClaimValidationService.cs <span className="text-slate-500">// Rule Engine Core</span></div>
            <div className="pl-12">├── IClaimSubmissionPublisher.cs</div>
            <div className="pl-12">└── ClaimSubmissionPublisher.cs <span className="text-slate-500">// MQ Client</span></div>
            <div className="pl-8">├── 📂 Controllers/ <span className="text-slate-500">// Controllers Layer</span></div>
            <div className="pl-12">└── ClaimController.cs <span className="text-slate-500">// Endpoint controller</span></div>
            <div className="pl-4">└── 📂 ClaimSystem.Tests/ <span className="text-slate-500">// xUnit Test Project</span></div>
            <div className="pl-8">├── ClaimSystem.Tests.csproj <span className="text-slate-500">// Testing packages config</span></div>
            <div className="pl-8">└── ClaimValidationServiceTests.cs <span className="text-slate-500">// Engine Unit Tests</span></div>
          </div>
        </div>

        <div id="architecture-highlights" className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 shadow-md">
          <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2 font-mono">
            <Database className="h-4 w-4 text-emerald-400" />
            {t.plan.highlightsTitle}
          </h4>
          <ul className="space-y-3 font-sans text-xs text-slate-300 leading-relaxed">
            <li className="flex items-start gap-2">
              <div className="space-y-1">
                <span className="text-emerald-400 font-bold block">{t.plan.highlights.h1Title}</span>
                <p className="text-slate-400">
                  {t.plan.highlights.h1Desc}
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <div className="space-y-1">
                <span className="text-emerald-400 font-bold block">{t.plan.highlights.h2Title}</span>
                <p className="text-slate-400">
                  {t.plan.highlights.h2Desc}
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <div className="space-y-1">
                <span className="text-emerald-400 font-bold block">{t.plan.highlights.h3Title}</span>
                <p className="text-slate-400">
                  {t.plan.highlights.h3Desc}
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
