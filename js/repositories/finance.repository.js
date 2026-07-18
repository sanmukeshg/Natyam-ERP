import { dbService } from '../services/indexeddb.js';

export const FinanceRepository = {
    async getGLEntries() {
        const records = await dbService.getAll('finance');
        return records
            .filter((r) => r.recordType === 'GL_ENTRY')
            .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    }
};
