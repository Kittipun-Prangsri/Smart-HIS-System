export interface Diagnosis {
  diagnosisCode: string;
  description: string;
  isPrimary: boolean;
}

export interface ChargeItem {
  itemCode: string;
  itemName: string;
  unitPrice: number;
  quantity: number;
}

export interface Claim {
  claimId: string;
  patientId: string;
  patientName: string;
  insuranceTypeId: number; // 1 = NHSO, 2 = SSO, 3 = CSMBS
  diagnoses: Diagnosis[];
  chargeItems: ChargeItem[];
  totalClaimAmount: number;
}

export interface RuleTraceStep {
  name: string;
  ruleCode: string;
  description: string;
  status: 'passed' | 'failed' | 'idle' | 'checking';
  message?: string;
}

export interface SimulatedQueueMessage {
  id: string;
  timestamp: string;
  payload: string;
  status: 'published' | 'processed';
}

export interface CodeFile {
  name: string;
  language: string;
  path: string;
  description: string;
  content: string;
}
