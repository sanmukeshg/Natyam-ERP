import { UI } from '../../components/library.js';
import { escapeHtml, inr } from '../../utils/helpers.js';

export const FeeCollectionTemplate = {
    render(ledgers) {
        const rows = ledgers.map((l) => {
            const settled = (l.currentBalance || 0) <= 0;
            return `
                <tr>
                    <td>
                        <strong>${escapeHtml(l.studentName)}</strong>
                        <div class="sub mono">${escapeHtml(l.studentId)}</div>
                    </td>
                    <td>${inr(l.openingBalance)}</td>
                    <td class="amount-in">${inr(l.paidAmount)}</td>
                    <td class="${settled ? 'muted' : 'amount-out'}">${inr(l.currentBalance)}</td>
                    <td>${UI.badge(l.status || 'Unpaid', settled ? 'success' : 'danger')}</td>
                    <td class="cell-right">
                        ${settled
                            ? '<span class="muted">Settled</span>'
                            : `<button class="btn btn-sm btn-primary btn-collect"
                                    data-id="${escapeHtml(l.studentId)}"
                                    data-name="${escapeHtml(l.studentName)}"
                                    data-bal="${escapeHtml(l.currentBalance)}">Record payment</button>`}
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div class="page-headline">
                <div>
                    <h2>Fee collection</h2>
                    <p>Record a payment and a receipt plus a ledger entry are created automatically.</p>
                </div>
            </div>
            ${UI.table(
                ['Student', 'Fee', 'Paid', 'Outstanding', 'Status', ''],
                rows || UI.emptyRow(6, 'No fee ledgers yet. A ledger opens when an application is approved.')
            )}
        `;
    },

    form(name, balance, paymentModes) {
        return `
            <form id="fee-form" novalidate>
                <p class="modal-lede">${escapeHtml(name)} has ${inr(balance)} outstanding.</p>
                ${UI.field('Amount', `<input class="form-input" name="amount" type="number" min="0.01" step="0.01" max="${escapeHtml(balance)}" value="${escapeHtml(balance)}">`, 'Part payments are fine.')}
                ${UI.field('Payment mode', UI.select('mode', paymentModes))}
            </form>
        `;
    }
};
