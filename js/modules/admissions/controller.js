import { AdmissionsService } from '../../services/admissions.service.js';
import { AdmissionsView } from './view.js';
import { NotificationService } from '../../services/notification.js';

export class AdmissionsController {
    constructor() {
        this.view = new AdmissionsView();
        this.viewport = null;
    }

    async init(viewport) {
        this.viewport = viewport;
        await this.refresh();
    }

    async refresh() {
        const list = await AdmissionsService.getAdmissions();
        this.view.render(this.viewport, list, {
            onApprove: async (id) => {
                try {
                    const student = await AdmissionsService.approve(id);
                    NotificationService.show(
                        student.batchId
                            ? `${student.name} is enrolled and placed in a batch.`
                            : `${student.name} is enrolled. Assign a batch on the Students page.`,
                        'success'
                    );
                    await this.refresh();
                } catch (err) {
                    NotificationService.show(err.message, 'error');
                }
            },
            onCreate: async (data) => {
                try {
                    await AdmissionsService.createAdmission(data);
                    NotificationService.show('Application saved.', 'success');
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
