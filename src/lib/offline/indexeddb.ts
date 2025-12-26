/**
 * IndexedDB wrapper for offline storage
 * Stores collections locally when offline and syncs when online
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface PigmyDB extends DBSchema {
    collections: {
        key: string;
        value: {
            id: string;
            customerId: string;
            customerName: string;
            customerMobile: string;
            agentId: string;
            amount: number;
            date: string;
            remark?: string;
            createdAt: string;
        };
        indexes: { 'by-date': string };
    };
}

const DB_NAME = 'pigmy-collection-db';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<PigmyDB> | null = null;

/**
 * Initialize IndexedDB
 */
export async function initDB(): Promise<IDBPDatabase<PigmyDB>> {
    if (dbInstance) return dbInstance;

    dbInstance = await openDB<PigmyDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
            // Create collections store
            if (!db.objectStoreNames.contains('collections')) {
                const collectionStore = db.createObjectStore('collections', {
                    keyPath: 'id',
                });
                collectionStore.createIndex('by-date', 'date');
            }
        },
    });

    return dbInstance;
}

/**
 * Add a collection to offline queue
 */
export async function addOfflineCollection(collection: {
    customerId: string;
    customerName: string;
    customerMobile: string;
    agentId: string;
    amount: number;
    date: Date;
    remark?: string;
}): Promise<string> {
    const db = await initDB();
    const id = `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    await db.add('collections', {
        id,
        customerId: collection.customerId,
        customerName: collection.customerName,
        customerMobile: collection.customerMobile,
        agentId: collection.agentId,
        amount: collection.amount,
        date: collection.date.toISOString(),
        remark: collection.remark,
        createdAt: new Date().toISOString(),
    });

    return id;
}

/**
 * Get all pending collections
 */
export async function getPendingCollections() {
    const db = await initDB();
    return db.getAll('collections');
}

/**
 * Get pending collections count
 */
export async function getPendingCount(): Promise<number> {
    const db = await initDB();
    return db.count('collections');
}

/**
 * Remove a collection from offline queue
 */
export async function removeOfflineCollection(id: string): Promise<void> {
    const db = await initDB();
    await db.delete('collections', id);
}

/**
 * Clear all offline collections
 */
export async function clearAllOfflineCollections(): Promise<void> {
    const db = await initDB();
    const tx = db.transaction('collections', 'readwrite');
    await tx.store.clear();
    await tx.done;
}

/**
 * Get collections by date range
 */
export async function getCollectionsByDateRange(
    startDate: Date,
    endDate: Date
) {
    const db = await initDB();
    const allCollections = await db.getAll('collections');

    return allCollections.filter((collection) => {
        const collectionDate = new Date(collection.date);
        return collectionDate >= startDate && collectionDate <= endDate;
    });
}
