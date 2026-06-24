# Data Model: Constitution and Summaries (Prisma Update)

## Prisma Schema Models

### model ConstitutionMetadata
- `id` (String, @id, @default(uuid()))
- `version` (String)
- `ratifiedDate` (DateTime)
- `lastAmendedDate` (DateTime)
- `createdAt` (DateTime, @default(now()))

### model AlignmentReport
- `id` (String, @id, @default(uuid()))
- `featureName` (String)
- `status` (Boolean)
- `createdAt` (DateTime, @default(now()))
- `violations` (Violation[])

### model Violation
- `id` (String, @id, @default(uuid()))
- `reportId` (String)
- `report` (AlignmentReport, @relation(fields: [reportId], references: [id]))
- `principleName` (String)
- `severity` (String)
- `rationale` (String)

## File System Entities (Source of Truth)

### Constitution Artifact
- **Path**: `.specify/memory/constitution.md`
- **Fields** (extracted via regex):
  - `Version`
  - `RatifiedDate`
  - `LastAmendedDate`
  - `Principles`
