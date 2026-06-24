#!/usr/bin/env bash
# Script to extract version and dates from constitution.md

CONSTITUTION_FILE="$1"

if [[ -z "$CONSTITUTION_FILE" ]]; then
    # Fallback to default location
    REPO_ROOT=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
    CONSTITUTION_FILE="$REPO_ROOT/.specify/memory/constitution.md"
fi

if [[ ! -f "$CONSTITUTION_FILE" ]]; then
    echo "ERROR: Constitution file not found at $CONSTITUTION_FILE" >&2
    exit 1
fi

# Extract metadata using grep and sed
# Format: **Version**: 1.2.0 | **Ratified**: 2026-03-16 | **Last Amended**: 2026-03-16
VERSION=$(grep -i "\*\*Version\*\*" "$CONSTITUTION_FILE" | sed -E 's/.*Version\*\*: ([^ |]+).*/\1/')
RATIFIED=$(grep -i "\*\*Ratified\*\*" "$CONSTITUTION_FILE" | sed -E 's/.*Ratified\*\*: ([^ |]+).*/\1/')
LAST_AMENDED=$(grep -i "\*\*Last Amended\*\*" "$CONSTITUTION_FILE" | sed -E 's/.*Last Amended\*\*: ([^ |]+).*/\1/')

# Output as shell variables or JSON
if [[ "$2" == "--json" ]]; then
    printf '{"version":"%s","ratified":"%s","last_amended":"%s"}\n' "$VERSION" "$RATIFIED" "$LAST_AMENDED"
else
    echo "VERSION=\"$VERSION\""
    echo "RATIFIED=\"$RATIFIED\""
    echo "LAST_AMENDED=\"$LAST_AMENDED\""
fi
