import { dbService } from '../services/indexeddb.js';
import { uid } from '../utils/helpers.js';

export const AdmissionsRepository = {
    async getAll() { return await dbService.getAll('admissions'); },
    async getById(id) { return await dbService.get('admissions', id); },
    async save(admission) {
        if (!admission.id) admission.id = uid('ADM');
        await dbService.put('admissions', admission);
        return admission;
    }
};
