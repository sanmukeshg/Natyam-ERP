import { BatchesRepository } from '../repositories/batches.repository.js';
import { AuditService } from './audit.js';
import { AppConfig } from '../config/app.config.js';
import { uid } from '../utils/helpers.js';

export const BatchesService = {
    async getBatches() { return await BatchesRepository.getAll(); },

    async createBatch({ batchName, faculty, curriculumLevel, batchCode }) {
        const name = String(batchName || '').trim();
        const guru = String(faculty || '').trim();
        if (!name) throw new Error('Give the batch a name.');
        if (!guru) throw new Error('Name the guru leading this batch.');
        if (!AppConfig.courseLevels.includes(curriculumLevel)) throw new Error('Choose a course level.');

        const batch = await BatchesRepository.save({
            id: uid('BCH'),
            batchCode: String(batchCode || '').trim() || `KUC-${Date.now().toString(36).toUpperCase().slice(-5)}`,
            batchName: name,
            faculty: guru,
            curriculumLevel,
            branch: AppConfig.branchName,
            status: 'Active'
        });
        await AuditService.log('BATCHES', 'CREATE', batch.id);
        return batch;
    },

    async deleteBatch(id) {
        await BatchesRepository.delete(id);
        await AuditService.log('BATCHES', 'DELETE', id);
        return true;
    }
};
