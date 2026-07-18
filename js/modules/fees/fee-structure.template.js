import { UI } from '../../components/library.js';
import { escapeHtml, inr } from '../../utils/helpers.js';

export const FeeStructureTemplate = {
    render(list) {
        const rows = list.map((s) => `
            <tr>
                <td>
                    <strong>${escapeHtml(s.feeStructureName)}</strong>
                    <div class="sub mono">${escapeHtml(s.id)}</div>
                </td>
                <td>${escapeHtml(s.academicYear || '2026-27')}</td>
                <td>${escapeHtml(s.course || 'All levels')}</td>
                <td>${inr(s.totalAmount)}</td>
                <td>${UI.badge(s.status || 'Active', 'success')}</td>
                <td class="cell-right">
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${escapeHtml(s.id)}" data-name="${escapeHtml(s.feeStructureName)}">Remove</button>
                </td>
            </tr>
        `).join('');

        return `
            <div class="page-headline">
                <div>
                    <h2>Fee structures</h2>
                    <p>The fee charged for each course level. New students are billed from the structure matching their level.</p>
                </div>
                <button class="btn btn-primary" id="fee-btn-new">New structure</button>
            </div>
            ${UI.table(
                ['Structure', 'Academic year', 'Course level', 'Total fee', 'Status', ''],
                rows || UI.emptyRow(6, 'No fee structures yet. Start with “New structure”.')
            )}
        `;
    },

    form(courseLevels) {
        return `
            <form id="fee-structure-form" novalidate>
                ${UI.field('Structure name', '<input class="form-input" name="feeStructureName" type="text" placeholder="e.g. Standard Prarambhika package" autocomplete="off">')}
                ${UI.field('Course level', UI.select('course', courseLevels))}
                ${UI.field('Academic year', '<input class="form-input" name="academicYear" type="text" value="2026-27" autocomplete="off">')}
                ${UI.field('Total fee', '<input class="form-input" name="totalAmount" type="number" min="1" step="1" placeholder="15000">')}
            </form>
        `;
    }
};
