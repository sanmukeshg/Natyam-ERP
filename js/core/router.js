import { bus } from './event-bus.js';
import { escapeHtml } from '../utils/helpers.js';

class Router {
    constructor() {
        this.routes = new Map();
        this.viewport = null;
        this.activeController = null;
        this.currentPath = null;
        this.started = false;
        window.addEventListener('hashchange', () => {
            if (this.started) this.resolve();
        });
    }

    register(path, controllerInstance) {
        this.routes.set(path, controllerInstance);
    }

    bind(viewport) {
        this.viewport = viewport;
    }

    /** Called once after routes are registered. */
    start() {
        this.started = true;
        return this.resolve(true);
    }

    async resolve(force = false) {
        const hash = window.location.hash.slice(1) || '/';

        // The old build rendered twice on boot: setting the initial hash fired
        // hashchange, and bootstrap also called resolve() directly.
        if (!force && hash === this.currentPath) return;

        bus.emit('router:nav-start', { path: hash });

        if (this.activeController && typeof this.activeController.destroy === 'function') {
            this.activeController.destroy();
        }
        this.activeController = null;

        const controller = this.routes.get(hash);
        if (!this.viewport) return;

        if (!controller) {
            this.currentPath = hash;
            this.viewport.innerHTML = `
                <div class="panel-box empty-state">
                    <h3>Nothing lives at ${escapeHtml(hash)}</h3>
                    <p>Pick a module from the sidebar to carry on.</p>
                </div>`;
            bus.emit('router:nav-complete', { path: hash });
            return;
        }

        try {
            this.currentPath = hash;
            this.activeController = controller;
            await controller.init(this.viewport);
            bus.emit('router:nav-complete', { path: hash });
        } catch (err) {
            console.error('Route failed:', hash, err);
            this.viewport.innerHTML = `
                <div class="panel-box empty-state">
                    <h3 style="color:var(--danger)">This module could not load</h3>
                    <p>${escapeHtml(err.message)}</p>
                    <p>Reload the page to try again.</p>
                </div>`;
        }
    }
}

export const router = new Router();
