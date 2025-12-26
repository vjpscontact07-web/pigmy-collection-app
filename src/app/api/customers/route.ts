import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/auth';

// GET: List customers
export async function GET(request: NextRequest) {
    try {
        const user = await getSession();
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Build where clause
        const where: any = {};

        // Agents can only see their own customers
        if (user.role === 'AGENT') {
            where.agentId = user.id;
        }

        // Only active customers
        where.isActive = true;

        const customers = await prisma.customer.findMany({
            where,
            include: {
                agent: {
                    select: {
                        id: true,
                        name: true,
                        agentId: true,
                    },
                },
            },
            orderBy: {
                name: 'asc',
            },
        });

        return NextResponse.json({ customers });
    } catch (error) {
        console.error('Error fetching customers:', error);
        return NextResponse.json(
            { error: 'Failed to fetch customers' },
            { status: 500 }
        );
    }
}

// POST: Create new customer (admin only)
export async function POST(request: NextRequest) {
    try {
        const user = await getSession();
        if (!user || user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        const body = await request.json();
        const { name, mobile, address, agentId } = body;

        if (!name || !mobile || !agentId) {
            return NextResponse.json(
                { error: 'Name, mobile, and agent are required' },
                { status: 400 }
            );
        }

        const customer = await prisma.customer.create({
            data: {
                name,
                mobile,
                address,
                agentId,
            },
            include: {
                agent: {
                    select: {
                        id: true,
                        name: true,
                        agentId: true,
                    },
                },
            },
        });

        return NextResponse.json({ customer }, { status: 201 });
    } catch (error) {
        console.error('Error creating customer:', error);
        return NextResponse.json(
            { error: 'Failed to create customer' },
            { status: 500 }
        );
    }
}
