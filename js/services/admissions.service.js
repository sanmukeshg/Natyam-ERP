import { AdmissionsRepository } from '../repositories/admissions.repository.js';
import { StudentService } from './students.service.js';
import { AuditService } from './audit.js';
import { AppConfig } from '../config/app.config.js';
import { uid } from '../utils/helpers.js';

export const AdmissionsService = {
    async getAdmissions() {
        const list = await AdmissionsRepository.getAll();
        return list.sort((a, b) => (a.status === 'Verified' ? 1 : 0) - (b.status === 'Verified' ? 1 : 0));
    },

    async createAdmission({ name, courseLevel }) {
        const cleanName = String(name || '').trim();
        if (!cleanName) throw new Error('Enter the applicant\u2019s name.');
        if (!AppConfig.courseLevels.includes(courseLevel)) throw new Error('Choose a course level.');

        const admission = await AdmissionsRepository.save({
            id: uid('ADM'),
            name: cleanName,
            courseLevel,
            branch: AppConfig.branchName,
            status: 'Pending approval'
        });
        await AuditService.log('ADMISSIONS', 'CREATE', admission.id);
        return admission;
    },

    async approve(id) {
        const admission = await AdmissionsRepository.getById(id);
        if (!admission) throw new Error('That application no longer exists.');
        if (admission.status === 'Verified') throw new Error('This application has already been approved.');

        admission.status = 'Verified';
        await AdmissionsRepository.save(admission);
        const student = await StudentService.convertFromAdmission(admission);
        await AuditService.log('ADMISSIONS', 'APPROVE', id, { studentId: student.id });
        return student;
    }
};
