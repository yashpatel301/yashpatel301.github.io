/* Yash Patel portfolio interactions */
document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
    initScale();
    initReveal();
    initTheme();
    initRoles();
    initChat();
    initMolecular();
    initCerts();
});

/* ---------- scale the home layout up on very wide screens ---------- */
// The layout is designed at up to 1680px. On wider windows, scale it up
// together (instead of stretching tiles) so it fills the screen.
const BASE_WIDTH = 1760;
function pageZoom() {
    return parseFloat(document.documentElement.style.getPropertyValue('--z')) || 1;
}
function initScale() {
    if (!document.querySelector('.page')) return;
    const apply = () => {
        const z = Math.min(Math.max(window.innerWidth / BASE_WIDTH, 1), 1.6);
        document.documentElement.style.setProperty('--z', z.toFixed(4));
    };
    apply();
    window.addEventListener('resize', apply);
}

/* ---------- reveal tiles on scroll ---------- */
function initReveal() {
    const tiles = [...document.querySelectorAll('.tile')];
    if (reduceMotion || !('IntersectionObserver' in window)) {
        tiles.forEach(t => t.classList.add('in'));
        return;
    }
    const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.classList.add('in');
            io.unobserve(e.target);
        });
    }, { threshold: 0.08 });
    tiles.forEach(t => io.observe(t));
    // Anything focused by keyboard must be visible even if not yet revealed.
    document.addEventListener('focusin', e => e.target.closest?.('.tile')?.classList.add('in'));
}

/* ---------- theme ---------- */
function initTheme() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    const sync = () => {
        const dark = !root.classList.contains('light');
        btn.setAttribute('aria-checked', String(dark));
        meta?.setAttribute('content', dark ? '#070708' : '#e9e9ec');
    };
    sync();
    btn.addEventListener('click', () => {
        root.classList.toggle('light');
        localStorage.setItem('theme', root.classList.contains('light') ? 'light' : 'dark');
        sync();
    });
}

/* ---------- previous-roles accordion ---------- */
function initRoles() {
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const open = btn.getAttribute('aria-expanded') !== 'true';
            btn.setAttribute('aria-expanded', String(open));
            btn.closest('.role').classList.toggle('is-open', open);
        });
    });
}

/* ---------- TubeQA demo: pick a sample question ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));

function initChat() {
    const log = document.getElementById('chat-log');
    const buttons = [...document.querySelectorAll('.chat-qs button')];
    if (!log || !buttons.length) return;
    const convo = [
        ['How does backprop use the chain rule?', 'It starts at the loss and works backward, multiplying the local gradient at each layer.', '08:12'],
        ['¿Qué es la tasa de aprendizaje?', 'Es el tamaño del paso en cada actualización de pesos. Si es muy alta, el entrenamiento no converge.', '14:37'],
        ['What does he say about transformers?', 'This video doesn\'t cover that, so I won\'t guess.', null]
    ];
    let run = 0;

    const bubble = (cls, text) => {
        const m = document.createElement('div');
        m.className = `msg ${cls}`;
        m.textContent = text;
        log.appendChild(m);
        return m;
    };
    const stamp = (msg, ts) => {
        const s = document.createElement('span');
        s.className = ts ? 'ts' : 'ts ts-none';
        s.textContent = ts || 'not covered';
        msg.append(' ', s);
    };

    const ask = async (n, animate) => {
        const id = ++run;
        buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === n)));
        const [q, a, ts] = convo[n];
        log.replaceChildren();
        bubble('q', q);
        if (!animate || reduceMotion) { stamp(bubble('a', a), ts); return; }
        const typing = bubble('a typing', '');
        typing.setAttribute('aria-hidden', 'true');
        typing.innerHTML = '<i></i><i></i><i></i>';
        await wait(650);
        if (id !== run) return;
        typing.remove();
        stamp(bubble('a', a), ts);
    };

    buttons.forEach((b, n) => b.addEventListener('click', () => ask(n, true)));
    ask(0, false);
}

/* ---------- molecular communication particles ---------- */
// Animates while visible; a still frame with reduced motion.
function initMolecular() {
    const canvas = document.getElementById('mol-canvas');
    const bitsEl = document.getElementById('mol-bits');
    if (!canvas || !bitsEl) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles = [], t = 0, running = false;

    const color = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#a3e635';
    const lineColor = () => getComputedStyle(document.documentElement).getPropertyValue('--line-2').trim();

    const emit = () => {
        for (let k = 0; k < 22; k++) {
            particles.push({
                x: 24, y: h / 2 + (Math.random() - .5) * 10,
                vx: 0.6 + Math.random() * 1.1,
                vy: (Math.random() - .5) * 0.9,
                life: 1
            });
        }
    };

    const step = () => {
        t++;
        if (t % 70 === 0) {
            const bit = Math.random() > .4 ? 1 : 0;
            if (bit) emit();
            const cur = bitsEl.textContent.replace(/\s/g, '');
            bitsEl.textContent = (cur + bit).slice(-4).split('').join(' ');
        }
        particles = particles.filter(p => p.life > 0 && p.x < w);
        particles.forEach(p => {
            p.x += p.vx; p.y += p.vy + (Math.random() - .5) * .6;
            p.vy *= .98;
            p.life -= .0035;
        });
    };

    const draw = () => {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = lineColor();
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, h * .22); ctx.bezierCurveTo(w * .4, h * .22, w * .55, h * .08, w, h * .1);
        ctx.moveTo(0, h * .78); ctx.bezierCurveTo(w * .4, h * .78, w * .55, h * .92, w, h * .9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w - 26, h / 2, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = color();
        particles.forEach(p => {
            ctx.globalAlpha = Math.max(p.life, 0) * .9;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    };

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2) * pageZoom();
        w = canvas.clientWidth; h = canvas.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
    };
    new ResizeObserver(resize).observe(canvas);
    resize();

    // A still frame mid-transmission, so the card reads without motion.
    emit();
    for (let k = 0; k < 90; k++) step();
    draw();
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    if (reduceMotion) return;
    // Flows continuously, but only while the card is on screen.
    const loop = () => {
        if (!running) return;
        step(); draw();
        requestAnimationFrame(loop);
    };
    new IntersectionObserver(([e]) => {
        const was = running;
        running = e.isIntersecting;
        if (running && !was) loop();
    }).observe(canvas);
}

/* ---------- certificate modal ---------- */
function initCerts() {
    const modal = document.getElementById('cert-modal');
    const img = document.getElementById('cert-modal-img');
    const title = document.getElementById('cert-modal-title');
    const src = document.getElementById('cert-modal-source');
    if (!modal) return;
    document.querySelectorAll('.cert').forEach(btn => {
        btn.addEventListener('click', () => {
            img.src = btn.dataset.full;
            img.alt = btn.dataset.title + ' certificate';
            title.textContent = btn.dataset.title;
            src.hidden = !btn.dataset.source;
            src.href = btn.dataset.source || '#';
            modal.showModal();
        });
    });
    modal.addEventListener('click', e => {
        if (e.target === modal || e.target.closest('[data-close]')) modal.close();
    });
}
