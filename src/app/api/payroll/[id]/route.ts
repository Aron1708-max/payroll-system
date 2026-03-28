import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { payrollRuns, payrollItems, employees, companyUsers } from '@/schemas/db';
import { verifyToken } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: payrollRunId } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [payrollRun] = await db.select()
      .from(payrollRuns)
      .where(eq(payrollRuns.id, payrollRunId));

    if (!payrollRun) {
      return NextResponse.json({ error: 'Payroll run not found' }, { status: 404 });
    }

    const items = await db.select({
      id: payrollItems.id,
      employeeId: payrollItems.employeeId,
      baseSalary: payrollItems.baseSalary,
      overtimePay: payrollItems.overtimePay,
      bonuses: payrollItems.bonuses,
      allowances: payrollItems.allowances,
      grossSalary: payrollItems.grossSalary,
      taxDeduction: payrollItems.taxDeduction,
      providentFund: payrollItems.providentFund,
      insurance: payrollItems.insurance,
      otherDeductions: payrollItems.otherDeductions,
      totalDeductions: payrollItems.totalDeductions,
      netSalary: payrollItems.netSalary,
      firstName: employees.firstName,
      lastName: employees.lastName,
      empEmployeeId: employees.employeeId,
    })
      .from(payrollItems)
      .innerJoin(employees, eq(payrollItems.employeeId, employees.id))
      .where(eq(payrollItems.payrollRunId, payrollRunId));

    return NextResponse.json({ payrollRun, items });
  } catch (error) {
    console.error('Get payroll run error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: payrollRunId } = await params;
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
    const { status } = body;

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }

    if (!['draft', 'processing', 'completed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const [payrollRun] = await db.select()
      .from(payrollRuns)
      .where(eq(payrollRuns.id, payrollRunId));

    if (!payrollRun) {
      return NextResponse.json({ error: 'Payroll run not found' }, { status: 404 });
    }

    const validTransitions: Record<string, string[]> = {
      draft: ['processing'],
      processing: ['completed'],
      completed: [],
    };

    if (!validTransitions[payrollRun.status].includes(status)) {
      return NextResponse.json(
        { error: `Cannot change status from ${payrollRun.status} to ${status}` },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {
      status,
      processedBy: payload.userId,
    };

    if (status === 'processing') {
      updateData.processedAt = new Date();

      const activeEmployees = await db.select()
        .from(employees)
        .where(and(
          eq(employees.companyId, payrollRun.companyId),
          eq(employees.status, 'active')
        ));

      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;

      for (const emp of activeEmployees) {
        const baseSalary = parseFloat(emp.baseSalary) || 0;
        const taxDeduction = Math.round(baseSalary * 0.1);
        const providentFund = Math.round(baseSalary * 0.12);
        const insurance = Math.round(baseSalary * 0.05);
        const totalEmpDeductions = taxDeduction + providentFund + insurance;
        const netSalary = baseSalary - totalEmpDeductions;

        await db.insert(payrollItems).values({
          payrollRunId,
          employeeId: emp.id,
          baseSalary: emp.baseSalary,
          overtimePay: '0',
          bonuses: '0',
          allowances: '0',
          grossSalary: emp.baseSalary,
          taxDeduction: taxDeduction.toString(),
          providentFund: providentFund.toString(),
          insurance: insurance.toString(),
          otherDeductions: '0',
          totalDeductions: totalEmpDeductions.toString(),
          netSalary: netSalary.toString(),
        });

        totalGross += baseSalary;
        totalDeductions += totalEmpDeductions;
        totalNet += netSalary;
      }

      updateData.totalGross = totalGross.toString();
      updateData.totalDeductions = totalDeductions.toString();
      updateData.totalNet = totalNet.toString();
    }

    const [updatedPayrollRun] = await db.update(payrollRuns)
      .set(updateData)
      .where(eq(payrollRuns.id, payrollRunId))
      .returning();

    return NextResponse.json({ payrollRun: updatedPayrollRun });
  } catch (error) {
    console.error('Update payroll error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
