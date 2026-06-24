# Implementation Plan: Constitution Alignment and Next.js Modernization (Type Safe)

**Branch**: `002-sync-constitution-nextjs` | **Date**: 2026-03-16 | **Spec**: [specs/002-sync-constitution-nextjs/spec.md](spec.md)
**Input**: Next.js 16.1.6, Prisma, **Strict TypeScript (No any)**, and **Zod** validation.

## Summary
Modernize the project by initializing it with Next.js 16.1.6 and implementing core modules with **absolute type safety**. No `any` types are permitted, and all external data is validated via Zod.

## Technical Context

**Language/Version**: Next.js 16.1.6, TypeScript (Strict Mode)  
**Primary Dependencies**: prisma, @prisma/client, **zod**, tailwindcss, shadcn/ui  
**Storage**: PostgreSQL (via Prisma)  
**Testing**: Vitest, Playwright  
**Target Platform**: Vercel
**Project Type**: Fullstack Web Application  
**Performance Goals**: <500ms p95 for evaluation updates.  
**Constraints**: Use `npx create-next-app@latest`. **Zero usage of `any` type.** Mandatory Zod schema validation for all inputs.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] I. Admin Supremacy: Admin has manual control over evaluation values.
- [x] II. Dynamic Evaluation: Evaluation impact is fetched from current product state.
- [x] III. Next.js Stack: Built using Next.js 16.1.6 and App Router.
- [x] IV. Financial Governance: Manual Debit/Credit and User Activation implemented.
- [x] V. RBAC & Audit: Roles enforced; actions logged.
- [x] VI. PostgreSQL (Prisma): Prisma used for schema management.
- [x] VII. Strict Type Safety: No `any` used; Zod implemented for validation.

## Project Structure

### Documentation (this feature)

```text
specs/002-sync-constitution-nextjs/
├── plan.md              # This file
├── research.md          # Type safety and structure decisions
├── data-model.md        # Core entities and Zod schemas
├── quickstart.md        # Initialization and setup steps
├── contracts/           # Admin and User action definitions
└── tasks.md             # Implementation tasks
```

### Source Code (repository root)

```text
app/                     # Next.js 16 App Router
components/              # Type-safe UI components
lib/
├── prisma.ts            # Prisma singleton
├── validations/         # Zod schemas (UserSchema, ProductSchema)
└── actions/             # Type-safe Server Actions
```

**Structure Decision**: Standard Next.js App Router with centralized Zod schemas in `lib/validations/` to ensure consistency across frontend and backend.

## Complexity Tracking
*None*
