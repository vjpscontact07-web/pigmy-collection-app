import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { SessionUser } from '@/types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const COOKIE_NAME = 'pigmy_auth_token';

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

/**
 * Generate a JWT token for a user
 */
export function generateToken(user: SessionUser): string {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role,
            agentId: user.agentId,
            name: user.name,
        },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): SessionUser | null {
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as SessionUser;
        return decoded;
    } catch (error) {
        return null;
    }
}

/**
 * Get the current session from cookies
 */
export async function getSession(): Promise<SessionUser | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
        return null;
    }

    return verifyToken(token);
}

/**
 * Set the auth cookie
 */
export async function setAuthCookie(token: string) {
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
    });
}

/**
 * Clear the auth cookie
 */
export async function clearAuthCookie() {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
}

/**
 * Check if user has required role
 */
export function hasRole(user: SessionUser | null, role: 'AGENT' | 'ADMIN'): boolean {
    return user?.role === role;
}

/**
 * Check if user is an admin
 */
export function isAdmin(user: SessionUser | null): boolean {
    return hasRole(user, 'ADMIN');
}

/**
 * Check if user is an agent
 */
export function isAgent(user: SessionUser | null): boolean {
    return hasRole(user, 'AGENT');
}
