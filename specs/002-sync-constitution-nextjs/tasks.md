# Tasks: Constitution Alignment and Next.js Modernization

**Input**: Design documents from `/specs/002-sync-constitution-nextjs/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Next.js Fullstack**: `app/` (routes), `components/`, `lib/` (logic), `prisma/` (DB)
- **Tests**: `__tests__/` or `tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Initialize Next.js 16.1.6 project using `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --turbopack`
- [X] T002 [P] Configure strict type checking and no-any rules in `tsconfig.json`
- [X] T003 [P] Install primary dependencies: `prisma`, `@prisma/client`, `zod`, `lucide-react`, `clsx`, `tailwind-merge`
- [X] T004 Setup project ignore files in `.gitignore`, `.dockerignore`, and `.prettierignore`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Initialize Prisma with PostgreSQL datasource in `prisma/schema.prisma`
- [X] T006 Define `User`, `Product`, `Transaction`, and `AuditLog` models in `prisma/schema.prisma`
- [X] T007 Create Prisma client singleton with logging in `lib/prisma.ts`
- [X] T008 [P] Implement Zod validation schemas for all entities in `lib/validations/index.ts`
- [X] T009 [P] Create RBAC middleware to protect admin routes in `middleware.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Core Platform Setup (Priority: P1) 🎯 MVP

**Goal**: Establish the basic application shell and environment verification

**Independent Test**: Application starts on Next.js 16.1.6 and environment variables are validated

- [X] T010 [US1] Create root layout with metadata and global styles in `app/layout.tsx`
- [X] T011 [US1] Implement base Admin and Dashboard landing pages in `app/admin/page.tsx` and `app/dashboard/page.tsx`
- [X] T012 [US1] Setup environment variable validation service using Zod in `lib/env.ts`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Admin Product Control (Priority: P1)

**Goal**: Enable Admin to manage products with signed evaluation values

**Independent Test**: Admin can create a product with a negative evaluation value (-100) and see it reflected in the list

- [X] T013 [US2] Create Product management table and view in `app/admin/products/page.tsx`
- [X] T014 [US2] Implement `updateProduct` Server Action with Audit logging in `lib/actions/product.ts`
- [X] T015 [US2] Create type-safe Add/Edit Product form using React Hook Form and Zod in `components/admin/ProductForm.tsx`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Manual User Activation (Priority: P2)

**Goal**: Admin manually activates user accounts and manages levels

**Independent Test**: Register a user and verify Admin can toggle their status to "Active"

- [X] T016 [US3] Create User management dashboard in `app/admin/users/page.tsx`
- [X] T017 [US3] Implement `activateUser` and `adjustBalance` Server Actions in `lib/actions/user.ts`
- [X] T018 [US3] Create User status and level management components in `components/admin/UserControl.tsx`

---

## Phase 6: User Story 4 - Dynamic Evaluation Execution (Priority: P2)

**Goal**: Users perform evaluations that impact their balance in real-time

**Independent Test**: Active user evaluates a product and their balance updates immediately

- [X] T019 [US4] Create Available Products gallery for users in `app/dashboard/products/page.tsx`
- [X] T020 [US4] Implement `evaluateProduct` atomic Server Action in `lib/actions/evaluation.ts`
- [X] T021 [US4] Create Evaluation execution button with real-time feedback in `components/dashboard/EvaluationButton.tsx`

**Checkpoint**: All user stories should now be independently functional

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Final refinements and verification

- [X] T022 [P] Implement global error boundary and toast notification system in `components/providers/ToastProvider.tsx`
- [X] T023 [P] Add skeleton loading states for all data-fetching components
- [X] T024 Perform final audit of constitution alignment (No 'any', Admin overrides verified)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Phase 2 completion
- **Polish (Phase N)**: Depends on all desired user stories being complete

### Parallel Opportunities

- T002 and T003 can run in parallel during Setup.
- T008 and T009 can run in parallel during Foundation.
- Once Phase 2 is complete, US1, US2, US3, and US4 implementation can theoretically proceed in parallel if routes/components are isolated.

---

## Implementation Strategy

### MVP First (User Story 1 & 2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3 & 4 (Setup + Product Control)
4. **STOP and VALIDATE**: Verify Admin can manage products before proceeding to User features.

### Incremental Delivery

1. Foundation ready
2. Add User Story 1 & 2 -> Admin MVP
3. Add User Story 3 -> User Management MVP
4. Add User Story 4 -> Full Loop MVP (Evaluation engine)
