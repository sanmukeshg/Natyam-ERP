import { router } from './core/router.js';
import { bus } from './core/event-bus.js';
import { dbService } from './services/indexeddb.js';
import { AppConfig } from './config/app.config.js';
import { escapeHtml, uid, localDate } from './utils/helpers.js';

import { DashboardController } from './modules/dashboard/controller.js';
import { AdmissionsController } from './modules/admissions/controller.js';
import { StudentsController } from './modules/students/controller.js';
import { BatchesController } from './modules/batches/controller.js';
import { AttendanceController } from './modules/attendance/controller.js';
import { FeeStructureController } from './modules/fees/fee-structure.controller.js';
import { FeeCollectionController } from './modules/fees/fee-collection.controller.js';
import { FinanceController } from './modules/finance/controller.js';

class ERPApplication {
    constructor() {
        this.sidebar = document.getElementById('app-sidebar');
        this.header = document.getElementById('app-header');
        this.viewport = document.getElementById('router-viewport');
    }

    async bootstrap() {
        try {
            await dbService.init();
            await this.seedDefaultData();

            this.renderNavigation();
            this.renderHeader();

            router.bind(this.viewport);
            router.register('/', new DashboardController());
            router.register('/admissions', new AdmissionsController());
            router.register('/students', new StudentsController());
            router.register('/batches', new BatchesController());
            router.register('/attendance', new AttendanceController());
            router.register('/fee-structure', new FeeStructureController());
            router.register('/fee-collection', new FeeCollectionController());
            router.register('/finance', new FinanceController());

            bus.on('router:nav-complete', (p) => this.syncActiveNav(p.path));

            if (!window.location.hash) window.location.hash = '#/';
            await router.start();

            document.getElementById('app-boot-loader')?.classList.add('hidden');
            document.getElementById('app-shell')?.classList.remove('hidden');
        } catch (err) {
            console.error('Natyam ERP could not start:', err);
            this.renderFatalError(err);
        }
    }

    renderFatalError(err) {
        const loader = document.getElementById('app-boot-loader');
        if (!loader) return;
        loader.removeAttribute('aria-busy');
        loader.innerHTML = `
            <div class="boot-error">
                <h1>Natyam ERP could not start</h1>
                <p>${escapeHtml(err.message)}</p>
                <p class="muted">This usually means the browser blocked local storage, or another tab is
                running an older version of the app. Close other tabs and reload.</p>
                <button class="btn btn-primary" id="boot-retry">Reload</button>
            </div>
        `;
        document.getElementById('boot-retry')?.addEventListener('click', () => window.location.reload());
    }

    renderNavigation() {
        const navMarkup = AppConfig.navigation.map((n) => `
            <a href="#${escapeHtml(n.path)}" class="nav-item" data-path="${escapeHtml(n.path)}">
                <span aria-hidden="true">${n.icon}</span>${escapeHtml(n.label)}
            </a>
        `).join('');

        this.sidebar.innerHTML = `
            <div class="sidebar-brand">
                <div class="logo-placeholder" aria-hidden="true">N</div>
                <div class="brand-text">
                    <h1>NATYAM ERP</h1>
                    <span>School of Kuchipudi</span>
                </div>
            </div>
            <nav class="sidebar-nav">${navMarkup}</nav>
            <div class="sidebar-footer">
                <div class="sidebar-user">Acharya Mohan</div>
                <div class="sidebar-role">Administrator</div>
            </div>
        `;
    }

    renderHeader() {
        this.header.innerHTML = `
            <div class="header-title">${escapeHtml(AppConfig.branchName)}</div>
            <div class="header-status"><span aria-hidden="true">●</span> Saved in this browser</div>
        `;
    }

    syncActiveNav(path) {
        this.sidebar.querySelectorAll('[data-path]').forEach((el) => {
            const isActive = el.dataset.path === path;
            el.classList.toggle('active', isActive);
            if (isActive) el.setAttribute('aria-current', 'page');
            else el.removeAttribute('aria-current');
        });
    }

    /**
     * Each store is seeded independently. The old build only checked
     * admissions, so an empty batches or finance store was never refilled.
     */
    async seedDefaultData() {
        const [admissions, batches, finance] = await Promise.all([
            dbService.count('admissions'),
            dbService.count('batches'),
            dbService.count('finance')
        ]);

        if (!batches) {
            await dbService.put('batches', {
                id: uid('BCH'),
                batchCode: 'KUC-MON-01',
                batchName: 'Morning classical — beginners',
                faculty: 'Guru Radha Krishna',
                curriculumLevel: 'Prarambhika',
                branch: AppConfig.branchName,
                status: 'Active'
            });
        }

        if (!finance) {
            await dbService.put('finance', {
                id: uid('FST'),
                recordType: 'FEE_STRUCTURE',
                feeStructureName: 'Standard Prarambhika package',
                academicYear: '2026-27',
                course: 'Prarambhika',
                totalAmount: 15000,
                status: 'Active'
            });
        }

        if (!admissions) {
            await dbService.put('admissions', {
                id: uid('ADM'),
                name: 'Srilekha Ramachandran',
                courseLevel: 'Prarambhika',
                branch: AppConfig.branchName,
                appliedOn: localDate(),
                status: 'Pending approval'
            });
        }
    }
}

const start = () => new ERPApplication().bootstrap();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
} else {
    start();
}
