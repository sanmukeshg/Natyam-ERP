import { UI } from '../../components/library.js';
import { escapeHtml, inr } from '../../utils/helpers.js';

export const FinanceTemplate = {
    render(summary) {
        const rows = summary.gl.map((e) => `
            <tr>
                <td class="mono">${escapeHtml(e.voucherNumber || e.id)}</td>
                <td>${escapeHtml(e.date)}</td>
                <td>${escapeHtml(e.category)}</td>
                <td>${UI.badge(e.type === 'INCOME' ? 'Income' : 'Expense', e.type === 'INCOME' ? 'success' : 'danger')}</td>
                <td class="cell-right ${e.type === 'INCOME' ? 'amount-in' : 'amount-out'}">
                    ${e.type === 'INCOME' ? '+' : '−'}${inr(e.amount)}
                </td>
            </tr>
        `).join('');

        return `
            <div class="page-headline">
                <div>
                    <h2>General ledger</h2>
                    <p>Every fee receipt posts an income entry here automatically.</p>
                </div>
            </div>
            <section class="kpi-matrix">
                <div class="kpi-card">
                    <div class="kpi-header"><span class="kpi-title">Income</span><div class="kpi-icon-box success">📈</div></div>
                    <div class="kpi-body"><span class="kpi-value">${inr(summary.income)}</span><span class="kpi-trend up">Received</span></div>
                </div>
                <div class="kpi-card">
                    <div class="kpi-header"><span class="kpi-title">Expenses</span><div class="kpi-icon-box danger">📉</div></div>
                    <div class="kpi-body"><span class="kpi-value">${inr(summary.expense)}</span><span class="kpi-trend down">Paid out</span></div>
                </div>
                <div class="kpi-card">
                    <div class="kpi-header"><span class="kpi-title">Net</span><div class="kpi-icon-box primary">💵</div></div>
                    <div class="kpi-body">
                        <span class="kpi-value ${summary.net >= 0 ? 'amount-in' : 'amount-out'}">${inr(summary.net)}</span>
                        <span class="kpi-trend neutral">Balance</span>
                    </div>
                </div>
            </section>
            ${UI.table(
                ['Voucher', 'Date', 'Category', 'Type', 'Amount'],
                rows || UI.emptyRow(5, 'No ledger entries yet. Record a fee payment to post the first one.')
            )}
        `;
    }
};
