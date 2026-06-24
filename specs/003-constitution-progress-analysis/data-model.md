# Data Model: Constitution Progress Analysis

## Entities

### 1. Principle (Internal)
- **ID**: Short name/number (e.g., "I", "II", "VII").
- **Title**: Full name from constitution (e.g., "Admin Supremacy").
- **Description**: Summary text from constitution.
- **Status**: Computed field (Completed | In Progress | Remaining | Violated).

### 2. Compliance Evidence (Internal)
- **Type**: (File | Spec | Code Snippet).
- **Path**: Absolute or relative path to file/artifact.
- **Reference**: Principle ID it supports.
- **Description**: Why this file supports the principle.

### 3. Progress Report (Output)
- **Date**: Analysis timestamp.
- **Version**: Constitution version analyzed.
- **Summary Table**: Principle ID | Status | Key Evidence.
- **Detailed Findings**: Per-principle breakdown of evidence and gaps.
- **Remaining Work**: List of actionable tasks.

## Relationships

- A **Principle** can have multiple pieces of **Compliance Evidence**.
- A **Progress Report** contains multiple **Principles** and their associated **Evidence**.
- **Specs** are mapped to **Principles** to determine "In Progress" vs "Remaining" status.
