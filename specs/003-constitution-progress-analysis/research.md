# Research: Constitution Progress Analysis

## Unknowns & Research Tasks

### 1. Parsing `constitution.md`
- **Decision**: Use Markdown section parsing (headings) and lists to extract principles.
- **Rationale**: The constitution follows a strict heading structure (e.g., `### I. Admin Supremacy`). Regex can reliably extract these.
- **Alternatives considered**: Full AST parsing (e.g., `unified` + `remark`), but regex is simpler and sufficient for this specific project.

### 2. Scanning `specs/` for Principles
- **Decision**: Look for principle names or numbers (e.g., "Principle I") in `spec.md` files.
- **Rationale**: Features addressing principles should explicitly reference them in their requirements or success criteria.
- **Alternatives considered**: Automatic semantic mapping (too complex/unreliable).

### 3. Technical Evidence of Compliance
- **Decision**: Use file system checks and `grep` for specific markers.
- **Markers identified**:
  - **Principle III (Next.js)**: Check `app/` directory and `next.config.ts`.
  - **Principle VI (Prisma)**: Check `prisma/schema.prisma` and `lib/prisma.ts`.
  - **Principle VII (Strict Type Safety)**: Check `tsconfig.json` for `strict: true` and search for `: any`, `as any`.
  - **Principle VII (Zod)**: Search for `import { z } from 'zod'`.

### 4. Detecting "any" Type Usage
- **Decision**: Use `grep -r ": any"` and `grep -r "as any"`.
- **Rationale**: Simple and effective for identifying explicit violations of Principle VII.
- **Alternatives considered**: `tsc --noEmit` and parsing errors, but `grep` is faster and more direct for this report.

## Best Practices

- **Report Formatting**: Use a summary table followed by detailed sections for each principle.
- **Evidence Documentation**: Always provide file paths and line numbers (if possible) for compliance markers or violations.
- **Actionable Output**: Clearly list "Remaining Work" as a prioritized list.
