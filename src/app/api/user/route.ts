import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { users } from '@/schemas/db';
import { verifyToken } from '@/lib/auth';
import { registerSchema, getZodErrorMessage } from '@/lib/validations';
import { eq } from 'drizzle-orm';

const profileSchema = registerSchema.pick({ name: true, email: true });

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
    const validation = profileSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: getZodErrorMessage(validation.error) },
        { status: 400 }
      );
    }

    const data = validation.data;

    await db
      .update(users)
      .set({
        name: data.name,
        email: data.email.toLowerCase(),
      })
      .where(eq(users.id, payload.userId));

    return NextResponse.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

