export const StorageService = {
    set(key, val) { try { localStorage.setItem(`natyam_${key}`, JSON.stringify(val)); } catch (e) { console.error(e); } },
    get(key, fallback = null) { try { const item = localStorage.getItem(`natyam_${key}`); return item ? JSON.parse(item) : fallback; } catch (e) { return fallback; } },
    remove(key) { try { localStorage.removeItem(`natyam_${key}`); } catch (e) { console.error(e); } }
};