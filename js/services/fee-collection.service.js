import { FeeCollectionRepository } from '../repositories/fee-collection.repository.js';
import { AuditService } from './audit.js';
import { bus } from '../core/event-bus.js';
import { uid, money, inr, localDate } from '../utils/helpers.js';
import { AppConfig } from '../config/app.config.js';

export const FeeCollectionService = {
    async getLedgers() {
        const ledgers = await FeeCollectionRepository.getLedgers();
        return ledgers.sort((a, b) => (b.currentBalance || 0) - (a.currentBalance || 0));
    },

    async collectPayment(studentId, amount, mode = 'UPI') {
        const ledger = await FeeCollectionRepository.getLedgerByStudent(studentId);
        if (!ledger) throw new Error('No fee ledger exists for this student.');
        if (!AppConfig.paymentModes.includes(mode)) throw new Error('Choose a payment mode.');

        const value = money(amount);
        const outstanding = money(ledger.currentBalance);

        if (!Number.isFinite(Number(amount)) || value <= 0) {
            throw new Error('Enter an amount greater than zero.');
        }
        if (value > outstanding) {
            throw new Error(`That is more than the ${inr(outstanding)} still outstanding.`);
        }

        ledger.paidAmount = money((ledger.paidAmount || 0) + value);
        ledger.currentBalance = money(outstanding - value);
        ledger.pendingAmount = ledger.currentBalance;
        ledger.status = ledger.currentBalance <= 0 ? 'Paid' : 'Partly paid';

        const receiptNumber = uid('REC');
        const receipt = await FeeCollectionRepository.commitPayment(ledger, {
            receiptNumber,
            transactionDate: localDate(),
            studentId: ledger.studentId,
            studentName: ledger.studentName,
            amount: value,
            paymentMode: mode
        });

        await AuditService.log('FEE_COLLECTION', 'PAYMENT_RECORDED', receiptNumber, { amount: value, mode });
        bus.emit('finance:revenue-updated', { receiptNumber });
        return { receiptNumber: receipt.receiptNumber, amount: value, balance: ledger.currentBalance };
    }
};
