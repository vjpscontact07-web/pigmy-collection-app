/**
 * Sync engine for offline collections
 * Automatically syncs pending collections when online
 */

import {
    getPendingCollections,
    removeOfflineCollection,
    getPendingCount,
} from './indexeddb';

let syncInProgress = false;

/**
 * Sync all pending collections to server
 */
export async function syncPendingCollections(): Promise<{
    success: number;
    failed: number;
    errors: string[];
}> {
    if (syncInProgress) {
        console.log('Sync already in progress');
        return { success: 0, failed: 0, errors: [] };
    }

    if (!navigator.onLine) {
        console.log('Cannot sync: offline');
        return { success: 0, failed: 0, errors: ['Device is offline'] };
    }

    syncInProgress = true;
    const results = {
        success: 0,
        failed: 0,
        errors: [] as string[],
    };

    try {
        const pendingCollections = await getPendingCollections();

        if (pendingCollections.length === 0) {
            console.log('No pending collections to sync');
            return results;
        }

        console.log(`Syncing ${pendingCollections.length} pending collections...`);

        // Sync each collection
        for (const collection of pendingCollections) {
            try {
                const response = await fetch('/api/collections', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        customerId: collection.customerId,
                        amount: collection.amount,
                        date: collection.date,
                        remark: collection.remark,
                        localId: collection.id,
                    }),
                });

                if (response.ok) {
                    // Successfully synced, remove from local storage
                    await removeOfflineCollection(collection.id);
                    results.success++;
                    console.log(`✓ Synced collection ${collection.id}`);
                } else {
                    const error = await response.text();
                    results.failed++;
                    results.errors.push(`Failed to sync ${collection.id}: ${error}`);
                    console.error(`✗ Failed to sync collection ${collection.id}:`, error);
                }
            } catch (error) {
                results.failed++;
                const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                results.errors.push(`Error syncing ${collection.id}: ${errorMessage}`);
                console.error(`✗ Error syncing collection ${collection.id}:`, error);
            }
        }

        console.log(`Sync complete: ${results.success} success, ${results.failed} failed`);
    } catch (error) {
        console.error('Sync error:', error);
        results.errors.push(error instanceof Error ? error.message : 'Unknown error');
    } finally {
        syncInProgress = false;
    }

    return results;
}

/**
 * Start auto-sync listener
 * Automatically syncs when device comes online
 */
export function startAutoSync(): void {
    if (typeof window === 'undefined') return;

    // Sync when coming online
    window.addEventListener('online', async () => {
        console.log('Device is online, starting auto-sync...');
        const count = await getPendingCount();
        if (count > 0) {
            await syncPendingCollections();
        }
    });

    // Also check periodically if online
    setInterval(async () => {
        if (navigator.onLine) {
            const count = await getPendingCount();
            if (count > 0 && !syncInProgress) {
                await syncPendingCollections();
            }
        }
    }, 30000); // Check every 30 seconds
}

/**
 * Get sync status
 */
export function isSyncing(): boolean {
    return syncInProgress;
}
