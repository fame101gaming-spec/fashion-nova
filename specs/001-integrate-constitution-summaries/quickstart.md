# Quickstart: Constitution-Aligned Summaries

## Overview
This feature ensures every project summary (GEMINI.md) and analysis report includes a "Constitution Alignment" section to guarantee compliance with core principles.

## Usage

### 1. Update the Constitution
Ensure `.specify/memory/constitution.md` contains the latest version and principles.

```markdown
# Product Evaluation Platform Constitution
...
**Version**: 1.0.0 | **Ratified**: 2026-03-16 | **Last Amended**: 2026-03-16
```

### 2. Generate Summaries
Run the standard analysis or summary tools. The AI agent will now:
1. Parse the version and dates.
2. List the active principles in the summary.
3. Validate current feature design against "MUST" principles.

### 3. Verify Compliance
Check the `GEMINI.md` or analysis report for the "Constitution Alignment" section:

```markdown
## Constitution Alignment
- **Version**: 1.0.0 (Ratified: 2026-03-16)
- **Status**: ✅ Compliant
- **Validated Principles**:
  - [x] Admin Supremacy
  - [x] Dynamic Evaluation
  - [x] Unified Next.js Stack
```
