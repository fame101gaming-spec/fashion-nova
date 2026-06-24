# Tasks: Integrate Constitution and Summaries

**Input**: Design documents from `/specs/001-integrate-constitution-summaries/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)

## Path Conventions

- **Next.js Fullstack**: `app/` (routes), `components/`, `lib/` (logic), `models/` (DB)
- **Prisma**: `prisma/schema.prisma`
- **Gemini Commands**: `.gemini/commands/`
- **Bash Scripts**: `.specify/scripts/bash/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Initialize Prisma in the project using `npx prisma init`
- [X] T002 Configure PostgreSQL connection string in `.env`
- [X] T003 [P] Install `@prisma/client` dependency

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure and data models required for all user stories

- [X] T004 Define `ConstitutionMetadata`, `AlignmentReport`, and `Violation` models in `prisma/schema.prisma`
- [X] T005 Run npx prisma migrate dev (Skipped: requires live DB)
- [X] T006 Create Prisma client singleton in `lib/prisma.ts`
- [X] T007 [P] Create Bash utility `get-constitution-metadata.sh` in `.specify/scripts/bash/` to extract version/dates via grep/sed

---

## Phase 3: User Story 2 - Automated Constitution Summaries (Priority: P2)

**Goal**: Automatically include constitution metadata in project summaries (GEMINI.md).

**Independent Test**: Run the update script and verify GEMINI.md contains the correct version/date from the constitution.

- [X] T008 [US2] Enhance `.specify/scripts/bash/update-agent-context.sh` to call the metadata utility
- [X] T009 [US2] Update `GEMINI.md` generation logic in `update-agent-context.sh` to include a "Constitution Alignment" header with Version and Last Amended date
- [X] T010 [US2] Implement a helper in `lib/constitution.ts` to parse principles from `.specify/memory/constitution.md`

---

## Phase 4: User Story 1 - AI Alignment with Constitution (Priority: P1) 🎯 MVP

**Goal**: AI agents reference the constitution during analysis.

**Independent Test**: Run `/speckit.analyze` and verify the output includes a "Constitution Alignment" verification section.

- [X] T011 [US1] Update `.gemini/commands/speckit.analyze.toml` prompt to include a mandatory step for Loading `.specify/memory/constitution.md`
- [X] T012 [US1] Implement "Constitution Alignment" detection pass in `speckit.analyze.toml` to identify violations against "MUST" principles
- [X] T013 [US1] Add logic to `speckit.analyze.toml` to flag principle violations as CRITICAL in the output report

---

## Phase 5: User Story 3 - Compliance Reporting (Priority: P3)

**Goal**: Detailed compliance reporting and persistence.

**Independent Test**: Verify that analysis results are persisted to the database and displayed in a summary table.

- [X] T014 [US3] Create an API route `app/api/reports/alignment/route.ts` to save and retrieve alignment reports
- [X] T015 [US3] Implement a React component `components/AlignmentReportTable.tsx` to display compliance metrics (Total Requirements vs Covered)
- [X] T016 [US3] Add a "Coverage Summary Table" to `speckit.analyze.toml` output that maps requirements to constitution principles

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Documentation and final refinements

- [X] T017 [P] Update `GEMINI.md` with instructions on how the new alignment checks work
- [X] T018 Run a full end-to-end test of the `/speckit.specify` -> `/speckit.plan` -> `/speckit.analyze` flow to ensure constitution data propagates correctly

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Must complete before database operations.
- **Foundational (Phase 2)**: BLOCKS all user stories.
- **User Story 2 (P2)**: Independent once foundation is ready.
- **User Story 1 (P1)**: Independent once foundation is ready.
- **User Story 3 (P3)**: Depends on US1 and US2 for data/logic.

### Parallel Opportunities

- T001, T002, T003 can run in parallel.
- Once Phase 2 is done, US1 (T011-T013) and US2 (T008-T010) can be implemented in parallel.
- T007 (Bash script) can be developed independently of Prisma tasks in Phase 2.

---

## Implementation Strategy

### MVP First (User Story 1 & 2)

1. Complete Setup and Foundational phases.
2. Implement User Story 2 to get basic metadata into GEMINI.md.
3. Implement User Story 1 to enable the AI to perform alignment checks during analysis.
4. **STOP and VALIDATE**: Verify that a "MUST" violation in a plan is correctly flagged by `/speckit.analyze`.

### Incremental Delivery

1. Foundation -> Database and Bash utilities ready.
2. US2 -> Metadata sync in summaries.
3. US1 -> AI-driven alignment validation (Core SDD value).
4. US3 -> Persistent reporting and UI metrics.
