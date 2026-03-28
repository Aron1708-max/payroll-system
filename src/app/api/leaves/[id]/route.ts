import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { leaves, employees, companyUsers } from '@/schemas/db';
import { verifyToken } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be approved or rejected' },
        { status: 400 }
      );
    }

    const userCompanies = await db.select()
      .from(companyUsers)
      .where(eq(companyUsers.userId, payload.userId));

    if (userCompanies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 400 });
    }

    const companyId = userCompanies[0].companyId;

    const companyEmployees = await db.select({ id: employees.id })
      .from(employees)
      .where(eq(employees.companyId, companyId));

    const employeeIds = companyEmployees.map(e => e.id);

    const [updatedLeave] = await db
      .update(leaves)
      .set({
        status: status,
        approvedBy: payload.userId,
        approvedAt: new Date(),
      })
      .where(eq(leaves.id, id))
      .returning();

    if (!updatedLeave) {
      return NextResponse.json({ error: 'Leave not found' }, { status: 404 });
    }

    return NextResponse.json({ leave: updatedLeave });
  } catch (error) {
    console.error('Update leave error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const [leave] = await db
      .select()
      .from(leaves)
      .where(eq(leaves.id, id));

    if (!leave) {
      return NextResponse.json({ error: 'Leave not found' }, { status: 404 });
    }

    return NextResponse.json({ leave });
  } catch (error) {
    console.error('Get leave error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
