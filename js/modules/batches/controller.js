import { BatchesService } from '../../services/batches.service.js';
import { BatchesView } from './view.js';
import { NotificationService } from '../../services/notification.js';

export class BatchesController {
    constructor() {
        this.view = new BatchesView();
        this.viewport = null;
    }

    async init(viewport) {
        this.viewport = viewport;
        await this.refresh();
    }

    async refresh() {
        const list = await BatchesService.getBatches();
        this.view.render(this.viewport, list, {
            onDelete: async (id, name) => {
                if (!confirm(`Remove the batch “${name}”?`)) return;
                try {
                    await BatchesService.deleteBatch(id);
                    NotificationService.show('Batch removed.', 'success');
                    await this.refresh();
                } catch (err) {
                    NotificationService.show(err.message, 'error');
                }
            },
            onCreate: async (data) => {
                try {
                    await BatchesService.createBatch(data);
                    NotificationService.show('Batch created.', 'success');
                    await this.refresh();
                    return true;
                } catch (err) {
                    NotificationService.show(err.message, 'error');
                    return false;
                }
            }
        });
    }

    destroy() {}
}
