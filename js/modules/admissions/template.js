import { UI } from '../../components/library.js';
import { escapeHtml } from '../../utils/helpers.js';

export const AdmissionsTemplate = {
    render(list) {
        const rows = list.map((r) => `
            <tr>
                <td class="mono">${escapeHtml(r.id)}</td>
                <td><strong>${escapeHtml(r.name)}</strong></td>
                <td>${escapeHtml(r.courseLevel)}</td>
                <td>${UI.badge(r.status, r.status === 'Verified' ? 'success' : 'warning')}</td>
                <td class="cell-right">
                    ${r.status !== 'Verified'
                        ? `<button class="btn btn-sm btn-primary btn-approve" data-id="${escapeHtml(r.id)}">Approve</button>`
                        : '<span class="muted">Enrolled</span>'}
                </td>
            </tr>
        `).join('');

        return `
            <div class="page-headline">
                <div>
                    <h2>Admissions</h2>
                    <p>Approve an application to enrol the student, place them in a batch and open their fee ledger.</p>
                </div>
                <button class="btn btn-primary" id="adm-btn-new">New application</button>
            </div>
            ${UI.table(
                ['Application', 'Applicant', 'Course level', 'Status', ''],
                rows || UI.emptyRow(5, 'No applications yet. Start with “New application”.')
            )}
        `;
    },

    form(courseLevels) {
        return `
            <form id="adm-form" novalidate>
                ${UI.field('Applicant name', '<input class="form-input" name="name" type="text" placeholder="e.g. Srilekha Ramachandran" autocomplete="off">')}
                ${UI.field('Course level', UI.select('courseLevel', courseLevels))}
            </form>
        `;
    }
};
