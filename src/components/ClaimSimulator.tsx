import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, XCircle, RefreshCw, Send, HelpCircle, FileJson, Layers, Database, ShieldAlert, ArrowDown } from 'lucide-react';
import { Claim, Diagnosis, ChargeItem, RuleTraceStep, SimulatedQueueMessage } from '../types';
import { useLanguage } from '../LanguageContext';

const DIAGNOSIS_PRESETS = [
  { code: 'I10', desc: 'Essential (primary) hypertension' },
  { code: 'E11', desc: 'Type 2 diabetes mellitus' },
  { code: 'K59.0', desc: 'Constipation' },
  { code: 'C34.9', desc: 'Malignant neoplasm of bronchus and lung' },
  { code: 'J44.9', desc: 'Chronic obstructive pulmonary disease, unspecified' }
];

const ITEM_PRESETS = [
  { code: 'MED-001', name: 'Metformin 500mg', price: 8.5 },
  { code: 'MED-002', name: 'Amlodipine 5mg', price: 4.2 },
  { code: 'A-EXCLUDE-REGPIC', name: 'Experimental Retrospective Plasma Therapy', price: 850 },
  { code: 'A-EXCLUDE-ROBO', name: 'Assisted Robotic Hip Surgery Surcharge', price: 4200 },
  { code: 'SERV-003', name: 'Standard Nursing Outpatient Surcharge', price: 150 },
  { code: 'LAB-201', name: 'Complete Blood Count (CBC) Panel Tests', price: 350 }
];

const PRESETS = [
  {
    name: 'Template 1: Fully Valid SSO Claim (Passes)',
    claim: {
      claimId: 'CLAIM-SSO-709',
      patientId: 'HN-8002931',
      patientName: 'Siriporn Prasert',
      insuranceTypeId: 2, // SSO
      diagnoses: [
        { diagnosisCode: 'I10', description: 'Essential (primary) hypertension', isPrimary: true },
        { diagnosisCode: 'E11', description: 'Type 2 diabetes mellitus', isPrimary: false }
      ],
      chargeItems: [
        { itemCode: 'MED-001', itemName: 'Metformin 500mg', unitPrice: 8.5, quantity: 30 },
        { itemCode: 'SERV-003', itemName: 'Standard Nursing Outpatient Surcharge', unitPrice: 150, quantity: 1 }
      ],
      totalClaimAmount: 405
    }
  },
  {
    name: 'Template 2: Rule 1 Violator - Missing Primary Diagnosis (Fails)',
    claim: {
      claimId: 'CLAIM-ERR-101',
      patientId: 'HN-2210492',
      patientName: 'Somchai Jaidee',
      insuranceTypeId: 2, // SSO
      diagnoses: [
        { diagnosisCode: 'K59.0', description: 'Constipation', isPrimary: false }
      ],
      chargeItems: [
        { itemCode: 'MED-002', itemName: 'Amlodipine 5mg', unitPrice: 4.2, quantity: 30 }
      ],
      totalClaimAmount: 126
    }
  },
  {
    name: 'Template 3: Rule 1 Violator - Multiple Primaries (Fails)',
    claim: {
      claimId: 'CLAIM-ERR-102',
      patientId: 'HN-0092184',
      patientName: 'Kanya Sombat',
      insuranceTypeId: 3, // CSMBS
      diagnoses: [
        { diagnosisCode: 'I10', description: 'Essential (primary) hypertension', isPrimary: true },
        { diagnosisCode: 'C34.9', description: 'Malignant neoplasm of bronchus and lung', isPrimary: true }
      ],
      chargeItems: [
        { itemCode: 'SERV-003', itemName: 'Standard Nursing Outpatient Surcharge', unitPrice: 150, quantity: 1 }
      ],
      totalClaimAmount: 150
    }
  },
  {
    name: 'Template 4: Rule 2 Violator - NHSO containing Excluded items (Fails)',
    claim: {
      claimId: 'CLAIM-ERR-201',
      patientId: 'HN-5531024',
      patientName: 'Anan Rakdee',
      insuranceTypeId: 1, // NHSO
      diagnoses: [
        { diagnosisCode: 'C34.9', description: 'Malignant neoplasm of bronchus and lung', isPrimary: true }
      ],
      chargeItems: [
        { itemCode: 'A-EXCLUDE-ROBO', itemName: 'Assisted Robotic Hip Surgery Surcharge', unitPrice: 4200, quantity: 1 },
        { itemCode: 'LAB-201', itemName: 'Complete Blood Count (CBC) Panel Tests', unitPrice: 350, quantity: 1 }
      ],
      totalClaimAmount: 4550
    }
  },
  {
    name: 'Template 5: Valid NHSO Claim (Passes)',
    claim: {
      claimId: 'CLAIM-NHSO-904',
      patientId: 'HN-7711499',
      patientName: 'Piyabutr Yoodee',
      insuranceTypeId: 1, // NHSO
      diagnoses: [
        { diagnosisCode: 'J44.9', description: 'Chronic obstructive pulmonary disease, unspecified', isPrimary: true }
      ],
      chargeItems: [
        { itemCode: 'MED-002', itemName: 'Amlodipine 5mg', unitPrice: 4.2, quantity: 60 },
        { itemCode: 'LAB-201', itemName: 'Complete Blood Count (CBC) Panel Tests', unitPrice: 350, quantity: 1 }
      ],
      totalClaimAmount: 602
    }
  }
];

export default function ClaimSimulator() {
  const { language, t } = useLanguage();
  const [claim, setClaim] = useState<Claim>(JSON.parse(JSON.stringify(PRESETS[0].claim)));
  const [loading, setLoading] = useState<boolean>(false);
  const [traceSteps, setTraceSteps] = useState<RuleTraceStep[]>([
    { name: 'Primary Diagnosis Validation', ruleCode: 'RULE-1', description: 'Checks if exactly one primary diagnosis (IsPrimary = true) is set.', status: 'idle' },
    { name: 'NHSO Payer Exclusion Verification', ruleCode: 'RULE-2', description: 'Verifies that no charge items beginning with "A-EXCLUDE" are associated if the payer contract is NHSO.', status: 'idle' }
  ]);
  const [apiResponse, setApiResponse] = useState<{
    status: number;
    statusText: string;
    body: any;
    headers: Record<string, string>;
  } | null>(null);

  const [mqMessages, setMqMessages] = useState<SimulatedQueueMessage[]>([]);

  // Calculate sum total when charge items modify
  useEffect(() => {
    const total = claim.chargeItems.reduce((acc, current) => acc + (current.unitPrice * current.quantity), 0);
    setClaim(prev => ({ ...prev, totalClaimAmount: total }));
  }, [claim.chargeItems]);

  const loadPreset = (presetIdx: number) => {
    setClaim(JSON.parse(JSON.stringify(PRESETS[presetIdx].claim)));
    setApiResponse(null);
    setTraceSteps([
      { name: 'Primary Diagnosis Validation', ruleCode: 'RULE-1', description: 'Checks if exactly one primary diagnosis (IsPrimary = true) is set.', status: 'idle' },
      { name: 'NHSO Payer Exclusion Verification', ruleCode: 'RULE-2', description: 'Verifies that no charge items beginning with "A-EXCLUDE" are associated if the payer contract is NHSO.', status: 'idle' }
    ]);
  };

  const updateClaimField = (field: keyof Claim, value: any) => {
    setClaim(prev => ({ ...prev, [field]: value }));
  };

  const handleAdmissionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Basic date parsing simulation if ever needed
  };

  const handleAddDiagnosis = () => {
    const randomPreset = DIAGNOSIS_PRESETS[Math.floor(Math.random() * DIAGNOSIS_PRESETS.length)];
    const isFirst = claim.diagnoses.length === 0;
    const newDiag: Diagnosis = {
      diagnosisCode: randomPreset.code,
      description: randomPreset.desc,
      isPrimary: isFirst
    };
    setClaim(prev => ({ ...prev, diagnoses: [...prev.diagnoses, newDiag] }));
  };

  const handleRemoveDiagnosis = (idx: number) => {
    setClaim(prev => ({
      ...prev,
      diagnoses: prev.diagnoses.filter((_, i) => i !== idx)
    }));
  };

  const handleTogglePrimary = (idx: number) => {
    setClaim(prev => {
      const updated = prev.diagnoses.map((diag, i) => {
        if (i === idx) {
          return { ...diag, isPrimary: !diag.isPrimary };
        }
        return diag;
      });
      return { ...prev, diagnoses: updated };
    });
  };

  const handleDiagnosisCodeChange = (idx: number, code: string) => {
    const matched = DIAGNOSIS_PRESETS.find(p => p.code === code);
    setClaim(prev => {
      const updated = [...prev.diagnoses];
      updated[idx] = {
        ...updated[idx],
        diagnosisCode: code,
        description: matched ? matched.desc : updated[idx].description
      };
      return { ...prev, diagnoses: updated };
    });
  };

  const handleAddChargeItem = () => {
    const randomItem = ITEM_PRESETS[Math.floor(Math.random() * ITEM_PRESETS.length)];
    const newItem: ChargeItem = {
      itemCode: randomItem.code,
      itemName: randomItem.name,
      unitPrice: randomItem.price,
      quantity: 1
    };
    setClaim(prev => ({ ...prev, chargeItems: [...prev.chargeItems, newItem] }));
  };

  const handleRemoveChargeItem = (idx: number) => {
    setClaim(prev => ({
      ...prev,
      chargeItems: prev.chargeItems.filter((_, i) => i !== idx)
    }));
  };

  const handleChargeItemChange = (idx: number, field: keyof ChargeItem, value: any) => {
    setClaim(prev => {
      const updated = [...prev.chargeItems];
      if (field === 'itemCode') {
        const matched = ITEM_PRESETS.find(p => p.code === value);
        updated[idx] = {
          ...updated[idx],
          itemCode: value,
          itemName: matched ? matched.name : updated[idx].itemName,
          unitPrice: matched ? matched.price : updated[idx].unitPrice
        };
      } else {
        updated[idx] = { ...updated[idx], [field]: value };
      }
      return { ...prev, chargeItems: updated };
    });
  };

  const executeClaimValidation = async () => {
    if (loading) return;
    setLoading(true);
    setApiResponse(null);

    // Initial check triggers
    setTraceSteps(prev => prev.map(s => ({ ...s, status: 'checking', message: undefined })));

    // Step 1: Rule 1 Simulation
    await new Promise(resolve => setTimeout(resolve, 800));
    const primariesCount = claim.diagnoses.filter(d => d.isPrimary).length;
    let r1Status: 'passed' | 'failed' = 'passed';
    let r1Message = '';

    if (primariesCount === 0) {
      r1Status = 'failed';
      r1Message = language === 'en'
        ? 'Rule 1 Violation: Claim must have exactly one Primary Diagnosis (IsPrimary = true). None found.'
        : 'ข้อผิดพลาดกฎข้อที่ 1: ตารางวินิจฉัยต้องมีโรคหลัก (Primary) เพียงหนึ่งโรคเท่านั้น ไม่พบโรคหลักเลย';
    } else if (primariesCount > 1) {
      r1Status = 'failed';
      r1Message = language === 'en'
        ? 'Rule 1 Violation: Claim has multiple Primary Diagnoses. Only one Primary Diagnosis is allowed.'
        : 'ข้อผิดพลาดกฎข้อที่ 1: มีข้อมูลวินิจฉัยโรคหลักหลายรายการ ตัวระบบอนุญาตให้ระบุเพียงรายการเดียวเท่านั้น';
    } else {
      r1Status = 'passed';
      r1Message = language === 'en'
        ? 'Passed: Exactly one Primary Diagnosis is declared.'
        : 'ผ่านเกณฑ์ตรวจสอบ: มีการระบุโรคหลักเพียงหนึ่งรายการพอดิบพอดี';
    }

    setTraceSteps(prev => {
      const next = [...prev];
      next[0] = { ...next[0], status: r1Status, message: r1Message };
      return next;
    });

    // Step 2: Rule 2 Simulation
    await new Promise(resolve => setTimeout(resolve, 800));
    let r2Status: 'passed' | 'failed' = 'passed';
    let r2Message = '';
    const rejectedItems: string[] = [];

    if (claim.insuranceTypeId === 1) {
      claim.chargeItems.forEach(item => {
        if (item.itemCode.toUpperCase().startsWith('A-EXCLUDE')) {
          rejectedItems.push(item.itemCode);
        }
      });

      if (rejectedItems.length > 0) {
        r2Status = 'failed';
        r2Message = language === 'en'
          ? `Rule 2 Violation: Item code '${rejectedItems.join(', ')}' is explicitly excluded for NHSO insurance contracts (InsuranceTypeId: 1).`
          : `ข้อผิดพลาดกฎข้อที่ 2: รหัสรายการค่ารักษา '${rejectedItems.join(', ')}' เป็นเวชภัณฑ์ต้องห้ามสำหรับสสปสช. (บัตรทอง)`;
      } else {
        r2Status = 'passed';
        r2Message = language === 'en'
          ? 'Passed: No excluded codes found on NHSO payer claims.'
          : 'ผ่านเกณฑ์ตรวจสอบ: ไม่พบรหัสยาต้องห้ามในประวัติการเบิกเคลมบัตรทอง';
      }
    } else {
      r2Status = 'passed';
      r2Message = language === 'en'
        ? 'Passed: Insurance scheme is civil or social security. Item contractions are bypassed.'
        : 'ผ่านเกณฑ์ตรวจสอบ: ใช้สิทธิประกันสังคมหรือข้าราชการ จึงข้ามการจำกัดการเลือกใช้วันเบิกรายไอเท็ม';
    }

    setTraceSteps(prev => {
      const next = [...prev];
      next[1] = { ...next[1], status: r2Status, message: r2Message };
      return next;
    });

    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Finalizing Outcomes
    const isValid = r1Status === 'passed' && r2Status === 'passed';

    if (isValid) {
      // 202 Accepted simulation
      const submittedClaimId = claim.claimId || `CLAIM-${Math.floor(Math.random() * 90000) + 10000}`;
      
      setApiResponse({
        status: 202,
        statusText: 'Accepted',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Date': new Date().toUTCString(),
          'Server': 'Kestrel (C# .NET 8 Web API Core)',
          'Location': `/api/v1/claims/${submittedClaimId}/status`
        },
        body: {
          Message: language === 'en' ? "Claim validated and accepted for queuing." : "ตรวจสอบข้อมูลสิทธิตรงตามกฎเรียบร้อย นำบันทึกข้อมูลเข้าคิวรอส่งเคลมแล้ว",
          ClaimId: submittedClaimId,
          QueueName: "claim_submission_queue",
          SubmittedAt: new Date().toISOString()
        }
      });

      // Push message to active RabbitMQ trace console
      setMqMessages(prev => [
        {
          id: `MSG-${Math.floor(Math.random() * 9000) + 1000}`,
          timestamp: new Date().toLocaleTimeString(),
          payload: JSON.stringify({
            ClaimId: submittedClaimId,
            PatientId: claim.patientId,
            PatientName: claim.patientName,
            InsuranceTypeId: claim.insuranceTypeId,
            Diagnoses: claim.diagnoses,
            ChargeItems: claim.chargeItems,
            TotalAmount: claim.totalClaimAmount
          }, null, 2),
          status: 'published'
        },
        ...prev
      ]);

    } else {
      // 400 Bad Request simulation
      const errors = [];
      if (r1Status === 'failed') errors.push(r1Message);
      if (r2Status === 'failed') errors.push(r2Message);

      setApiResponse({
        status: 400,
        statusText: 'Bad Request',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Date': new Date().toUTCString(),
          'Server': 'Kestrel (C# .NET 8 Web API Core)'
        },
        body: {
          Message: language === 'en' ? "Pre-Claim Validation Rule Engine rejected the submission." : "เอนจิ้นตรวจสอบเงื่อนไขความถูกต้องก่อนเคลมล่วงหน้าปฏิเสธการส่งข้อมูลดังกล่าว",
          Errors: errors,
          RejectedItemCodes: rejectedItems
        }
      });
    }

    setLoading(false);
  };

  return (
    <div id="claim-simulator" className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fade-in">
      
      {/* LEFT FORM BAR: CLAIM EDITOR (7 Cols) */}
      <div id="claim-form" className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6 shadow-lg">
        
        {/* Preset Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950 p-4 rounded-lg border border-slate-800">
          <div>
            <span className="text-[10px] text-indigo-400 font-mono font-bold tracking-wider uppercase block">{t.simulator.title}</span>
            <span className="text-xs text-slate-300 font-sans">{t.simulator.chooseTemplate}</span>
          </div>
          <select
            id="template-preset-select"
            onChange={(e) => loadPreset(parseInt(e.target.value))}
            className="bg-slate-900 text-xs text-slate-200 border border-slate-700 rounded px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 font-medium font-sans"
          >
            {PRESETS.map((p, idx) => (
              <option key={idx} value={idx}>{t.simulator.templates[idx] || p.name}</option>
            ))}
          </select>
        </div>

        {/* Claim Core Parameters */}
        <div className="space-y-4">
          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono border-b border-slate-800 pb-2">
            {t.simulator.identityAttrs}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="space-y-1.5">
              <label htmlFor="input-claim-id" className="text-[10px] text-slate-400 font-mono font-bold uppercase">{t.simulator.claimId}</label>
              <input
                id="input-claim-id"
                type="text"
                value={claim.claimId}
                onChange={(e) => updateClaimField('claimId', e.target.value)}
                className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="input-patient-name" className="text-[10px] text-slate-400 font-mono font-bold uppercase">{t.simulator.patientName}</label>
              <input
                id="input-patient-name"
                type="text"
                value={claim.patientName}
                onChange={(e) => updateClaimField('patientName', e.target.value)}
                className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-3 py-2 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="select-insurance-type" className="text-[10px] text-slate-400 font-mono font-bold uppercase">{t.simulator.insuranceScheme}</label>
              <select
                id="select-insurance-type"
                value={claim.insuranceTypeId}
                onChange={(e) => updateClaimField('insuranceTypeId', parseInt(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              >
                <option value={1}>{t.simulator.insuranceOptions[0]}</option>
                <option value={2}>{t.simulator.insuranceOptions[1]}</option>
                <option value={3}>{t.simulator.insuranceOptions[2]}</option>
              </select>
            </div>

          </div>
        </div>

        {/* Diagnoses Array Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
              {t.simulator.diagnosesTitle}
            </h4>
            <button
              id="add-diag-btn"
              onClick={handleAddDiagnosis}
              className="text-indigo-400 hover:text-indigo-300 text-xs flex items-center gap-1 font-mono hover:underline cursor-pointer"
            >
              <Plus className="h-3 w-3" /> {t.simulator.addDiag}
            </button>
          </div>

          <div className="space-y-2">
            {claim.diagnoses.length === 0 ? (
              <span className="text-xs text-slate-500 italic block text-center py-2">
                {t.simulator.diagEmpty}
              </span>
            ) : (
              claim.diagnoses.map((diag, idx) => (
                <div key={idx} id={`diag-row-${idx}`} className="grid grid-cols-12 gap-3 items-center bg-slate-950 p-2.5 rounded border border-slate-850">
                  <div className="col-span-3">
                    <select
                      id={`diag-code-select-${idx}`}
                      value={diag.diagnosisCode}
                      onChange={(e) => handleDiagnosisCodeChange(idx, e.target.value)}
                      className="bg-slate-900 text-xs text-slate-300 border border-slate-700 rounded px-2 py-1 w-full focus:outline-none"
                    >
                      {DIAGNOSIS_PRESETS.map((p) => (
                        <option key={p.code} value={p.code}>{p.code}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-5 text-xs text-slate-400 truncate">
                    {diag.description}
                  </div>
                  <div className="col-span-3 flex items-center justify-center gap-2">
                    <input
                      id={`diag-primary-chk-${idx}`}
                      type="checkbox"
                      checked={diag.isPrimary}
                      onChange={() => handleTogglePrimary(idx)}
                      className="rounded border-slate-800 text-indigo-500 focus:ring-opacity-40 focus:ring-indigo-500"
                    />
                    <label htmlFor={`diag-primary-chk-${idx}`} className="text-[10px] text-slate-400 font-mono font-bold uppercase select-none cursor-pointer">
                      {t.simulator.primaryChk}
                    </label>
                  </div>
                  <div className="col-span-1 flex items-center justify-end">
                    <button
                      id={`remove-diag-btn-${idx}`}
                      onClick={() => handleRemoveDiagnosis(idx)}
                      className="text-slate-500 hover:text-red-400 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Charge Items Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
              {t.simulator.chargesTitle}
            </h4>
            <button
              id="add-charge-btn"
              onClick={handleAddChargeItem}
              className="text-indigo-400 hover:text-indigo-300 text-xs flex items-center gap-1 font-mono hover:underline cursor-pointer"
            >
              <Plus className="h-3 w-3" /> {t.simulator.addCharge}
            </button>
          </div>

          <div className="space-y-2">
            {claim.chargeItems.length === 0 ? (
              <span className="text-xs text-slate-500 italic block text-center py-2">
                {t.simulator.chargeEmpty}
              </span>
            ) : (
              claim.chargeItems.map((item, idx) => (
                <div key={idx} id={`charge-row-${idx}`} className="grid grid-cols-12 gap-3 items-center bg-slate-950 p-3 rounded border border-slate-850">
                  
                  {/* Item Select */}
                  <div className="col-span-3">
                    <span className="text-[9px] text-slate-500 block uppercase font-mono font-bold mb-1">{t.simulator.itemCodeLabel}</span>
                    <select
                      id={`charge-code-select-${idx}`}
                      value={item.itemCode}
                      onChange={(e) => handleChargeItemChange(idx, 'itemCode', e.target.value)}
                      className="bg-slate-900 text-xs text-slate-300 border border-slate-700 rounded px-1.5 py-1 w-full focus:outline-none"
                    >
                      {ITEM_PRESETS.map((p) => (
                        <option key={p.code} value={p.code}>{p.code}</option>
                      ))}
                    </select>
                  </div>

                  {/* Name */}
                  <div className="col-span-4">
                    <span className="text-[9px] text-slate-500 block uppercase font-mono font-bold mb-1">{t.simulator.chargeNameLabel}</span>
                    <span className="text-xs text-slate-300 truncate block font-medium">
                      {item.itemName}
                    </span>
                  </div>

                  {/* Price */}
                  <div className="col-span-2">
                    <span className="text-[9px] text-slate-500 block uppercase font-mono font-bold mb-1">{t.simulator.unitPriceLabel}</span>
                    <span className="text-xs font-mono text-slate-400">
                      ${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  {/* Quantity */}
                  <div className="col-span-2">
                    <span className="text-[9px] text-slate-500 block uppercase font-mono font-bold mb-1">{t.simulator.quantityLabel}</span>
                    <input
                      id={`charge-qty-input-${idx}`}
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => handleChargeItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                      className="bg-slate-900 border border-slate-750 text-xs text-center font-mono rounded text-slate-200 w-full focus:outline-none"
                    />
                  </div>

                  {/* Delete Button */}
                  <div className="col-span-1 flex items-center justify-end pt-4">
                    <button
                      id={`remove-charge-btn-${idx}`}
                      onClick={() => handleRemoveChargeItem(idx)}
                      className="text-slate-500 hover:text-red-400 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                </div>
              ))
            )}
          </div>

          {/* Final Summary Row */}
          <div className="flex items-center justify-between bg-slate-950 p-4 rounded-lg border border-slate-800">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wide">
              {t.simulator.invoiceTotal}
            </span>
            <span className="text-lg font-bold font-mono text-indigo-300">
              ${claim.totalClaimAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>

        </div>

        {/* Execution triggers */}
        <button
          id="submit-api-claim-btn"
          onClick={executeClaimValidation}
          disabled={loading}
          className={`w-full py-3 rounded-lg font-semibold text-xs uppercase tracking-wider font-mono flex items-center justify-center gap-2 shadow-lg transition duration-200 cursor-pointer ${
            loading
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-400/20 shadow-indigo-500/10'
          }`}
        >
          {loading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              {t.simulator.processingBtn}
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              {t.simulator.submitBtn}
            </>
          )}
        </button>

      </div>

      {/* RIGHT WORKSPACE: LIVE COMPILER & CONSOLE OUTS (5 Cols) */}
      <div id="claim-workspace-debug" className="xl:col-span-5 space-y-6 flex flex-col justify-between">
        
        {/* Step-by-step Validator Rule tracing */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-md">
          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1">
            <Layers className="h-4 w-4 text-indigo-400" />
            {t.simulator.traceTitle}
          </h4>
          
          <div className="space-y-3">
            {traceSteps.map((step, idx) => {
              const localizedName = step.ruleCode === 'RULE-1' ? t.simulator.traceRules.rule1Name : t.simulator.traceRules.rule2Name;
              const localizedDesc = step.ruleCode === 'RULE-1' ? t.simulator.traceRules.rule1Desc : t.simulator.traceRules.rule2Desc;
              
              return (
                <div key={idx} className="bg-slate-950 p-3.5 rounded border border-slate-850 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 text-[8px] font-mono bg-slate-900 text-slate-400 font-bold rounded">
                        {step.ruleCode}
                      </span>
                      <span className="text-xs font-mono font-medium text-slate-200">{localizedName}</span>
                    </div>
                    <div>
                      {step.status === 'idle' && (
                        <span className="text-[10px] text-slate-500 font-mono tracking-widest font-bold uppercase">{t.simulator.statusIdle}</span>
                      )}
                      {step.status === 'checking' && (
                        <span className="text-[10px] text-indigo-400 font-mono tracking-widest font-bold uppercase flex items-center gap-1">
                          <RefreshCw className="h-2.5 w-2.5 animate-spin" /> {t.simulator.statusChecking}
                        </span>
                      )}
                      {step.status === 'passed' && (
                        <span className="text-[10px] text-emerald-400 font-mono tracking-widest font-bold uppercase flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> {t.simulator.statusPassed}
                        </span>
                      )}
                      {step.status === 'failed' && (
                        <span className="text-[10px] text-red-400 font-mono tracking-widest font-bold uppercase flex items-center gap-1">
                          <XCircle className="h-3.5 w-3.5" /> {t.simulator.statusRejected}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
                    {localizedDesc}
                  </p>
                  {step.message && (
                    <div className={`mt-2 p-2 rounded text-[10px] font-mono leading-relaxed border ${
                      step.status === 'passed'
                        ? 'bg-emerald-950/20 border-emerald-900/30 text-emerald-400'
                        : 'bg-red-950/20 border-red-900/30 text-red-400'
                    }`}>
                      {step.message}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic C# Web API Output Card (visualizing 202 or 400) */}
        {apiResponse && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-md animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
                {t.simulator.responseTitle}
              </h4>
              <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                apiResponse.status === 202
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/10 border border-red-500/20 text-red-400'
              }`}>
                HTTP {apiResponse.status} {apiResponse.statusText}
              </span>
            </div>

            {/* Metadata and Headers pane */}
            <div className="space-y-3">
              <div className="bg-slate-950 p-3 rounded border border-slate-800 space-y-1.5 overflow-x-auto select-all">
                <span className="text-[9px] text-slate-500 block uppercase font-mono font-bold">{t.simulator.inboundHeaders}</span>
                {Object.entries(apiResponse.headers).map(([key, val]) => (
                  <div key={key} className="text-[10px] font-mono flex gap-4 text-slate-400">
                    <span className="text-indigo-400 font-semibold">{key}:</span>
                    <span>{val}</span>
                  </div>
                ))}
              </div>

              {/* JSON Details */}
              <div className="bg-slate-950 p-3 rounded border border-slate-800 space-y-1.5 overflow-x-auto select-all">
                <span className="text-[9px] text-slate-500 block uppercase font-mono font-bold">{t.simulator.bodyPayload}</span>
                <pre className="text-[10px] font-mono text-slate-300">
                  {JSON.stringify(apiResponse.body, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* RabbitMQ submission broker monitor panel */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3 shadow-md flex-1 flex flex-col h-[280px] overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Database className="h-4 w-4 text-emerald-400" />
              {t.simulator.rabbitMqTitle}
            </h4>
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-[9px] font-mono text-emerald-400 font-bold border border-emerald-500/20">
              QUEUE: claim_submission_queue
            </span>
          </div>

          <div className="flex-1 overflow-auto bg-slate-900/40 p-3 rounded mt-2 text-slate-400 space-y-2.5 font-mono text-[10px] scrollbar-thin scrollbar-thumb-slate-800">
            {mqMessages.length === 0 ? (
              <span className="text-[10px] text-slate-500 italic block text-center py-8">
                {t.simulator.rabbitMqEmpty}
              </span>
            ) : (
              mqMessages.map((msg) => (
                <div key={msg.id} className="border-b border-slate-800 pb-2 mb-2 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between text-[9px] text-slate-500">
                    <span className="text-emerald-400 font-bold">✓ BASIC_PUBLISH: {msg.id}</span>
                    <span>Time: {msg.timestamp}</span>
                  </div>
                  <pre className="text-[9px] bg-slate-950 p-2 rounded text-slate-400 mt-1 select-all overflow-x-auto">
                    {msg.payload}
                  </pre>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
