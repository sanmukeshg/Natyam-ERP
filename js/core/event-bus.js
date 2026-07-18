class EventBus {
    constructor() { this.registry = new Map(); }
    on(event, cb) {
        if (!this.registry.has(event)) this.registry.set(event, new Set());
        this.registry.get(event).add(cb);
        return () => this.off(event, cb);
    }
    off(event, cb) {
        if (this.registry.has(event)) this.registry.get(event).delete(cb);
    }
    emit(event, payload = {}) {
        if (this.registry.has(event)) {
            setTimeout(() => {
                this.registry.get(event).forEach(cb => {
                    try { cb(Object.freeze({ ...payload })); } catch (e) { console.error("EventBus failure:", e); }
                });
            }, 0);
        }
    }
}
export const bus = new EventBus();