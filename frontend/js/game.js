const N = 20;                                   // celdas por lado
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const S = cv.width / N;                         // tamaño de cada celda

const ptsEl = document.getElementById('pts');
const bestEl = document.getElementById('best');
const ov = document.getElementById('ov');
const ovT = document.getElementById('ovT');
const ovP = document.getElementById('ovP');
const nameEl = document.getElementById('name');
const goBtn = document.getElementById('go');
const topEl = document.getElementById('top');


const DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };

let jugador = '';
let snake, dir, queue, food;
let pts = 0, best = 0, timer = null, running = false;

// record y nombre guardados en el navegador
try {
    nameEl.value = localStorage.getItem('serpiente-name') || '';
} catch (e) {}
bestEl.textContent = best;

const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

function nuevaBolita() {
    let p;
    do {
        p = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)];
    } while (snake.some(s => s[0] === p[0] && s[1] === p[1]));
    return p;
}

function empezar() {
    const nombre = nameEl.value.trim();
    if (!nombre) {
        ovP.textContent = 'Escribe tu nombre para jugar.';
        nameEl.focus();
        return;
    }
    jugador = nombre;
    nameEl.hidden = true;            // se pide solo una vez
    try { localStorage.setItem('serpiente-name', nombre); } catch (e) {}

  snake = [[10, 10], [9, 10], [8, 10]];         // [0] es la cabeza
    dir = DIRS.r;
    queue = [];
    pts = 0;
    ptsEl.textContent = 0;
    food = nuevaBolita();
    ov.hidden = true;
    running = true;
    clearInterval(timer);
    timer = setInterval(paso, 150);
    dibujar();
}

function girar(k) {
    if (!running) return;
    const d = DIRS[k];
    const ultima = queue.length ? queue[queue.length - 1] : dir;
    if (d[0] === -ultima[0] && d[1] === -ultima[1]) return;   // no giros de 180°
    if (d[0] === ultima[0] && d[1] === ultima[1]) return;
    if (queue.length < 3) queue.push(d);
}

function paso() {
    if (queue.length) dir = queue.shift();
    const h = [snake[0][0] + dir[0], snake[0][1] + dir[1]];

    const pared = h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N;
    const cuerpo = snake.some(s => s[0] === h[0] && s[1] === h[1]);
    if (pared || cuerpo) return terminar();

    snake.unshift(h);                              // nueva cabeza
    if (h[0] === food[0] && h[1] === food[1]) {
        pts++;                                       // comió: NO se quita la cola
        ptsEl.textContent = pts;
        food = nuevaBolita();
        clearInterval(timer);
        timer = setInterval(paso, Math.max(70, 150 - pts * 2));   // acelera
    } else {
        snake.pop();                                 // no comió: se quita la cola
    }
    dibujar();
}

function terminar() {
    running = false;
    clearInterval(timer);
    if (pts > best) {
        best = pts;               // se muestra al instante; luego cargarTop() lo confirma
        bestEl.textContent = best;
    }
    ovT.textContent = 'Fin del juego';
    ovP.textContent = 'Conseguiste ' + pts + (pts === 1 ? ' punto.' : ' puntos.');
    goBtn.textContent = 'Jugar otra vez';
    ov.hidden = false;

    if (pts > 0) {
        API.save(jugador, pts)
        .then(cargarTop)
        .catch(() => { ovP.textContent += ' (no se pudo guardar)'; });
    }
}

function dibujar() {
    ctx.fillStyle = css('--board');
    ctx.fillRect(0, 0, cv.width, cv.height);

    ctx.fillStyle = css('--grid');                 // tablero de ajedrez
    for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++)
        if ((i + j) % 2 === 0) ctx.fillRect(i * S, j * S, S, S);

    ctx.fillStyle = css('--food');                 // bolita
    ctx.beginPath();
    ctx.arc(food[0] * S + S / 2, food[1] * S + S / 2, S * 0.36, 0, Math.PI * 2);
    ctx.fill();

    snake.forEach((s, i) => {                      // serpiente
        ctx.fillStyle = i === 0 ? css('--head') : css('--snake');
        ctx.fillRect(s[0] * S + 1.5, s[1] * S + 1.5, S - 3, S - 3);
    });
}

// ---------- ranking ----------
function mostrarTop(lista) {
    best = lista.length ? lista[0].points : 0;    // récord = mejor puntaje de la base
    bestEl.textContent = best;
    topEl.textContent = '';
    if (!lista.length) {
        const li = document.createElement('li');
        li.className = 'vacio';
        li.textContent = 'Aún no hay puntajes. ¡Sé el primero!';
        topEl.appendChild(li);
        return;
    }
    lista.forEach(s => {
        const li = document.createElement('li');
        li.textContent = s.name;
        const b = document.createElement('span');
        b.textContent = s.points;
        li.appendChild(b);
        topEl.appendChild(li);
    });
}

function cargarTop() {
    API.top().then(mostrarTop).catch(() => {
        topEl.textContent = '';
        const li = document.createElement('li');
        li.className = 'vacio';
        li.textContent = 'No se pudo cargar el ranking.';
        topEl.appendChild(li);
    });
}

// ---------- controles ----------
const TECLAS = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r',
        w: 'u', s: 'd', a: 'l', d: 'r' };
nameEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') empezar();
});

document.addEventListener('keydown', (e) => {
    if (document.activeElement === nameEl) return;         // escribiendo el nombre
    const k = TECLAS[e.key] || TECLAS[e.key.toLowerCase()];
    if (k) {
        e.preventDefault();
        girar(k);
    } else if ((e.key === 'Enter' || e.key === ' ') && !running
                && document.activeElement !== goBtn) {
        e.preventDefault();
        empezar();
    }
});

document.querySelectorAll('.pad button').forEach(b => {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); girar(b.dataset.d); });
});

goBtn.addEventListener('click', empezar);

// deslizar el dedo: gira apenas mueves un poco, en cualquier parte de la pantalla
let sx = 0, sy = 0, tocando = false;
const UMBRAL = 12;                                   // px; más bajo = más sensible

document.addEventListener('touchstart', (e) => {
    if (e.target.closest('input, button, .stick')) return;   // no interferir con botones ni el nombre
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    tocando = true;
}, { passive: true });

document.addEventListener('touchmove', (e) => {
    if (!tocando) return;
    if (running) e.preventDefault();                 // evita que la página se desplace
    const x = e.touches[0].clientX;
    const y = e.touches[0].clientY;
    const dx = x - sx;
    const dy = y - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < UMBRAL) return;
    if (Math.abs(dx) > Math.abs(dy)) girar(dx > 0 ? 'r' : 'l');
    else girar(dy > 0 ? 'd' : 'u');
    sx = x;                                          // reinicia: permite varios giros seguidos
    sy = y;
}, { passive: false });

document.addEventListener('touchend', () => { tocando = false; });

// ---------- bola direccional ----------
const stick = document.getElementById('stick');
const knob = document.getElementById('knob');
const RADIO = 56;        // hasta dónde puede moverse la bola (px)
const MIN = 14;          // desde esta distancia ya cuenta como dirección
let cx = 0, cy = 0, arrastrando = false;

function moverBola(e) {
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > RADIO) {                       // la bola no sale del límite
        dx = dx / d * RADIO;
        dy = dy / d * RADIO;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (d < MIN) return;                   // todavía muy cerca del centro
    if (Math.abs(dx) > Math.abs(dy)) girar(dx > 0 ? 'r' : 'l');
    else girar(dy > 0 ? 'd' : 'u');
}

function soltarBola() {
    arrastrando = false;
    knob.style.transition = 'transform .12s';
    knob.style.transform = 'translate(0, 0)';   // vuelve al centro
}

stick.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    arrastrando = true;
    knob.style.transition = 'none';
    const r = stick.getBoundingClientRect();
    cx = r.left + r.width / 2;
    cy = r.top + r.height / 2;
    stick.setPointerCapture(e.pointerId);  // sigue el dedo aunque salga de la bola
    moverBola(e);
});
stick.addEventListener('pointermove', (e) => { if (arrastrando) moverBola(e); });
stick.addEventListener('pointerup', soltarBola);
stick.addEventListener('pointercancel', soltarBola);

// pantalla inicial
snake = [[10, 10], [9, 10], [8, 10]];
dir = DIRS.r;
food = [15, 10];
dibujar();
cargarTop();