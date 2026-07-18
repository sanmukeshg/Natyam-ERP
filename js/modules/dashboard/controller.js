import { DashboardService } from '../../services/dashboard.service.js';
import { DashboardView } from './view.js';
export class DashboardController {
    constructor() { this.view = new DashboardView(); }
    async init(viewport) {
        const kpis = await DashboardService.getKPIs();
        this.view.render(viewport, kpis);
    }
    destroy() {}
}