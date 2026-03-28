import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { employees, companyUsers } from '@/schemas/db';
import { verifyToken } from '@/lib/auth';
import { employeeSchema, getZodErrorMessage } from '@/lib/validations';
import { eq, and, count } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyIdFromQuery = searchParams.get('companyId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const department = searchParams.get('department');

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
        employees: [],
        pagination: {
          page,
          limit,
          total: 0,
          pages: 0,
        },
        stats: {
          totalEmployees: 0,
          activeEmployees: 0,
        },
      });
    }

    const activeCompanyId = cookieStore.get('activeCompanyId')?.value;
    
    let companyId = companyIdFromQuery || userCompanies[0].companyId;
    
    if (activeCompanyId && !companyIdFromQuery) {
      const isMember = userCompanies.some(c => c.id === activeCompanyId);
      if (isMember) {
        companyId = activeCompanyId;
      }
    }

    const offset = (page - 1) * limit;

    const filters = [eq(employees.companyId, companyId)];

    if (department) {
      filters.push(eq(employees.department, department));
    }

    const whereCondition = filters.length > 1 ? and(...filters) : filters[0];

    const [employeesList, totalCount] = await Promise.all([
      db.select({
        id: employees.id,
        employeeId: employees.employeeId,
        firstName: employees.firstName,
        lastName: employees.lastName,
        email: employees.email,
        phone: employees.phone,
        designation: employees.designation,
        department: employees.department,
        joinDate: employees.joinDate,
        salaryType: employees.salaryType,
        baseSalary: employees.baseSalary,
        status: employees.status,
      })
        .from(employees)
        .where(whereCondition)
        .limit(limit)
        .offset(offset)
        .orderBy(employees.createdAt),

      db.select({ count: count() })
        .from(employees)
        .where(whereCondition),
    ]);

    const activeEmployees = await db.select({ count: count() })
      .from(employees)
      .where(and(
        eq(employees.companyId, companyId),
        eq(employees.status, 'active')
      ));

    return NextResponse.json({
      employees: employeesList,
      pagination: {
        page,
        limit,
        total: totalCount[0]?.count || 0,
        pages: Math.ceil((totalCount[0]?.count || 0) / limit),
      },
      stats: {
        totalEmployees: totalCount[0]?.count || 0,
        activeEmployees: activeEmployees[0]?.count || 0,
      },
    });
  } catch (error) {
    console.error('Get employees error:', error);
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
    const validation = employeeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: getZodErrorMessage(validation.error) },
        { status: 400 }
      );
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

    const data = validation.data;

    const [employee] = await db.insert(employees).values({
      companyId,
      employeeId: data.employeeId,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email || null,
      phone: data.phone || null,
      designation: data.designation || null,
      department: data.department || null,
      joinDate: data.joinDate,
      salaryType: data.salaryType,
      baseSalary: data.baseSalary,
      bankName: data.bankName || null,
      bankAccount: data.bankAccount || null,
      aadharCard: data.aadharCard || null,
      panCard: data.panCard || null,
    }).returning();

    return NextResponse.json({ employee }, { status: 201 });
  } catch (error) {
    console.error('Create employee error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
