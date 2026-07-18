import { FeeStructureRepository } from '../repositories/fee-structure.repository.js';
import { AuditService } from './audit.js';
import { AppConfig } from '../config/app.config.js';
import { money } from '../utils/helpers.js';

export const FeeStructureService = {
    async getStructures() { return await FeeStructureRepository.getAll(); },

    async createStructure({ feeStructureName, course, academicYear, totalAmount }) {
        const name = String(feeStructureName || '').trim();
        if (!name) throw new Error('Give the fee structure a name.');
        if (!AppConfig.courseLevels.includes(course)) throw new Error('Choose a course level.');
        const amount = money(totalAmount);
        if (amount <= 0) throw new Error('Enter a total amount greater than zero.');

        const structure = await FeeStructureRepository.save({
            feeStructureName: name,
            course,
            academicYear: String(academicYear || '').trim() || '2026-27',
            totalAmount: amount,
            status: 'Active'
        });
        await AuditService.log('FEE_STRUCTURE', 'CREATE', structure.id);
        return structure;
    },

    async deleteStructure(id) {
        await FeeStructureRepository.delete(id);
        await AuditService.log('FEE_STRUCTURE', 'DELETE', id);
        return true;
    }
};
