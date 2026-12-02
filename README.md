# Oluwadamilola John Joseph - Digital Technology Portfolio

A professional portfolio showcasing business analysis, digital product delivery, workflow automation and technology-enabled operational improvement.

The portfolio presents selected projects, professional experience, capabilities and supporting evidence.

## Focus areas

- Business analysis and requirements engineering
- Digital products and workflow automation
- Agile delivery and stakeholder collaboration
- Process improvement and operational transformation
- Data analysis, reporting and decision support
- Product operations and technology implementation

## Selected projects

Project descriptions and their current maturity should be read individually on the portfolio website.

- **Executive Website Health Dashboard** - operational dashboard and reporting project.
- **Product OS 2.0** - product and workflow management platform in development.
- **Signal** - LinkedIn content and job-search workflow automation project. External publishing integrations require deployment-level verification.
- **Additional case studies** - selected process, product and automation work presented on the website.

## Technology

- Next.js and React
- TypeScript
- Tailwind CSS
- Supabase for supported database and storage workflows
- Resend for transactional email delivery when configured
- Framer Motion and Lucide

## Main website capabilities

- Responsive portfolio and professional profile
- Project case studies
- Content management and administrative workspaces
- Supporting media management
- Private document catalogue and email-gated delivery
- Testimonial and reference management
- Search engine and social metadata

Some capabilities depend on external services, environment variables and database migrations being configured.

## Run locally

Requirements: Node.js and npm.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Configure the required values in `.env.local`. Do not commit this file or share its secrets.

## Validation

```powershell
npm run lint
npx tsc --noEmit
npm run build
npm run check:gated
```

## Environment configuration

Use `.env.example` as the reference for required environment variables.

Keep server-side secrets private. Never expose Supabase service-role credentials or `ADMIN_SECRET` through browser code.

## Database and storage

SQL migrations are maintained separately in the repository. Review each migration and confirm its status in the intended Supabase project before relying on the corresponding feature.

The gated document workflow uses a private Storage bucket. Do not place private documents in the public static assets directory.

## Deployment

The project is connected to Vercel. Production deployment still requires environment configuration, migration verification and deployment smoke tests.

See [DEPLOYMENT_READINESS.md](./DEPLOYMENT_READINESS.md) before launching.

## Administration

For administrator workflows, authentication, content management and storage boundaries, see [README_PORTFOLIO_CMS.md](./README_PORTFOLIO_CMS.md).

For private document delivery, see [docs/GATED_DOWNLOADS_RUNBOOK.md](./docs/GATED_DOWNLOADS_RUNBOOK.md).
