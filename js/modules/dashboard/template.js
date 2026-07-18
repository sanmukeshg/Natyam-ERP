import { UI } from '../../components/library.js';
import { inr } from '../../utils/helpers.js';

export const DashboardTemplate = {
    render(kpis) {
        const kpi = (title, icon, iconClass, value, note, noteClass) => `
            <div class="kpi-card">
                <div class="kpi-header">
                    <span class="kpi-title">${title}</span>
                    <div class="kpi-icon-box ${iconClass}">${icon}</div>
                </div>
                <div class="kpi-body">
                    <span class="kpi-value">${value}</span>
                    <span class="kpi-trend ${noteClass}">${note}</span>
                </div>
            </div>
        `;

        return `
            <div class="page-headline">
                <div>
                    <h2>Dashboard</h2>
                    <p>Where things stand across admissions, enrolment and fees.</p>
                </div>
            </div>
            <section class="kpi-matrix">
                ${kpi('Active students', '👨‍🎓', 'primary', kpis.activeStudents, 'Enrolled', 'up')}
                ${kpi('Applications waiting', '📥', 'warning', kpis.pendingAdmissions, 'To review', 'neutral')}
                ${kpi('Fees outstanding', '⏳', 'danger', inr(kpis.outstandingDeficit), 'Unpaid', 'down')}
                ${kpi('Collected to date', '📈', 'success', inr(kpis.collectedToDate), 'Received', 'up')}
            </section>
            ${kpis.unassignedStudents
                ? `<div class="notice">${kpis.unassignedStudents} active student${kpis.unassignedStudents === 1 ? ' has' : 's have'} no batch. Assign one on the Students page so they appear on the roll call.</div>`
                : ''}
            ${UI.card(
                'Where your data lives',
                '<p class="muted">Everything is stored in this browser only. Nothing is sent anywhere, and clearing site data will erase it.</p>'
            )}
        `;
    }
};
