import { FeeCollectionService } from '../../services/fee-collection.service.js';
import { FeeCollectionView } from './fee-collection.view.js';
import { NotificationService } from '../../services/notification.js';
import { inr } from '../../utils/helpers.js';

export class FeeCollectionController {
    constructor() {
        this.view = new FeeCollectionView();
        this.viewport = null;
    }

    async init(viewport) {
        this.viewport = viewport;
        await this.refresh();
    }

    async refresh() {
        const ledgers = await FeeCollectionService.getLedgers();
        this.view.render(this.viewport, ledgers, {
            onCollect: async (studentId, amount, mode) => {
                try {
                    const result = await FeeCollectionService.collectPayment(studentId, amount, mode);
                    NotificationService.show(
                        `${inr(result.amount)} recorded. Receipt ${result.receiptNumber}. ${inr(result.balance)} outstanding.`,
                        'success'
                    );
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
