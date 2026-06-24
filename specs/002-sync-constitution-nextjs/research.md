# Research: Next.js 16.1.6 Modernization (Type Safe Update)

## Decision: Next.js Version and Core Features
**Decision**: Use Next.js 16.1.6 with Turbopack (default) and React Compiler (stable).
**Rationale**: Explicit user requirement for 16.1.6.

## Decision: Strict Type Safety
**Decision**: Enable `strict` mode in `tsconfig.json`. Use **Zod** for all external data validation.
**Rationale**: User explicitly requested strict type safety and the absolute avoidance of the `any` type. Zod provides the necessary runtime validation to ensure data matches TypeScript interfaces.
**Enforcement**:
- CI linting should check for `@ts-ignore` and `any`.
- All API routes and Server Actions MUST use `.parse()` or `.safeParse()` on inputs.

## Decision: Project Structure
**Decision**: Use the standard Next.js App Router structure with `app/` directory. Aligned with Next.js 16 conventions.

## Decision: Data Mutation Pattern
**Decision**: Use Server Actions with Zod validation.
**Rationale**: Simplest way to ensure end-to-end type safety from the UI to the database.
