import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { attendance, employees, companyUsers } from '@/schemas/db';
import { verifyToken } from '@/lib/auth';
import { attendanceSchema, getZodErrorMessage } from '@/lib/validations';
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
      return NextResponse.json({ records: [] });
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

    const employeeIds = companyEmployees.map(e => e.id);

    if (employeeIds.length === 0) {
      return NextResponse.json({ records: [] });
    }

    const recordsWithEmployees = await db.select({
      id: attendance.id,
      employeeId: attendance.employeeId,
      date: attendance.date,
      checkIn: attendance.checkIn,
      checkOut: attendance.checkOut,
      hoursWorked: attendance.hoursWorked,
      status: attendance.status,
      overtimeHours: attendance.overtimeHours,
      employeeFirstName: employees.firstName,
      employeeLastName: employees.lastName,
    })
      .from(attendance)
      .innerJoin(employees, eq(attendance.employeeId, employees.id))
      .where(inArray(attendance.employeeId, employeeIds))
      .orderBy(attendance.date);

    const records = recordsWithEmployees.map((record) => ({
      id: record.id,
      employeeId: record.employeeId,
      date: record.date,
      checkIn: record.checkIn,
      checkOut: record.checkOut,
      hoursWorked: record.hoursWorked,
      status: record.status,
      overtimeHours: record.overtimeHours,
      employee: {
        firstName: record.employeeFirstName,
        lastName: record.employeeLastName,
      },
    }));

    return NextResponse.json({ records });
  } catch (error) {
    console.error('Get attendance error:', error);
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
    const validation = attendanceSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: getZodErrorMessage(validation.error) },
        { status: 400 }
      );
    }

    const data = validation.data;

    const [record] = await db.insert(attendance).values({
      employeeId: data.employeeId,
      date: data.date,
      checkIn: data.checkIn || null,
      checkOut: data.checkOut || null,
      status: data.status,
      overtimeHours: data.overtimeHours || '0',
    }).returning();

    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    console.error('Create attendance error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
