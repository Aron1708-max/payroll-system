import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { companies, companyUsers, users } from '@/schemas/db';
import { verifyToken } from '@/lib/auth';
import { companySchema, getZodErrorMessage } from '@/lib/validations';
import { eq } from 'drizzle-orm';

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

    const user = await db.query.users.findFirst({
      where: eq(users.id, payload.userId),
    });

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const activeCompanyId = cookieStore.get('activeCompanyId')?.value;

    const userCompanies = await db
      .select({
        id: companies.id,
        name: companies.name,
        address: companies.address,
        phone: companies.phone,
        email: companies.email,
        taxId: companies.taxId,
        role: companyUsers.role,
      })
      .from(companyUsers)
      .innerJoin(companies, eq(companies.id, companyUsers.companyId))
      .where(eq(companyUsers.userId, user.id));

    if (userCompanies.length === 0) {
      return NextResponse.json({ companies: [], currentCompany: null });
    }

    const currentCompany = activeCompanyId 
      ? userCompanies.find(c => c.id === activeCompanyId) || userCompanies[0]
      : userCompanies[0];

    return NextResponse.json({ 
      companies: userCompanies,
      currentCompany 
    });
  } catch (error) {
    console.error('Get companies error:', error);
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
    const validation = companySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: getZodErrorMessage(validation.error) },
        { status: 400 }
      );
    }

    const data = validation.data;

    const [newCompany] = await db.insert(companies).values({
      name: data.name,
      address: data.address || null,
      phone: data.phone || null,
      email: data.email || null,
      taxId: data.taxId || null,
    }).returning();

    await db.insert(companyUsers).values({
      userId: payload.userId,
      companyId: newCompany.id,
      role: 'owner',
    });

    return NextResponse.json({ company: newCompany }, { status: 201 });
  } catch (error) {
    console.error('Create company error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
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

    if (body.action === 'switch' && body.companyId) {
      const userCompanies = await db
        .select({ id: companyUsers.companyId })
        .from(companyUsers)
        .where(eq(companyUsers.userId, payload.userId));

      const isMember = userCompanies.some(c => c.id === body.companyId);
      if (!isMember) {
        return NextResponse.json({ error: 'Not a member of this company' }, { status: 400 });
      }

      const response = NextResponse.json({ message: 'Company switched successfully' });
      response.cookies.set('activeCompanyId', body.companyId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30,
      });
      return response;
    }

    const validation = companySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: getZodErrorMessage(validation.error) },
        { status: 400 }
      );
    }

    const activeCompanyId = cookieStore.get('activeCompanyId')?.value;

    const userCompany = await db
      .select({
        id: companies.id,
      })
      .from(companyUsers)
      .innerJoin(companies, eq(companies.id, companyUsers.companyId))
      .where(eq(companyUsers.userId, payload.userId));

    if (userCompany.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 400 });
    }

    let companyId = activeCompanyId;
    
    if (!companyId) {
      companyId = userCompany[0].id;
    }

    const isMember = userCompany.some(c => c.id === companyId);
    if (!isMember) {
      companyId = userCompany[0].id;
    }

    const data = validation.data;

    await db
      .update(companies)
      .set({
        name: data.name,
        address: data.address || null,
        phone: data.phone || null,
        email: data.email || null,
        taxId: data.taxId || null,
      })
      .where(eq(companies.id, companyId));

    return NextResponse.json({ message: 'Company updated successfully' });
  } catch (error) {
    console.error('Update company error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
