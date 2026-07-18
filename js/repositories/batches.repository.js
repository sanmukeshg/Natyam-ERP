import { dbService } from '../services/indexeddb.js';
import { uid } from '../utils/helpers.js';

export const BatchesRepository = {
    async getAll() { return await dbService.getAll('batches'); },
    async getById(id) { return await dbService.get('batches', id); },
    async save(batch) {
        if (!batch.id) batch.id = uid('BCH');
        await dbService.put('batches', batch);
        return batch;
    },
    async delete(id) {
        const students = await dbService.getAll('students');
        if (students.some((s) => s.batchId === id)) {
            throw new Error('Students are still assigned to this batch. Move them to another batch first.');
        }
        return await dbService.delete('batches', id);
    }
};
