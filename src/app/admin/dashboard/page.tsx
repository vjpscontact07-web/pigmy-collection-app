'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card';
import { Button } from '@/components/Button';
import { formatCurrency } from '@/lib/utils/format';
import { getTodayStart, getTodayEnd, getDateRange } from '@/lib/utils/format';

interface SessionUser {
    id: string;
    name: string;
    role: string;
}

interface Summary {
    totalAmount: number;
    totalCount: number;
    totalCommission: number;
}

export default function AdminDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<SessionUser | null>(null);
    const [todaySummary, setTodaySummary] = useState<Summary>({
        totalAmount: 0,
        totalCount: 0,
        totalCommission: 0,
    });
    const [weekSummary, setWeekSummary] = useState<Summary>({
        totalAmount: 0,
        totalCount: 0,
        totalCommission: 0,
    });
    const [monthSummary, setMonthSummary] = useState<Summary>({
        totalAmount: 0,
        totalCount: 0,
        totalCommission: 0,
    });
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

            // Get today's summary
            const today = getTodayStart();
            const todayEnd = getTodayEnd();
            const todayRes = await fetch(
                `/api/summary?startDate=${today.toISOString()}&endDate=${todayEnd.toISOString()}`
            );
            const todayData = await todayRes.json();
            setTodaySummary(todayData.summary);

            // Get week summary
            const week = getDateRange('week');
            const weekRes = await fetch(
                `/api/summary?startDate=${week.start.toISOString()}&endDate=${week.end.toISOString()}`
            );
            const weekData = await weekRes.json();
            setWeekSummary(weekData.summary);

            // Get month summary
            const month = getDateRange('month');
            const monthRes = await fetch(
                `/api/summary?startDate=${month.start.toISOString()}&endDate=${month.end.toISOString()}`
            );
            const monthData = await monthRes.json();
            setMonthSummary(monthData.summary);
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
                <div className="max-w-6xl mx-auto">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-xl font-bold">Admin Dashboard</h1>
                            <p className="text-primary-100 text-sm">Welcome, {user?.name}</p>
                        </div>
                        <Button variant="secondary" size="sm" onClick={handleLogout}>
                            Logout
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto p-4 space-y-4">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Today */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Today</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div>
                                    <p className="text-sm text-gray-600">Collections</p>
                                    <p className="text-xl font-bold">{todaySummary.totalCount}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Amount</p>
                                    <p className="text-2xl font-bold text-primary-600">
                                        {formatCurrency(todaySummary.totalAmount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Commission</p>
                                    <p className="text-lg font-semibold text-success-600">
                                        {formatCurrency(todaySummary.totalCommission)}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* This Week */}
                    <Card>
                        <CardHeader>
                            <CardTitle>This Week</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div>
                                    <p className="text-sm text-gray-600">Collections</p>
                                    <p className="text-xl font-bold">{weekSummary.totalCount}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Amount</p>
                                    <p className="text-2xl font-bold text-primary-600">
                                        {formatCurrency(weekSummary.totalAmount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Commission</p>
                                    <p className="text-lg font-semibold text-success-600">
                                        {formatCurrency(weekSummary.totalCommission)}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* This Month */}
                    <Card>
                        <CardHeader>
                            <CardTitle>This Month</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div>
                                    <p className="text-sm text-gray-600">Collections</p>
                                    <p className="text-xl font-bold">{monthSummary.totalCount}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Amount</p>
                                    <p className="text-2xl font-bold text-primary-600">
                                        {formatCurrency(monthSummary.totalAmount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Commission</p>
                                    <p className="text-lg font-semibold text-success-600">
                                        {formatCurrency(monthSummary.totalCommission)}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Link href="/admin/reports">
                        <Button variant="primary" size="lg" fullWidth>
                            <span className="text-2xl mr-2">📊</span>
                            View Reports
                        </Button>
                    </Link>
                    <Link href="/admin/agents">
                        <Button variant="secondary" size="lg" fullWidth>
                            <span className="text-2xl mr-2">👥</span>
                            Manage Agents
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
