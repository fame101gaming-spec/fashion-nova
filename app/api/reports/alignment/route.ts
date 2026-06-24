import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

interface ViolationInput {
  principleName: string;
  severity: string;
  rationale: string;
}

export async function GET() {
  try {
    const reports = await prisma.alignmentReport.findMany({
      include: {
        violations: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return NextResponse.json(reports);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { featureName, status, violations } = body;

    const report = await prisma.alignmentReport.create({
      data: {
        featureName,
        status,
        violations: {
          create: violations.map((v: ViolationInput) => ({
            principleName: v.principleName,
            severity: v.severity,
            rationale: v.rationale,
          })),
        },
      },
      include: {
        violations: true,
      },
    });

    return NextResponse.json(report);
  } catch {
    return NextResponse.json({ error: 'Failed to create report' }, { status: 500 });
  }
}
