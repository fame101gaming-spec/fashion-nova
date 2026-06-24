# Research: Constitution Integration (Prisma Update)

## Decision: Metadata Extraction Strategy
**Decision**: Use `grep` and `sed` in Bash scripts to extract version and date metadata from `.specify/memory/constitution.md`.
**Rationale**: Bash-based parsing remains the fastest, dependency-free method for extracting simple strings from Markdown files in this environment.

## Decision: Implementation Logic
**Decision**: Update the `.gemini/commands/speckit.analyze.toml` to include a "Constitution Alignment" block.
**Rationale**: Analysis phase validation ensures compliance before implementation.

## Decision: Database Choice & ORM
**Decision**: Use PostgreSQL with **Prisma ORM**.
**Rationale**: User directive to adopt a market-standard ORM. Prisma provides excellent type safety, automated migrations, and is widely adopted in the Next.js ecosystem.

## Decision: Prisma Schema Management
**Decision**: Define the `ConstitutionMetadata` and `AlignmentReport` models in `prisma/schema.prisma`.
**Rationale**: Prisma centralizes the data model and provides a single source of truth for the database structure.
