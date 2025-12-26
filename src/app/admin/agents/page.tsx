'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card';

interface Agent {
    id: string;
    name: string;
    agentId: string;
    email: string;
    phone?: string;
    commissionPercentage: number;
    isActive: boolean;
}

export default function AgentsPage() {
    const [agents, setAgents] = useState<Agent[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAgents();
    }, []);

    const fetchAgents = async () => {
        try {
            const res = await fetch('/api/users?role=AGENT');
            const data = await res.json();
            setAgents(data.users || []);
        } catch (error) {
            console.error('Error fetching agents:', error);
        } finally {
            setLoading(false);
        }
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
                <div className="max-w-6xl mx-auto flex items-center gap-4">
                    <Link href="/admin/dashboard">
                        <Button variant="secondary" size="sm">
                            ← Back
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold">Manage Agents</h1>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-6xl mx-auto p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {agents.map((agent) => (
                        <Card key={agent.id}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle>{agent.name}</CardTitle>
                                        <p className="text-sm text-gray-600">ID: {agent.agentId}</p>
                                    </div>
                                    <span
                                        className={`px-2 py-1 rounded text-xs font-semibold ${agent.isActive
                                                ? 'bg-success-100 text-success-700'
                                                : 'bg-gray-200 text-gray-700'
                                            }`}
                                    >
                                        {agent.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2 text-sm">
                                    <div>
                                        <p className="text-gray-600">Email</p>
                                        <p className="font-medium">{agent.email}</p>
                                    </div>
                                    {agent.phone && (
                                        <div>
                                            <p className="text-gray-600">Phone</p>
                                            <p className="font-medium">{agent.phone}</p>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-gray-600">Commission</p>
                                        <p className="font-medium text-success-600">
                                            {agent.commissionPercentage}%
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {agents.length === 0 && (
                    <Card>
                        <CardContent>
                            <p className="text-center text-gray-500 py-8">No agents found</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
