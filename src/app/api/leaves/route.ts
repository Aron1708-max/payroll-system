import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { leaves, employees, companyUsers } from '@/schemas/db';
import { verifyToken } from '@/lib/auth';
import { leaveSchema, getZodErrorMessage } from '@/lib/validations';
import { eq, and, inArray } from 'drizzle-orm';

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
      return NextResponse.json({ leaves: [] });
    }

    const activeCompanyId = cookieStore.get('activeCompanyId')?.value;
    
    let companyId = userCompanies[0].companyId;
    
    if (activeCompanyId) {
      const isMember = userCompanies.some(c => c.id === activeCompanyId);
      if (isMember) {
        companyId = activeCompanyId;
      }
    }

    const companyEmployees = await db.select({ id: employees.id })
      .from(employees)
      .where(eq(employees.companyId, companyId));

    if (companyEmployees.length === 0) {
      return NextResponse.json({ leaves: [] });
    }

    const employeeIds = companyEmployees.map(e => e.id);

    const leavesWithEmployees = await db.select({
      id: leaves.id,
      employeeId: leaves.employeeId,
      leaveType: leaves.leaveType,
      startDate: leaves.startDate,
      endDate: leaves.endDate,
      days: leaves.days,
      reason: leaves.reason,
      status: leaves.status,
      createdAt: leaves.createdAt,
      employeeFirstName: employees.firstName,
      employeeLastName: employees.lastName,
    })
      .from(leaves)
      .innerJoin(employees, eq(leaves.employeeId, employees.id))
      .where(inArray(leaves.employeeId, employeeIds))
      .orderBy(leaves.createdAt);

    const leavesList = leavesWithEmployees.map((leave) => ({
      id: leave.id,
      employeeId: leave.employeeId,
      leaveType: leave.leaveType,
      startDate: leave.startDate,
      endDate: leave.endDate,
      days: leave.days,
      reason: leave.reason,
      status: leave.status,
      createdAt: leave.createdAt,
      employee: {
        firstName: leave.employeeFirstName,
        lastName: leave.employeeLastName,
      },
    }));

    return NextResponse.json({ leaves: leavesList });
  } catch (error) {
    console.error('Get leaves error:', error);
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
    const validation = leaveSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: getZodErrorMessage(validation.error) },
        { status: 400 }
      );
    }

    const data = validation.data;
    const days = Math.ceil(
      (new Date(data.endDate).getTime() - new Date(data.startDate).getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    const [leave] = await db.insert(leaves).values({
      employeeId: data.employeeId,
      leaveType: data.leaveType,
      startDate: data.startDate,
      endDate: data.endDate,
      days: days.toString(),
      reason: data.reason || null,
    }).returning();

    return NextResponse.json({ leave }, { status: 201 });
  } catch (error) {
    console.error('Create leave error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
