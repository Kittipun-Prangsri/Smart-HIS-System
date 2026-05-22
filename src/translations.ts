export interface TranslationDict {
  appName: string;
  appSubtitle: string;
  ruleEngineActive: string;
  rabbitMqOnline: string;
  footerGuardText: string;
  solutionArtifact: string;
  darkMode: string;
  lightMode: string;
  tabs: {
    simulator: string;
    code: string;
    tests: string;
    plan: string;
  };
  simulator: {
    title: string;
    chooseTemplate: string;
    templates: string[];
    identityAttrs: string;
    claimId: string;
    patientName: string;
    insuranceScheme: string;
    insuranceOptions: string[];
    diagnosesTitle: string;
    addDiag: string;
    diagEmpty: string;
    primaryChk: string;
    chargesTitle: string;
    addCharge: string;
    chargeEmpty: string;
    itemCodeLabel: string;
    chargeNameLabel: string;
    unitPriceLabel: string;
    quantityLabel: string;
    invoiceTotal: string;
    submitBtn: string;
    processingBtn: string;
    traceTitle: string;
    traceRules: {
      rule1Name: string;
      rule1Desc: string;
      rule2Name: string;
      rule2Desc: string;
    };
    responseTitle: string;
    inboundHeaders: string;
    bodyPayload: string;
    rabbitMqTitle: string;
    rabbitMqEmpty: string;
    statusIdle: string;
    statusChecking: string;
    statusPassed: string;
    statusRejected: string;
  };
  codeWorkspace: {
    title: string;
    copyBtn: string;
    copiedBtn: string;
    objective: string;
  };
  testRunner: {
    totalTests: string;
    passed: string;
    coverage: string;
    duration: string;
    fixturesTitle: string;
    runSuiteBtn: string;
    runningBtn: string;
    assertionsLabel: string;
    cliTerminalHeader: string;
    cliReadyToRun: string;
  };
  plan: {
    introTitle: string;
    introDesc: string;
    flowTitle: string;
    steps: {
      step1Name: string;
      step1Desc: string;
      step2Name: string;
      step2Desc: string;
      step3Name: string;
      step3Desc: string;
      step4Name: string;
      step4Desc: string;
    };
    structureTitle: string;
    highlightsTitle: string;
    highlights: {
      h1Title: string;
      h1Desc: string;
      h2Title: string;
      h2Desc: string;
      h3Title: string;
      h3Desc: string;
    };
  };
}

export const translations: Record<'en' | 'th', TranslationDict> = {
  en: {
    appName: "Smart HIS & Unified Claim System",
    appSubtitle: "Rule Engine & Asynchronous Message Broker Submissions",
    ruleEngineActive: "Rule Engine: ACTIVE",
    rabbitMqOnline: "RabbitMQ Broker: ONLINE (Simulated)",
    footerGuardText: "Smart Pre-Claim Gates protect contracts securely prior to downstream entry.",
    solutionArtifact: "Solution Artifact",
    darkMode: "Dark Mode",
    lightMode: "Light Mode",
    tabs: {
      simulator: "Claim Simulator",
      code: "C# Code Workspace",
      tests: "xUnit Tests Suite",
      plan: "Architecture & Planning"
    },
    simulator: {
      title: "HIS Simulation Environment",
      chooseTemplate: "Choose any templates representing our xUnit scenarios:",
      templates: [
        "Template 1: Fully Valid SSO Claim (Passes)",
        "Template 2: Rule 1 Violator - Missing Primary Diagnosis (Fails)",
        "Template 3: Rule 1 Violator - Multiple Primaries (Fails)",
        "Template 4: Rule 2 Violator - NHSO containing Excluded items (Fails)",
        "Template 5: Valid NHSO Claim (Passes)"
      ],
      identityAttrs: "Claim Identity Attributes",
      claimId: "Claim Tracking ID",
      patientName: "Patient Name",
      insuranceScheme: "Insurance Scheme Contract",
      insuranceOptions: [
        "NHSO (ID 1 - Gold Card Scheme)",
        "SSO (ID 2 - Social Security)",
        "CSMBS (ID 3 - Civil Servant)"
      ],
      diagnosesTitle: "Diagnoses Items (ICD-10)",
      addDiag: "Add Diagnosis",
      diagEmpty: "No diagnoses associated. Add at least one Primary item to satisfy Rule 1.",
      primaryChk: "Primary",
      chargesTitle: "Procedures/Supplies Charge details",
      addCharge: "Add Charge Item",
      chargeEmpty: "No charge details. Add items to compile billing totals.",
      itemCodeLabel: "Item Code",
      chargeNameLabel: "Charge Name",
      unitPriceLabel: "Unit Price",
      quantityLabel: "Quantity",
      invoiceTotal: "Computed Invoice Balance Total:",
      submitBtn: "Submit to smart C# HIS controller (Web API POST)",
      processingBtn: "Processing HIS pre-claim rule validations...",
      traceTitle: "C# Web API Core Rule Trace",
      traceRules: {
        rule1Name: "Primary Diagnosis Validation",
        rule1Desc: "Checks if exactly one primary diagnosis (IsPrimary = true) is set.",
        rule2Name: "NHSO Payer Exclusion Verification",
        rule2Desc: "Verifies that no charge items beginning with \"A-EXCLUDE\" are associated if the payer contract is NHSO."
      },
      responseTitle: "C# Controller RESPONSE ENVELOPE",
      inboundHeaders: "Inbound HTTP Headers",
      bodyPayload: "Body JSON Payload",
      rabbitMqTitle: "RabbitMQ Console logs",
      rabbitMqEmpty: "RabbitMQ broker channel connected, listening to claim_submission_queue... (Submit a valid claim to trigger broker events)",
      statusIdle: "IDLE",
      statusChecking: "RUNNING",
      statusPassed: "PASSED",
      statusRejected: "REJECTED"
    },
    codeWorkspace: {
      title: "C# Source Files",
      copyBtn: "COPY CODE",
      copiedBtn: "COPIED!",
      objective: "Objective"
    },
    testRunner: {
      totalTests: "Total tests",
      passed: "PASSED",
      coverage: "COVERAGE",
      duration: "Test Duration",
      fixturesTitle: "xUnit Test Fixtures",
      runSuiteBtn: "Run C# xUnit Suite",
      runningBtn: "Running...",
      assertionsLabel: "Assertion gate:",
      cliTerminalHeader: "dotnet test CLI interactive terminal",
      cliReadyToRun: "Ready to run tests..."
    },
    plan: {
      introTitle: "Pre-Claim Validation Rule Engine & Asynchronous Queue Architecture",
      introDesc: "The Smart Hospital Information System (HIS) is designed to process external and internal billing workloads securely. To protect claims from rapid rejection by national and private payers, a Pre-Claim Validation Rule Engine operates as an in-process gatekeeper before submissions are dispatched into an asynchronous work queue managed by RabbitMQ.",
      flowTitle: "Unified Claim Flow & Async Queue Routing Architecture",
      steps: {
        step1Name: "1. Entry Endpoint",
        step1Desc: "POST api/v1/claims/submit receives high-volume JSON submissions.",
        step2Name: "2. Validation Engine",
        step2Desc: "IClaimValidationService evaluates Rule 1 & Rule 2 synchronously.",
        step3Name: "3. RabbitMQ Publisher",
        step3Desc: "Pushes claims into claim_submission_queue asynchronously.",
        step4Name: "4. Client Response",
        step4Desc: "Returns HTTP 202 (Accepted) immediately with queue token."
      },
      structureTitle: "C# PROJECT STRUCTURE",
      highlightsTitle: "ARCHITECTURAL HIGHLIGHTS & BENEFITS",
      highlights: {
        h1Title: "✔ Synchronous In-Memory Rule Verification",
        h1Desc: "Evaluating claims in-memory using an abstracted service (IClaimValidationService) prevents expensive network hops and broker load when a claim contains structural or legal violations (like missing a primary diagnosis).",
        h2Title: "✔ Non-Blocking Task Queue Publishing",
        h2Desc: "The publisher executes within the CPU thread-pool (Task.Run) ensuring the active HTTP connection thread is released immediately. The client gets an instant response, while the messaging broker guarantees delivery status.",
        h3Title: "✔ Structural Isolation of Business logic",
        h3Desc: "Interfaces hide details so the claim submission routine doesn't depend on direct knowledge of the RabbitMQ broker library. This makes compiling mock adapters or swap-in local file adapters painless during testing."
      }
    }
  },
  th: {
    appName: "ระบบ HIS อัจฉริยะ & ระบบยื่นคำร้องเคลมรวมศูนย์",
    appSubtitle: "เอนจิ้นตรวจสอบกฎเคลม และการนำส่งคิวข้อความแบบอะซิงโครนัส",
    ruleEngineActive: "เอนจิ้นกฎเคลม: ทำงานอยู่",
    rabbitMqOnline: "RabbitMQ Broker: ออนไลน์ (จำลอง)",
    footerGuardText: "เกตเวย์อัจฉริยะตรวจสอบข้อมูลเคลมล่วงหน้าเพื่อปกป้องสัญญาข้อตกลงก่อนส่งข้อมูลเคลมการรักษา",
    solutionArtifact: "รหัสสถาปัตยกรรมระบบ",
    darkMode: "โหมดมืด",
    lightMode: "โหมดสว่าง",
    tabs: {
      simulator: "โปรแกรมจำลองข้อมูลเคลม",
      code: "พื้นที่ทำงานโค้ด C#",
      tests: "ชุดทดสอบระบบ xUnit",
      plan: "โครงสร้างผัง & แผนสถาปัตยกรรม"
    },
    simulator: {
      title: "สภาพแวดล้อมจำลองระบบ HIS",
      chooseTemplate: "กรุณาเลือกเทมเพลตกรณีทดสอบเพื่อดูเงื่อนไขของกฎข้อบังคับ (อ้างอิงชุดทดสอบ xUnit):",
      templates: [
        "เทมเพลต 1: ข้อมูลเคลม SSO ถูกต้องสมบูรณ์ (ผ่านการตรวจสอบ)",
        "เทมเพลต 2: ทำผิดกฎข้อที่ 1 - ไม่มีข้อมูลวินิจฉัยโรคหลัก (ปฏิเสธ)",
        "เทมเพลต 3: ทำผิดกฎข้อที่ 1 - มีการระบุข้อมูลวินิจฉัยโรคหลักมากกว่าหนึ่งรายการ (ปฏิเสธ)",
        "เทมเพลต 4: ทำผิดกฎข้อที่ 2 - สิทธิบัตรทอง (NHSO) มีรายการต้องห้าม (ปฏิเสธ)",
        "เทมเพลต 5: ข้อมูลเคลมสิทธิบัตรทอง (NHSO) ถูกต้องตามคู่สัญญา (ผ่านการตรวจสอบ)"
      ],
      identityAttrs: "ข้อมูลจำเพาะเชิงอัตลักษณ์ของข้อมูลเคลม",
      claimId: "รหัสติดตามข้อมูลเคลม (Claim ID)",
      patientName: "ชื่อ-นามสกุล ผู้ป่วย",
      insuranceScheme: "สิทธิและสัญญาประกันสุขภาพ",
      insuranceOptions: [
        "สปสช. (รหัส 1 - สิทธิบัตรทอง / NHSO)",
        "ประกันสังคม (รหัส 2 - สิทธิประกันสังคม / SSO)",
        "กรมบัญชีกลาง (รหัส 3 - สิทธิข้าราชการ / CSMBS)"
      ],
      diagnosesTitle: "รายการผลวินิจฉัยโรค (รหัสโรคสากล ICD-10)",
      addDiag: "เพิ่มข้อมูลวินิจฉัย",
      diagEmpty: "ไม่มีการระบุการวินิจฉัยโรคหลัก กรุณาเพิ่มอย่างน้อยหนึ่งโรคหลัก (Primary) เพื่อให้ผ่านเกณฑ์ตามกฎข้อที่ 1",
      primaryChk: "หลัก (Primary)",
      chargesTitle: "รายละเอียดค่าธรรมเนียมหัตถการและเวชภัณฑ์",
      addCharge: "เพิ่มรายการค่าใช้จ่าย",
      chargeEmpty: "ไม่มีการระบุค่ารักษาพยาบาล กรุณาเพิ่มรายการเพื่อรวบรวมคำนวณยอดเงินรวมส่งเคลม",
      itemCodeLabel: "รหัสสินค้า/บริการ",
      chargeNameLabel: "ชื่อรายการค่ารักษา",
      unitPriceLabel: "ราคาต่อหน่วย",
      quantityLabel: "จำนวน",
      invoiceTotal: "จำนวนยอดเงินเคลมคำนวณสุทธิ:",
      submitBtn: "ส่งข้อมูลไปยังชุดควบคุม C# Web API (HTTP POST)",
      processingBtn: "กำลังตรวจสอบกฎข้อบังคับล่วงหน้าโดยเอนจิ้นอัจฉริยะ...",
      traceTitle: "ประวัติการตรวจสอบของตัวควบคุม C# Web API",
      traceRules: {
        rule1Name: "ตรวจสอบการระบุโรคหลัก (Rule 1)",
        rule1Desc: "ตรวจสอบว่าข้อมูลเคลมมีการระบุโรคหลัก (IsPrimary = true) เพียงสี่รายการหรือโรคหลักเดียวเท่านั้นอย่างถูกต้อง",
        rule2Name: "ตรวจสอบคู่สัญญาต้องห้ามของกองทุนบัตรทอง (Rule 2)",
        rule2Desc: "ตรวจสอบว่าใบเคลมที่ส่งเบิกกับกองทุน สปสช. (NHSO) ต้องไม่มีการผูกรายการเวชภัณฑ์ต้องห้ามที่ขึ้นต้นด้วยโค้ด \"A-EXCLUDE\""
      },
      responseTitle: "รายละเอียดผลการตอบกลับจากชุดควบคุม Web API (Response)",
      inboundHeaders: "ข้อมูล HTTP Headers ขาเข้า",
      bodyPayload: "ข้อมูลผลลัพธ์ JSON Payload ของเซิร์ฟเวอร์",
      rabbitMqTitle: "บันทึกข้อมูลของบริการ RabbitMQ Broker",
      rabbitMqEmpty: "กำลังเชื่อมต่อคิวข้อความ RabbitMQ และรับฟังจากแชนเนล 'claim_submission_queue'... (กรุณาส่งเคลมที่ผ่านข้อบังคับเพื่อจำลองคิวส่งสถิติ)",
      statusIdle: "สแตนด์บาย",
      statusChecking: "กำลังประมวลผล",
      statusPassed: "อนุมัติเคลมแล้ว",
      statusRejected: "ปฏิเสธเคลม"
    },
    codeWorkspace: {
      title: "รายการไฟล์ต้นฉบับ C#",
      copyBtn: "คัดลอกโค้ด",
      copiedBtn: "คัดลอกแล้ว!",
      objective: "วัตถุประสงค์และโครงสร้างการทำงาน"
    },
    testRunner: {
      totalTests: "จำนวนชุดทดสอบทั้งหมด",
      passed: "ผ่านการทดสอบ",
      coverage: "ขอบเขตความคลอบคลุมโค้ด",
      duration: "ระยะเวลาทำงานของชุดทดสอบ",
      fixturesTitle: "ชุดทดสอบระบบเกตเวย์ xUnit",
      runSuiteBtn: "รันการทดสอบทางเทคนิค xUnit",
      runningBtn: "กำลังรัน...",
      assertionsLabel: "ส่วนตรวจสอบเงื่อนไข (Assertion):",
      cliTerminalHeader: "หน้าต่างแสดงผลคำสั่งแบบโต้ตอบ (dotnet test CLI)",
      cliReadyToRun: "พร้อมทำการรันโมดูลชุดทดสอบ xUnit..."
    },
    plan: {
      introTitle: "โครงสร้างสถาปัตยกรรมตัวคัดกรองเคลมอัตโนมัติและระบบกระจายคิวแบบอะซิงโครนัส",
      introDesc: "ระบบสารสนเทศโรงพยาบาลอัจฉริยะ (HIS) จัดทำขึ้นเพื่อรองรับพฤติกรรมการยื่นส่งรายละเอียดค่ารักษาพยาบาลจำนวนมากอย่างปลอดภัย โดยมีเอนจิ้นกฎเกณฑ์ป้องกันการปฏิเสธเคลมแบบเฉียบพลันจากหน่วยงานกองทุนของภาครัฐ ก่อนข้อมูลที่ตรวจสอบสำเร็จจะถูกนำส่งไปยังระบบส่งข้อความประสิทธิภาพสูงอย่าง RabbitMQ เพื่อนำโปรเซสทำงานแบบอะซิงโครนัสหลังบ้าน",
      flowTitle: "ภาพจำลองแสดงการไหลของข้อมูลและการนำส่งคิวแบบเบื้องหลัง",
      steps: {
        step1Name: "1. จุดรับข้อมูลภายนอก",
        step1Desc: "POST api/v1/claims/submit รับพอร์ตข้อมูล JSON ขนาดใหญ่พร้อมกันอย่างรวดเร็ว",
        step2Name: "2. เอนจิ้นตรวจสอบข้อบังคับ",
        step2Desc: "IClaimValidationService ประเมินเงื่อนไขชุดข้อบังคับ Rule 1 และ Rule 2 ทันที",
        step3Name: "3. ระบบจัดเก็บคิว RabbitMQ",
        step3Desc: "ทำการบันทึกเคลมที่ปลอดภัยเข้าไปที่ระบบพักคิว 'claim_submission_queue'",
        step4Name: "4. การส่งสัญญาณตอบกลับลูกข่าย",
        step4Desc: "ส่งคืนรหัสรวดเร็วสถานะ HTTP 202 (Accepted) พร้อมหมายเลขประทับเวลาตรวจสอบ"
      },
      structureTitle: "โครงสร้างไฟล์แอปพลิเคชัน CSharp ที่จัดทำขึ้น",
      highlightsTitle: "คุณสมบัติสำคัญและโครงสร้างทางสถาปัตยกรรมที่โดดเด่น",
      highlights: {
        h1Title: "✔ การประเมินกฎเบื้องหลังความเร็วสูงในหน่วยความจำ",
        h1Desc: "ประมวลผลข้อมูลในหน่วยความจำโดยการแอบสแตรกต์เซอร์วิสผ่าน (IClaimValidationService) ป้องกันการเชื่อมโยงระบบภายนอกบ่อยครั้งโดยไม่จำเป็นเมื่อข้อมูลมีเงื่อนไขผิดสังเกต เช่น ลืมกรอกโรคหลัก",
        h2Title: "✔ ปฏิบัติงานแบบไม่บล็อกเธรดการเชื่อมโยงหลัก (Non-Blocking Tasks)",
        h2Desc: "พับบลิชเชอร์ทำงานอย่างอิสระบนกลุ่มเธรด (Task.Run) ช่วยให้ลูกข่ายได้รับรหัสตอบกลับ 202 คล่องตัวทันที โดยมีคิวหลังบ้านคอยรักษาประกันการส่งข้อมูลอย่างไร้กังวล",
        h3Title: "✔ การแยกส่วนลอจิกธุรกิจออกจากฐานเชื่อมต่อตัวส่งข้อมูลอย่างสมบูรณ์",
        h3Desc: "ใช้อินเตอร์เฟสเพื่อซ่อนวิธีการผูกสายเคเบิลของโมดูล RabbitMQ ทำให้ทีมพัฒนาสามารถใช้จำลองการเชื่อมต่อ (Mock adapters) เพื่อเร่งความเร็วในการรวบรวมรายงานทดสอบ xUnit"
      }
    }
  }
};
