'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card';
import { Input } from '@/components/Input';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils/format';
import { exportToCSV } from '@/lib/utils/export';

interface Collection {
    id: string;
    amount: number;
    date: string;
    remark?: string;
    customer: {
        name: string;
        mobile: string;
    };
    agent: {
        name: string;
        agentId: string;
        commissionPercentage: number;
    };
}

export default function ReportsPage() {
    const [collections, setCollections] = useState<Collection[]>([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(false);
    const [summary, setSummary] = useState({
        totalAmount: 0,
        totalCount: 0,
        totalCommission: 0,
    });

    const fetchReport = async () => {
        if (!startDate || !endDate) {
            alert('Please select both start and end dates');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(
                `/api/summary?startDate=${new Date(startDate).toISOString()}&endDate=${new Date(endDate).toISOString()}`
            );
            const data = await res.json();
            setCollections(data.collections || []);
            setSummary(data.summary);
        } catch (error) {
            console.error('Error fetching report:', error);
            alert('Failed to fetch report');
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (collections.length === 0) {
            alert('No data to export');
            return;
        }

        const exportData = collections.map((c) => ({
            Date: formatDate(c.date),
            Customer: c.customer.name,
            Mobile: c.customer.mobile,
            Agent: c.agent.name,
            'Agent ID': c.agent.agentId,
            Amount: c.amount,
            'Commission %': c.agent.commissionPercentage,
            Commission: (c.amount * c.agent.commissionPercentage) / 100,
            Remark: c.remark || '',
        }));

        const filename = `collections_${startDate}_to_${endDate}.csv`;
        exportToCSV(exportData, filename);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-primary-600 text-white p-4 shadow-md">
                <div className="max-w-6xl mx-auto flex items-center gap-4">
                    <Link href="/admin/dashboard">
                        <Button variant="secondary" size="sm">
                            ← Back
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold">Reports</h1>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-6xl mx-auto p-4 space-y-4">
                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Generate Report</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Input
                                label="Start Date"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                            <Input
                                label="End Date"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                            <div className="flex items-end">
                                <Button
                                    variant="primary"
                                    size="md"
                                    fullWidth
                                    onClick={fetchReport}
                                    disabled={loading}
                                >
                                    {loading ? 'Loading...' : 'Generate Report'}
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Summary */}
                {collections.length > 0 && (
                    <>
                        <Card>
                            <CardHeader>
                                <div className="flex justify-between items-center">
                                    <CardTitle>Summary</CardTitle>
                                    <Button variant="success" size="sm" onClick={handleExport}>
                                        📥 Export CSV
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Total Collections</p>
                                        <p className="text-2xl font-bold">{summary.totalCount}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Total Amount</p>
                                        <p className="text-2xl font-bold text-primary-600">
                                            {formatCurrency(summary.totalAmount)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Total Commission</p>
                                        <p className="text-2xl font-bold text-success-600">
                                            {formatCurrency(summary.totalCommission)}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Collections Table */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Collections Detail</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="text-left p-2">Date</th>
                                                <th className="text-left p-2">Customer</th>
                                                <th className="text-left p-2">Agent</th>
                                                <th className="text-right p-2">Amount</th>
                                                <th className="text-right p-2">Commission</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {collections.map((collection) => (
                                                <tr key={collection.id} className="border-b hover:bg-gray-50">
                                                    <td className="p-2">{formatDate(collection.date)}</td>
                                                    <td className="p-2">
                                                        <div>
                                                            <p className="font-medium">{collection.customer.name}</p>
                                                            <p className="text-xs text-gray-600">
                                                                {collection.customer.mobile}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="p-2">
                                                        <div>
                                                            <p className="font-medium">{collection.agent.name}</p>
                                                            <p className="text-xs text-gray-600">
                                                                {collection.agent.agentId}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="p-2 text-right font-semibold">
                                                        {formatCurrency(collection.amount)}
                                                    </td>
                                                    <td className="p-2 text-right text-success-600 font-semibold">
                                                        {formatCurrency(
                                                            (collection.amount * collection.agent.commissionPercentage) /
                                                            100
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </div>
    );
}
