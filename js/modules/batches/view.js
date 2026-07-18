import { BatchesTemplate } from './template.js';
import { UI } from '../../components/library.js';
import { FormValidator } from '../../utils/validator.js';
import { AppConfig } from '../../config/app.config.js';

export class BatchesView {
    render(container, list, handlers) {
        container.innerHTML = BatchesTemplate.render(list);

        container.querySelectorAll('.btn-delete').forEach((btn) => {
            btn.addEventListener('click', () => handlers.onDelete(btn.dataset.id, btn.dataset.name));
        });

        container.querySelector('#batch-btn-new')?.addEventListener('click', () => {
            UI.modal('New batch', BatchesTemplate.form(AppConfig.courseLevels), [
                { label: 'Cancel', class: 'btn-secondary', onClick: () => true },
                {
                    label: 'Create batch',
                    class: 'btn-primary',
                    onClick: async (modal) => {
                        const form = modal.querySelector('#batch-form');
                        const valid = new FormValidator(form).validate({
                            batchName: [{ required: true, msg: 'Give the batch a name.' }],
                            faculty: [{ required: true, msg: 'Name the guru leading this batch.' }]
                        });
                        if (!valid) return false;
                        return await handlers.onCreate(Object.fromEntries(new FormData(form).entries()));
                    }
                }
            ]);
        });
    }
}
