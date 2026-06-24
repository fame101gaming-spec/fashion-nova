# Feature Specification: Constitution Progress Analysis

**Feature Branch**: `003-constitution-progress-analysis`  
**Created**: 2026-03-18  
**Status**: Draft  
**Input**: User description: "Analyze project constitution and track progress of completed and remaining work based on user request: hmari constitution ko deeply analyze kr kay check kro daikho kon sa work ho gya hay or kon sa rehta hay sb deeply analyze kro"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Generate Progress Report (Priority: P1)

As a developer or project manager, I want to generate a comprehensive report that maps the project's current state (code, specs, plans) against the Core Principles defined in the Constitution, so that I can see what is finished and what is still pending.

**Why this priority**: High. This is the core request of the user to understand the current project status relative to the "source of truth" (the constitution).

**Independent Test**: Can be tested by running an analysis command and verifying that the output contains a list of all 7 Core Principles with a status (Completed/Remaining) for each.

**Acceptance Scenarios**:

1. **Given** the `constitution.md` exists and contains 7 Core Principles, **When** the analysis is run, **Then** a report is generated showing each principle's status.
2. **Given** a principle is fully implemented (e.g., Prisma is used), **When** the analysis is run, **Then** that principle is marked as "Completed" with evidence (e.g., "Found prisma/schema.prisma").

---

### User Story 2 - Deep Technical Analysis (Priority: P2)

As a senior developer, I want the analysis to go beyond surface-level checks and look for specific technical patterns (e.g., use of `any` type, App Router structure, Zod validation) to ensure deep compliance with the constitution.

**Why this priority**: Medium. Ensures that "Completed" status actually meets the quality bar set by the constitution (Principle VII: Strict Type Safety).

**Independent Test**: Can be tested by introducing a violation (e.g., using `any` in a file) and verifying the analysis flags it as a regression or "Remaining Work".

**Acceptance Scenarios**:

1. **Given** the codebase contains `any` types, **When** analyzed against Principle VII, **Then** the report marks it as "Partially Completed" or "Incomplete" with specific file references.
2. **Given** the `app/` directory uses App Router, **When** analyzed against Principle III, **Then** it is marked as "Completed".

---

### User Story 3 - Identify Gaps in Specifications (Priority: P3)

As a project manager, I want to know which constitutional requirements are not yet covered by any feature specification (`spec.md` in `specs/`), so that I can plan future features.

**Why this priority**: Low but useful for long-term planning.

**Independent Test**: Can be tested by checking if a requirement (like "Dynamic Evaluation Impact") is mentioned in any existing spec and reporting if it's missing.

**Acceptance Scenarios**:

1. **Given** "Manual Financial Governance" is in the constitution but not in any spec, **When** analyzed, **Then** it is listed as "Not yet specified".

---

### Edge Cases

- **Missing Constitution**: If `.specify/memory/constitution.md` is missing, the tool should report an error and provide instructions to create it.
- **Empty Codebase**: If run on a fresh project, all principles should be marked as "Remaining" with no errors.
- **Conflicting Artifacts**: If a `plan.md` says one thing but the code does another, the analysis should flag the discrepancy.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST parse `.specify/memory/constitution.md` to extract "Core Principles".
- **FR-002**: The system MUST scan the `specs/` directory to identify which features are addressing which principles.
- **FR-003**: The system MUST scan the `app/`, `lib/`, and `prisma/` directories for technical evidence of compliance (e.g., `.tsx` files, `schema.prisma`, `zod` imports).
- **FR-004**: The system MUST specifically check for "Any" type usage to validate Principle VII (Strict Type Safety).
- **FR-005**: The system MUST produce a Markdown report at `specs/003-constitution-progress-analysis/report.md` (or similar) summarizing the status.
- **FR-006**: The system MUST provide an "Actionable Remaining Work" list derived from the analysis.

### Key Entities

- **Principle**: A core rule or constraint from the constitution (e.g., "Admin Supremacy").
- **Evidence**: A file path, code snippet, or artifact (spec/plan) that proves a principle is being followed or implemented.
- **Status**: The current state of a principle (Completed, In Progress, Remaining, or Violated).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of Core Principles from the constitution are explicitly addressed in the report.
- **SC-002**: The report identifies at least 3 specific "Remaining" tasks based on current gaps.
- **SC-003**: The analysis completes in under 30 seconds for the current codebase size.
- **SC-004**: The report is formatted in clean Markdown for easy reading in the terminal or browser.
