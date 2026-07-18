import { DashboardRepository } from '../repositories/dashboard.repository.js';
import { money } from '../utils/helpers.js';

export const DashboardService = {
    async getKPIs() {
        const [students, admissions, finance] = await Promise.all([
            DashboardRepository.getStudents(),
            DashboardRepository.getAdmissions(),
            DashboardRepository.getFinance()
        ]);

        const ledgers = finance.filter((f) => f.recordType === 'FEE_LEDGER');
        const glEntries = finance.filter((f) => f.recordType === 'GL_ENTRY');

        return {
            activeStudents: students.filter((s) => s.status === 'Active').length,
            unassignedStudents: students.filter((s) => s.status === 'Active' && !s.batchId).length,
            pendingAdmissions: admissions.filter((a) => a.status !== 'Verified').length,
            outstandingDeficit: money(ledgers.reduce((sum, l) => sum + (l.currentBalance || 0), 0)),
            collectedToDate: money(
                glEntries.filter((e) => e.type === 'INCOME').reduce((sum, e) => sum + (e.amount || 0), 0)
            )
        };
    }
};
