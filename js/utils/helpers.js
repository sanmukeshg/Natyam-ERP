// Shared helpers used across templates, services and repositories.

/** Escape a value before it goes into innerHTML. */
export function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

let sequence = 0;

/**
 * Collision-free record id. Date.now() alone repeats inside a loop,
 * which silently overwrote records in the old build.
 */
export function uid(prefix) {
    sequence = (sequence + 1) % 100000;
    const random = (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2))
        .replace(/-/g, '')
        .slice(0, 6)
        .toUpperCase();
    return `${prefix}-${Date.now().toString(36).toUpperCase()}-${String(sequence).padStart(4, '0')}${random}`;
}

/** Round to paise. Floating point sums drift without this. */
export function money(value) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

/** Format as Indian rupees. */
export function inr(value) {
    return `₹${money(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

/**
 * Today's date in the browser's own timezone.
 * toISOString() is UTC, so in IST it returned yesterday before 05:30.
 */
export function localDate(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
