import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { payrollRuns, payrollItems, employees, expenses, companyUsers } from '@/schemas/db';
import { verifyToken, parseAmount } from '@/lib/auth';
import { eq, and, gte, lte, sql, desc } from 'drizzle-orm';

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
      return NextResponse.json({ 
        payrollData: [], 
        departmentData: [],
        expenseData: []
      });
    }

    const activeCompanyId = cookieStore.get('activeCompanyId')?.value;
    
    let companyId = userCompanies[0].companyId;
    
    if (activeCompanyId) {
      const isMember = userCompanies.some(c => c.id === activeCompanyId);
      if (isMember) {
        companyId = activeCompanyId;
      }
    }

    const last6Months: { month: string; payroll: number; expenses: number }[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthStr = `${year}-${month.toString().padStart(2, '0')}-01`;

      const payrollResult = await db
        .select({
          totalNet: payrollRuns.totalNet,
        })
        .from(payrollRuns)
        .where(
          and(
            eq(payrollRuns.companyId, companyId),
            eq(payrollRuns.payrollMonth, monthStr),
            eq(payrollRuns.status, 'completed')
          )
        )
        .limit(1);

      const expenseResult = await db
        .select({
          total: sql<number>`COALESCE(SUM(${expenses.amount}::numeric), 0)`.as('total'),
        })
        .from(expenses)
        .where(
          and(
            eq(expenses.companyId, companyId),
            gte(expenses.expenseDate, monthStr),
            lte(expenses.expenseDate, `${year}-${month.toString().padStart(2, '0')}-31`)
          )
        )
        .groupBy(expenses.category)
        .limit(1);

      const monthName = date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
      
      last6Months.push({
        month: monthName,
        payroll: payrollResult.length > 0 ? parseAmount(payrollResult[0].totalNet) : 0,
        expenses: expenseResult.length > 0 ? parseAmount(expenseResult[0].total) : 0,
      });
    }

    const departmentData = await db
      .select({
        department: employees.department,
        count: sql<number>`COUNT(*)`.as('count'),
        totalSalary: sql<number>`COALESCE(SUM(${employees.baseSalary}::numeric), 0)`.as('totalSalary'),
      })
      .from(employees)
      .where(eq(employees.companyId, companyId))
      .groupBy(employees.department);

    const formattedDeptData = departmentData
      .filter(d => d.department)
      .map(d => ({
        department: d.department || 'Unassigned',
        count: Number(d.count),
        salary: parseAmount(d.totalSalary),
      }));

    const expenseByCategory = await db
      .select({
        category: expenses.category,
        total: sql<number>`COALESCE(SUM(${expenses.amount}::numeric), 0)`.as('total'),
      })
      .from(expenses)
      .where(eq(expenses.companyId, companyId))
      .groupBy(expenses.category);

    const formattedExpenseData = expenseByCategory.map(e => ({
      category: e.category,
      total: parseAmount(e.total),
    }));

    return NextResponse.json({
      payrollData: last6Months,
      departmentData: formattedDeptData,
      expenseData: formattedExpenseData,
    });
  } catch (error) {
    console.error('Get reports error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
