import { FinanceService } from '../../services/finance.service.js';
import { FinanceView } from './view.js';
export class FinanceController {
    constructor() { this.view = new FinanceView(); }
    async init(viewport) {
        const summary = await FinanceService.getLedgerSummary();
        this.view.render(viewport, summary);
    }
    destroy() {}
}