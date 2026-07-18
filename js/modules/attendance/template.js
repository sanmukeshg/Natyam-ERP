import { UI } from '../../components/library.js';
import { escapeHtml } from '../../utils/helpers.js';

export const AttendanceTemplate = {
    render(ctx, dateStamp) {
        const rows = ctx.batchStudents.map((s) => {
            const saved = ctx.recordMap.get(s.id);
            const status = saved?.status || 'Present';
            const remarks = saved?.remarks || '';
            const option = (value) => `<option value="${value}"${status === value ? ' selected' : ''}>${value}</option>`;

            return `
                <tr class="att-row" data-id="${escapeHtml(s.id)}" data-name="${escapeHtml(s.name)}"
                    data-record-id="${escapeHtml(saved?.id || '')}">
                    <td class="mono">${escapeHtml(s.id)}</td>
                    <td><strong>${escapeHtml(s.name)}</strong></td>
                    <td>
                        <select class="form-input form-input-sm att-status">
                            ${option('Present')}${option('Absent')}${option('Late')}
                        </select>
                    </td>
                    <td><input type="text" class="form-input att-remarks" value="${escapeHtml(remarks)}" placeholder="Optional note"></td>
                </tr>
            `;
        }).join('');

        const alreadySaved = ctx.recordMap.size > 0;

        return `
            <div class="page-headline">
                <div>
                    <h2>Attendance</h2>
                    <p>Mark the roll call for a batch on a given day. Saving again updates the same sheet.</p>
                </div>
            </div>

            <div class="panel-box filter-bar">
                <select class="form-input" id="att-batch-select" ${ctx.activeBatches.length ? '' : 'disabled'}>
                    ${ctx.activeBatches.length
                        ? ctx.activeBatches.map((b) => `
                            <option value="${escapeHtml(b.id)}"${ctx.selectedBatchId === b.id ? ' selected' : ''}>${escapeHtml(b.batchName)}</option>`).join('')
                        : '<option>No active batches</option>'}
                </select>
                <input type="date" class="form-input" id="att-date-select" value="${escapeHtml(dateStamp)}">
                ${alreadySaved ? '<span class="pill-note">Sheet already saved for this day</span>' : ''}
            </div>

            ${!ctx.activeBatches.length
                ? '<div class="panel-box empty-state"><h3>No active batches</h3><p>Create a batch first, then come back to take the roll call.</p></div>'
                : UI.table(
                    ['Student', 'Name', 'Status', 'Remarks'],
                    rows || UI.emptyRow(4, 'No students in this batch yet. Assign students to it on the Students page.')
                )}

            ${ctx.unassignedCount && ctx.activeBatches.length
                ? `<div class="notice">${ctx.unassignedCount} active student${ctx.unassignedCount === 1 ? '' : 's'} not assigned to any batch.</div>`
                : ''}

            ${ctx.batchStudents.length
                ? `<div class="action-bar">
                       <button class="btn btn-secondary" id="att-btn-all-present">Mark all present</button>
                       <button class="btn btn-primary" id="att-btn-commit">Save roll call</button>
                   </div>`
                : ''}
        `;
    }
};
