import { StudentService } from '../../services/students.service.js';
import { StudentsView } from './view.js';
import { NotificationService } from '../../services/notification.js';

export class StudentsController {
    constructor() {
        this.view = new StudentsView();
        this.viewport = null;
    }

    async init(viewport) {
        this.viewport = viewport;
        await this.refresh();
    }

    async refresh() {
        const roster = await StudentService.getRoster();
        this.view.render(this.viewport, roster, {
            onDelete: async (id, name) => {
                if (!confirm(`Remove ${name} from the student directory? This cannot be undone.`)) return;
                try {
                    await StudentService.deleteStudent(id);
                    NotificationService.show(`${name} removed.`, 'success');
                    await this.refresh();
                } catch (err) {
                    NotificationService.show(err.message, 'error');
                }
            },
            onAssignBatch: async (id, batchId) => {
                try {
                    await StudentService.assignBatch(id, batchId);
                    NotificationService.show(batchId ? 'Batch updated.' : 'Batch cleared.', 'success');
                    await this.refresh();
                } catch (err) {
                    NotificationService.show(err.message, 'error');
                    await this.refresh();
                }
            }
        });
    }

    destroy() {}
}
