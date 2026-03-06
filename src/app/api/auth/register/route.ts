import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users, sessions, companyUsers, companies } from '@/schemas/db';
import { hashPassword, validateEmail, validatePassword } from '@/lib/utils';
import { registerSchema, getZodErrorMessage } from '@/lib/validations';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: getZodErrorMessage(validation.error) },
        { status: 400 }
      );
    }

    const { name, email, password } = validation.data;

    if (!validateEmail(email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return NextResponse.json(
        { error: passwordValidation.error },
        { status: 400 }
      );
    }

    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase()),
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);

    const [user] = await db.insert(users).values({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'admin',
    }).returning();

    const [company] = await db.insert(companies).values({
      name: `${name}'s Company`,
    }).returning();

    await db.insert(companyUsers).values({
      userId: user.id,
      companyId: company.id,
      role: 'owner',
    });

    return NextResponse.json(
      { message: 'Registration successful', userId: user.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
