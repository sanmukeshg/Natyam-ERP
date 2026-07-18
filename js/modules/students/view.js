import { StudentsTemplate } from './template.js';

export class StudentsView {
    render(container, roster, handlers) {
        container.innerHTML = StudentsTemplate.render(roster.students, roster.activeBatches);

        container.querySelectorAll('.btn-delete').forEach((btn) => {
            btn.addEventListener('click', () => handlers.onDelete(btn.dataset.id, btn.dataset.name));
        });

        container.querySelectorAll('.student-batch').forEach((select) => {
            select.addEventListener('change', (e) => handlers.onAssignBatch(select.dataset.id, e.target.value));
        });
    }
}
