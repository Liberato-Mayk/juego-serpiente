const API = {
    async top() {
        const r = await fetch('/api/scores');
        if (!r.ok) throw new Error('No se pudo cargar el ranking');
        return r.json();
    },
    async save(name, points) {
        const r = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, points })
        });
        if (!r.ok) throw new Error('No se pudo guardar');
        return r.json();
    }
};