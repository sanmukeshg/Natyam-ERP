import { AttendanceTemplate } from './template.js';
import { AppConfig } from '../../config/app.config.js';

export class AttendanceView {
    render(container, ctx, dateStamp, handlers) {
        container.innerHTML = AttendanceTemplate.render(ctx, dateStamp);

        container.querySelector('#att-batch-select')
            ?.addEventListener('change', (e) => handlers.onBatchChange(e.target.value));

        container.querySelector('#att-date-select')
            ?.addEventListener('change', (e) => handlers.onDateChange(e.target.value));

        container.querySelector('#att-btn-all-present')?.addEventListener('click', () => {
            container.querySelectorAll('.att-status').forEach((select) => { select.value = 'Present'; });
        });

        container.querySelector('#att-btn-commit')?.addEventListener('click', () => {
            const records = [...container.querySelectorAll('.att-row')].map((row) => {
                const record = {
                    branch: AppConfig.branchName,
                    batchId: ctx.selectedBatchId,
                    dateStamp,
                    studentId: row.dataset.id,
                    studentName: row.dataset.name,
                    status: row.querySelector('.att-status').value,
                    remarks: row.querySelector('.att-remarks').value.trim(),
                    recordedAt: new Date().toISOString()
                };
                // Carry the existing id forward, otherwise saving twice created
                // a second row for the same student on the same day.
                if (row.dataset.recordId) record.id = row.dataset.recordId;
                return record;
            });
            handlers.onCommit(records);
        });
    }
}
