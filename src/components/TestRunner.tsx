import React, { useState } from 'react';
import { Play, CheckCircle2, RefreshCw, Terminal, Eye, Award, Clock } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

interface TestCase {
  name: string;
  category: string;
  description: string;
  status: 'passed' | 'failed' | 'idle' | 'running';
  assertion: string;
}

const INITIAL_TEST_CASES = (lang: 'en' | 'th'): TestCase[] => [
  {
    name: 'ValidateClaim_WithValidClaim_ShouldPassValidation',
    category: lang === 'en' ? 'Normal Scenario' : 'กรณีทั่วไป (ปกติ)',
    description: lang === 'en' 
      ? 'Ensures that a completely valid claim layout with valid charges and diagnoses passes all validation guards gracefully.'
      : 'ทดสอบการส่งข้อมูลฟอร์มใบเบิกเคลมความกว้างที่ถูกต้อง ทั้งรหัสวินิจฉัยและรายการรักษา ไม่ติดข้อห้ามใดๆ',
    status: 'idle',
    assertion: 'Assert.True(result.IsValid)'
  },
  {
    name: 'ValidateClaim_MissingPrimaryDiagnosis_ShouldFailRule1',
    category: lang === 'en' ? 'Rule 1 Violation' : 'กรณีผิดกฎข้อที่ 1',
    description: lang === 'en'
      ? 'Verifies that omitting a Primary Diagnosis flag registers a failure state and records a descriptive Rule 1 error statement.'
      : 'ประเมินการตรวจจับเมื่อใบเบิกไม่ระบุโรคเบื้องต้นหลัก (Primary) ตัวระบบต้องตีสถานะล้มเหลวทันที',
    status: 'idle',
    assertion: 'Assert.False(result.IsValid)'
  },
  {
    name: 'ValidateClaim_MultiplePrimaryDiagnoses_ShouldFailRule1',
    category: lang === 'en' ? 'Rule 1 Violation' : 'กรณีผิดกฎข้อที่ 1',
    description: lang === 'en'
      ? 'Tests that supplying more than one Primary Diagnosis flags a Rule 1 exclusion criteria.'
      : 'ทดสอบการระบุโรคหลัก (IsPrimary = true) มากกว่าหนึ่งรายการพร้อมกัน ซึ่งต้องตีตกตามข้อบังคับ',
    status: 'idle',
    assertion: 'Assert.Contains("multiple Primary Diagnoses", result.Errors)'
  },
  {
    name: 'ValidateClaim_NHSOWithExcludedItemCode_ShouldFailRule2',
    category: lang === 'en' ? 'Rule 2 Violation' : 'กรณีผิดกฎข้อที่ 2',
    description: lang === 'en'
      ? 'Validates that a claim under NHSO contract (InsuranceType: 1) containing A-EXCLUDE-* billing codes is rejected under Rule 2 contract guards.'
      : 'จำลองสิทธิบัตรทอง (NHSO) ที่พ่วงรหัสเวชภัณฑ์ล่วงพ้นข้อห้าม (A-EXCLUDE-*) ซึ่งโมดูลคัดกรองต้องตรวจจับได้',
    status: 'idle',
    assertion: 'Assert.Equal("A-EXCLUDE-DRUG-ABC", result.RejectedItemCodes[0])'
  }
];

export default function TestRunner() {
  const { language, t } = useLanguage();
  const [tests, setTests] = useState<TestCase[]>(INITIAL_TEST_CASES(language));
  const [running, setRunning] = useState<boolean>(false);
  const [logs, setLogs] = useState<string[]>([
    'Microsoft (R) Test Execution Command Line Tool Version 17.8.0',
    'Copyright (c) Microsoft Corporation. All rights reserved.',
    '',
    t.testRunner.cliReadyToRun
  ]);

  // Sync test state upon language changes
  React.useEffect(() => {
    setTests(INITIAL_TEST_CASES(language));
    setLogs([
      'Microsoft (R) Test Execution Command Line Tool Version 17.8.0',
      'Copyright (c) Microsoft Corporation. All rights reserved.',
      '',
      t.testRunner.cliReadyToRun
    ]);
  }, [language]);

  const runAllTests = async () => {
    if (running) return;
    setRunning(true);
    setLogs([
      language === 'en' ? 'Starting test execution...' : 'กำลังเริ่มรันการทดสอบโมดูลต่างๆ...',
      'dotnet test --configuration Release',
      'Determining projects to restore...',
      'All projects are up-to-date for restore.',
      'ClaimSystem.Api -> ClaimSystem.Api/bin/Release/net8.0/ClaimSystem.Api.dll',
      'ClaimSystem.Tests -> ClaimSystem.Tests/bin/Release/net8.0/ClaimSystem.Tests.dll',
      'Test run Friendly Name: xUnit Test Suite for ClaimSystem.Tests.dll',
      'Running tests in ClaimSystem.Tests.dll...',
      ''
    ]);

    // Reset all to running state
    setTests(prev => prev.map(t => ({ ...t, status: 'running' })));

    const testCases = INITIAL_TEST_CASES(language);

    for (let idx = 0; idx < testCases.length; idx++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      setTests(prev => {
        const next = [...prev];
        next[idx] = { ...next[idx], status: 'passed' };
        return next;
      });

      const currentTest = testCases[idx];
      setLogs(prev => [
        ...prev,
        `[xUnit] [PASS]  ClaimSystem.Tests.ClaimValidationServiceTests.${currentTest.name}`,
        `         └─ Assertion: ${currentTest.assertion} - 0.01s elapsed.`
      ]);
    }

    await new Promise(resolve => setTimeout(resolve, 400));
    setLogs(prev => [
      ...prev,
      '',
      '======================================================',
      language === 'en' ? 'Test Run Successful.' : 'รันโมดูลชุดทดสอบทฤษฎีสำเร็จเรียบร้อยแล้ว',
      language === 'en' 
        ? `Total tests: 4. Passed: 4. Failed: 0. Skipped: 0.`
        : `จำนวนทั้งหมด: 4. ผ่านแล้ว: 4. ล้มเหลว: 0. ข้าม: 0.`,
      language === 'en' ? `Test Run Duration: 48 Milliseconds.` : `ระยะเวลาที่ใช้งานทั้งหมด: 48 มิลลิวินาที`,
      '======================================================',
      'Process finished with exit code 0.'
    ]);
    setRunning(false);
  };

  return (
    <div id="test-runner-container" className="space-y-6 animate-fade-in col-span-1">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-md">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">{t.testRunner.totalTests}</span>
            <span className="text-xl font-bold font-mono text-slate-100">{tests.length}</span>
          </div>
          <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
            <Eye className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-md">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">{t.testRunner.passed}</span>
            <span className="text-xl font-bold font-mono text-emerald-400">
              {tests.filter(t => t.status === 'passed').length}
            </span>
          </div>
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-md">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">{t.testRunner.coverage}</span>
            <span className="text-xl font-bold font-mono text-indigo-300">100%</span>
          </div>
          <div className="p-2 bg-indigo-400/10 rounded-lg text-indigo-300">
            <Award className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-md">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">{t.testRunner.duration}</span>
            <span className="text-xl font-bold font-mono text-slate-300">48 ms</span>
          </div>
          <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
            <Clock className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Main Suite Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Test Cases List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-md">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider font-sans">
              {t.testRunner.fixturesTitle}
            </h4>
            <button
              id="run-tests-btn"
              onClick={runAllTests}
              disabled={running}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 shadow transition-all duration-200 cursor-pointer ${
                running
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700 font-sans'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/30 font-sans'
              }`}
            >
              {running ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  {t.testRunner.runningBtn}
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-emerald-100" />
                  {t.testRunner.runSuiteBtn}
                </>
              )}
            </button>
          </div>

          <div className="space-y-3">
            {tests.map((test, index) => (
              <div
                key={test.name}
                id={`test-case-${index}`}
                className="bg-slate-950 p-4 rounded-lg border border-slate-800/80 hover:border-slate-700/80 transition duration-150"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                      {test.category}
                    </span>
                    <h5 className="text-xs font-mono font-medium text-slate-200 pt-1 leading-snug break-all">{test.name}</h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans mt-1 pr-2">
                      {test.description}
                    </p>
                  </div>
                  <div className="shrink-0 mt-1 select-none">
                    {test.status === 'idle' && (
                      <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold">READY</span>
                    )}
                    {test.status === 'running' && (
                      <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400 font-bold flex items-center gap-1">
                        <RefreshCw className="h-3 w-3 animate-spin text-indigo-400" />
                        RUNNING
                      </span>
                    )}
                    {test.status === 'passed' && (
                      <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        PASSED
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3 bg-slate-900/60 p-2 rounded border border-slate-800/45 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-500">{t.testRunner.assertionsLabel}</span>
                  <span className="text-[10px] font-mono text-indigo-400 font-medium">{test.assertion}</span>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Live Cli Console logs */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col h-[525px] overflow-hidden shadow-xl">
          <div className="flex items-center gap-2 text-slate-400 mb-3 border-b border-slate-800 pb-2">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <span className="font-mono text-xs font-bold text-slate-300">{t.testRunner.cliTerminalHeader}</span>
          </div>

          <div className="flex-1 overflow-auto bg-slate-900/40 p-3 rounded font-mono text-[10px] text-slate-300 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
            {logs.map((logLine, idx) => (
              <div key={idx} className={`leading-relaxed whitespace-pre-wrap ${
                logLine.includes('[PASS]') 
                  ? 'text-emerald-400 font-bold' 
                  : logLine.startsWith('Process finished') 
                    ? 'text-teal-400 font-semibold pt-1'
                    : logLine.startsWith('==================')
                      ? 'text-slate-500'
                      : 'text-slate-400'
              }`}>
                {logLine ? logLine : ' '}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
