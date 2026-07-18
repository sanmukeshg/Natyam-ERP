import { AttendanceRepository } from '../repositories/attendance.repository.js';
import { BatchesRepository } from '../repositories/batches.repository.js';
import { StudentsRepository } from '../repositories/students.repository.js';
import { AuditService } from './audit.js';

export const AttendanceService = {
    async getContext(batchId, dateStamp) {
        const batches = await BatchesRepository.getAll();
        const activeBatches = batches.filter((b) => b.status === 'Active');

        const stillExists = activeBatches.some((b) => b.id === batchId);
        const selectedBatchId = stillExists ? batchId : (activeBatches[0]?.id || null);

        const allStudents = await StudentsRepository.getAll();
        const batchStudents = allStudents
            .filter((s) => s.batchId === selectedBatchId && s.status === 'Active')
            .sort((a, b) => String(a.name).localeCompare(String(b.name)));

        const existing = selectedBatchId
            ? await AttendanceRepository.getByBatchAndDate(selectedBatchId, dateStamp)
            : [];

        // Unassigned students are surfaced so an empty sheet explains itself.
        const unassignedCount = allStudents.filter((s) => s.status === 'Active' && !s.batchId).length;

        return {
            activeBatches,
            selectedBatchId,
            batchStudents,
            unassignedCount,
            recordMap: new Map(existing.map((r) => [r.studentId, r]))
        };
    },

    async commitRollCall(records, batchId, dateStamp) {
        if (!batchId) throw new Error('Choose a batch before saving the roll call.');
        if (!records.length) throw new Error('There are no students on this sheet.');
        const saved = await AttendanceRepository.saveMany(records);
        await AuditService.log('ATTENDANCE', 'COMMIT', batchId, { count: saved.length, dateStamp });
        return saved.length;
    }
};
