# Quickstart: Constitution Progress Analysis

## Prerequisites
- Ensure `.specify/memory/constitution.md` exists and follows the core principles format.
- All feature specifications should be in `specs/`.

## Running the Analysis
Currently, the analysis is performed by an AI agent (Gemini) using the `/speckit.analyze` or `/speckit.implement` workflows.

To run a manual check:
1.  **Check Constitution**: `cat .specify/memory/constitution.md | grep "###"` to see principles.
2.  **Scan for "any" type violations**: `grep -r ": any" . --include="*.ts*"` or `grep -r "as any" . --include="*.ts*"`.
3.  **Verify Prisma usage**: `ls prisma/schema.prisma`.
4.  **Verify App Router**: `ls app/layout.tsx`.

## Output Location
The analysis report will be generated at:
`specs/003-constitution-progress-analysis/report.md` (once implemented).
