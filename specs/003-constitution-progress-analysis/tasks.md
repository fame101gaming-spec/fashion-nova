# Tasks: Constitution Progress Analysis

**Input**: Design documents from `/specs/003-constitution-progress-analysis/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Initialize report file structure in `specs/003-constitution-progress-analysis/report.md`
- [x] T002 Create a base shell script for analysis at `.specify/scripts/bash/analyze-constitution.sh`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure for parsing and scanning

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Implement principle extractor logic to parse `.specify/memory/constitution.md`
- [x] T004 Implement basic project-wide scanner for Prisma and Next.js markers
- [x] T005 Setup report generation helper to append findings to `specs/003-constitution-progress-analysis/report.md`

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Generate Progress Report (Priority: P1) 🎯 MVP

**Goal**: Generate a report mapping current state against Core Principles

**Independent Test**: Run the analysis and verify `report.md` contains all 7 principles with a status.

### Implementation for User Story 1

- [x] T006 [US1] Extract all 7 Core Principles from `.specify/memory/constitution.md`
- [x] T007 [US1] Map Principles to high-level project artifacts (e.g., `prisma/schema.prisma` for Principle VI)
- [x] T008 [US1] Generate the "Summary Status Table" in `specs/003-constitution-progress-analysis/report.md`
- [x] T009 [US1] Document "Completed" vs "Remaining" status for each principle based on basic file presence

**Checkpoint**: MVP report generated with basic principle tracking.

---

## Phase 4: User Story 2 - Deep Technical Analysis (Priority: P2)

**Goal**: Technical compliance check (any types, Zod, App Router)

**Independent Test**: Verify the report flags `any` usage and confirms Zod validation presence.

### Implementation for User Story 2

- [x] T010 [P] [US2] Scan `app/` and `lib/` for explicit `: any` or `as any` type usage
- [x] T011 [P] [US2] Verify `zod` import and usage in `lib/validations/index.ts` and `lib/env.ts`
- [x] T012 [US2] Check `app/` directory structure for App Router compliance (Principle III)
- [x] T013 [US2] Update `specs/003-constitution-progress-analysis/report.md` with detailed technical evidence and violations

**Checkpoint**: Deep technical analysis integrated into the report.

---

## Phase 5: User Story 3 - Identify Gaps in Specifications (Priority: P3)

**Goal**: Identify which principles lack a corresponding specification

**Independent Test**: Verify the report lists principles not mentioned in any `spec.md`.

### Implementation for User Story 3

- [x] T014 [US3] Map all principles to existing `spec.md` files in the `specs/` directory
- [x] T015 [US3] Identify principles that are not addressed by any current feature specification
- [x] T016 [US3] Generate "Actionable Remaining Work" section in `specs/003-constitution-progress-analysis/report.md` for missing specs

**Checkpoint**: Gap analysis complete and documented.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T017 [P] Clean up Markdown formatting and table alignment in `specs/003-constitution-progress-analysis/report.md`
- [x] T018 [P] Ensure all file paths in the report are absolute or project-root relative
- [x] T019 Final verification of the report against all success criteria in `spec.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Can start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 completion.
- **User Stories (Phase 3+)**: Depend on Phase 2. US1 is the MVP.
- **Polish (Final Phase)**: Depends on all stories.

### User Story Dependencies

- **User Story 1**: No dependencies on other stories.
- **User Story 2**: Can run in parallel with US1 once Phase 2 is complete.
- **User Story 3**: Depends on US1 (requires the list of principles).

### Parallel Opportunities

- T010 and T011 can run in parallel.
- T017 and T018 can run in parallel.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Setup and Foundational phases.
2. Complete User Story 1 implementation.
3. Validate that a basic progress report is generated.

### Incremental Delivery

1. Foundation ready.
2. MVP Report (US1) → Shows what we think we've done.
3. Deep Analysis (US2) → Proves if we actually did it correctly (e.g., no `any`).
4. Gap Analysis (US3) → Shows what we haven't even planned yet.
