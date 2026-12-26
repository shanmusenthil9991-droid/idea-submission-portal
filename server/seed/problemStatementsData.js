const PROBLEM_STATEMENTS = [
  // Category 1: AI, Automation & Intelligent Platforms
  {
    psNumber: 1,
    psCode: 'PS 01',
    category: 'Category 1: AI, Automation & Intelligent Platforms',
    title: 'Intelligent Document Verification and Fraud Detection Platform',
    description:
      'Organizations and institutions process thousands of identity proofs, certificates, and financial documents daily, making manual verification slow and vulnerable to forged or tampered files.',
    solutionGuidance:
      'Propose an automated web platform that extracts document fields, checks metadata/image tampering, cross-validates records against trusted sources, and flags suspicious submissions with confidence scores and audit trails.',
  },
  {
    psNumber: 2,
    psCode: 'PS 02',
    category: 'Category 1: AI, Automation & Intelligent Platforms',
    title: 'AI-Powered Recruitment and Skill Assessment System',
    description:
      'Hiring teams struggle to screen large applicant pools fairly and evaluate practical skills beyond static resumes.',
    solutionGuidance:
      'Design an intelligent hiring platform featuring automated resume parsing, role-specific coding or scenario assessments, unbiased candidate scoring, and an interactive recruiter analytics dashboard.',
  },
  {
    psNumber: 3,
    psCode: 'PS 03',
    category: 'Category 1: AI, Automation & Intelligent Platforms',
    title: 'Intelligent Cybersecurity Incident Management Platform',
    description:
      'Security teams face alert fatigue when monitoring logs, detecting anomalies, and coordinating rapid responses to potential breaches.',
    solutionGuidance:
      'Build a centralized incident response system that aggregates security alerts, prioritizes threats by severity, recommends containment playbooks, and tracks incident resolution timelines.',
  },
  {
    psNumber: 4,
    psCode: 'PS 04',
    category: 'Category 1: AI, Automation & Intelligent Platforms',
    title: 'Automated Contract Analysis and Legal Compliance Platform',
    description:
      'Reviewing lengthy contracts for risky clauses, missing terms, and regulatory compliance requires significant manual effort and legal expertise.',
    solutionGuidance:
      'Propose a smart contract review tool that highlights key obligations, detects non-compliant or high-risk clauses, compares versions, and generates compliance checklists.',
  },
  {
    psNumber: 5,
    psCode: 'PS 05',
    category: 'Category 1: AI, Automation & Intelligent Platforms',
    title: 'Academic Performance Risk Analysis and Intervention Management System',
    description:
      'Educational institutions often identify struggling students too late in the semester when grades and attendance have already dropped.',
    solutionGuidance:
      'Create an early-warning analytics platform that tracks attendance, assignment trends, and assessment scores to identify at-risk students and coordinate mentor interventions.',
  },

  // Category 2: Enterprise Management Systems
  {
    psNumber: 6,
    psCode: 'PS 06',
    category: 'Category 2: Enterprise Management Systems',
    title: 'Multi-Tenant Enterprise Resource Planning Platform',
    description:
      'Growing businesses need unified software to manage HR, finance, projects, and operations while keeping each client organization data strictly isolated.',
    solutionGuidance:
      'Architect a modular multi-tenant ERP web application with role-based access control, tenant-isolated workspaces, customizable modules, and real-time operational reporting.',
  },
  {
    psNumber: 7,
    psCode: 'PS 07',
    category: 'Category 2: Enterprise Management Systems',
    title: 'Intelligent Supply Chain and Logistics Management System',
    description:
      'Supply chains suffer from shipment delays, poor visibility across vendors, and inefficient route and demand planning.',
    solutionGuidance:
      'Propose an end-to-end logistics platform offering shipment tracking, supplier performance monitoring, delay prediction alerts, and route optimization insights.',
  },
  {
    psNumber: 8,
    psCode: 'PS 08',
    category: 'Category 2: Enterprise Management Systems',
    title: 'Distributed Inventory and Warehouse Management Platform',
    description:
      'Businesses operating multiple warehouses struggle with stockouts, overstocking, and inconsistent inventory counts across locations.',
    solutionGuidance:
      'Build a synchronized inventory system supporting multi-warehouse stock tracking, automated reorder thresholds, barcode/QR workflows, and inter-warehouse transfer management.',
  },
  {
    psNumber: 9,
    psCode: 'PS 09',
    category: 'Category 2: Enterprise Management Systems',
    title: 'Enterprise Workflow Automation and Approval Management System',
    description:
      'Internal approvals for budgets, leave, procurement, and IT requests often stall in email threads without accountability.',
    solutionGuidance:
      'Design a configurable workflow engine where admins define multi-stage approval rules, automated escalations, SLA timers, and transparent status tracking for employees.',
  },
  {
    psNumber: 10,
    psCode: 'PS 10',
    category: 'Category 2: Enterprise Management Systems',
    title: 'Real-Time Financial Operations and Expense Monitoring Platform',
    description:
      'Finance teams need immediate visibility into departmental spending, budget overruns, and reimbursement claims.',
    solutionGuidance:
      'Propose a real-time expense and budget control platform with receipt capture, policy violation checks, live burn-rate dashboards, and automated reconciliation reports.',
  },

  // Category 3: Real-Time & Distributed Systems
  {
    psNumber: 11,
    psCode: 'PS 11',
    category: 'Category 3: Real-Time & Distributed Systems',
    title: 'Real-Time Collaborative Project Management Platform',
    description:
      'Remote teams need instant synchronization across task boards, comments, and sprint progress without stale updates or conflicting edits.',
    solutionGuidance:
      'Build a real-time collaborative workspace using WebSockets/live sync for Kanban boards, live presence indicators, instant activity feeds, and sprint velocity tracking.',
  },
  {
    psNumber: 12,
    psCode: 'PS 12',
    category: 'Category 3: Real-Time & Distributed Systems',
    title: 'Distributed Online Examination and Assessment Platform',
    description:
      'Conducting large-scale online exams requires high concurrency, reliable timer synchronization, auto-saving answers, and integrity safeguards.',
    solutionGuidance:
      'Propose a resilient exam platform with server-authoritative timers, auto-save recovery on disconnects, randomized question banks, and automated grading.',
  },
  {
    psNumber: 13,
    psCode: 'PS 13',
    category: 'Category 3: Real-Time & Distributed Systems',
    title: 'Emergency Response Coordination and Resource Allocation Platform',
    description:
      'During disasters or urgent incidents, responders need live coordination to dispatch ambulances, shelters, and relief supplies efficiently.',
    solutionGuidance:
      'Design a real-time command dashboard mapping incident locations, available response units, resource inventories, and live status updates across agencies.',
  },
  {
    psNumber: 14,
    psCode: 'PS 14',
    category: 'Category 3: Real-Time & Distributed Systems',
    title: 'Real-Time Collaborative Code Development Environment',
    description:
      'Pair programming, technical interviews, and student team coding require shared editors with synchronized cursors and execution output.',
    solutionGuidance:
      'Create a browser-based collaborative IDE with live multi-cursor editing, conflict-free state synchronization, room permissions, and sandboxed code execution.',
  },
  {
    psNumber: 15,
    psCode: 'PS 15',
    category: 'Category 3: Real-Time & Distributed Systems',
    title: 'High-Availability Event Ticketing and Seat Reservation System',
    description:
      'Popular events experience traffic spikes where concurrent users attempt to book the same seats simultaneously, causing double bookings or crashes.',
    solutionGuidance:
      'Propose a concurrency-safe reservation system featuring temporary seat locks with countdowns, queue/rate handling, atomic booking transactions, and QR ticket generation.',
  },

  // Category 4: E-Commerce & Digital Platforms
  {
    psNumber: 16,
    psCode: 'PS 16',
    category: 'Category 4: E-Commerce & Digital Platforms',
    title: 'Multi-Vendor E-Commerce and Marketplace Platform',
    description:
      'Independent sellers need a unified digital storefront with shared discovery while maintaining separate catalogs, orders, and payouts.',
    solutionGuidance:
      'Build a multi-vendor marketplace supporting vendor onboarding, product catalog management, unified cart/split-order checkout, and seller analytics.',
  },
  {
    psNumber: 17,
    psCode: 'PS 17',
    category: 'Category 4: E-Commerce & Digital Platforms',
    title: 'Dynamic Pricing and Revenue Optimization Platform',
    description:
      'Static pricing leaves revenue on the table or hurts conversion when demand, competitor prices, and inventory levels fluctuate.',
    solutionGuidance:
      'Design an intelligent pricing engine that analyzes demand signals, stock levels, and margin rules to recommend or apply optimal prices with simulation previews.',
  },
  {
    psNumber: 18,
    psCode: 'PS 18',
    category: 'Category 4: E-Commerce & Digital Platforms',
    title: 'Subscription-Based SaaS Management Platform',
    description:
      'SaaS businesses and organizations struggle to manage tiered plans, recurring billing cycles, usage quotas, and subscription renewals.',
    solutionGuidance:
      'Propose a subscription lifecycle platform handling plan tiers, usage metering, upgrade/downgrade proration, invoice generation, and churn analytics.',
  },
  {
    psNumber: 19,
    psCode: 'PS 19',
    category: 'Category 4: E-Commerce & Digital Platforms',
    title: 'Digital Asset Registration and Ownership Tracking Platform',
    description:
      'Creators and buyers need a trustworthy way to register digital works, verify authenticity, and trace ownership transfers.',
    solutionGuidance:
      'Build a verifiable registry using cryptographic hashing/fingerprinting, timestamped certificates, ownership transfer logs, and public verification portals.',
  },
  {
    psNumber: 20,
    psCode: 'PS 20',
    category: 'Category 4: E-Commerce & Digital Platforms',
    title: 'Reverse Logistics and Product Return Management Platform',
    description:
      'E-commerce returns are costly and chaotic, with slow refund approvals, untracked pickups, and poor visibility into returned item condition.',
    solutionGuidance:
      'Design a streamlined returns portal automating return eligibility checks, pickup scheduling, warehouse inspection grading, and instant refund/replacement workflows.',
  },

  // Category 5: Healthcare, Education & Social Impact
  {
    psNumber: 21,
    psCode: 'PS 21',
    category: 'Category 5: Healthcare, Education & Social Impact',
    title: 'Integrated Hospital Operations and Patient Management System',
    description:
      'Hospitals often rely on disconnected systems for appointments, Electronic Health Records, pharmacy, and bed allocation, delaying patient care.',
    solutionGuidance:
      'Propose a unified hospital management platform connecting patient registration, doctor scheduling, digital prescriptions, lab reports, and ward/bed availability.',
  },
  {
    psNumber: 22,
    psCode: 'PS 22',
    category: 'Category 5: Healthcare, Education & Social Impact',
    title: 'Smart Blood Bank and Emergency Donor Coordination Platform',
    description:
      'Finding compatible blood units or willing donors during medical emergencies is often slowed down by outdated records and manual phone calls.',
    solutionGuidance:
      'Build a real-time blood bank network tracking blood group stock across centers, geo-matching eligible donors, sending urgent alerts, and managing donation camps.',
  },
  {
    psNumber: 23,
    psCode: 'PS 23',
    category: 'Category 5: Healthcare, Education & Social Impact',
    title: 'Digital Learning and Adaptive Assessment Platform',
    description:
      'One-size-fits-all online courses fail to address individual learning gaps, pacing differences, and conceptual weaknesses.',
    solutionGuidance:
      'Design an adaptive learning portal that adjusts quiz difficulty based on student performance, recommends targeted study resources, and visualizes mastery progress.',
  },
  {
    psNumber: 24,
    psCode: 'PS 24',
    category: 'Category 5: Healthcare, Education & Social Impact',
    title: 'Government Scheme Eligibility and Application Tracking Platform',
    description:
      'Citizens frequently miss out on welfare schemes due to complex eligibility criteria, scattered portals, and opaque application statuses.',
    solutionGuidance:
      'Create a citizen-centric portal that matches user profiles to eligible schemes, guides document submission, and provides transparent stage-by-stage application tracking.',
  },
  {
    psNumber: 25,
    psCode: 'PS 25',
    category: 'Category 5: Healthcare, Education & Social Impact',
    title: 'Smart Waste Management and Recycling Coordination Platform',
    description:
      'Urban areas struggle with overflowing bins, unoptimized collection routes, and low citizen participation in waste segregation and recycling.',
    solutionGuidance:
      'Propose a smart sanitation platform connecting citizen waste-pickup requests, bin fill-level monitoring, collection route optimization, and recycling reward tracking.',
  },

  // Category 6: Security, Data & Infrastructure Platforms
  {
    psNumber: 26,
    psCode: 'PS 26',
    category: 'Category 6: Security, Data & Infrastructure Platforms',
    title: 'Zero-Trust Identity and Access Management Platform',
    description:
      'Traditional perimeter security is insufficient for modern distributed apps; every user and service request must be continuously verified.',
    solutionGuidance:
      'Design an IAM platform implementing least-privilege RBAC/ABAC policies, MFA, device/session risk scoring, short-lived tokens, and comprehensive access audit logs.',
  },
  {
    psNumber: 27,
    psCode: 'PS 27',
    category: 'Category 6: Security, Data & Infrastructure Platforms',
    title: 'Cloud Resource Monitoring and Cost Optimization Platform',
    description:
      'Engineering teams often overspend on idle cloud instances, unattached storage, and unmonitored services across environments.',
    solutionGuidance:
      'Build a cloud FinOps and observability dashboard that tracks resource utilization, detects idle/oversized assets, forecasts monthly spend, and alerts on budget anomalies.',
  },
  {
    psNumber: 28,
    psCode: 'PS 28',
    category: 'Category 6: Security, Data & Infrastructure Platforms',
    title: 'Digital Evidence Collection and Chain of Custody Management System',
    description:
      'Digital forensics requires strict proof that evidence files have not been altered or accessed without authorization from seizure to courtroom.',
    solutionGuidance:
      'Propose a tamper-evident custody platform using SHA-256 hashing, immutable transfer logs, role-restricted evidence vaults, and verifiable custody certificates.',
  },
  {
    psNumber: 29,
    psCode: 'PS 29',
    category: 'Category 6: Security, Data & Infrastructure Platforms',
    title: 'Real-Time Data Integration and Analytics Platform',
    description:
      'Organizations have data silos across databases, APIs, and event streams, making real-time business intelligence difficult to achieve.',
    solutionGuidance:
      'Design a streaming ETL and analytics platform with connector pipelines, schema transformation rules, live KPI widgets, and anomaly alerting.',
  },
  {
    psNumber: 30,
    psCode: 'PS 30',
    category: 'Category 6: Security, Data & Infrastructure Platforms',
    title: 'Enterprise API Gateway and Developer Management Platform',
    description:
      'Managing dozens of microservices APIs requires centralized rate limiting, API key governance, versioning, and developer documentation.',
    solutionGuidance:
      'Build an API management portal featuring API key provisioning, per-client rate limiting, latency/error telemetry, and an interactive developer documentation hub.',
  },
];

module.exports = PROBLEM_STATEMENTS;
