import { DashboardTemplate } from './template.js';
export class DashboardView {
    render(container, kpis) {
        container.innerHTML = DashboardTemplate.render(kpis);
    }
}