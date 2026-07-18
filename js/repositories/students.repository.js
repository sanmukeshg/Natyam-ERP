import { dbService } from '../services/indexeddb.js';
import { uid } from '../utils/helpers.js';

export const StudentsRepository = {
    async getAll() { return await dbService.getAll('students'); },
    async getById(id) { return await dbService.get('students', id); },
    async save(student) {
        if (!student.id) student.id = uid('STU');
        // Aadhaar numbers are never stored in the clear.
        if (student.aadhaar) student.aadhaar = '[Aadhaar redacted]';
        await dbService.put('students', student);
        return student;
    },
    async delete(id) {
        const attendance = await dbService.getAll('attendance');
        if (attendance.some((a) => a.studentId === id)) {
            throw new Error('This student appears on saved attendance sheets, so the record cannot be removed. Mark them Inactive instead.');
        }
        return await dbService.delete('students', id);
    }
};
