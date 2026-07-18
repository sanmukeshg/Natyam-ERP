import { dbService } from '../services/indexeddb.js';
export const DashboardRepository = {
    async getStudents() { return await dbService.getAll('students') || []; },
    async getAdmissions() { return await dbService.getAll('admissions') || []; },
    async getFinance() { return await dbService.getAll('finance') || []; }
};