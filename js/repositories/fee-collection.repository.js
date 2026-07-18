import { dbService } from '../services/indexeddb.js';
import { uid, money } from '../utils/helpers.js';

export const FeeCollectionRepository = {
    async getLedgers() {
        const records = await dbService.getAll('finance');
        return records.filter((r) => r.recordType === 'FEE_LEDGER');
    },
    async getLedgerByStudent(studentId) {
        const ledgers = await this.getLedgers();
        return ledgers.find((l) => l.studentId === studentId) || null;
    },
    async saveLedger(ledger) {
        ledger.recordType = 'FEE_LEDGER';
        if (!ledger.id) ledger.id = uid('LDG');
        await dbService.put('finance', ledger);
        return ledger;
    },
    /**
     * The ledger update, the receipt and the ledger entry are written in one
     * transaction. Previously a failure between them left the books unbalanced.
     */
    async commitPayment(ledger, transaction) {
        ledger.recordType = 'FEE_LEDGER';
        const receipt = {
            ...transaction,
            id: uid('TXN'),
            recordType: 'FEE_TRANSACTION'
        };
        const glEntry = {
            id: uid('GLE'),
            recordType: 'GL_ENTRY',
            voucherNumber: uid('VOU-INC'),
            date: transaction.transactionDate,
            type: 'INCOME',
            category: 'Tuition fee collection',
            amount: money(transaction.amount),
            reference: transaction.receiptNumber,
            paymentMode: transaction.paymentMode
        };

        await dbService.execute('finance', 'readwrite', (store) => {
            store.put(ledger);
            store.put(receipt);
            store.put(glEntry);
            return null;
        });

        return receipt;
    }
};
