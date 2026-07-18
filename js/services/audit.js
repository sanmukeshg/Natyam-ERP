import { dbService } from './indexeddb.js';
import { uid } from '../utils/helpers.js';

export const AuditService = {
    async log(module, operation, targetId, meta = {}) {
        const entry = {
            id: uid('AUD'),
            timestamp: new Date().toISOString(),
            module,
            operation,
            targetId,
            user: 'Acharya Mohan',
            meta
        };
        // An audit write must never break the operation it is recording.
        try {
            await dbService.put('audit_logs', entry);
        } catch (err) {
            console.error('Audit entry could not be written:', err);
        }
    }
};
