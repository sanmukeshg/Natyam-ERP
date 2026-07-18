import { UI } from '../../components/library.js';
import { escapeHtml } from '../../utils/helpers.js';

export const StudentsTemplate = {
    render(students, activeBatches) {
        const options = (selected) => `
            <option value=""${!selected ? ' selected' : ''}>Not assigned</option>
            ${activeBatches.map((b) => `
                <option value="${escapeHtml(b.id)}"${b.id === selected ? ' selected' : ''}>${escapeHtml(b.batchName)}</option>
            `).join('')}
        `;

        const rows = students.map((s) => `
            <tr>
                <td class="mono">${escapeHtml(s.id)}</td>
                <td><strong>${escapeHtml(s.name)}</strong></td>
                <td>${escapeHtml(s.course)}</td>
                <td>
                    <select class="form-input form-input-sm student-batch" data-id="${escapeHtml(s.id)}"
                        ${activeBatches.length ? '' : 'disabled'}>
                        ${options(s.batchId || '')}
                    </select>
                </td>
                <td>${UI.badge(s.status, s.status === 'Active' ? 'success' : 'warning')}</td>
                <td class="cell-right">
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${escapeHtml(s.id)}" data-name="${escapeHtml(s.name)}">Remove</button>
                </td>
            </tr>
        `).join('');

        const unassigned = students.filter((s) => s.status === 'Active' && !s.batchId).length;

        return `
            <div class="page-headline">
                <div>
                    <h2>Students</h2>
                    <p>Enrolled students and their batch placement. Attendance only lists students who have a batch.</p>
                </div>
            </div>
            ${unassigned ? `<div class="notice">${unassigned} student${unassigned === 1 ? ' has' : 's have'} no batch yet. Pick one below so they appear on the roll call.</div>` : ''}
            ${UI.table(
                ['Student', 'Name', 'Course level', 'Batch', 'Status', ''],
                rows || UI.emptyRow(6, 'No students yet. Approve an application on the Admissions page.')
            )}
        `;
    }
};
