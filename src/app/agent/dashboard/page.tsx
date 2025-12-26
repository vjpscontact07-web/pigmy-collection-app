'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card';
import { Button } from '@/components/Button';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { getTodayStart, getTodayEnd } from '@/lib/utils/format';

interface SessionUser {
    id: string;
    name: string;
    role: string;
    agentId?: string;
}

interface Collection {
    id: string;
    amount: number;
    date: string;
    customer: {
        name: string;
    };
}

export default function AgentDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<SessionUser | null>(null);
    const [todayTotal, setTodayTotal] = useState(0);
    const [todayCount, setTodayCount] = useState(0);
    const [recentCollections, setRecentCollections] = useState<Collection[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Get user session
            const sessionRes = await fetch('/api/auth/session');
            const sessionData = await sessionRes.json();
            setUser(sessionData.user);

            // Get today's collections
            const today = getTodayStart();
            const todayEnd = getTodayEnd();

            const collectionsRes = await fetch(
                `/api/collections?startDate=${today.toISOString()}&endDate=${todayEnd.toISOString()}`
            );
            const collectionsData = await collectionsRes.json();

            const collections = collectionsData.collections || [];
            const total = collections.reduce((sum: number, c: Collection) => sum + c.amount, 0);

            setTodayTotal(total);
            setTodayCount(collections.length);
            setRecentCollections(collections.slice(0, 5));
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-primary-600 text-white p-4 shadow-md">
                <div className="max-w-4xl mx-auto">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-xl font-bold">Welcome, {user?.name}</h1>
                            <p className="text-primary-100 text-sm">Agent ID: {user?.agentId}</p>
                        </div>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={handleLogout}
                        >
                            Logout
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-4xl mx-auto p-4 space-y-4">
                {/* Today's Summary */}
                <Card>
                    <CardHeader>
                        <CardTitle>Today's Collection</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-600">Total Amount</p>
                                <p className="text-2xl font-bold text-primary-600">
                                    {formatCurrency(todayTotal)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Collections</p>
                                <p className="text-2xl font-bold text-gray-900">{todayCount}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-4">
                    <Link href="/agent/collect">
                        <Button variant="primary" size="lg" fullWidth>
                            <span className="text-2xl mr-2">➕</span>
                            New Collection
                        </Button>
                    </Link>
                    <Link href="/agent/history">
                        <Button variant="secondary" size="lg" fullWidth>
                            <span className="text-2xl mr-2">📋</span>
                            History
                        </Button>
                    </Link>
                </div>

                {/* Recent Collections */}
                {recentCollections.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Collections</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {recentCollections.map((collection) => (
                                    <div
                                        key={collection.id}
                                        className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                                    >
                                        <div>
                                            <p className="font-medium">{collection.customer.name}</p>
                                            <p className="text-sm text-gray-600">
                                                {formatDate(collection.date)}
                                            </p>
                                        </div>
                                        <p className="font-bold text-primary-600">
                                            {formatCurrency(collection.amount)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
