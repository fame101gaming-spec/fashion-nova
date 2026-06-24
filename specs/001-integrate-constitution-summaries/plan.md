# Implementation Plan: Integrate Constitution and Summaries (Prisma Update)

**Branch**: `001-integrate-constitution-summaries` | **Date**: 2026-03-16 | **Spec**: [specs/001-integrate-constitution-summaries/spec.md](spec.md)
**Input**: Feature specification from `/specs/001-integrate-constitution-summaries/spec.md`. Database: PostgreSQL with Prisma ORM.

## Summary
Align project summaries and analysis reports with the project constitution (v1.2.0). Utilize **Prisma ORM** as the database interface for PostgreSQL. Extract metadata (version, dates) from `.specify/memory/constitution.md` and incorporate it into `GEMINI.md` and analysis reports.

## Technical Context

**Language/Version**: Next.js (Latest, App Router), TypeScript, Bash  
**Primary Dependencies**: prisma, @prisma/client, shadcn/ui (suggested), grep, sed  
**Storage**: PostgreSQL (via Prisma), Filesystem  
**Testing**: Vitest, Playwright (for end-to-end), manual verification of Markdown outputs and Prisma studio.  
**Target Platform**: Vercel or Node.js Docker
**Project Type**: Fullstack Web Application (and framework tools)  
**Performance Goals**: Instant summary generation (<1s)  
**Constraints**: Admin-set evaluation values MUST be applied in real-time. Use Prisma for all database access. Pull metadata directly from the constitution artifact.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] I. Admin Supremacy: Does this plan support full manual override? (Yes, metadata is pulled from the manual constitution file)
- [x] II. Dynamic Evaluation: Is evaluation logic real-time? (Yes, analysis checks occur during summary generation)
- [x] III. Next.js Stack: Is this built using App Router? (Yes)
- [x] IV. Financial Governance: Manual debit/credit implemented? (N/A for this feature, but Prisma models account for it)
- [x] V. RBAC & Audit: Are all actions logged? (Yes, via audit log logic and git history)
- [x] VI. PostgreSQL (Prisma): Is Prisma used for database management? (Yes)

## Project Structure

### Documentation (this feature)

```text
specs/001-integrate-constitution-summaries/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # N/A
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
.gemini/commands/
└── speckit.analyze.toml # Updated to include constitution checks

.specify/scripts/bash/
└── update-agent-context.sh # Enhanced to sync constitution metadata and Prisma stack

prisma/
└── schema.prisma # Updated with ConstitutionMetadata and AlignmentReport models

GEMINI.md # Automatically updated with constitution version/dates and Prisma details
```

**Structure Decision**: Modified existing framework tools in `.gemini/commands` and `.specify/scripts/bash` to support constitution-aware processing and updated tech stack (PostgreSQL + Prisma).

## Complexity Tracking
*None*
