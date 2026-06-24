# Feature Specification: Integrate Constitution and Summaries

**Feature Branch**: `001-integrate-constitution-summaries`  
**Created**: 2026-03-16  
**Status**: Draft  
**Input**: User description: "use constitution for our project and summaries as well"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - AI Alignment with Constitution (Priority: P1)

As a Developer, I want AI agents to reference the constitution when generating summaries (like GEMINI.md) so that the project documentation remains strictly aligned with our core engineering and governance principles.

**Why this priority**: Core alignment is fundamental to the Spec-Driven Development (SDD) process. Ensuring the AI "knows" and "respects" the constitution prevents drift.

**Independent Test**: Generate a project summary and verify it contains a section explicitly referencing current constitution principles.

**Acceptance Scenarios**:

1. **Given** a valid constitution exists in `.specify/memory/constitution.md`, **When** `/speckit.analyze` or a summary tool is run, **Then** the output MUST include a "Constitution Alignment" verification section.
2. **Given** a change that violates a "MUST" principle, **When** the AI analyzes the plan, **Then** it MUST flag the violation as CRITICAL in the summary.

---

### User Story 2 - Automated Constitution Summaries (Priority: P2)

As an Admin, I want the project's high-level summaries (GEMINI.md) to automatically include the latest version and key principles from the constitution so that I don't have to manually keep them in sync.

**Why this priority**: Reduces manual maintenance overhead and ensures "Single Source of Truth" (SSOT) for principles.

**Independent Test**: Update the constitution version and verify that the next generated GEMINI.md reflects the new version.

**Acceptance Scenarios**:

1. **Given** a version update in the constitution, **When** a summary is generated, **Then** the summary MUST report the updated version number.

---

### User Story 3 - Compliance Reporting (Priority: P3)

As a Stakeholder, I want to see a summary of how the current feature or project state complies with each constitution principle.

**Why this priority**: Provides transparency and confidence in the development process for non-technical stakeholders.

**Independent Test**: Check the "Constitution Alignment" section for a checklist showing pass/fail for each principle.

**Acceptance Scenarios**:

1. **Given** a feature plan, **When** `/speckit.analyze` is run, **Then** it MUST provide a table mapping the plan's components to the constitution's principles.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST include a "Constitution Alignment" section in all generated project overviews (e.g., GEMINI.md).
- **FR-002**: System MUST pull the `Version`, `Ratified`, and `Last Amended` dates directly from `.specify/memory/constitution.md`.
- **FR-003**: AI agents MUST verify every proposed implementation plan against the "MUST" principles defined in the constitution.
- **FR-004**: Summaries MUST explicitly list which principles were validated during the generation process.
- **FR-005**: Any violation of a "MUST" principle MUST be highlighted as a CRITICAL risk in any generated summary or analysis report.

### Key Entities

- **Constitution Artifact**: The source of truth located at `.specify/memory/constitution.md`.
- **Project Summary (GEMINI.md)**: The output artifact that reflects the current project state and compliance.
- **Alignment Report**: A transient or embedded data structure mapping requirements/plans to principles.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of generated project summaries contain an explicit reference to the current constitution version.
- **SC-002**: 0% "MUST" principle violations go unflagged in automated analysis reports.
- **SC-003**: Documentation sync (Constitution -> GEMINI.md) occurs with zero manual editing of the GEMINI.md file's principle section.
