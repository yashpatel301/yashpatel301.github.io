/* Case study widgets */
document.addEventListener('DOMContentLoaded', () => {
    initRRF();
    initHealthChart();
    initViz();
    initQuarterChart();
});

/* Reciprocal rank fusion playground */
function initRRF() {
    const root = document.getElementById('rrf');
    if (!root) return;
    const dense = ['C4', 'C1', 'C7', 'C2', 'C9'];
    const keyword = ['C1', 'C3', 'C4', 'C8', 'C2'];
    const slider = document.getElementById('rrf-slider');
    const kval = document.getElementById('rrf-kval');
    const out = document.getElementById('rrf-out');

    const fill = (id, list) => {
        document.getElementById(id).innerHTML = list.map(c => `<li data-c="${c}">${c}</li>`).join('');
    };
    fill('rrf-dense', dense);
    fill('rrf-kw', keyword);

    const render = () => {
        const k = Number(slider.value);
        kval.textContent = k;
        const scores = {};
        const order = [];
        [dense, keyword].forEach(list => list.forEach((c, i) => {
            if (!(c in scores)) { scores[c] = 0; order.push(c); }
            scores[c] += 1 / (k + i + 1);
        }));
        const fused = order
            .map((c, n) => ({ c, s: scores[c], n }))
            .sort((a, b) => b.s - a.s || a.n - b.n)
            .slice(0, 5);
        const max = fused[0].s;
        out.innerHTML = fused.map(({ c, s }) => {
            const both = dense.includes(c) && keyword.includes(c);
            return `<li data-c="${c}"><span class="rrf-id${both ? ' both' : ''}">${c}</span>` +
                `<span class="rrf-bar"><i style="width:${(s / max) * 100}%"></i></span>` +
                `<span class="mono rrf-score">${s.toFixed(4)}</span></li>`;
        }).join('');
    };

    // highlight the same chunk across all three lists
    root.addEventListener('pointerover', e => {
        const li = e.target.closest('li[data-c]');
        root.querySelectorAll('li[data-c]').forEach(x => x.classList.toggle('hl', !!li && x.dataset.c === li.dataset.c));
    });
    root.addEventListener('pointerleave', () => root.querySelectorAll('li.hl').forEach(x => x.classList.remove('hl')));

    slider.addEventListener('input', render);
    render();
}

/* Illustrative model health chart with a planted regression */
function initHealthChart() {
    const svg = document.getElementById('health-chart');
    if (!svg) return;
    const vals = [.71, .73, .70, .72, .74, .71, .73, .72, .70, .73, .79, .81, .80, .82, .58, .55, .60, .80, .82, .81, .83];
    const W = 600, H = 220, L = 34, R = 14, T = 26, B = 30;
    const x = d => L + (d / (vals.length - 1)) * (W - L - R);
    const y = v => T + (1 - (v - .4) / .5) * (H - T - B);
    const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const area = `${x(0)},${H - B} ${pts} ${x(vals.length - 1)},${H - B}`;

    svg.innerHTML = `
        <defs>
            <linearGradient id="hc-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="var(--accent)" stop-opacity=".22"/>
                <stop offset="1" stop-color="var(--accent)" stop-opacity="0"/>
            </linearGradient>
        </defs>
        ${[.5, .7, .9].map(v => `
            <line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" />
            <text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="hc-axis">${Math.round(v * 100)}%</text>`).join('')}
        <rect x="${x(13.5)}" y="${T - 8}" width="${x(16.5) - x(13.5)}" height="${H - B - T + 8}" fill="#f87171" opacity=".1" rx="6"/>
        <text x="${(x(13.5) + x(16.5)) / 2}" y="${T - 12}" text-anchor="middle" class="hc-tag hc-bad">top_k = 1</text>
        <line x1="${x(9.5)}" x2="${x(9.5)}" y1="${T - 8}" y2="${H - B}" stroke="var(--line-2)" stroke-dasharray="4 4"/>
        <text x="${x(4.5)}" y="${T - 12}" text-anchor="middle" class="hc-tag">v1 translate</text>
        <text x="${x(9.5) + 8}" y="${T - 12}" class="hc-tag">v2 ships</text>
        <polygon points="${area}" fill="url(#hc-fill)"/>
        <polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" pathLength="1" class="hc-line"/>
        ${vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="2.6" fill="${i >= 14 && i <= 16 ? '#f87171' : 'var(--accent)'}"/>`).join('')}
        <text x="${x(0)}" y="${H - 8}" class="hc-axis">Day 1</text>
        <text x="${x(vals.length - 1)}" y="${H - 8}" text-anchor="end" class="hc-axis">Day 21</text>
    `;
}

/* Tableau embed: load only when asked, so the page stays fast */
function initViz() {
    const btn = document.getElementById('viz-load');
    if (!btn) return;
    btn.addEventListener('click', () => {
        const wrap = document.getElementById('viz');
        const frame = document.createElement('iframe');
        frame.src = btn.dataset.src;
        frame.title = 'Rezdiffra market intelligence dashboard on Tableau Public';
        frame.loading = 'lazy';
        frame.allowFullscreen = true;
        wrap.classList.add('is-live');
        wrap.replaceChildren(frame);
    });
}

/* Medicaid prescriptions per quarter (real values from the 2026-11-27 run) */
function initQuarterChart() {
    const host = document.getElementById('qchart');
    if (!host) return;
    const data = [
        ['Q2 2024', 135], ['Q3 2024', 1507], ['Q4 2024', 2899],
        ['Q1 2025', 4246], ['Q2 2025', 5557], ['Q3 2025', 7125], ['Q4 2025', 8107],
        ['Q1 2026', 8557], ['Q2 2026', 8766]
    ];
    const fmt = n => n.toLocaleString('en-US');
    const W = 560, H = 270, L = 40, R = 8, T = 22, B = 40, max = 10000;
    const band = (W - L - R) / data.length, bw = band - 10;
    const y = v => T + (1 - v / max) * (H - T - B);
    const labelled = new Set([0, 3, 6, 8]);

    const bars = data.map(([q, v], i) => {
        const x = L + i * band + (band - bw) / 2, top = y(v), base = H - B;
        const r = Math.min(4, (base - top) / 2);
        const d = `M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${base} Z`;
        const prev = i ? data[i - 1][1] : null;
        const qoq = prev ? ((v / prev - 1) * 100).toFixed(1) : null;
        const tip = `${q}: ${fmt(v)} prescriptions${qoq ? `, ${qoq > 0 ? '+' : ''}${qoq}% vs prior quarter` : ', launch quarter (understated)'}`;
        const [qq, yy] = q.split(' ');
        return `<g class="qbar${i === 0 ? ' qbar--flag' : ''}" data-tip="${tip}" tabindex="0" aria-label="${tip}">
            <rect x="${L + i * band}" y="${T}" width="${band}" height="${H - T - B}" fill="transparent"/>
            <path d="${d}"/>
            ${labelled.has(i) ? `<text x="${x + bw / 2}" y="${top - 7}" text-anchor="middle" class="qv">${fmt(v)}</text>` : ''}
            <text x="${x + bw / 2}" y="${H - B + 16}" text-anchor="middle" class="qx">${qq}</text>
            ${qq === 'Q1' || i === 0 ? `<text x="${x + bw / 2}" y="${H - B + 30}" text-anchor="middle" class="qx qx-y">${yy}</text>` : ''}
        </g>`;
    }).join('');

    host.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Medicaid prescriptions per quarter, from 135 in Q2 2024 to 8,766 in Q2 2026">
            ${[0, 2500, 5000, 7500, 10000].map(v => `
                <line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="qgrid${v === 0 ? ' qbase' : ''}"/>
                <text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="qx">${v ? v / 1000 + 'K' : '0'}</text>`).join('')}
            ${bars}
        </svg>
        <div class="qtip" role="status"></div>
        <p class="qnote dim small"><span class="qflag-key"></span>Q2 2024 understated: launch quarter, partly suppressed by CMS</p>`;

    const tip = host.querySelector('.qtip');
    const show = g => {
        host.querySelectorAll('.qbar').forEach(b => b.classList.toggle('dim', b !== g));
        tip.textContent = g.dataset.tip;
        const r = g.querySelector('path').getBoundingClientRect(), hr = host.getBoundingClientRect();
        tip.style.left = Math.min(Math.max(r.left - hr.left + r.width / 2, 90), hr.width - 90) + 'px';
        tip.style.top = (r.top - hr.top - 10) + 'px';
        tip.classList.add('on');
    };
    const hide = () => {
        host.querySelectorAll('.qbar').forEach(b => b.classList.remove('dim'));
        tip.classList.remove('on');
    };
    host.querySelectorAll('.qbar').forEach(g => {
        g.addEventListener('pointerenter', () => show(g));
        g.addEventListener('focus', () => show(g));
        g.addEventListener('blur', hide);
    });
    host.addEventListener('pointerleave', hide);

    document.getElementById('qchart-table').innerHTML =
        '<thead><tr><th>Quarter</th><th>Prescriptions</th><th>vs prior quarter</th></tr></thead><tbody>' +
        data.map(([q, v], i) => `<tr><td>${q}</td><td>${fmt(v)}</td><td>${i ? ((v / data[i - 1][1] - 1) * 100).toFixed(1) + '%' : 'launch'}</td></tr>`).join('') +
        '</tbody>';
}
