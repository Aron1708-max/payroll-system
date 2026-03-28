import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { employees, companyUsers, leaves } from '@/schemas/db';
import { verifyToken } from '@/lib/auth';
import { eq, and, count } from 'drizzle-orm';

export async function GET() {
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
        stats: {
          totalEmployees: 0,
          activeEmployees: 0,
          pendingLeaves: 0,
          totalPayroll: '0',
        },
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

    const [totalCount, activeCount, pendingLeavesResult, payrollResult] = await Promise.all([
      db.select({ count: count() })
        .from(employees)
        .where(eq(employees.companyId, companyId)),
      
      db.select({ count: count() })
        .from(employees)
        .where(and(
          eq(employees.companyId, companyId),
          eq(employees.status, 'active')
        )),

      db.select({ count: count() })
        .from(leaves)
        .innerJoin(employees, eq(employees.id, leaves.employeeId))
        .where(and(
          eq(employees.companyId, companyId),
          eq(leaves.status, 'pending')
        )),

      db.select({ baseSalary: employees.baseSalary })
        .from(employees)
        .where(and(
          eq(employees.companyId, companyId),
          eq(employees.status, 'active')
        )),
    ]);

    const totalPayroll = payrollResult.reduce((sum, emp) => {
      return sum + parseFloat(emp.baseSalary || '0');
    }, 0);

    return NextResponse.json({
      stats: {
        totalEmployees: totalCount[0]?.count || 0,
        activeEmployees: activeCount[0]?.count || 0,
        pendingLeaves: pendingLeavesResult[0]?.count || 0,
        totalPayroll: totalPayroll.toString(),
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
