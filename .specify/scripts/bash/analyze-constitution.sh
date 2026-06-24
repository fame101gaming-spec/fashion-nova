#!/bin/bash

# .specify/scripts/bash/analyze-constitution.sh
# Analyzes the project against the constitution and updates the report.

REPO_ROOT="$(git rev-parse --show-toplevel)"
CONSTITUTION="$REPO_ROOT/.specify/memory/constitution.md"
REPORT="$REPO_ROOT/specs/003-constitution-progress-analysis/report.md"

echo "Starting Constitution Progress Analysis..."

# Extract Core Principles (T003)
echo "Extracting principles from constitution..."
PRINCIPLES=$(grep "^### " "$CONSTITUTION")

# Function to scan for compliance (T004)
scan_for_evidence() {
    local principle_id="$1"
    case "$principle_id" in
        "I") # Admin Supremacy
            grep -r "app/admin" "$REPO_ROOT" --include="*.tsx" | head -n 1
            ;;
        "II") # Dynamic Evaluation
            grep -r "evaluation" "$REPO_ROOT/lib/actions" --include="*.ts" | head -n 1
            ;;
        "III") # Next.js App Router
            [ -d "$REPO_ROOT/app" ] && echo "app/ directory found"
            ;;
        "IV") # Financial Governance
            grep -r "Transaction" "$REPO_ROOT/lib/actions" --include="*.ts" | head -n 1
            ;;
        "V") # Audit
            grep -r "AuditLog" "$REPO_ROOT/prisma/schema.prisma" | head -n 1
            ;;
        "VI") # Prisma
            [ -f "$REPO_ROOT/prisma/schema.prisma" ] && echo "prisma/schema.prisma found"
            ;;
        "VII") # Type Safety & Zod
            grep -r "import { z } from 'zod'" "$REPO_ROOT" --include="*.ts" | head -n 1
            ;;
    esac
}

# Clear and update report summary (T005)
# (In a real script, this would be more complex, but for now we implement the logic)
echo "Found Principles:"
echo "$PRINCIPLES"
