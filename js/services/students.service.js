import { StudentsRepository } from '../repositories/students.repository.js';
import { BatchesRepository } from '../repositories/batches.repository.js';
import { FeeStructureRepository } from '../repositories/fee-structure.repository.js';
import { FeeCollectionRepository } from '../repositories/fee-collection.repository.js';
import { AuditService } from './audit.js';
import { uid, localDate, money } from '../utils/helpers.js';

const DEFAULT_TUITION = 15000;

export const StudentService = {
    async getStudents() { return await StudentsRepository.getAll(); },

    async getRoster() {
        const [students, batches] = await Promise.all([
            StudentsRepository.getAll(),
            BatchesRepository.getAll()
        ]);
        const activeBatches = batches.filter((b) => b.status === 'Active');
        const byId = new Map(batches.map((b) => [b.id, b]));
        return {
            students: students.map((s) => ({ ...s, batchName: byId.get(s.batchId)?.batchName || null })),
            activeBatches
        };
    },

    async assignBatch(studentId, batchId) {
        const student = await StudentsRepository.getById(studentId);
        if (!student) throw new Error('That student record no longer exists.');
        student.batchId = batchId || null;
        await StudentsRepository.save(student);
        await AuditService.log('STUDENTS', 'ASSIGN_BATCH', studentId, { batchId });
        return student;
    },

    async deleteStudent(id) {
        await StudentsRepository.delete(id);
        await AuditService.log('STUDENTS', 'DELETE', id);
        return true;
    },

    /**
     * Turns an approved application into a student, a batch placement and a
     * fee ledger. The old build never set batchId, so provisioned students
     * never showed up on the attendance sheet.
     */
    async convertFromAdmission(admission) {
        const batches = await BatchesRepository.getAll();
        const match = batches.find(
            (b) => b.status === 'Active' && b.curriculumLevel === admission.courseLevel
        ) || batches.find((b) => b.status === 'Active');

        const student = await StudentsRepository.save({
            id: uid('STU'),
            admissionNumber: admission.id,
            name: admission.name,
            course: admission.courseLevel,
            branch: admission.branch,
            batchId: match ? match.id : null,
            status: 'Active',
            joiningDate: localDate()
        });

        const structure = await FeeStructureRepository.findByCourse(admission.courseLevel);
        const tuition = money(structure?.totalAmount ?? DEFAULT_TUITION);

        await FeeCollectionRepository.saveLedger({
            id: uid('LDG'),
            recordType: 'FEE_LEDGER',
            studentId: student.id,
            studentName: student.name,
            branch: student.branch,
            feeStructureId: structure?.id || null,
            openingBalance: tuition,
            currentBalance: tuition,
            paidAmount: 0,
            pendingAmount: tuition,
            status: 'Unpaid'
        });

        await AuditService.log('STUDENTS', 'PROVISIONED', student.id, { batchId: student.batchId, tuition });
        return student;
    }
};
