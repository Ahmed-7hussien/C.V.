/**
 * File-protocol fallback matching data/cv-data.json.
 * Over HTTP/HTTPS, js/app.js fetches data/cv-data.json first;
 * when opened directly via file://, this global object is used seamlessly.
 */
window.__CV_DATA__ = {
  "meta": {
    "canonicalUrl": "",
    "lastUpdated": "2026-12",
    "atsKeywords": [
      "Senior Accountant",
      "Financial Reporting",
      "External Audit",
      "Financial Statement Analysis",
      "Internal Controls",
      "GAFI",
      "Deloitte",
      "R.A.A. 27682",
      "CMA Part 1",
      "ISO Quality Standards",
      "Peachtree",
      "Advanced Excel"
    ]
  },
  "profile": {
    "fullName": "Ahmed Mohamed Hussein Ali",
    "initials": "AM",
    "headline": "Senior Accountant | Financial Reporting, External Audit & Regulatory Compliance",
    "location": "Maadi, Cairo, Egypt",
    "phone": "+201000730024",
    "phoneDisplay": "+20 100 073 0024",
    "email": "ahmed_auditor@live.com",
    "linkedin": "https://www.linkedin.com/in/ahmed-auditor",
    "linkedinDisplay": "linkedin.com/in/ahmed-auditor",
    "photo": {
      "enabledByDefault": false,
      "src": "",
      "alt": "Ahmed Mohamed Hussein Ali"
    }
  },
  "summary": [
    "Results-driven Accounting and Finance professional with {EXP_YEARS} of progressive experience spanning government investment regulation (GAFI) and Big 4 external audit (Deloitte).",
    "Experienced in supervising financial reporting, reviewing financial statements and commercial transactions of free-zone enterprises, calculating statutory regulatory fees, evaluating internal controls, and serving on committees governing financial allocations and ISO quality standards.",
    "Registered Accountant & Auditor (R.A.A. #27682) and CMA Part 1 passer combining deep accounting rigor with multi-industry external audit exposure."
  ],
  "domains": [
    { "id": "all", "label": "All Experience" },
    { "id": "financial-reporting", "label": "Financial Reporting" },
    { "id": "external-audit", "label": "External Audit" },
    { "id": "regulatory-compliance", "label": "Regulatory & Governance" },
    { "id": "accounting-ops", "label": "Accounting Operations" }
  ],
  "coreCompetencies": [
    { "name": "Financial Reporting", "domain": "financial-reporting" },
    { "name": "Financial Statement Analysis", "domain": "financial-reporting" },
    { "name": "Preparation of Financial Statements", "domain": "financial-reporting" },
    { "name": "Consolidated Financial Statements", "domain": "financial-reporting" },
    { "name": "Budgeting & Cash Flow Statements", "domain": "financial-reporting" },
    { "name": "External Audit & Fieldwork", "domain": "external-audit" },
    { "name": "Audit Planning & Working Papers", "domain": "external-audit" },
    { "name": "Internal Controls Assessment", "domain": "external-audit" },
    { "name": "Physical Inventory Audits", "domain": "external-audit" },
    { "name": "Free-Zone Transaction & Fee Review", "domain": "regulatory-compliance" },
    { "name": "Financial Allocation Committees", "domain": "regulatory-compliance" },
    { "name": "ISO Quality Standards Implementation", "domain": "regulatory-compliance" },
    { "name": "General Ledger & Trial Balances", "domain": "accounting-ops" },
    { "name": "Accounts Receivable & Payable", "domain": "accounting-ops" },
    { "name": "Fixed Assets, Depreciation & LCs", "domain": "accounting-ops" },
    { "name": "Cost & Inventory Accounting", "domain": "accounting-ops" }
  ],
  "experience": [
    {
      "id": "gafi",
      "organization": "GAFI (General Authority for Investment and Free Zones)",
      "location": "Cairo, Egypt",
      "title": "Senior Accountant",
      "department": "Financial & Free Zones Operations",
      "titleProvisional": false,
      "startDate": "2011-03",
      "endDate": "present",
      "dateDisplay": "Mar 2011 – Present",
      "domains": ["financial-reporting", "regulatory-compliance"],
      "organizationNote": "Egypt's national authority regulating investment promotion and free-zone enterprises.",
      "bullets": [
        "Supervise and prepare periodic financial reports for regulatory authorities and key stakeholders.",
        "Review the financial aspects of transactions conducted by companies operating within Egyptian free zones.",
        "Examine financial statements of free-zone companies to accurately assess and determine statutory fees due to GAFI.",
        "Serve on specialized committees responsible for evaluating the financial position of free-zone companies.",
        "Contribute to institutional committees governing GAFI's financial resource allocations.",
        "Participate in cross-functional initiatives implementing ISO quality management standards across financial operations."
      ]
    },
    {
      "id": "deloitte",
      "organization": "Deloitte",
      "location": "Cairo, Egypt",
      "title": "Audit & Accounting Associate",
      "department": "Audit & Accounting Department",
      "titleProvisional": true,
      "startDate": "2007-05",
      "endDate": "2011-02",
      "dateDisplay": "May 2007 – Feb 2011",
      "domains": ["external-audit", "financial-reporting", "accounting-ops"],
      "organizationNote": "Global Big 4 professional services organization providing audit, accounting, tax, consulting, and financial advisory services.",
      "bullets": [
        "Executed financial statement audit procedures across diverse client industries covering journals, general ledgers, trial balances, balance sheets, and income statements.",
        "Prepared audit working papers, corroborated audit evidence, and executed audit programs while discussing findings and audit issues with Audit Managers and Partners.",
        "Assisted in audit planning, fieldwork execution, physical inventory counts, and evaluation of internal control systems.",
        "Assisted in preparing consolidated financial statements, formal auditors' reports, operating budgets, income statements, and cash flow statements.",
        "Audited and reconciled core accounting cycles including Accounts Receivable, Accounts Payable, Purchasing, Inventory Management, Fixed Assets, Depreciation, Cash Movements, and Letters of Credit.",
        "Managed cost and financial records utilizing specialized accounting software."
      ]
    },
    {
      "id": "ledger-consulting",
      "organization": "Ledger Consulting",
      "location": "Cairo, Egypt",
      "title": "Audit & Accounting Associate",
      "department": "Audit & Accounting Department",
      "titleProvisional": true,
      "startDate": "2006-07",
      "endDate": "2007-04",
      "dateDisplay": "Jul 2006 – Apr 2007",
      "domains": ["external-audit", "accounting-ops"],
      "organizationNote": "Professional firm delivering management consultancy and auditing services to commercial clients.",
      "bullets": [
        "Performed audit procedures covering operating expenses, revenues, accounts receivable, and budgets.",
        "Assisted in preparing audited financial statements, accompanying notes, trial balances, and audit reports.",
        "Supported assessments of client internal control frameworks to verify compliance and reporting integrity.",
        "Prepared journal entries and maintained accurate general ledger records."
      ]
    }
  ],
  "training": [
    {
      "id": "mustafa-shawki",
      "organization": "Mustafa Shawki & Co. (Auditing & Consulting Services)",
      "location": "Cairo, Egypt",
      "title": "Accounting & Audit Trainee",
      "startDate": "2002-07",
      "endDate": "2002-12",
      "dateDisplay": "Jul 2002 – Dec 2002",
      "domains": ["external-audit", "accounting-ops"],
      "bullets": [
        "Gained practical exposure to accounting and auditing engagements across retail, wholesale, and banking sectors.",
        "Assisted with accounting systems, charts of accounts, journal entries, tax reports, inventory valuation, cash flow statements, and financial statements."
      ]
    }
  ],
  "certifications": [
    {
      "name": "Registered Accountant & Auditor (R.A.A.)",
      "issuer": "Ministry of Finance Registry — License No. 27682",
      "status": "Active Credential",
      "code": "R.A.A. #27682"
    },
    {
      "name": "Certified Management Accountant (CMA) — Part 1 Completed",
      "issuer": "CMA Designation Track",
      "status": "Part 1 Passed",
      "code": "CMA Part 1"
    },
    {
      "name": "Professional Financial Accountant (P.F.A.)",
      "issuer": "Institute of Professional Accountants (I.P.A.), Cairo, Egypt",
      "status": "Completed",
      "code": "P.F.A."
    }
  ],
  "education": [
    {
      "degree": "Bachelor of Commerce (B.Com.), Major in Accounting",
      "institution": "Cairo University",
      "location": "Cairo, Egypt",
      "dateDisplay": "1999 – 2002"
    }
  ],
  "technicalSkills": [
    {
      "category": "Financial & Accounting Software",
      "items": ["Peachtree Complete Accounting"]
    },
    {
      "category": "Microsoft Office Suite",
      "items": [
        "Microsoft Excel (Advanced)",
        "Microsoft Access",
        "Microsoft Word",
        "Microsoft PowerPoint",
        "Microsoft Outlook"
      ]
    }
  ],
  "languages": [
    { "language": "Arabic", "proficiency": "Native" },
    { "language": "English", "proficiency": "Good (Working Proficiency)" }
  ]
};
