/**
 * Small form validator. Rules per field: { required, pattern, min, max, msg }.
 * The first failing rule for a field wins.
 */
export class FormValidator {
    constructor(formElement) {
        this.form = formElement;
        this.errors = new Map();
    }

    validate(schema) {
        this.clear();
        if (!this.form) return false;

        Object.entries(schema).forEach(([field, rules]) => {
            const input = this.form.querySelector(`[name="${field}"]`);
            if (!input) return;
            const value = String(input.value ?? '').trim();

            for (const rule of rules) {
                if (rule.required && !value) { this.addError(input, rule.msg); break; }
                if (!value) break; // optional and empty: nothing else to check
                if (rule.pattern && !rule.pattern.test(value)) { this.addError(input, rule.msg); break; }
                if (rule.min !== undefined && Number(value) < rule.min) { this.addError(input, rule.msg); break; }
                if (rule.max !== undefined && Number(value) > rule.max) { this.addError(input, rule.msg); break; }
            }
        });

        if (this.errors.size) this.errors.keys().next().value?.focus();
        return this.errors.size === 0;
    }

    addError(input, message) {
        if (this.errors.has(input)) return;
        this.errors.set(input, message);
        input.classList.add('input-invalid');
        input.setAttribute('aria-invalid', 'true');

        const span = document.createElement('span');
        span.className = 'validation-error-msg';
        span.textContent = message;
        // Append after the input rather than at the end of its parent, so the
        // message sits with the field it belongs to.
        input.insertAdjacentElement('afterend', span);
    }

    clear() {
        if (!this.form) return;
        this.form.querySelectorAll('.input-invalid').forEach((el) => {
            el.classList.remove('input-invalid');
            el.removeAttribute('aria-invalid');
        });
        this.form.querySelectorAll('.validation-error-msg').forEach((el) => el.remove());
        this.errors.clear();
    }
}
