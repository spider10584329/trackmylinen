import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const customer_id = decoded.customer_id || decoded.userId;

    const histories = await prisma.history.findMany({
      where: { customer_id },
      include: {
        item: {
          select: {
            name: true,
            tag: true
          }
        },
        location: {
          select: {
            name: true
          }
        },
        status: {
          select: {
            status: true
          }
        },
        category: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        id: 'desc'
      }
    });

    return NextResponse.json(histories);
  } catch (error) {
    console.error('Error fetching histories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch histories' },
      { status: 500 }
    );
  }
}
