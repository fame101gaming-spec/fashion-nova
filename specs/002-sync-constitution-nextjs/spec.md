# Feature Specification: Constitution Alignment and Next.js Modernization

**Feature Branch**: `002-sync-constitution-nextjs`  
**Created**: 2026-03-16  
**Status**: Draft  
**Input**: User description: "use my constitution check remaining work and also use nextjs latest version and latest folder structure as well for nextjs use nextjs documentation for nextjs Latest Version 16.1.6"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Core Platform Setup (Priority: P1)

As an Admin, I want the project to be initialized with the latest Next.js 16.1.6 folder structure and the PostgreSQL/Prisma stack so that I can start managing the platform according to the constitution.

**Why this priority**: Foundational setup is required before any functional modules can be implemented.

**Independent Test**: Verify that the project runs on Next.js 16.1.6 (or the latest available stable version) and can connect to the PostgreSQL database via Prisma.

**Acceptance Scenarios**:

1. **Given** a fresh Next.js initialization, **When** I run `npm run dev`, **Then** the application starts successfully using the App Router.
2. **Given** a Prisma schema, **When** I run `npx prisma db push`, **Then** the tables for Products and Users are created in PostgreSQL.

---

### User Story 2 - Admin Product Control (Priority: P1)

As an Admin, I want to add and edit products with manual evaluation values (positive or negative) so that I can control user earnings and deductions.

**Why this priority**: Product management and manual evaluation values are core principles of the constitution.

**Independent Test**: Create a product with a +50 evaluation value and another with -100, then verify they are stored correctly.

**Acceptance Scenarios**:

1. **Given** I am on the Admin dashboard, **When** I add a product with "Evaluation Value" = -100, **Then** the product is saved with the negative value.
2. **Given** a product exists, **When** I set its status to "Inactive", **Then** it is no longer visible to customers.

---

### User Story 3 - Manual User Activation (Priority: P2)

As an Admin, I want to manually activate user accounts after verifying their activation fee so that I can maintain control over the member base.

**Why this priority**: Required by Constitution Principle IV.

**Independent Test**: Register a new user and verify they cannot perform evaluations until an Admin manually activates their account.

**Acceptance Scenarios**:

1. **Given** a new user account, **When** the account is "Inactive", **Then** the user sees an "Activation Required" message.
2. **Given** an inactive user, **When** I click "Activate" in the Admin panel, **Then** the user's status changes to "Active".

---

### User Story 4 - Dynamic Evaluation Execution (Priority: P2)

As a User, I want to evaluate active products and see my balance update in real-time based on the Admin-set evaluation value.

**Why this priority**: Implements the primary business logic of the platform (Constitution Principle II).

**Independent Test**: Evaluate a product with a +10 value and verify the user balance increases by exactly 10.

**Acceptance Scenarios**:

1. **Given** I am an active user, **When** I evaluate a product with a +50 value, **Then** my balance increases by 50.
2. **Given** I am an active user, **When** I evaluate a product with a -30 value, **Then** my balance decreases by 30.

## Edge Cases

- **Insufficient Balance**: What happens when a user evaluates a negative-value product but has zero balance? (Assumption: Balance goes negative or evaluation is blocked).
- **Product Status Change**: What happens if an Admin deactivates a product while a user is in the middle of evaluating it?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST use Next.js 16.1.6 installed via `npx create-next-app@latest`.
- **FR-002**: System MUST implement Product Management (Add/Edit/Delete/Status) with signed Evaluation Values.
- **FR-003**: System MUST implement Member Management with manual Activation/Deactivation.
- **FR-004**: System MUST implement a manual Debit/Credit system for balance adjustments.
- **FR-005**: All actions affecting balances or product status MUST be logged in an Audit Log.

### Key Entities

- **Product**: ID, Name, Price, Stock, EvaluationValue (signed), Status (Active/Inactive).
- **User**: ID, Username, Balance, Status (Active/Inactive), MembershipLevel.
- **Transaction**: ID, UserID, Type (Evaluation, Debit, Credit), Amount, Remark, Timestamp.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Admin can update a product's evaluation value in under 2 seconds.
- **SC-002**: User balance updates are reflected in the UI within 500ms of evaluation.
- **SC-003**: 100% of debit/credit operations have an associated Admin remark.
- **SC-004**: System successfully runs on the latest Next.js folder structure (App Router, `app/` directory).
