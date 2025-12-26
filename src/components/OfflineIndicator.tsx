'use client';

import { useEffect, useState } from 'react';

export function OfflineIndicator() {
    const [isOnline, setIsOnline] = useState(true);
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        // Check online status
        setIsOnline(navigator.onLine);

        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Check pending sync items (will implement with IndexedDB)
    useEffect(() => {
        const checkPending = async () => {
            // TODO: Get count from IndexedDB
            // For now, just set to 0
            setPendingCount(0);
        };

        checkPending();
        const interval = setInterval(checkPending, 5000);

        return () => clearInterval(interval);
    }, []);

    if (isOnline && pendingCount === 0) return null;

    return (
        <div className="fixed top-0 left-0 right-0 z-40">
            {!isOnline && (
                <div className="bg-danger-600 text-white px-4 py-2 text-center text-sm font-medium">
                    📡 You are offline. Collections will be saved locally.
                </div>
            )}
            {isOnline && pendingCount > 0 && (
                <div className="bg-primary-600 text-white px-4 py-2 text-center text-sm font-medium">
                    🔄 Syncing {pendingCount} pending collection{pendingCount > 1 ? 's' : ''}...
                </div>
            )}
        </div>
    );
}
