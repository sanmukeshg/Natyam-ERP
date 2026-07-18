import { FinanceRepository } from '../repositories/finance.repository.js';
import { money } from '../utils/helpers.js';

export const FinanceService = {
    async getLedgerSummary() {
        const gl = await FinanceRepository.getGLEntries();
        const total = (type) => money(
            gl.filter((e) => e.type === type).reduce((sum, e) => sum + (e.amount || 0), 0)
        );
        const income = total('INCOME');
        const expense = total('EXPENSE');
        return { gl, income, expense, net: money(income - expense) };
    }
};
