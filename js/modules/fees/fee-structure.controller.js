import { FeeStructureService } from '../../services/fee-structure.service.js';
import { FeeStructureView } from './fee-structure.view.js';
import { NotificationService } from '../../services/notification.js';

export class FeeStructureController {
    constructor() {
        this.view = new FeeStructureView();
        this.viewport = null;
    }

    async init(viewport) {
        this.viewport = viewport;
        await this.refresh();
    }

    async refresh() {
        const list = await FeeStructureService.getStructures();
        this.view.render(this.viewport, list, {
            onDelete: async (id, name) => {
                if (!confirm(`Remove the fee structure “${name}”? Existing ledgers are not changed.`)) return;
                try {
                    await FeeStructureService.deleteStructure(id);
                    NotificationService.show('Fee structure removed.', 'success');
                    await this.refresh();
                } catch (err) {
                    NotificationService.show(err.message, 'error');
                }
            },
            onCreate: async (data) => {
                try {
                    await FeeStructureService.createStructure(data);
                    NotificationService.show('Fee structure created.', 'success');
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
