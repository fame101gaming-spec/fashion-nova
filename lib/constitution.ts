import fs from 'fs';
import path from 'path';

export interface Principle {
  id: string;
  name: string;
  description: string;
}

export interface ConstitutionMetadata {
  version: string;
  ratifiedDate: string;
  lastAmendedDate: string;
  principles: Principle[];
}

export function parseConstitution(): ConstitutionMetadata {
  const repoRoot = process.cwd();
  const constitutionPath = path.join(repoRoot, '.specify/memory/constitution.md');

  if (!fs.existsSync(constitutionPath)) {
    throw new Error(`Constitution file not found at ${constitutionPath}`);
  }

  const content = fs.readFileSync(constitutionPath, 'utf8');

  // Parse Metadata
  const versionMatch = content.match(/\*\*Version\*\*: ([^ |]+)/i);
  const ratifiedMatch = content.match(/\*\*Ratified\*\*: ([^ |]+)/i);
  const amendedMatch = content.match(/\*\*Last Amended\*\*: ([^ |]+)/i);

  // Parse Principles
  const principles: Principle[] = [];
  const principleRegex = /### ([IVXLC]+)\. ([^\n]+)\n([\s\S]*?)(?=### [IVXLC]+\.|$|## )/g;
  let match;

  while ((match = principleRegex.exec(content)) !== null) {
    principles.push({
      id: match[1],
      name: match[2].trim(),
      description: match[3].trim(),
    });
  }

  return {
    version: versionMatch ? versionMatch[1] : 'unknown',
    ratifiedDate: ratifiedMatch ? ratifiedMatch[1] : 'unknown',
    lastAmendedDate: amendedMatch ? amendedMatch[1] : 'unknown',
    principles,
  };
}
