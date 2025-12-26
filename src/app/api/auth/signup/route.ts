import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { hashPassword, generateToken, setAuthCookie } from '@/lib/auth/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password, name, phone, agentId } = body;

        // Basic validation
        if (!email || !password || !name) {
            return NextResponse.json(
                { error: 'Email, password, and name are required' },
                { status: 400 }
            );
        }

        // Normalize agentId: Treat empty string as null
        const normalizedAgentId = agentId?.trim() || null;

        // Check if user already exists
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    ...(normalizedAgentId ? [{ agentId: normalizedAgentId }] : []),
                ],
            },
        });

        if (existingUser) {
            const conflictField = existingUser.email === email ? 'Email' : 'Agent ID';
            return NextResponse.json(
                { error: `User with this ${conflictField} already exists` },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                phone,
                agentId: normalizedAgentId,
                role: 'AGENT', // Default role for signup
            },
        });

        // Generate token and set cookie
        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role,
            agentId: user.agentId,
            name: user.name,
        });

        await setAuthCookie(token);

        return NextResponse.json({
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                agentId: user.agentId,
                name: user.name,
                phone: user.phone,
            },
        });
    } catch (error) {
        console.error('Signup error:', error);
        return NextResponse.json(
            { error: 'An error occurred during signup' },
            { status: 500 }
        );
    }
}
