import { FinanceTemplate } from './template.js';
export class FinanceView {
    render(container, summary) { container.innerHTML = FinanceTemplate.render(summary); }
}