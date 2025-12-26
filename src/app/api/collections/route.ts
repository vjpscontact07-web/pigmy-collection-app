import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/auth';

// GET: List collections
export async function GET(request: NextRequest) {
    try {
        const user = await getSession();
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const customerId = searchParams.get('customerId');

        // Build where clause
        const where: any = {};

        // Agents can only see their own collections
        if (user.role === 'AGENT') {
            where.agentId = user.id;
        }

        // Filter by customer if provided
        if (customerId) {
            where.customerId = customerId;
        }

        // Filter by date range
        if (startDate && endDate) {
            where.date = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }

        const collections = await prisma.collection.findMany({
            where,
            include: {
                customer: true,
                agent: {
                    select: {
                        id: true,
                        name: true,
                        agentId: true,
                    },
                },
            },
            orderBy: {
                date: 'desc',
            },
        });

        return NextResponse.json({ collections });
    } catch (error) {
        console.error('Error fetching collections:', error);
        return NextResponse.json(
            { error: 'Failed to fetch collections' },
            { status: 500 }
        );
    }
}

// POST: Create new collection
export async function POST(request: NextRequest) {
    try {
        const user = await getSession();
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { customerId, amount, date, remark, localId } = body;

        // Validate required fields
        if (!customerId || !amount) {
            return NextResponse.json(
                { error: 'Customer and amount are required' },
                { status: 400 }
            );
        }

        // For agents, verify they own this customer
        if (user.role === 'AGENT') {
            const customer = await prisma.customer.findUnique({
                where: { id: customerId },
            });

            if (!customer || customer.agentId !== user.id) {
                return NextResponse.json(
                    { error: 'Customer not found or not assigned to you' },
                    { status: 403 }
                );
            }
        }

        // Create collection
        const collection = await prisma.collection.create({
            data: {
                customerId,
                agentId: user.id,
                amount: parseFloat(amount),
                date: date ? new Date(date) : new Date(),
                remark,
                localId,
                syncStatus: 'SYNCED',
            },
            include: {
                customer: true,
                agent: {
                    select: {
                        id: true,
                        name: true,
                        agentId: true,
                    },
                },
            },
        });

        return NextResponse.json({ collection }, { status: 201 });
    } catch (error) {
        console.error('Error creating collection:', error);
        return NextResponse.json(
            { error: 'Failed to create collection' },
            { status: 500 }
        );
    }
}
