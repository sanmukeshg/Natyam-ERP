export const NotificationService = {
    show(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast-card ${type}`;
        toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

        const icon = document.createElement('span');
        icon.textContent = type === 'success' ? '✓' : '!';

        const text = document.createElement('div');
        // textContent, not innerHTML: messages carry student names and
        // database errors that must never be parsed as markup.
        text.textContent = message;

        toast.append(icon, text);
        container.appendChild(toast);

        const remove = () => toast.remove();
        toast.addEventListener('click', remove);
        setTimeout(remove, type === 'error' ? 7000 : 4000);
    }
};
