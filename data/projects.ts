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
    summary: "A functional enterprise document workflow and e-signature platform used by four confirmed client organisations to digitise document routing, approvals and sign-off.",
    problem: "Enterprise approvals ran on print, sign, scan and email. Sign-offs were chased by hand, audit trails were rebuilt after the fact, and approval chains that mix parallel review with sequential sign-off were hard to run on paper.",
    approach: "Working in the Pro-ICE BA team, I helped produce the process, solution-design and functional documentation (PDD, SDD, FRD) and coordinated user acceptance testing. The design covers Azure AD sign-in with MFA, sequential, parallel and mixed-stage routing, reusable role-based templates, bulk document generation from CSV or Excel, deadlines and reminders, correction cycles that keep the audit trail, and organisation-specific letterheads.",
    outcome: "DocFlow is functional and in use across four confirmed client organisations. Client identities and implementation artefacts are withheld because of confidentiality obligations. The delivery record will be supported in the private portfolio CMS through CTO confirmation, recommendations or attestations, alongside any approved non-sensitive evidence. No unverified time-saving or financial-impact figures are claimed.",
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
    deliverables: [
      "Process design document (PDD)",
      "Solution design document (SDD)",
      "Functional requirements document (FRD)",
      "UAT coordination"
    ],
    maturity: "Operational",
    statusNote: "Functional and used by four confirmed client organisations. Sensitive implementation documents remain confidential; private corroboration will be added through the CMS.",
    sections: [
      {
        "heading": "What the platform does",
        "body": "Documents are uploaded or generated from templates, routed through parallel review and sequential sign-off in the same document, signed with drawn, uploaded or saved signatures, and closed out with a per-action audit trail that survives rejection and correction cycles. Notifications, configurable reminders and deadlines keep the chain moving."
      },
      {
        "heading": "How it is positioned",
        "body": "Pro-ICE presents DocFlow as workflow infrastructure rather than signing software. It can be deployed in a client's own Azure environment, and is offered under perpetual and annual licence models so the client keeps control of its records."
      }
    ],
    evidenceNotes: [
      "Four client organisations confirmed by the project owner; client identities are withheld under confidentiality obligations.",
      "CTO confirmation, recommendation or attestation will be stored in the private evidence register.",
      "Sensitive implementation documents will not be published; only approved, non-sensitive summaries may appear publicly."
    ],
    limitations: [
      "Client names and implementation artefacts are confidential and are not disclosed in the public case study.",
      "No cycle-time, cost or adoption figures are stated unless supported by approved evidence."
    ],
  },
  {
    slug: "pension-document-digitisation",
    title: "Pension firm document digitisation",
    category: "Digital transformation",
    period: "2025 to 2026",
    role: "Project Analyst",
    summary: "Replacing a pension firm's paper-based enrolment and record-management process with a searchable digital workflow.",
    problem: "A pension firm relied entirely on paper-based processes for document storage and client enrolment, creating inefficiencies in record retrieval, data accuracy and overall operational workflow.",
    approach: "I gathered and documented business requirements, identifying pain points across the firm's manual processes. Working with the team, we built a custom document capture application to scan and store hard copy records digitally, while redesigning the enrolment process to replace paper forms with online forms. I then conducted UAT to validate the system and produced user manuals to support staff training and adoption.",
    outcome: "The firm's entire document library was digitised, enabling instant retrieval of records and removing dependence on physical files. The enrolment process became fully digital, reducing processing time and improving data accuracy, with documentation supporting a smooth transition for the team.",
    tools: ["Jira", "Power Apps", "Zoom", "MoSCoW", "Agile / Scrum", "UAT coordination", "Requirements gathering"],
    kpi: "Paper dependency eliminated",
    state: "published",
    deliverables: ["Requirements pack", "Process maps", "UAT plan", "User manuals"],
  },
  {
    slug: "ekofresh-delivery-stabilisation",
    title: "EkoFresh delivery stabilisation",
    category: "Food-tech platform",
    period: "2023 to 2024",
    role: "Business Analyst / Delivery Stabilisation",
    summary: "Stabilising an at-risk mobile food-marketplace where unclear requirements and weak sprint planning had stalled delivery.",
    problem: "The platform was behind schedule due to unvalidated requirements, an unstructured backlog and weak sprint planning, resulting in high carry-over work and eroding stakeholder confidence.",
    approach: "I conducted a full requirements revalidation across 40+ backlog items, applied MoSCoW prioritisation to eliminate noise, and rebuilt the sprint planning structure with clear definition-of-done criteria and explicit dependency tracking in Jira.",
    outcome: "Reduced feature delivery cycle time from three weeks to two (about 30% faster), restored product-engineering alignment, and established a delivery cadence the team sustained through project completion.",
    tools: ["Jira", "Confluence", "Lucidchart", "MoSCoW prioritisation", "Agile / Scrum", "UAT coordination"],
    kpi: "About 30% faster delivery cycle",
    state: "published",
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
    outcome: "Provided an auditable foundation for delivery with clearer hand-offs across business, product and engineering, reducing ambiguity at the definition stage.",
    tools: ["BRDs", "Data-flow diagrams", "Jira", "API requirements"],
    kpi: "Clear, testable requirements across the full workflow",
    state: "published",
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
    approach: "Defined the monitoring and reporting requirements, shaped the Python monitoring workflow and responsive HTML dashboard, and brought the solution through approval into operational use. The monitoring process checks configured endpoints concurrently, records HTTP status and response time, validates TLS certificates, stores snapshots and history, and generates the dashboard with the latest results.",
    outcome: "The dashboard is fully functional and in operational use. It provides a consolidated view of website availability checks, response performance, TLS certificate health, prioritised findings and executive reporting. Updated screenshots, email trails, usage records and reports will be added through the CMS as supporting evidence. No reduction in incidents, downtime or manual effort is claimed without a measured baseline.",
    tools: ["Python", "HTML", "CSS", "JavaScript", "Chart.js", "GitHub Actions", "Netlify", "TLS / SSL", "CSV reporting"],
    kpi: "Approved and in operational use since 3 November 2026",
    state: "published",
    maturity: "Operational",
    statusNote: "Fully functional and in use. The project owner will add updated screenshots, email trails, usage records and generated reports through the CMS.",
    deliverables: ["Concurrent website monitoring script", "23-record asset registry", "HTTP and TLS status snapshot", "Executive dashboard and charts", "90-run history design", "CSV and print/PDF reporting", "Scheduled/manual refresh workflow"],
    sections: [
      { heading: "Monitoring workflow", body: "The Python monitor loads the configured asset list, schedules checks through a 10-worker thread pool, follows HTTP redirects with a 10-second timeout, performs a separate TLS certificate check for HTTPS endpoints, normalises results and preserves the configured asset order. The source registry contains 23 records, of which 22 have URLs." },
      { heading: "Executive reporting", body: "The dashboard brings portfolio KPIs, availability and response-time charts, SSL expiry visibility, prioritised findings, management commentary, asset-level diagnostics, historical health-score comparisons and a searchable asset register into one interface. CSV export and print-friendly PDF reporting support circulation beyond the dashboard." },
      { heading: "Architecture and refresh", body: "The monitor writes the latest snapshot to assets.json, appends run summaries to history.json with a 90-entry retention limit, and embeds the latest payload into generated static HTML. The package includes a GitHub Actions daily/manual workflow and Netlify static hosting configuration." },
      { heading: "How to interpret the health score", body: "The weighted score is a prioritisation indicator based on HTTP activity and certificate state. It is not a continuous uptime percentage, SLA calculation or measure of full application functionality. Checks are point-in-time observations." }
    ],
    evidenceNotes: ["Operational functionality and use confirmed by the project owner.", "Updated screenshots, email trails, usage records and reports are planned for upload through the CMS."],
    limitations: ["No uptime or SLA monitoring is claimed.", "No quantified incident reduction, time saving or financial impact is claimed."],
  },
  {
    slug: "product-os-2",
    title: "Product OS 2.0",
    category: "Product operations SaaS",
    period: "2026 · Increment 9 baseline",
    role: "Product initiator, Business Analyst & delivery lead",
    summary: "A multi-organisation product-operations workspace connecting feedback, requirements, prioritisation, delivery actions, release governance and product metrics.",
    problem: "Product teams often manage feedback, requirements, delivery actions, release checklists and KPI reporting across disconnected spreadsheets, issue trackers and documents. That fragmentation makes it harder to preserve traceability from product signal to decision and delivery outcome.",
    approach: "Shaped the product workflow and iterative increments, moving the original single-file HTML/JavaScript prototype towards a layered web workspace, API and relational data model. The Increment 9 source includes organisation-scoped records, membership roles, feedback management, requirement records with RICE inputs, action-item workflows, release readiness controls, KPI history, audit records, archive/restore and legacy data migration.",
    outcome: "Product OS 2.0 is an active product build undergoing user acceptance testing and iterative upgrades. Its concept connects product feedback, requirements, prioritisation, delivery actions, release governance and product metrics in one traceable workspace. The current UAT and upgrade cycle is being used to refine the product before its next release; no commercial deployment or customer-adoption claim is made.",
    tools: ["Next.js 15", "React 19", "TypeScript", "NestJS 10", "PostgreSQL", "Prisma 6", "Zod", "Docker Compose", "Jest"],
    kpi: "Active UAT and iterative product upgrades",
    state: "published",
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
    evidenceNotes: ["Product concept, workflow design and implementation baseline.", "UAT records, upgrade notes, screenshots and test outcomes can be added through the CMS as each validation cycle is completed."],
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
    outcome: "Signal is functional and has been used privately by its creator to prepare and publish LinkedIn content for more than three weeks. It brings content planning, drafting, review, scheduling and publishing workflows into one workspace, with a separate job-search workflow for vacancy discovery and application preparation. Commercial deployment and public customer availability remain future release milestones; current personal use is not represented as a commercial launch.",
    tools: ["Next.js 16", "React 19", "TypeScript", "Upstash Redis", "Gemini", "LLM7", "OpenRouter", "LinkedIn OAuth", "Greenhouse API", "Lever API", "Ashby API", "Vitest", "Vercel Cron"],
    kpi: "Functional personal-use system · 3+ weeks of LinkedIn publishing activity",
    state: "published",
    maturity: "Operational",
    statusNote: "Functional and in private personal use, including LinkedIn publishing for more than three weeks. Commercial deployment and release hardening remain outstanding.",
    deliverables: ["Content Studio", "Job Search workspace", "AI content generation and validation", "LinkedIn OAuth account connection", "Assisted and gated autonomous publishing", "Per-account publishing history and reconciliation", "Configured ATS board discovery", "Vacancy-specific application pack generation", "Automated test suite"],
    sections: [
      { heading: "Content Studio", body: "The default workspace supports immediate and scheduled draft generation, audience and voice preferences, content editing and validation, optional image generation, connected LinkedIn accounts, approval, scheduling, publish-now actions and publication history. Assisted mode is the default; generated drafts remain unapproved until reviewed." },
      { heading: "Publishing safeguards", body: "Live publishing is gated server-side by ENABLE_LINKEDIN_PUBLISHING and defaults to disabled. LinkedIn profiles connect through OAuth rather than password collection. Access and refresh tokens are encrypted before storage. Per-account outcomes are retained; confirmed successes are skipped on retry, while uncertain outcomes require manual reconciliation to avoid duplicate posts." },
      { heading: "Job Search", body: "The vacancy workflow discovers roles from configured public Greenhouse, Lever and Ashby employer boards. It retrieves vacancy descriptions, extracts requirements and responsibilities using the application's analysis workflow, and prepares vacancy-specific CV, cover-letter and recruiter-email drafts from the supplied candidate source material. Applications can be tracked in campaigns." },
      { heading: "Architecture and automation", body: "The source uses Next.js, React and TypeScript with Upstash Redis as the data store. Gemini is the primary text provider, with optional LLM7 and OpenRouter fallbacks. Optional image generation is isolated through a configured public Hugging Face Gradio Space. Vercel Cron routes are configured for scheduled publishing and daily recruiter-intelligence refresh." },
      { heading: "Operating boundaries", body: "Job discovery is limited to employer boards configured in the application; it is not a crawler of every vacancy on the internet. Vacancy matching includes heuristic extraction and should not be represented as a validated semantic ranking engine. LinkedIn remote post retrieval is constrained by the permissions used in the integration." }
    ],
    evidenceNotes: ["Private operational use and LinkedIn publishing activity confirmed by the project owner over a period exceeding three weeks.", "Screenshots, redacted publishing history and workflow examples can be added through the CMS.", "Commercial deployment evidence will be added only after the commercial release is completed."],
    limitations: ["Signal is not yet commercially deployed or publicly released.", "Vacancy discovery is limited to employer boards configured in the application; it is not a crawler of every vacancy on the internet.", "Public claims about external integrations and job-matching performance will remain limited to features verified in the deployed release."],
  },
];

export const publishedProjects = projects;
