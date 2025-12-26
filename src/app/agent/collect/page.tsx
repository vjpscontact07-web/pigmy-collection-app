'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/Button';
import { Input, Select, Textarea } from '@/components/Input';
import { Modal } from '@/components/Modal';
import { formatCurrency } from '@/lib/utils/format';
import {
    generateCollectionMessage,
    openWhatsApp,
    openSMS,
    isMobileDevice,
} from '@/lib/utils/messaging';
import { addOfflineCollection } from '@/lib/offline/indexeddb';

interface Customer {
    id: string;
    name: string;
    mobile: string;
}

export default function CollectPage() {
    const router = useRouter();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [selectedCustomerId, setSelectedCustomerId] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [remark, setRemark] = useState('');
    const [loading, setLoading] = useState(false);
    const [showMessageModal, setShowMessageModal] = useState(false);
    const [savedCollection, setSavedCollection] = useState<{
        customerName: string;
        customerMobile: string;
        amount: number;
        date: Date;
    } | null>(null);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await fetch('/api/customers');
            const data = await res.json();
            setCustomers(data.customers || []);
        } catch (error) {
            console.error('Error fetching customers:', error);
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const customer = customers.find((c) => c.id === selectedCustomerId);
        if (!customer) {
            alert('Please select a customer');
            setLoading(false);
            return;
        }

        const collectionData = {
            customerId: selectedCustomerId,
            customerName: customer.name,
            customerMobile: customer.mobile,
            agentId: '', // Will be set by server
            amount: parseFloat(amount),
            date: new Date(date),
            remark: remark || undefined,
        };

        try {
            if (navigator.onLine) {
                // Online: Save to server
                const response = await fetch('/api/collections', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        customerId: selectedCustomerId,
                        amount: parseFloat(amount),
                        date: new Date(date).toISOString(),
                        remark: remark || undefined,
                    }),
                });

                if (!response.ok) {
                    throw new Error('Failed to save collection');
                }
            } else {
                // Offline: Save to IndexedDB
                await addOfflineCollection(collectionData);
                alert('Saved offline. Will sync when online.');
            }

            // Show message modal
            setSavedCollection({
                customerName: customer.name,
                customerMobile: customer.mobile,
                amount: parseFloat(amount),
                date: new Date(date),
            });
            setShowMessageModal(true);

            // Reset form
            setSelectedCustomerId('');
            setAmount('');
            setDate(new Date().toISOString().split('T')[0]);
            setRemark('');
        } catch (error) {
            console.error('Error saving collection:', error);
            alert('Failed to save collection. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSendWhatsApp = () => {
        if (savedCollection) {
            const message = generateCollectionMessage(
                savedCollection.customerName,
                savedCollection.amount,
                savedCollection.date
            );
            openWhatsApp(savedCollection.customerMobile, message);
            setShowMessageModal(false);
        }
    };

    const handleSendSMS = () => {
        if (savedCollection) {
            const message = generateCollectionMessage(
                savedCollection.customerName,
                savedCollection.amount,
                savedCollection.date
            );
            openSMS(savedCollection.customerMobile, message);
            setShowMessageModal(false);
        }
    };

    const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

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
                    <h1 className="text-xl font-bold">New Collection</h1>
                </div>
            </div>

            {/* Form */}
            <div className="max-w-4xl mx-auto p-4">
                <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
                    <Select
                        label="Customer"
                        value={selectedCustomerId}
                        onChange={(e) => setSelectedCustomerId(e.target.value)}
                        options={[
                            { value: '', label: 'Select a customer' },
                            ...customers.map((c) => ({ value: c.id, label: c.name })),
                        ]}
                        required
                    />

                    {selectedCustomer && (
                        <div className="mb-4 p-3 bg-primary-50 rounded-lg">
                            <p className="text-sm text-gray-600">Mobile</p>
                            <p className="font-medium">{selectedCustomer.mobile}</p>
                        </div>
                    )}

                    <Input
                        label="Amount (₹)"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Enter amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                        inputMode="decimal"
                    />

                    <Input
                        label="Date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />

                    <Textarea
                        label="Remark (Optional)"
                        placeholder="Add any notes..."
                        value={remark}
                        onChange={(e) => setRemark(e.target.value)}
                        rows={3}
                    />

                    <Button
                        type="submit"
                        variant="success"
                        size="lg"
                        fullWidth
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="spinner" />
                                Saving...
                            </span>
                        ) : (
                            <>💾 Save Collection</>
                        )}
                    </Button>
                </form>
            </div>

            {/* Message Modal */}
            <Modal
                isOpen={showMessageModal}
                onClose={() => setShowMessageModal(false)}
                title="Send Confirmation"
                size="md"
            >
                <div className="space-y-4">
                    <p className="text-gray-700">
                        Collection saved successfully! Send confirmation to customer?
                    </p>

                    {savedCollection && (
                        <div className="p-4 bg-gray-50 rounded-lg text-sm">
                            <p className="font-medium mb-2">Message Preview:</p>
                            <p className="text-gray-700">
                                {generateCollectionMessage(
                                    savedCollection.customerName,
                                    savedCollection.amount,
                                    savedCollection.date
                                )}
                            </p>
                        </div>
                    )}

                    <div className="space-y-3">
                        <Button
                            variant="success"
                            size="lg"
                            fullWidth
                            onClick={handleSendWhatsApp}
                        >
                            <span className="text-xl mr-2">📱</span>
                            Send via WhatsApp
                        </Button>

                        {isMobileDevice() && (
                            <Button
                                variant="primary"
                                size="lg"
                                fullWidth
                                onClick={handleSendSMS}
                            >
                                <span className="text-xl mr-2">💬</span>
                                Send via SMS
                            </Button>
                        )}

                        <Button
                            variant="secondary"
                            size="md"
                            fullWidth
                            onClick={() => setShowMessageModal(false)}
                        >
                            Skip
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
