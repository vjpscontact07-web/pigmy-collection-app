'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card';
import { Input } from '@/components/Input';
import { formatCurrency, formatDate } from '@/lib/utils/format';

interface Collection {
    id: string;
    amount: number;
    date: string;
    remark?: string;
    customer: {
        name: string;
        mobile: string;
    };
}

export default function HistoryPage() {
    const [collections, setCollections] = useState<Collection[]>([]);
    const [filteredCollections, setFilteredCollections] = useState<Collection[]>([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        fetchCollections();
    }, []);

    useEffect(() => {
        filterCollections();
    }, [collections, startDate, endDate]);

    const fetchCollections = async () => {
        try {
            const res = await fetch('/api/collections');
            const data = await res.json();
            setCollections(data.collections || []);
        } catch (error) {
            console.error('Error fetching collections:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterCollections = () => {
        let filtered = [...collections];

        if (startDate) {
            filtered = filtered.filter(
                (c) => new Date(c.date) >= new Date(startDate)
            );
        }

        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            filtered = filtered.filter((c) => new Date(c.date) <= end);
        }

        setFilteredCollections(filtered);
        setTotal(filtered.reduce((sum, c) => sum + c.amount, 0));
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
                <div className="max-w-4xl mx-auto flex items-center gap-4">
                    <Link href="/agent/dashboard">
                        <Button variant="secondary" size="sm">
                            ← Back
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold">Collection History</h1>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto p-4 space-y-4">
                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Filter by Date</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4">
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
                        </div>
                        {(startDate || endDate) && (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                    setStartDate('');
                                    setEndDate('');
                                }}
                            >
                                Clear Filters
                            </Button>
                        )}
                    </CardContent>
                </Card>

                {/* Summary */}
                <Card>
                    <CardContent>
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-gray-600">Total Collections</p>
                                <p className="text-xl font-bold">{filteredCollections.length}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-600">Total Amount</p>
                                <p className="text-2xl font-bold text-primary-600">
                                    {formatCurrency(total)}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Collections List */}
                {filteredCollections.length === 0 ? (
                    <Card>
                        <CardContent>
                            <p className="text-center text-gray-500 py-8">
                                No collections found
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {filteredCollections.map((collection) => (
                            <Card key={collection.id} hoverable>
                                <CardContent>
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <p className="font-semibold text-lg">
                                                {collection.customer.name}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {collection.customer.mobile}
                                            </p>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {formatDate(collection.date)}
                                            </p>
                                            {collection.remark && (
                                                <p className="text-sm text-gray-600 mt-1 italic">
                                                    "{collection.remark}"
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-primary-600">
                                                {formatCurrency(collection.amount)}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
