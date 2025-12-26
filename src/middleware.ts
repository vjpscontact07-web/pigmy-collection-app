import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth/auth';

export function middleware(request: NextRequest) {
    const token = request.cookies.get('pigmy_auth_token')?.value;
    const { pathname } = request.nextUrl;

    // Public routes that don't require authentication
    const publicRoutes = ['/login', '/signup', '/'];
    const isPublicRoute = publicRoutes.some(route => pathname === route);

    // If no token and trying to access protected route, redirect to login
    if (!token && !isPublicRoute) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // If has token, verify it
    if (token) {
        const user = verifyToken(token);

        // Invalid token, redirect to login
        if (!user) {
            const response = NextResponse.redirect(new URL('/login', request.url));
            response.cookies.delete('pigmy_auth_token');
            return response;
        }

        // Role-based access control
        if (pathname.startsWith('/admin') && user.role !== 'ADMIN') {
            return NextResponse.redirect(new URL('/agent/dashboard', request.url));
        }

        if (pathname.startsWith('/agent') && user.role !== 'AGENT') {
            return NextResponse.redirect(new URL('/admin/dashboard', request.url));
        }

        // If logged in and trying to access login page, redirect to dashboard
        if (pathname === '/login') {
            const dashboardUrl = user.role === 'ADMIN' ? '/admin/dashboard' : '/agent/dashboard';
            return NextResponse.redirect(new URL(dashboardUrl, request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - manifest.json (PWA manifest)
         * - sw.js (service worker)
         * - icons (app icons)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|manifest.json|sw.js|icons).*)',
    ],
};
