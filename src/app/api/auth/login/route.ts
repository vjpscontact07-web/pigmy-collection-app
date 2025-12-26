import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyPassword, generateToken, setAuthCookie } from '@/lib/auth/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { identifier, password } = body;

        if (!identifier || !password) {
            return NextResponse.json(
                { error: 'Email/Agent ID and password are required' },
                { status: 400 }
            );
        }

        // Find user by email or agentId
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: identifier },
                    { agentId: identifier },
                ],
            },
        });

        if (!user) {
            return NextResponse.json(
                { error: 'Invalid credentials' },
                { status: 401 }
            );
        }

        // Check if user is active
        if (!user.isActive) {
            return NextResponse.json(
                { error: 'Account is inactive. Please contact administrator.' },
                { status: 403 }
            );
        }

        // Verify password
        const isValidPassword = await verifyPassword(password, user.password);
        if (!isValidPassword) {
            return NextResponse.json(
                { error: 'Invalid credentials' },
                { status: 401 }
            );
        }

        // Generate token
        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role,
            agentId: user.agentId,
            name: user.name,
        });

        // Set cookie
        await setAuthCookie(token);

        // Return user data (without password)
        return NextResponse.json({
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                agentId: user.agentId,
                name: user.name,
                phone: user.phone,
                commissionPercentage: user.commissionPercentage,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'An error occurred during login' },
            { status: 500 }
        );
    }
}
