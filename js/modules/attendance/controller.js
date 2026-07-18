import { AttendanceService } from '../../services/attendance.service.js';
import { AttendanceView } from './view.js';
import { NotificationService } from '../../services/notification.js';
import { localDate } from '../../utils/helpers.js';

export class AttendanceController {
    constructor() {
        this.view = new AttendanceView();
        // Local date, not UTC: toISOString() rolled the day back before 05:30 IST.
        this.dateStamp = localDate();
        this.batchId = null;
        this.viewport = null;
    }

    async init(viewport) {
        this.viewport = viewport;
        await this.refresh();
    }

    async refresh() {
        const ctx = await AttendanceService.getContext(this.batchId, this.dateStamp);
        this.batchId = ctx.selectedBatchId;

        this.view.render(this.viewport, ctx, this.dateStamp, {
            onBatchChange: (id) => { this.batchId = id; this.refresh(); },
            onDateChange: (date) => { this.dateStamp = date || localDate(); this.refresh(); },
            onCommit: async (records) => {
                try {
                    const count = await AttendanceService.commitRollCall(records, this.batchId, this.dateStamp);
                    NotificationService.show(`Roll call saved for ${count} student${count === 1 ? '' : 's'}.`, 'success');
                    await this.refresh();
                } catch (err) {
                    NotificationService.show(err.message, 'error');
                }
            }
        });
    }

    destroy() {}
}
