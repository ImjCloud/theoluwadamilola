export type Project = {
  slug: string;
  title: string;
  category: string;
  period: string;
  role: string;
  summary: string;
  problem: string;
  approach: string;
  outcome: string;
  tools: string[];
  kpi: string;
  state: "published";
  deliverables: string[];
  maturity?: "Operational" | "In development" | "Implemented; verification pending";
  statusNote?: string;
  statusLabel?: string;
  decision?: string;
  evidenceLinks?: { label: string; url: string }[];
  sections?: { heading: string; body: string }[];
  evidenceNotes?: string[];
  limitations?: string[];
  media?: { url: string; label: string; type: string }[];
};

export const projects: Project[] = [
  {
    slug: "docflow-workflow-platform",
    title: "DocFlow: document workflow and e-signature platform",
    category: "Digital transformation",
    period: "2025 to 2026",
    role: "Business Analyst: requirements, solution design and UAT",
    summary: "An enterprise document workflow and e-signature platform designed to support digital routing, approvals and sign-off.",
    problem: "Enterprise approvals ran on print, sign, scan and email. Sign-offs were chased by hand, audit trails were rebuilt after the fact, and approval chains that mix parallel review with sequential sign-off were hard to run on paper.",
    approach: "Working in the Pro-ICE BA team, I helped produce the process, solution-design and functional documentation (PDD, SDD, FRD) and coordinated user acceptance testing. The design covers Azure AD sign-in with MFA, sequential, parallel and mixed-stage routing, reusable role-based templates, bulk document generation from CSV or Excel, deadlines and reminders, correction cycles that keep the audit trail, and organisation-specific letterheads.",
    outcome: "The team delivered workflow and e-signature capabilities for enterprise use. I supported delivery across four client organisations that I reported went live; client-specific implementation details are confidential.",
    tools: [
      "React",
      "Node.js",
      "Azure AD (Entra ID)",
      "Microsoft Graph",
      "Exchange Online / SMTP",
      "UAT coordination",
      "Requirements gathering",
      "PDD / SDD / FRD"
    ],
    kpi: "Sequential, parallel and mixed-stage approval routing",
    state: "published",
    decision: "I contributed to the requirements and design for reusable approval templates, mixed sequential and parallel routing, and correction cycles that retain an audit trail. These were team design decisions; my contribution was documenting and validating the workflows, not sole engineering ownership.",
    statusLabel: "Client deployments · operational (reported)",
    deliverables: [
      "Process design document (PDD)",
      "Solution design document (SDD)",
      "Functional requirements document (FRD)",
      "UAT coordination"
    ],
    maturity: "Operational",
    statusNote: "Operational use reported by the author; client-specific details are confidential.",
    sections: [
      {
        "heading": "What the platform does",
        "body": "Documents are uploaded or generated from templates, routed through parallel review and sequential sign-off in the same document, signed with drawn, uploaded or saved signatures, and closed out with a per-action audit trail that survives rejection and correction cycles. Notifications, configurable reminders and deadlines keep the chain moving."
      },
      {
        "heading": "How it is positioned",
        "body": "The platform brings document routing, role-based approvals, signatures and audit history into a reusable workflow."
      }
    ],
    evidenceNotes: ["2025–2026: process design (PDD), solution design (SDD), functional requirements (FRD) and UAT coordination are reported deliverables.","Four client go-lives are reported from my delivery involvement; client sign-off records are not published here."],
    limitations: ["Individual client identities and implementation records are confidential. The four deployments are author-reported, not independently confirmed on this page.","No measured cycle-time, cost, licensing, revenue or adoption figures are claimed."],
  },
  {
    slug: "pension-document-digitisation",
    title: "Pension firm document digitisation",
    category: "Digital transformation",
    period: "2025 to 2026",
    role: "Project Analyst",
    summary: "Replacing a pension firm's paper-based enrolment and record-management process with a searchable digital workflow.",
    problem: "The scoped document storage and client enrolment processes relied on paper forms and physical records.",
    approach: "I gathered and documented business requirements, identifying pain points across the firm's manual processes. Working with the team, we built a custom document capture application to scan and store hard copy records digitally, while redesigning the enrolment process to replace paper forms with online forms. I then conducted UAT to validate the system and produced user manuals to support staff training and adoption.",
    outcome: "The scoped workflow supports digital capture, searchable records and online enrolment. Requirements, UAT coordination and user documentation supported the transition; no organisation-wide coverage or measured retrieval improvement is claimed.",
    tools: ["Jira", "Power Apps", "Zoom", "MoSCoW", "Agile / Scrum", "UAT coordination", "Requirements gathering"],
    kpi: "Digital capture and online enrolment",
    state: "published",
    limitations: ["This describes the scoped document capture and enrolment workflows, not the entire organisation's document estate.","No verified go-live date, record volume, retrieval-time improvement or organisation-wide adoption is claimed."],
    evidenceNotes: ["2025–2026: requirements pack, process maps, UAT plan and user manuals are reported deliverables. Confidential client records are not published."],
    statusNote: "The scoped implementation and UAT are reported; production go-live and organisation-wide adoption are not established by this case study.",
    maturity: "Implemented; verification pending",
    decision: "I translated the paper-based enrolment and record-management needs into requirements for digital document capture, searchable storage and online forms, with UAT and user documentation to support the transition.",
    statusLabel: "Client implementation · live status not verified",
    deliverables: ["Requirements pack", "Process maps", "UAT plan", "User manuals"],
  },
  {
    slug: "ekofresh-delivery-stabilisation",
    title: "EkoFresh delivery stabilisation",
    category: "Food-tech platform",
    period: "Delivery stabilisation phase",
    role: "Business Analyst / Delivery Stabilisation",
    summary: "Stabilising an at-risk mobile food-marketplace where unclear requirements and weak sprint planning had stalled delivery.",
    problem: "The platform was behind schedule due to unvalidated requirements, an unstructured backlog and weak sprint planning, resulting in high carry-over work and eroding stakeholder confidence.",
    approach: "I revalidated 40+ requirements, applied MoSCoW prioritisation to eliminate noise, and rebuilt the sprint planning structure with clear definition-of-done criteria and explicit dependency tracking in Jira.",
    outcome: "The reported elapsed delivery cycle moved from around three weeks to two per feature. Revalidation of 40+ requirements and backlog reprioritisation gave the team a clearer delivery plan.",
    tools: ["Jira", "Confluence", "Lucidchart", "MoSCoW prioritisation", "Agile / Scrum", "UAT coordination"],
    kpi: "Around 3 → 2 weeks per feature",
    state: "published",
    limitations: ["The feature definition, sample and measurement window are not publicly documented. The figures describe elapsed time, not throughput, overall productivity or a controlled causal estimate.","Client backlog and sprint records are confidential. Product go-live and customer adoption are not inferred."],
    evidenceLinks: [{"label":"Disrupt Africa guest profile · 16 August 2024","url":"https://disruptafrica.com/2024/08/16/beyond-project-delivery-oluwadamilola-joseph-and-the-changing-face-of-technology-project-management-in-nigeria/"}],
    evidenceNotes: ["40+ requirements revalidated; the reported elapsed delivery cycle moved from approximately three weeks to two weeks per feature. These figures describe the engagement as reported by me.","A Disrupt Africa guest profile dated 16 August 2024 reports similar delivery figures; it does not name EkoFresh or provide measurement dates."],
    statusNote: "This is a delivery improvement case, not a claim of product launch or overall commercial performance.",
    decision: "I revalidated requirements before sprint commitment, used MoSCoW to prioritise the backlog, and made dependency tracking and completion criteria explicit in Jira. I coordinated stakeholder and delivery-team reviews.",
    statusLabel: "Client delivery · stabilisation engagement",
    deliverables: ["Prioritised backlog", "User stories", "Sprint cadence", "UAT coordination"],
  },
  {
    slug: "pre-check-verification-platform",
    title: "Pre-Check verification platform",
    category: "HR-tech / API platform",
    period: "2024 to 2025",
    role: "Business Analyst",
    summary: "Clarifying HR verification workflows for an API-enabled pre-employment platform.",
    problem: "Teams needed a shared, testable view of HR workflow requirements and integration expectations for a new pre-employment verification product.",
    approach: "I translated HR workflow needs into structured functional specifications, data-flow diagrams and integration acceptance criteria, working closely with engineering to keep scope testable.",
    outcome: "Produced functional specifications, data-flow diagrams and integration acceptance criteria to support clear, testable handoffs. Production outcomes are not inferred from these artefacts.",
    tools: ["BRDs", "Data-flow diagrams", "Jira", "API requirements"],
    kpi: "Clear, testable requirements across the full workflow",
    state: "published",
    limitations: ["No production launch, transaction volume, verified time saving or commercial outcome is claimed."],
    evidenceNotes: ["2024–2025: functional specification, data-flow diagrams, integration acceptance criteria and risk log are reported deliverables; client materials are confidential."],
    statusNote: "Requirements and integration design completed as reported; production release and usage are not established here.",
    decision: "I translated workflow and integration expectations into structured specifications, data-flow diagrams and acceptance criteria, so the engineering team could use explicit rules for implementation and testing.",
    statusLabel: "Client product · requirements and integration design",
    deliverables: ["Functional specification", "Data-flow diagrams", "Acceptance criteria", "Risk log"],
  },

  {
    slug: "executive-website-health-dashboard",
    title: "Executive Website Health Dashboard",
    category: "Monitoring & executive reporting",
    period: "October to November 2026",
    role: "Solution owner & delivery lead",
    summary: "A portfolio-level monitoring and reporting solution that brings website availability, response performance, SSL certificate health and priority actions into one executive view.",
    problem: "Website checks, certificate reviews and management reporting can be fragmented across individual sites and separate tools. Teams need a consolidated view that helps them identify which assets require attention without confusing a point-in-time check with continuous uptime.",
    approach: "Defined the monitoring and reporting requirements and shaped the Python monitoring workflow and responsive HTML dashboard. The monitoring process checks configured endpoints concurrently, records HTTP status and response time, validates TLS certificates, stores snapshots and history, and generates the dashboard with the latest results.",
    outcome: "I reported the solution approved and in operational use from 3 November 2026. It provides a consolidated view of website availability checks, response performance, TLS certificate health, prioritised findings and executive reporting. No reduction in incidents, downtime or manual effort is claimed without a measured baseline.",
    tools: ["Python", "HTML", "CSS", "JavaScript", "Chart.js", "GitHub Actions", "Netlify", "TLS / SSL", "CSV reporting"],
    kpi: "23 registry records · 22 configured URLs",
    state: "published",
    decision: "I defined a single executive view of configured assets, HTTP checks and certificate health, separating point-in-time observations from continuous uptime and prioritising issues that need attention.",
    statusLabel: "Internal operational tool · in use (reported)",
    maturity: "Operational",
    statusNote: "Approval and operational use from 3 November 2026 are reported by me; internal approval records are not published.",
    deliverables: ["Concurrent website monitoring script", "23-record asset registry", "HTTP and TLS status snapshot", "Executive dashboard and charts", "90-run history design", "CSV and print/PDF reporting", "Scheduled/manual refresh workflow"],
    sections: [
      { heading: "Monitoring workflow", body: "The Python monitor loads the configured asset list, schedules checks through a 10-worker thread pool, follows HTTP redirects with a 10-second timeout, performs a separate TLS certificate check for HTTPS endpoints, normalises results and preserves the configured asset order. The source registry contains 23 records, of which 22 have URLs." },
      { heading: "Executive reporting", body: "The dashboard brings portfolio KPIs, availability and response-time charts, SSL expiry visibility, prioritised findings, management commentary, asset-level diagnostics, historical health-score comparisons and a searchable asset register into one interface. CSV export and print-friendly PDF reporting support circulation beyond the dashboard." },
      { heading: "Architecture and refresh", body: "The monitor writes the latest snapshot to assets.json, appends run summaries to history.json with a 90-entry retention limit, and embeds the latest payload into generated static HTML. The package includes a GitHub Actions daily/manual workflow and Netlify static hosting configuration." },
      { heading: "How to interpret the health score", body: "The weighted score is a prioritisation indicator based on HTTP activity and certificate state. It is not a continuous uptime percentage, SLA calculation or measure of full application functionality. Checks are point-in-time observations." }
    ],
    evidenceNotes: ["October–November 2026: monitoring workflow, dashboard, configured asset registry and point-in-time report snapshots.","The registry contains 23 records, 22 with configured URLs. Approval and operational use from 3 November 2026 are author-reported; the internal approval record is not public."],
    limitations: ["The 23 records and 22 configured URLs are inventory counts, not uptime or adoption metrics.","No uptime, SLA compliance, incident reduction, time saving or financial impact is claimed."],
  },
  {
    slug: "product-os-2",
    title: "Product OS 2.0",
    category: "Product operations SaaS",
    period: "2026 · pilot validation",
    role: "Product initiator, Business Analyst & delivery lead",
    summary: "A multi-organisation product-operations workspace connecting feedback, requirements, prioritisation, delivery actions, release governance and product metrics.",
    problem: "Product teams often manage feedback, requirements, delivery actions, release checklists and KPI reporting across disconnected spreadsheets, issue trackers and documents. That fragmentation makes it harder to preserve traceability from product signal to decision and delivery outcome.",
    approach: "Shaped the product workflow and iterative increments, moving the original single-file HTML/JavaScript prototype towards a layered web workspace, API and relational data model. The evolving implementation includes organisation-scoped records, membership roles, feedback management, requirement records with RICE inputs, action-item workflows, release readiness controls, KPI history, audit records, archive/restore and legacy data migration.",
    outcome: "Product OS 2.0 is in active development and pilot validation. Its concept connects product feedback, requirements, prioritisation, delivery actions, release governance and product metrics in one traceable workspace. The current UAT and upgrade cycle is being used to refine the product before its next release; no commercial deployment or customer-adoption claim is made.",
    tools: ["Next.js", "React", "TypeScript", "NestJS", "PostgreSQL", "Prisma", "Zod", "Docker Compose", "Jest"],
    kpi: "Active UAT and iterative product upgrades",
    state: "published",
    decision: "I designed the workflow to connect stakeholder feedback to prioritised requirements, owned delivery actions and explicit release-readiness decisions, rather than treating each as a separate register.",
    statusLabel: "Personal product build · development and pilot validation",
    maturity: "In development",
    statusNote: "Undergoing UAT and product upgrades. The case study describes the product concept, workflow model and current validation focus; it does not present planned capabilities as released features.",
    deliverables: ["Product lifecycle workflow model", "Feedback-to-requirement traceability", "Structured requirements and prioritisation model", "Delivery action and ownership workflows", "Release readiness and decision framework", "Product KPI and learning model", "UAT scenarios and iterative upgrade backlog"],
    sections: [
      { heading: "Connected product lifecycle", body: "The product concept connects customer and stakeholder feedback to requirements, prioritised decisions, delivery work and release learning. This creates a traceable path from the original product signal to the decision made and the work selected for delivery." },
      { heading: "Requirements and prioritisation", body: "The requirements model is designed around a clear problem statement, user story, acceptance criteria, ownership and status. Prioritisation uses explicit value, impact, confidence and effort considerations so teams can explain why one opportunity is selected ahead of another." },
      { heading: "Delivery and release governance", body: "The workflow concept brings delivery actions, ownership, due dates, dependencies and status into the same product context. Release readiness is treated as a decision supported by checklist evidence and an explicit go, conditional-go or no-go outcome." },
      { heading: "Product performance and learning", body: "Product measures and historical snapshots are intended to connect delivery activity with product performance over time. The aim is to make review and prioritisation evidence-led rather than dependent on disconnected status documents." },
      { heading: "Current validation focus", body: "Product OS 2.0 is undergoing UAT and iterative upgrades. The current work is focused on validating the end-to-end workflow, refining usability, resolving observations and strengthening the product before its next release. Screenshots and capability descriptions should be labelled against the relevant UAT build." }
    ],
    evidenceNotes: ["2026: product concept, workflow model, implementation baseline and pilot/UAT scenarios.","Current validation focuses on tracing a requirement through delivery and release review; this is not evidence of customer adoption."],
    limitations: ["Product OS 2.0 remains in UAT and active upgrade; public descriptions must distinguish the current tested build from roadmap capabilities.", "No commercial deployment, customer adoption or revenue outcome is claimed at this stage."],
  },
  {
    slug: "signal-professional-growth-workspace",
    title: "Signal — Professional Growth Workspace",
    category: "AI-assisted productivity & career operations",
    period: "2026 · active personal-use phase",
    role: "Product designer, Business Analyst & developer",
    summary: "A private workspace combining personalised LinkedIn content workflows with public vacancy discovery and evidence-led job application preparation.",
    problem: "Professional visibility and job-search work can become disconnected routines: content planning happens separately from publishing, while vacancy discovery and application preparation require repeated manual research and document drafting.",
    approach: "Built a two-page workspace: Content Studio for researched and personalised Business Analysis content, review and LinkedIn publishing workflows; and Job Search for configured public employer-board discovery, vacancy analysis and tailored application-pack preparation. The implementation includes authenticated sessions, LinkedIn OAuth, encrypted token storage, AI-provider fallback, draft validation, per-account publishing states and reconciliation for uncertain publishing outcomes.",
    outcome: "Signal is in private personal use for content and career workflows. It brings content planning, drafting, review, scheduling and publishing workflows into one workspace, with a separate job-search workflow for vacancy discovery and application preparation. Commercial deployment and public customer availability remain future release milestones; current personal use is not represented as a commercial launch.",
    tools: ["Next.js 16", "React 19", "TypeScript", "Upstash Redis", "LinkedIn OAuth", "Greenhouse API", "Lever API", "Ashby API", "Vitest", "Vercel"],
    kpi: "Private personal-use workspace",
    state: "published",
    decision: "I separated content drafting and review from publishing, and vacancy discovery and application preparation from employer submission. Live publishing is disabled by default and any application pack needs review.",
    statusLabel: "Personal product build · private use",
    maturity: "Operational",
    statusNote: "Private personal use; customer adoption and commercial release are not claimed.",
    deliverables: ["Content Studio", "Job Search workspace", "AI content generation and validation", "LinkedIn OAuth account connection", "Approval-gated publishing controls", "Per-account publishing history and reconciliation", "Configured ATS board discovery", "Vacancy-specific application pack generation", "Automated test suite"],
    sections: [
      { heading: "Content Studio", body: "The default workspace supports immediate and scheduled draft generation, audience and voice preferences, content editing and validation, optional image generation, connected LinkedIn accounts, approval, scheduling, publish-now actions and publication history. Assisted mode is the default; generated drafts remain unapproved until reviewed." },
      { heading: "Publishing safeguards", body: "Live publishing is gated server-side by ENABLE_LINKEDIN_PUBLISHING and defaults to disabled. LinkedIn profiles connect through OAuth rather than password collection. Access and refresh tokens are encrypted before storage. Per-account outcomes are retained; confirmed successes are skipped on retry, while uncertain outcomes require manual reconciliation to avoid duplicate posts." },
      { heading: "Job Search", body: "The vacancy workflow discovers roles from configured public employer boards and supported remote-job feeds. It retrieves vacancy descriptions, extracts requirements and responsibilities using the application's analysis workflow, and prepares vacancy-specific CV, cover-letter and recruiter-email drafts from the supplied candidate source material. Applications can be tracked in campaigns." },
      { heading: "Architecture and automation", body: "The source uses Next.js, React and TypeScript with Upstash Redis as the data store. Provider-backed text generation and an editable workflow-image tool support content preparation. Application packs are drafts for review; no automatic employer submission is represented." },
      { heading: "Operating boundaries", body: "Job discovery is limited to employer boards configured in the application; it is not a crawler of every vacancy on the internet. Vacancy matching includes heuristic extraction and should not be represented as a validated semantic ranking engine. LinkedIn remote post retrieval is constrained by the permissions used in the integration." }
    ],
    evidenceNotes: ["2026: implementation of Content Studio, Job Search, approval-gated publishing controls and automated tests.","Private personal use is reported by me; commercial release and public adoption are not claimed."],
    limitations: ["Signal is not yet commercially deployed or publicly released.", "Vacancy discovery is limited to employer boards configured in the application; it is not a crawler of every vacancy on the internet.", "Public claims about external integrations and job-matching performance will remain limited to features verified in the deployed release."],
  },
];

export const publishedProjects = projects;
