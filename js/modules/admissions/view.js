import { AdmissionsTemplate } from './template.js';
import { UI } from '../../components/library.js';
import { FormValidator } from '../../utils/validator.js';
import { AppConfig } from '../../config/app.config.js';

export class AdmissionsView {
    render(container, list, handlers) {
        container.innerHTML = AdmissionsTemplate.render(list);

        container.querySelectorAll('.btn-approve').forEach((btn) => {
            btn.addEventListener('click', () => handlers.onApprove(btn.dataset.id));
        });

        container.querySelector('#adm-btn-new')?.addEventListener('click', () => {
            UI.modal('New application', AdmissionsTemplate.form(AppConfig.courseLevels), [
                { label: 'Cancel', class: 'btn-secondary', onClick: () => true },
                {
                    label: 'Save application',
                    class: 'btn-primary',
                    onClick: async (modal) => {
                        const form = modal.querySelector('#adm-form');
                        const validator = new FormValidator(form);
                        const valid = validator.validate({
                            name: [{ required: true, msg: 'Enter the applicant\u2019s name.' }]
                        });
                        if (!valid) return false;

                        const data = Object.fromEntries(new FormData(form).entries());
                        return await handlers.onCreate(data);
                    }
                }
            ]);
        });
    }
}
