<!--
Sync Impact Report:
- Version change: 1.2.0 → 1.3.0
- List of modified principles:
    - III. Unified Next.js Stack (App Router): Clarified TypeScript usage.
    - VII. Strict Type Safety (NEW): Added mandatory rule against 'any' type and requirement for runtime validation.
- Added sections: N/A
- Removed sections: N/A
- Templates requiring updates:
    - .specify/templates/plan-template.md (✅ updated)
- Follow-up TODOs: 
    - TODO(RATIFICATION_DATE): Confirm official adoption date with stakeholders.
-->

# Product Evaluation & Admin Control Platform Constitution

## Core Principles

### I. Admin Supremacy (Manual Control)
Admin MUST have full manual override capability for all critical system variables. This includes the ability to manually set product evaluation values (positive or negative), activate/deactivate user accounts, and directly adjust wallet balances (debit/credit). No automated system should override an explicit Admin-set value.

### II. Dynamic Evaluation Impact
Product evaluation is the primary engine for user earnings and deductions. The system MUST fetch the current Admin-set evaluation value at the moment of user interaction. Positive values MUST result in account credits/commissions, while negative values MUST result in account deductions/penalties.

### III. Unified Next.js Stack (App Router)
The entire platform MUST be built using the latest version of Next.js (App Router) for both frontend and backend functionality. This ensures a unified codebase, server-side rendering for performance, and seamless API integration. Use `npx create-next-app@latest` for initialization. The database MUST be PostgreSQL, using **Prisma ORM** for type-safe database access and migrations.

### IV. Manual Financial Governance
Account activation and balance adjustments are governed by a manual Debit/Credit system. Account activation MUST be triggerable manually by the Admin (e.g., after verifying an Activation Fee). All financial movements MUST be recorded with a transaction type, amount, and remark.

### V. Role-Based Access & Audit
The system MUST enforce strict role-based access control (RBAC) between Admin and User roles. Every sensitive action, especially Admin overrides and user evaluations, MUST be logged for audit purposes to ensure transparency and security.

### VI. PostgreSQL (Prisma)
Prisma MUST be used for all database interactions to ensure type-safe queries and automated schema migrations. Raw SQL should be avoided unless absolutely necessary for performance-critical operations.

### VII. Strict Type Safety
TypeScript MUST be used across the entire stack. Use of the `any` type is STRICTLY PROHIBITED. All interfaces, function signatures, and API responses MUST be explicitly typed. Use **Zod** for runtime schema validation of all external data (API payloads, environment variables).

## Functional Specification Overview

### Module Constraints
- **Product Management**: MUST support Name, Price, Stock, Evaluation Value (signed numeric), and Status. Inactive products MUST NOT be visible to customers.
- **Member Management**: MUST track Balance, Membership Level, and Withdrawal limits. Manual activation is mandatory.
- **Evaluation System**: MUST apply signed evaluation values to user balances in real-time.

## Development Workflow

### Tech Stack Implementation
- **Frontend/Backend**: Next.js (Latest)
- **Database**: PostgreSQL (Managed via Prisma ORM)
- **Validation**: Zod
- **Deployment**: Must support environment variable configuration for security.

## Governance
This constitution supersedes all other development practices for the Product Evaluation & Admin Control Platform. Any deviation from these principles requires a formal amendment. All implementation plans and task lists MUST be verified against these principles.

**Version**: 1.3.0 | **Ratified**: TODO(RATIFICATION_DATE) | **Last Amended**: 2026-03-16
