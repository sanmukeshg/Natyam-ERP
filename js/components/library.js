import { escapeHtml } from '../utils/helpers.js';

let closeActiveModal = null;

export const UI = {
    card(title, bodyHTML, extraClass = '') {
        return `
            <div class="panel-box ${extraClass}">
                ${title ? `<h3 class="panel-title">${escapeHtml(title)}</h3>` : ''}
                ${bodyHTML}
            </div>
        `;
    },

    table(headers, rowsTemplateString) {
        return `
            <div class="table-responsive">
                <table class="enterprise-table">
                    <thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
                    <tbody>${rowsTemplateString}</tbody>
                </table>
            </div>
        `;
    },

    emptyRow(colspan, message) {
        return `<tr><td colspan="${colspan}" class="empty-cell">${escapeHtml(message)}</td></tr>`;
    },

    badge(text, variant = 'success') {
        return `<span class="badge-pill ${variant}">${escapeHtml(text)}</span>`;
    },

    /**
     * Opens a modal. Buttons may return false (or throw) to keep it open,
     * which is what validation needs. Escape and backdrop clicks close it.
     */
    modal(title, contentHTML, buttons = []) {
        const container = document.getElementById('modal-container');
        if (!container) return null;

        UI.closeModal();

        container.innerHTML = `
            <div class="modal-box" role="document">
                <div class="modal-head">
                    <h3>${escapeHtml(title)}</h3>
                    <button type="button" class="btn-modal-close" aria-label="Close">&#10005;</button>
                </div>
                <div class="modal-body">${contentHTML}</div>
                ${buttons.length ? `
                    <div class="modal-foot">
                        ${buttons.map((b, i) => `
                            <button type="button" class="btn ${b.class || 'btn-secondary'}" data-modal-btn="${i}">
                                ${escapeHtml(b.label)}
                            </button>`).join('')}
                    </div>` : ''}
            </div>
        `;
        container.classList.remove('hidden');

        const onKeydown = (e) => { if (e.key === 'Escape') UI.closeModal(); };
        const onBackdrop = (e) => { if (e.target === container) UI.closeModal(); };

        closeActiveModal = () => {
            document.removeEventListener('keydown', onKeydown);
            container.removeEventListener('mousedown', onBackdrop);
            container.classList.add('hidden');
            container.innerHTML = '';
            closeActiveModal = null;
        };

        document.addEventListener('keydown', onKeydown);
        container.addEventListener('mousedown', onBackdrop);
        container.querySelector('.btn-modal-close').addEventListener('click', () => UI.closeModal());

        buttons.forEach((b, i) => {
            const el = container.querySelector(`[data-modal-btn="${i}"]`);
            if (!el || typeof b.onClick !== 'function') return;
            el.addEventListener('click', async () => {
                el.disabled = true;
                try {
                    const keepOpen = await b.onClick(container);
                    if (keepOpen !== false) UI.closeModal();
                } catch (err) {
                    console.error('Modal action failed:', err);
                } finally {
                    if (el.isConnected) el.disabled = false;
                }
            });
        });

        container.querySelector('input, select, textarea')?.focus();
        return container;
    },

    closeModal() {
        if (closeActiveModal) closeActiveModal();
    },

    field(label, inputHTML, hint = '') {
        return `
            <div class="form-group">
                <label class="form-label">${escapeHtml(label)}</label>
                ${inputHTML}
                ${hint ? `<span class="form-hint">${escapeHtml(hint)}</span>` : ''}
            </div>
        `;
    },

    select(name, options, selected = '') {
        return `
            <select class="form-input" name="${escapeHtml(name)}">
                ${options.map((o) => {
                    const value = typeof o === 'string' ? o : o.value;
                    const label = typeof o === 'string' ? o : o.label;
                    return `<option value="${escapeHtml(value)}"${value === selected ? ' selected' : ''}>${escapeHtml(label)}</option>`;
                }).join('')}
            </select>
        `;
    }
};
