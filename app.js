(() => {
  'use strict';

  const PLATFORMS = {
    ios:     { num: '1', tab: 'iOS',     title: 'iOS',     card: 'iOS',     sub: 'Platform 1 · the App Store' },
    web:     { num: '2', tab: 'Web',     title: 'Web',     card: 'Web',     sub: 'Platform 2 · in the browser' },
    game:    { num: '3', tab: 'Games',   title: 'Games',   card: 'Game',    sub: 'Platform 3 · play them' },
    desktop: { num: '4', tab: 'Desktop', title: 'Desktop', card: 'Desktop', sub: 'Platform 4 · on the Mac' }
  };
  const STATUS = {
    live:   { label: 'Departed',  color: '#5df29b' },
    review: { label: 'Boarding',  color: '#ffd60a' },
    dev:    { label: 'Scheduled', color: '#a8a8a8' },
    tool:   { label: 'Depot',     color: '#c4a7ff' }
  };
  const THEME = { stage: '#2a2a31', stamp: '#ffffff', screen: '#0f0f13', ink: '#34343c', accent: '#c4a7ff' };

  const colorOk = (v, fallback) => (typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v)) ? v : fallback;
  const num = (v, fallback) => Number.isFinite(+v) ? Math.max(4, Math.min(120, +v)) : fallback;
  const urlOk = (u) => (typeof u === 'string' && /^(https?:\/\/|mailto:|[\w./-]+$)/i.test(u)) ? u : '';

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') {
        for (const [p, val] of Object.entries(v)) {
          if (p.startsWith('--')) el.style.setProperty(p, val); else el.style[p] = val;
        }
      } else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const $ = (id) => document.getElementById(id);
  const plural = (n) => `${n} ${n === 1 ? 'entry' : 'entries'}`;

  let projects = [];
  let filter = 'all';

  /* ---- departure board in the hero ---- */
  function renderBoard() {
    const rows = $('board-rows');
    rows.replaceChildren();
    const live = projects.filter(p => p.status === 'live').length;
    $('board-count').textContent = projects.length ? `${live} DEPARTED` : 'BOARDING SOON';

    /* every project, in the same order as projects.json: name · platform · status */
    const items = projects.length
      ? projects.map(p => ({ n: p.boardName || p.name, g: p.platformLabel || PLATFORMS[p.platform].card, s: STATUS[p.status].label, c: STATUS[p.status].color }))
      : [1, 2, 3].map(() => ({ n: 'Next departure', g: '—', s: 'Soon', c: STATUS.dev.color }));

    items.forEach((r, i) => rows.append(
      h('li', { class: 'row', style: { animationDelay: Math.min(i * 0.12, 1.2).toFixed(2) + 's' } },
        h('span', { class: 'cell cell-n' }, r.n),
        h('span', { class: 'cell cell-g' }, r.g),
        h('span', { class: 'cell cell-s', style: { color: r.c } }, r.s))
    ));
  }

  /* ---- big numbers ---- */
  function renderStats() {
    const count = (s) => projects.filter(p => p.status === s).length;
    const platforms = new Set(projects.map(p => p.platform)).size;
    const stats = [
      { n: count('live'), l: 'Departed' },
      { n: count('review'), l: 'Boarding' },
      { n: count('dev'), l: 'Scheduled' },
      { n: platforms, l: platforms === 1 ? 'Platform' : 'Platforms' }
    ].filter(s => s.n > 0);
    const box = $('stats');
    box.replaceChildren(...stats.map(s => h('div', { class: 'stat' }, h('div', { class: 'stat-n' }, s.n), h('div', { class: 'stat-l' }, s.l))));
    $('stats-wrap').hidden = stats.length === 0;
  }

  /* ---- filter tabs ---- */
  function renderTabs() {
    const box = $('tabs');
    box.replaceChildren();
    if (!projects.length) { box.hidden = true; return; }
    const present = Object.keys(PLATFORMS).filter(k => projects.some(p => p.platform === k));
    box.hidden = present.length < 2;
    const defs = [['all', '#', 'All', projects.length]].concat(present.map(k => [k, PLATFORMS[k].num, PLATFORMS[k].tab, projects.filter(p => p.platform === k).length]));
    defs.forEach(([key, n, label, count]) => box.append(
      h('button', { class: 'tab', type: 'button', 'aria-pressed': String(filter === key), onclick: () => { filter = key; renderTabs(); renderCards(); } },
        h('span', { class: 'tab-num', 'aria-hidden': 'true' }, n), label, h('span', { class: 'tab-count' }, count))
    ));
  }

  /* ---- boarding passes ---- */
  function phone(side, p, theme, shot) {
    const cls = 'ph ' + (side === 'a' ? 'ph-a' : 'ph-b');
    if (shot) {
      return h('div', { class: cls }, h('div', { class: 'ph-in shot' }, h('img', { src: shot, alt: `${p.name} screenshot`, loading: 'lazy' })));
    }
    const ha = num(p.theme && p.theme.heroHeight, 70);
    const hb = num(p.theme && p.theme.blockHeight, 80);
    const inner = side === 'a'
      ? [h('i', { class: 'ph-bar', style: { width: '38%', height: '8px', borderRadius: '4px' } }),
         h('div', { style: { height: ha + 'px', borderRadius: '14px', background: 'var(--acc)' } }),
         h('div', { class: 'ph-bar' }),
         h('div', { class: 'ph-bar', style: { width: '78%' } }),
         h('div', { class: 'ph-bar', style: { width: '90%' } })]
      : [h('div', { class: 'ph-top' }, h('i', { style: { width: '30%' } }), h('span', { class: 'ph-dot' })),
         h('div', { style: { height: hb + 'px', borderRadius: '14px', background: 'var(--ink)' } }),
         h('div', { class: 'ph-pair' }, h('b', { style: { background: 'var(--acc)' } }), h('b', { style: { background: 'var(--ink)' } })),
         h('div', { class: 'ph-bar', style: { width: '84%' } })];
    return h('div', { class: cls }, h('div', { class: 'ph-in' }, inner));
  }

  function appIcon(p, src) {
    return [
      h('img', { class: 'icon-glow', src, alt: '', 'aria-hidden': 'true', loading: 'lazy' }),
      h('img', { class: 'app-icon', src, alt: `${p.name} app icon`, width: 512, height: 512, loading: 'lazy' })
    ];
  }

  function link(p, l) {
    const label = String(l.label || '').slice(0, 40);
    const url = urlOk(l.url);
    const ext = /^https?:\/\//i.test(url);
    return url
      ? h('a', { class: 'lk', href: url, target: ext ? '_blank' : null, rel: ext ? 'noopener noreferrer' : null, 'data-track': 'project_link_click', 'data-project': p.name, 'data-label': label }, label + ' ↗')
      : h('span', { class: 'off' }, label);
  }

  function card(p, i) {
    const st = STATUS[p.status];
    const t = p.theme || {};
    const shots = Array.isArray(p.screenshots) ? p.screenshots.map(urlOk).filter(Boolean) : [];
    const vars = {
      '--stage': colorOk(t.stage, THEME.stage), '--stamp': colorOk(t.stamp, THEME.stamp),
      '--screen': colorOk(t.screen, THEME.screen), '--ink': colorOk(t.ink, THEME.ink), '--acc': colorOk(t.accent, THEME.accent)
    };
    const icon = urlOk(p.icon);
    const links = Array.isArray(p.links) ? p.links.slice(0, 3) : [];
    return h('article', { class: 'pass', style: vars },
      h('div', { class: 'pass-bar' }, h('span', null, 'BOARDING PASS'), h('span', null, 'NO. ' + String(i + 1).padStart(2, '0'))),
      h('div', { class: 'stage' },
        h('div', { class: 'stamp' }, st.label),
        icon
          ? appIcon(p, icon)
          : [phone('a', p, vars, shots[0]), phone('b', p, vars, shots[1] || shots[0])]),
      h('div', { class: 'perf', 'aria-hidden': 'true' }, h('i')),
      h('div', { class: 'pass-body' },
        h('h4', { class: 'pass-name' }, p.name),
        h('div', { class: 'facts' },
          h('div', null, h('div', { class: 'fact-k' }, 'Platform'), h('div', { class: 'fact-v' }, p.platformLabel || PLATFORMS[p.platform].card)),
          h('div', null, h('div', { class: 'fact-k' }, 'Language'), h('div', { class: 'fact-v' }, p.language || '—'))),
        h('p', { class: 'pass-desc' }, p.description || ''),
        h('div', { class: 'barcode', 'aria-hidden': 'true' }),
        h('div', { class: 'pass-links' }, links.map(l => link(p, l)))));
  }

  function divider(key, n) {
    const d = PLATFORMS[key];
    return h('div', { class: 'dv' },
      h('span', { class: 'dv-num', 'aria-hidden': 'true' }, d.num),
      h('h3', { class: 'dv-title' }, d.title),
      h('span', { class: 'dv-sub' }, d.sub + ' →'),
      h('span', { class: 'dv-count' }, plural(n)));
  }

  function renderCards() {
    const box = $('cards');
    box.replaceChildren();
    const keys = filter === 'all' ? Object.keys(PLATFORMS) : [filter];
    let i = 0;
    keys.forEach(k => {
      const list = projects.filter(p => p.platform === k);
      if (!list.length) return;
      box.append(divider(k, list.length));
      list.forEach(p => box.append(card(p, i++)));
    });
    box.append(projects.length
      ? h('div', { class: 'gate' }, h('p', { class: 'gate-t' }, h('span', { class: 'dot', 'aria-hidden': 'true' }), 'Gate open — next release boards here'), h('p', { class: 'gate-d' }, 'New releases board here as they ship.'))
      : h('div', { class: 'gate' }, h('p', { class: 'gate-t' }, h('span', { class: 'dot', 'aria-hidden': 'true' }), 'First departures boarding soon'), h('p', { class: 'gate-d' }, 'Projects are being added one by one. Check back soon.')));
  }

  function init(list) {
    projects = (Array.isArray(list) ? list : []).filter(p => {
      const ok = p && typeof p.name === 'string' && PLATFORMS[p.platform] && STATUS[p.status];
      if (!ok) console.warn('projects.json: skipped an entry with a missing name, unknown platform or unknown status', p);
      return ok;
    });
    $('work-count').textContent = projects.length ? `Timetable — ${plural(projects.length)}` : 'Timetable — opening soon';
    renderBoard();
    renderStats();
    renderTabs();
    renderCards();
  }

  fetch('projects.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(init)
    .catch(err => { console.warn('projects.json could not be loaded', err); init([]); });
})();
