import { AppConfig } from '../config/app.config.js';

class IndexedDBService {
    constructor() {
        this.db = null;
        this.opening = null;
    }

    init() {
        if (this.db) return Promise.resolve(this.db);
        if (this.opening) return this.opening;

        this.opening = new Promise((resolve, reject) => {
            const request = indexedDB.open(AppConfig.db.name, AppConfig.db.version);

            request.onupgradeneeded = () => {
                const db = request.result;
                const tx = request.transaction;
                Object.entries(AppConfig.db.stores).forEach(([name, cfg]) => {
                    const store = db.objectStoreNames.contains(name)
                        ? tx.objectStore(name)
                        : db.createObjectStore(name, { keyPath: cfg.keyPath });
                    // Add indices that are missing, so an existing database
                    // picks up new ones instead of silently lacking them.
                    cfg.indices.forEach((index) => {
                        if (!store.indexNames.contains(index)) {
                            store.createIndex(index, index, { unique: false });
                        }
                    });
                });
            };

            request.onsuccess = () => {
                this.db = request.result;
                this.db.onversionchange = () => {
                    this.db.close();
                    this.db = null;
                    this.opening = null;
                };
                resolve(this.db);
            };

            request.onerror = () => reject(request.error || new Error('The local database could not be opened.'));

            request.onblocked = () => reject(new Error(
                'Another tab is running an older version of Natyam ERP. Close it and reload this page.'
            ));
        });

        this.opening.catch(() => { this.opening = null; });
        return this.opening;
    }

    /**
     * Run a callback inside one transaction. Pass an array of store names
     * to work across stores atomically.
     */
    async execute(storeNames, mode, callback) {
        const db = await this.init();
        const isMulti = Array.isArray(storeNames);
        const names = isMulti ? storeNames : [storeNames];

        const missing = names.filter((n) => !db.objectStoreNames.contains(n));
        if (missing.length) {
            throw new Error(`The local database is missing: ${missing.join(', ')}. Increase AppConfig.db.version to rebuild it.`);
        }

        return new Promise((resolve, reject) => {
            let tx;
            try {
                tx = db.transaction(names, mode);
            } catch (err) {
                return reject(err);
            }

            const stores = isMulti ? names.map((n) => tx.objectStore(n)) : tx.objectStore(names[0]);
            let result;

            try {
                const out = callback(stores, tx);
                if (out instanceof IDBRequest) {
                    out.onsuccess = () => { result = out.result; };
                } else {
                    result = out;
                }
            } catch (err) {
                try { tx.abort(); } catch { /* already aborted */ }
                return reject(err);
            }

            tx.oncomplete = () => resolve(result);
            tx.onabort = () => reject(tx.error || new Error('The write was rolled back.'));
            tx.onerror = () => reject(tx.error || new Error('The database transaction failed.'));
        });
    }

    put(store, data) {
        return this.execute(store, 'readwrite', (s) => s.put(data));
    }

    /** Write many records in a single transaction: all succeed or none do. */
    async putMany(store, items) {
        await this.execute(store, 'readwrite', (s) => {
            items.forEach((item) => s.put(item));
            return null;
        });
        return items.length;
    }

    get(store, key) {
        return this.execute(store, 'readonly', (s) => s.get(key));
    }

    async getAll(store) {
        return (await this.execute(store, 'readonly', (s) => s.getAll())) || [];
    }

    delete(store, key) {
        return this.execute(store, 'readwrite', (s) => s.delete(key));
    }

    count(store) {
        return this.execute(store, 'readonly', (s) => s.count());
    }
}

export const dbService = new IndexedDBService();
