import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/auth';

// GET: Get summary statistics
export async function GET(request: NextRequest) {
    try {
        const user = await getSession();
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const agentId = searchParams.get('agentId');

        // Build where clause
        const where: any = {};

        // Agents can only see their own data
        if (user.role === 'AGENT') {
            where.agentId = user.id;
        } else if (agentId) {
            where.agentId = agentId;
        }

        // Filter by date range
        if (startDate && endDate) {
            where.date = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }

        // Get collections with aggregations
        const collections = await prisma.collection.findMany({
            where,
            include: {
                customer: true,
                agent: {
                    select: {
                        id: true,
                        name: true,
                        agentId: true,
                        commissionPercentage: true,
                    },
                },
            },
        });

        // Calculate summary
        const totalAmount = collections.reduce((sum, c) => sum + c.amount, 0);
        const totalCount = collections.length;
        const totalCommission = collections.reduce(
            (sum, c) => sum + (c.amount * c.agent.commissionPercentage) / 100,
            0
        );

        return NextResponse.json({
            summary: {
                totalAmount,
                totalCount,
                totalCommission,
            },
            collections,
        });
    } catch (error) {
        console.error('Error fetching summary:', error);
        return NextResponse.json(
            { error: 'Failed to fetch summary' },
            { status: 500 }
        );
    }
}
