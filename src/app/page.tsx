import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/auth';

export default async function HomePage() {
    const user = await getSession();

    if (!user) {
        redirect('/login');
    }

    // Redirect to appropriate dashboard based on role
    if (user.role === 'ADMIN') {
        redirect('/admin/dashboard');
    } else {
        redirect('/agent/dashboard');
    }
}
