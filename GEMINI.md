# Spec-Driven Development (SDD) Framework: Gemini CLI Context

This project is a **Spec-Driven Development (SDD)** framework, also referred to as **Speckit**. It leverages Gemini AI to orchestrate a structured, artifact-driven software development lifecycle (SDLC) directly from the terminal.

## Project Overview

The core philosophy of this project is to separate **requirements** (What), **architecture** (How), and **execution** (Tasks) into distinct, AI-generated, and human-verified Markdown artifacts. This ensures consistency, testability, and high-quality implementation.

### Key Technologies
- **AI Orchestration**: Gemini CLI via custom commands in `.gemini/commands/`.
- **Automation**: Bash scripts in `.specify/scripts/bash/`.
- **Artifacts**: Structured Markdown files (`spec.md`, `plan.md`, `tasks.md`).
- **Version Control**: Git feature branches (e.g., `001-feature-name`) for isolated development.

---

## Core Workflow (Speckit Commands)

The workflow follows a strict sequence of phases, each triggered by a specific Gemini command:

1.  **Specify (`/speckit.specify`)**:
    - Converts natural language descriptions into a formal `spec.md`.
    - Automatically creates a feature branch and directory in `specs/###-feature-name/`.
    - Validates the specification against a quality checklist.
2.  **Plan (`/speckit.plan`)**:
    - Generates a technical `plan.md` based on the approved specification.
    - Defines architecture, data models, and technical constraints.
3.  **Tasks (`/speckit.tasks`)**:
    - Breaks down the plan into a granular `tasks.md` list.
    - Each task must map back to a requirement in the specification.
4.  **Analyze (`/speckit.analyze`)**:
    - Performs a cross-artifact consistency check.
    - Identifies gaps, ambiguities, and "Constitution" violations across spec, plan, and tasks.
5.  **Implement (`/speckit.implement`)**:
    - Guides the actual code changes based on the validated task list.

---

## Directory Structure

- **`.gemini/commands/`**: Contains `.toml` files defining the logic and prompts for each `speckit.*` command.
- **`.specify/scripts/bash/`**: Core automation scripts for branching, prerequisite checks, and environment setup.
  - `create-new-feature.sh`: Initializes a new feature branch and spec.
  - `check-prerequisites.sh`: Validates that required artifacts exist for the current phase.
  - `common.sh`: Shared utility functions for path resolution and JSON handling.
- **`.specify/templates/`**: Standardized Markdown templates for all SDD artifacts.
- **`specs/`**: (Auto-generated) Contains subdirectories for each feature, housing its `spec.md`, `plan.md`, and `tasks.md`.
- **`.specify/memory/`**: (Expected) Location for the `constitution.md`, which defines the project's non-negotiable engineering principles.

---

## Development Conventions

- **Branch Naming**: Feature branches **must** follow the `###-kebab-case-name` format (e.g., `005-add-login-api`).
- **Constitution Authority**: All AI-generated content must adhere to the principles defined in `.specify/memory/constitution.md`.
- **Artifact-First**: Never begin implementation without a completed `spec.md`, `plan.md`, and `tasks.md` verified by `/speckit.analyze`.
- **Minimal Implementation Leaks**: Keep implementation details (languages, frameworks) out of `spec.md`; these belong in `plan.md`.

## Building and Running

This is a framework/toolset project. To use it, ensure the Gemini CLI is configured and invoke the commands directly:

```bash
# Start a new feature
/speckit.specify "Add a user profile dashboard"

# Progress to planning (after spec is finalized)
/speckit.plan

# Check for consistency
/speckit.analyze
```

*Note: Ensure `.specify/scripts/bash/*.sh` are executable (`chmod +x`).*

## Active Technologies
- Next.js (Latest, App Router), TypeScript + mongoose (or MongoDB driver), shadcn/ui (suggested) (001-integrate-constitution-summaries)
- MongoDB (001-integrate-constitution-summaries)
- Next.js (Latest, App Router), TypeScript, Bash + pg (PostgreSQL native driver), shadcn/ui (suggested), grep, sed (001-integrate-constitution-summaries)
- PostgreSQL (Native driver `pg`), Filesystem (001-integrate-constitution-summaries)
- Next.js (Latest, App Router), TypeScript, Bash + prisma, @prisma/client, shadcn/ui (suggested), grep, sed (001-integrate-constitution-summaries)
- PostgreSQL (via Prisma), Filesystem (001-integrate-constitution-summaries)
- Next.js 16.1.6 (Latest), TypeScript + prisma, @prisma/client, tailwindcss, shadcn/ui, lucide-react (002-sync-constitution-nextjs)
- Next.js 16.1.6, TypeScript (Strict Mode) + prisma, @prisma/client, **zod**, tailwindcss, shadcn/ui (002-sync-constitution-nextjs)
- Next.js (Latest, App Router), TypeScript (Strict Mode) + prisma, @prisma/client, zod, shadcn/ui (suggested) (003-constitution-progress-analysis)

## Recent Changes
- 001-integrate-constitution-summaries: Added Next.js (Latest, App Router), TypeScript + mongoose (or MongoDB driver), shadcn/ui (suggested)

## Constitution Alignment
- **Version**: 1.3.0 (Last Amended: 2026-03-16)
