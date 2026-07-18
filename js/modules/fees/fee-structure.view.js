import { FeeStructureTemplate } from './fee-structure.template.js';
import { UI } from '../../components/library.js';
import { FormValidator } from '../../utils/validator.js';
import { AppConfig } from '../../config/app.config.js';

export class FeeStructureView {
    render(container, list, handlers) {
        container.innerHTML = FeeStructureTemplate.render(list);

        container.querySelectorAll('.btn-delete').forEach((btn) => {
            btn.addEventListener('click', () => handlers.onDelete(btn.dataset.id, btn.dataset.name));
        });

        container.querySelector('#fee-btn-new')?.addEventListener('click', () => {
            UI.modal('New fee structure', FeeStructureTemplate.form(AppConfig.courseLevels), [
                { label: 'Cancel', class: 'btn-secondary', onClick: () => true },
                {
                    label: 'Create structure',
                    class: 'btn-primary',
                    onClick: async (modal) => {
                        const form = modal.querySelector('#fee-structure-form');
                        const valid = new FormValidator(form).validate({
                            feeStructureName: [{ required: true, msg: 'Give the structure a name.' }],
                            totalAmount: [
                                { required: true, msg: 'Enter the total fee.' },
                                { pattern: /^\d+(\.\d{1,2})?$/, msg: 'Use a number, for example 15000.' }
                            ]
                        });
                        if (!valid) return false;
                        return await handlers.onCreate(Object.fromEntries(new FormData(form).entries()));
                    }
                }
            ]);
        });
    }
}
