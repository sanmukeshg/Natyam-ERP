import { UI } from '../../components/library.js';
import { escapeHtml } from '../../utils/helpers.js';

export const BatchesTemplate = {
    render(list) {
        const rows = list.map((b) => `
            <tr>
                <td class="mono">${escapeHtml(b.batchCode || b.id)}</td>
                <td><strong>${escapeHtml(b.batchName)}</strong></td>
                <td>${escapeHtml(b.faculty)}</td>
                <td>${escapeHtml(b.curriculumLevel || 'Standard')}</td>
                <td>${UI.badge(b.status || 'Active', b.status === 'Active' ? 'success' : 'warning')}</td>
                <td class="cell-right">
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${escapeHtml(b.id)}" data-name="${escapeHtml(b.batchName)}">Remove</button>
                </td>
            </tr>
        `).join('');

        return `
            <div class="page-headline">
                <div>
                    <h2>Batches</h2>
                    <p>Class groups and the guru leading each one.</p>
                </div>
                <button class="btn btn-primary" id="batch-btn-new">New batch</button>
            </div>
            ${UI.table(
                ['Code', 'Batch', 'Guru', 'Course level', 'Status', ''],
                rows || UI.emptyRow(6, 'No batches yet. Start with “New batch”.')
            )}
        `;
    },

    form(courseLevels) {
        return `
            <form id="batch-form" novalidate>
                ${UI.field('Batch name', '<input class="form-input" name="batchName" type="text" placeholder="e.g. Morning classical — beginners" autocomplete="off">')}
                ${UI.field('Guru', '<input class="form-input" name="faculty" type="text" placeholder="e.g. Guru Radha Krishna" autocomplete="off">')}
                ${UI.field('Course level', UI.select('curriculumLevel', courseLevels))}
                ${UI.field('Batch code', '<input class="form-input" name="batchCode" type="text" placeholder="Optional" autocomplete="off">', 'Left blank, a code is generated for you.')}
            </form>
        `;
    }
};
