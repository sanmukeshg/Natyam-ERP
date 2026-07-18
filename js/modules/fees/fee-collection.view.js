import { FeeCollectionTemplate } from './fee-collection.template.js';
import { UI } from '../../components/library.js';
import { AppConfig } from '../../config/app.config.js';

export class FeeCollectionView {
    render(container, ledgers, handlers) {
        container.innerHTML = FeeCollectionTemplate.render(ledgers);

        container.querySelectorAll('.btn-collect').forEach((btn) => {
            btn.addEventListener('click', () => {
                const { id, name, bal } = btn.dataset;
                // Replaces window.prompt(): it gave no validation and no way to
                // choose a payment mode even though the button said "Cash".
                UI.modal(
                    'Record payment',
                    FeeCollectionTemplate.form(name, Number(bal), AppConfig.paymentModes),
                    [
                        { label: 'Cancel', class: 'btn-secondary', onClick: () => true },
                        {
                            label: 'Record payment',
                            class: 'btn-primary',
                            onClick: async (modal) => {
                                const form = modal.querySelector('#fee-form');
                                const data = Object.fromEntries(new FormData(form).entries());
                                return await handlers.onCollect(id, data.amount, data.mode);
                            }
                        }
                    ]
                );
            });
        });
    }
}
