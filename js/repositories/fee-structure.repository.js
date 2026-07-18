import { dbService } from '../services/indexeddb.js';
import { uid } from '../utils/helpers.js';

export const FeeStructureRepository = {
    async getAll() {
        const records = await dbService.getAll('finance');
        return records.filter((r) => r.recordType === 'FEE_STRUCTURE');
    },
    async findByCourse(course) {
        const all = await this.getAll();
        return all.find((s) => s.course === course && s.status === 'Active') || null;
    },
    async save(structure) {
        structure.recordType = 'FEE_STRUCTURE';
        if (!structure.id) structure.id = uid('FST');
        await dbService.put('finance', structure);
        return structure;
    },
    async delete(id) {
        return await dbService.delete('finance', id);
    }
};
