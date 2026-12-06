/* Yash Patel portfolio interactions */
document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    initSpotlight();
    initTheme();
    initClock();
    initStats();
    initRoles();
    initChat();
    initMolecular();
    initStackIcons();
    initCerts();
    initContactForm();
});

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
            const i = tiles.indexOf(e.target);
            e.target.style.transitionDelay = `${(i % 4) * 70}ms`;
            e.target.classList.add('in');
            setTimeout(() => (e.target.style.transitionDelay = ''), 900);
            io.unobserve(e.target);
        });
    }, { threshold: 0.12 });
    tiles.forEach(t => io.observe(t));
}

/* ---------- cursor spotlight ---------- */
function initSpotlight() {
    document.querySelectorAll('.tile').forEach(tile => {
        tile.addEventListener('pointermove', e => {
            const r = tile.getBoundingClientRect();
            tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
            tile.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });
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
        meta.setAttribute('content', dark ? '#070708' : '#e9e9ec');
    };
    sync();
    btn.addEventListener('click', () => {
        root.classList.toggle('light');
        localStorage.setItem('theme', root.classList.contains('light') ? 'light' : 'dark');
        sync();
    });
}

/* ---------- Bay Area clock ---------- */
function initClock() {
    const el = document.getElementById('clock');
    if (!el) return;
    const fmt = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'America/Los_Angeles'
    });
    const tick = () => {
        const parts = fmt.formatToParts(new Date());
        const get = t => parts.find(p => p.type === t)?.value ?? '';
        el.innerHTML = `${get('hour')}<span class="colon">:</span>${get('minute')}<span class="ampm">${get('dayPeriod')}</span>`;
    };
    tick();
    setInterval(tick, 10000);
}

/* ---------- rotating highlight stats ---------- */
function initStats() {
    const stats = [...document.querySelectorAll('.stat')];
    const dots = document.querySelector('.stat-dots');
    if (!dots) return;
    let i = 0, timer;
    stats.forEach((_, n) => {
        const b = document.createElement('button');
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', `Highlight ${n + 1}`);
        b.addEventListener('click', () => { show(n); restart(); });
        dots.appendChild(b);
    });
    const show = n => {
        i = n;
        stats.forEach((s, k) => s.classList.toggle('is-active', k === n));
        [...dots.children].forEach((d, k) => d.setAttribute('aria-selected', String(k === n)));
    };
    const restart = () => {
        clearInterval(timer);
        if (!reduceMotion) timer = setInterval(() => show((i + 1) % stats.length), 3200);
    };
    show(0);
    restart();
}

/* ---------- experience accordion ---------- */
function initRoles() {
    const roles = [...document.querySelectorAll('.role')];
    roles.forEach(role => {
        role.querySelector('.role-btn').addEventListener('click', () => {
            const open = !role.classList.contains('is-open');
            roles.forEach(r => {
                r.classList.remove('is-open');
                r.querySelector('.role-btn').setAttribute('aria-expanded', 'false');
            });
            if (open) {
                role.classList.add('is-open');
                role.querySelector('.role-btn').setAttribute('aria-expanded', 'true');
            }
        });
    });
}

/* ---------- typewriter helper ---------- */
function typeInto(el, text, speed = 22) {
    return new Promise(resolve => {
        if (reduceMotion) { el.textContent = text; return resolve(); }
        el.textContent = '';
        let n = 0;
        const step = () => {
            el.textContent = text.slice(0, ++n);
            n < text.length ? setTimeout(step, speed) : resolve();
        };
        step();
    });
}
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- RAG chat demo ---------- */
function initChat() {
    const log = document.getElementById('chat-log');
    if (!log) return;
    const convo = [
        ['How does backprop use the chain rule?', 'It starts at the loss and works backward, multiplying the local gradient at each layer.', '08:12'],
        ['¿Qué es la tasa de aprendizaje?', 'Es el tamaño del paso en cada actualización de pesos. Si es muy alta, el entrenamiento no converge.', '14:37'],
        ['What does he say about transformers?', 'This video doesn\'t cover that. Want me to find videos that do?', null]
    ];
    let i = 0;
    const add = (cls, html) => {
        const m = document.createElement('div');
        m.className = `msg ${cls}`;
        m.innerHTML = html;
        log.appendChild(m);
        while (log.children.length > 4) log.firstElementChild.remove();
        return m;
    };
    const loop = async () => {
        const [q, a, ts] = convo[i];
        add('q', q);
        await wait(700);
        const typing = add('a typing', '<i></i><i></i><i></i>');
        await wait(1300);
        typing.remove();
        const msg = add('a', '<span></span>');
        await typeInto(msg.firstChild, a, 16);
        msg.insertAdjacentHTML('beforeend', ts ? `<span class="ts">${ts}</span>` : '<span class="ts ts-none">not covered</span>');
        await wait(3200);
        i = (i + 1) % convo.length;
        loop();
    };
    loop();
}

/* ---------- molecular communication particles ---------- */
function initMolecular() {
    const canvas = document.getElementById('mol-canvas');
    const bitsEl = document.getElementById('mol-bits');
    if (!canvas || !bitsEl) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles = [], bit = 1, t = 0;

    const resize = () => {
        const r = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = r.width; h = r.height;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    new ResizeObserver(resize).observe(canvas);
    resize();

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

    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

    const frame = () => {
        requestAnimationFrame(frame);
        if (!visible) return;
        t++;
        if (t % 70 === 0) {
            bit = Math.random() > .4 ? 1 : 0;
            if (bit) emit();
            const cur = bitsEl.textContent.replace(/\s/g, '');
            bitsEl.textContent = (cur + bit).slice(-4).split('').join(' ');
        }
        ctx.clearRect(0, 0, w, h);

        // channel walls
        ctx.strokeStyle = lineColor();
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, h * .22); ctx.bezierCurveTo(w * .4, h * .22, w * .55, h * .08, w, h * .1);
        ctx.moveTo(0, h * .78); ctx.bezierCurveTo(w * .4, h * .78, w * .55, h * .92, w, h * .9);
        ctx.stroke();

        // receiver
        ctx.beginPath();
        ctx.arc(w - 26, h / 2, 14, 0, Math.PI * 2);
        ctx.stroke();

        const c = color();
        ctx.fillStyle = c;
        particles = particles.filter(p => p.life > 0 && p.x < w);
        particles.forEach(p => {
            p.x += p.vx; p.y += p.vy + (Math.random() - .5) * .6;
            p.vy *= .98;
            p.life -= .0035;
            ctx.globalAlpha = Math.max(p.life, 0) * .9;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    };
    if (reduceMotion) { emit(); for (let k = 0; k < 120; k++) particles.forEach(p => { p.x += p.vx; p.y += p.vy; }); }
    frame();
}

/* ---------- stack icons: fallback text if CDN fails ---------- */
function initStackIcons() {
    document.querySelectorAll('.stack-grid img').forEach(img => {
        img.addEventListener('error', () => {
            const span = document.createElement('span');
            span.className = 'fallback';
            span.textContent = img.alt.slice(0, 2);
            img.replaceWith(span);
        });
    });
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

/* ---------- contact form → Google Sheet ---------- */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const message = document.getElementById('form-message');
    if (!form || !message) return;
    const scriptURL = 'https://script.google.com/macros/s/AKfycbyKCv-36sYD4WW4MP3TCCuD6XFLLmopY_Sy5MdyNy-qCyuRi8ZVhIYCT-NJqRHK3tbpHQ/exec';

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        show('Sending...', '');
        try {
            const res = await fetch(scriptURL, { method: 'POST', body: new FormData(form) });
            if (!res.ok) throw new Error('Submission failed');
            form.reset();
            show('Sent. Thanks for reaching out!', 'success');
        } catch {
            const d = new FormData(form);
            const mail = 'mailto:yasharvindpatel2000@gmail.com'
                + '?subject=' + encodeURIComponent('Hello from ' + (d.get('Name') || 'your portfolio'))
                + '&body=' + encodeURIComponent(d.get('Message') || '');
            message.innerHTML = 'That didn\'t go through. <a href="' + mail + '">Send it by email instead</a>.';
            message.className = 'small error';
        } finally {
            button.disabled = false;
        }
    });

    function show(text, type) {
        message.textContent = text;
        message.className = `small ${type}`;
        if (type) setTimeout(() => { message.textContent = ''; message.className = 'small'; }, 5000);
    }
}
