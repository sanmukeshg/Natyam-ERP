import { dbService } from '../services/indexeddb.js';
import { uid } from '../utils/helpers.js';

export const AttendanceRepository = {
    async getByBatchAndDate(batchId, dateStamp) {
        const all = await dbService.getAll('attendance');
        return all.filter((r) => r.batchId === batchId && r.dateStamp === dateStamp);
    },
    /**
     * One transaction for the whole roll call, so a half-saved sheet is not
     * possible. Records that already exist keep their id and are updated
     * rather than duplicated.
     */
    async saveMany(records) {
        const prepared = records.map((r) => ({ ...r, id: r.id || uid('ATT') }));
        await dbService.putMany('attendance', prepared);
        return prepared;
    }
};
