import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { payrollRuns, payrollItems, employees, companyUsers } from '@/schemas/db';
import { verifyToken, parseAmount } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userCompanies = await db.select()
      .from(companyUsers)
      .where(eq(companyUsers.userId, payload.userId));

    if (userCompanies.length === 0) {
      return NextResponse.json({ payrollRuns: [] });
    }

    const activeCompanyId = cookieStore.get('activeCompanyId')?.value;
    
    let companyId = userCompanies[0].companyId;
    
    if (activeCompanyId) {
      const isMember = userCompanies.some(c => c.id === activeCompanyId);
      if (isMember) {
        companyId = activeCompanyId;
      }
    }

    const payrollRunsList = await db.select()
      .from(payrollRuns)
      .where(eq(payrollRuns.companyId, companyId))
      .orderBy(payrollRuns.createdAt);

    return NextResponse.json({ payrollRuns: payrollRunsList });
  } catch (error) {
    console.error('Get payroll error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { payrollMonth } = body;

    if (!payrollMonth) {
      return NextResponse.json({ error: 'Payroll month is required' }, { status: 400 });
    }

    const payrollDate = payrollMonth + '-01';
    const validDate = new Date(payrollDate);
    if (isNaN(validDate.getTime())) {
      return NextResponse.json({ error: 'Invalid payroll month format' }, { status: 400 });
    }

    const userCompanies = await db.select()
      .from(companyUsers)
      .where(eq(companyUsers.userId, payload.userId));

    if (userCompanies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 400 });
    }

    const activeCompanyId = cookieStore.get('activeCompanyId')?.value;
    
    let companyId = userCompanies[0].companyId;
    
    if (activeCompanyId) {
      const isMember = userCompanies.some(c => c.id === activeCompanyId);
      if (isMember) {
        companyId = activeCompanyId;
      }
    }

    const existingRun = await db.select()
      .from(payrollRuns)
      .where(and(
        eq(payrollRuns.companyId, companyId),
        eq(payrollRuns.payrollMonth, payrollDate)
      ));

    if (existingRun.length > 0) {
      return NextResponse.json(
        { error: 'Payroll for this month already exists' },
        { status: 400 }
      );
    }

    const activeEmployees = await db.select()
      .from(employees)
      .where(and(
        eq(employees.companyId, companyId),
        eq(employees.status, 'active')
      ));

    const [payrollRun] = await db.insert(payrollRuns).values({
      companyId,
      payrollMonth: payrollDate,
      totalEmployees: activeEmployees.length,
      totalGross: '0',
      totalDeductions: '0',
      totalNet: '0',
      status: 'draft',
    }).returning();

    return NextResponse.json({ payrollRun }, { status: 201 });
  } catch (error) {
    console.error('Create payroll error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
