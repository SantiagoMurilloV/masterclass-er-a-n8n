/* =========================================================
   Del Modelo al Sistema — Masterclass n8n · ACIEM
   Lógica de los 5 módulos interactivos (vanilla JS)
   ========================================================= */

/* ---------- NAVEGACIÓN POR TABS ---------- */
(function navInit() {
  const tabs = document.querySelectorAll('.tab');
  const mods = document.querySelectorAll('.module');
  const saved = localStorage.getItem('dms:tab') || 'm1';

  function activate(id) {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === id));
    mods.forEach(m => m.classList.toggle('active', m.id === id));
    localStorage.setItem('dms:tab', id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
  activate(saved);
})();


/* =========================================================
   MÓDULO 1 — ER Interactivo (1:1, 1:N, N:M)
   ========================================================= */
(function m1Init() {
  const container = document.getElementById('rel-cards');
  if (!container) return;

  const rels = [
    {
      id: '1:1',
      symbol: '1 : 1',
      title: 'Uno a Uno',
      desc: 'Cada registro de A se relaciona con exactamente uno de B, y viceversa.',
      examples: ['Usuario ↔ Perfil', 'Empleado ↔ Contrato', 'País ↔ Capital'],
      example: {
        left:  { name: 'USUARIO',  fields: [['id','int','pk'], ['email','varchar','']] },
        right: { name: 'PERFIL',   fields: [['id','int','pk'], ['user_id','int','fk'], ['bio','text','']] },
        leftCard: '1', rightCard: '1',
        verb: 'tiene'
      }
    },
    {
      id: '1:N',
      symbol: '1 : N',
      title: 'Uno a Muchos',
      desc: 'Un registro de A puede tener muchos en B, pero cada B pertenece a un solo A.',
      examples: ['Cliente → Pedidos', 'Autor → Libros', 'Categoría → Productos'],
      example: {
        left:  { name: 'CLIENTE', fields: [['id','int','pk'], ['nombre','varchar','']] },
        right: { name: 'PEDIDO',  fields: [['id','int','pk'], ['cliente_id','int','fk'], ['total','decimal','']] },
        leftCard: '1', rightCard: 'N',
        verb: 'realiza'
      }
    },
    {
      id: 'N:M',
      symbol: 'N : M',
      title: 'Muchos a Muchos',
      desc: 'Varios registros de A se relacionan con varios de B. Genera siempre una tabla intermedia.',
      examples: ['Estudiante ↔ Curso', 'Producto ↔ Etiqueta', 'Médico ↔ Paciente'],
      example: {
        left:   { name: 'ESTUDIANTE', fields: [['id','int','pk'], ['nombre','varchar','']] },
        right:  { name: 'CURSO',      fields: [['id','int','pk'], ['titulo','varchar','']] },
        bridge: { name: 'INSCRIPCION', fields: [['estudiante_id','int','fk'], ['curso_id','int','fk'], ['fecha','date','']] },
        leftCard: 'N', rightCard: 'M',
        verb: 'se inscribe en',
        // Filas de ejemplo que muestran la repetición (el "aha!" de N:M)
        sampleRows: [
          { ei: 1, el: 'Ana',  ci: 1, cl: 'Matemáticas', f: '2026-02-01' },
          { ei: 1, el: 'Ana',  ci: 2, cl: 'Historia',    f: '2026-02-01' },
          { ei: 2, el: 'Luis', ci: 1, cl: 'Matemáticas', f: '2026-02-02' },
          { ei: 2, el: 'Luis', ci: 2, cl: 'Historia',    f: '2026-02-02' },
          { ei: 2, el: 'Luis', ci: 3, cl: 'Biología',    f: '2026-02-03' }
        ]
      }
    }
  ];

  // Render de cards
  rels.forEach((r, i) => {
    const card = document.createElement('div');
    card.className = 'card clickable rel-card' + (i === 1 ? ' active' : '');
    card.dataset.rel = r.id;
    card.innerHTML = `
      <div class="rel-symbol">${r.symbol}</div>
      <h3>${r.title}</h3>
      <p>${r.desc}</p>
      <div class="examples">
        ${r.examples.map(e => `<span class="ex-pill">${e}</span>`).join('')}
      </div>
    `;
    card.addEventListener('click', () => selectRel(r.id));
    container.appendChild(card);
  });

  const title = document.getElementById('rel-title');
  const desc  = document.getElementById('rel-desc');
  const canvas = document.getElementById('rel-canvas');
  const replayBtn = document.getElementById('replay-anim');
  const replayCtrl = document.getElementById('rel-anim-ctrl');

  function entityHtml(e) {
    return `
      <div class="entity">
        <div class="name">${e.name}</div>
        ${e.fields.map(([k, t, kind]) =>
          `<div class="field ${kind}"><span class="k">${k}</span><span class="t">${t}</span></div>`
        ).join('')}
      </div>
    `;
  }

  function selectRel(id) {
    const r = rels.find(x => x.id === id);
    document.querySelectorAll('.rel-card').forEach(c =>
      c.classList.toggle('active', c.dataset.rel === id));
    title.textContent = `Ejemplo: ${r.example.left.name.toLowerCase().replace(/^./, c => c.toUpperCase())} — ${r.example.right.name.toLowerCase().replace(/^./, c => c.toUpperCase())} (${r.id})`;
    desc.textContent  = r.desc;
    drawCanvas(r);
    replayCtrl.style.display = r.id === 'N:M' ? 'block' : 'none';
  }

  function drawCanvas(r) {
    const ex = r.example;
    if (r.id === 'N:M') {
      const sampleRows = (ex.sampleRows || []).map(row => `
        <tr>
          <td><span class="fk-val l">${row.ei}</span><span class="fk-hint">→ ${row.el}</span></td>
          <td><span class="fk-val r">${row.ci}</span><span class="fk-hint">→ ${row.cl}</span></td>
          <td class="mono">${row.f}</td>
        </tr>
      `).join('');

      canvas.innerHTML = `
        <div class="nm-canvas">

          <!-- FILA 1: ESTUDIANTE — conn — INSCRIPCION — conn — CURSO -->
          <div class="nm-flow">
            <div class="nm-col">${entityHtml(ex.left)}</div>
            <div class="nm-conn" data-l="1" data-r="N"></div>
            <div class="nm-col bridge">${entityHtml(ex.bridge)}</div>
            <div class="nm-conn" data-l="N" data-r="1"></div>
            <div class="nm-col">${entityHtml(ex.right)}</div>
          </div>

          <!-- FÓRMULA EXPLICATIVA -->
          <div class="nm-formula">
            <span class="piece">1 : N</span>
            <span>+</span>
            <span class="piece">N : 1</span>
            <span class="equals">=</span>
            <span class="result">N : M</span>
            <p class="note">La tabla puente <b style="color:var(--orange)">INSCRIPCION</b> convierte una N:M en dos 1:N. Cada FK apunta a un lado.</p>
          </div>

          <!-- TABLA DE EJEMPLO: datos reales en la tabla puente -->
          <div class="nm-sample">
            <div class="nm-sample-head">↓ Misma tabla INSCRIPCION con datos reales ↓</div>
            <table class="nm-sample-table">
              <thead>
                <tr>
                  <th>estudiante_id</th>
                  <th>curso_id</th>
                  <th>fecha</th>
                </tr>
              </thead>
              <tbody>
                ${sampleRows}
              </tbody>
            </table>
            <p class="nm-sample-note">
              Fíjate: <b>estudiante_id = 1</b> aparece <b>2 veces</b> (Ana en 2 cursos) y <b>curso_id = 1</b> aparece <b>2 veces</b> (Matemáticas con 2 estudiantes).
              <br>Así es como la tabla puente representa <b>muchos a muchos</b> sin duplicar los datos originales.
            </p>
          </div>

        </div>
      `;
    } else {
      canvas.innerHTML = `
        <div class="mini-diagram">
          ${entityHtml(ex.left)}
          <div class="connector">
            <div class="card-line" data-l="${ex.leftCard}" data-r="${ex.rightCard}"></div>
            <div class="verb">${ex.verb}</div>
          </div>
          ${entityHtml(ex.right)}
        </div>
      `;
    }
  }

  replayBtn.addEventListener('click', () => {
    const r = rels.find(x => x.id === 'N:M');
    drawCanvas(r);
  });

  selectRel('1:N');
})();


/* =========================================================
   MÓDULO 2 — Constructor de Entidades (v2)
   Detecta keywords, sugiere entidades ricas (tipos, PK/FK,
   defaults, notes), y genera DBML listo para dbdiagram.io.
   Requiere: templates.js cargado antes que este script.
   ========================================================= */
(function m2Init() {
  const input       = document.getElementById('system-input');
  const genBtn      = document.getElementById('generate-entities');
  const chips       = document.getElementById('suggestion-chips');
  const workspace   = document.getElementById('builder-workspace');
  const list        = document.getElementById('entity-list');
  const countEl     = document.getElementById('ent-count');
  const addBtn      = document.getElementById('add-entity');
  const svg         = document.getElementById('rel-map');

  const tplBanner   = document.getElementById('template-banner');
  const tplLabel    = document.getElementById('tpl-label');
  const tplName     = document.getElementById('tpl-name');
  const tplTagline  = document.getElementById('tpl-tagline');
  const tplStats    = document.getElementById('tpl-stats');

  const dbmlOut     = document.getElementById('dbml-out');
  const dbmlCopyBtn = document.getElementById('dbml-copy');
  const dbmlCopyLbl = document.getElementById('dbml-copy-label');
  const dbmlDlBtn   = document.getElementById('dbml-download');

  if (!input || !window.DOMAIN_TEMPLATES) return;

  // Chips rápidos — incluyen el dominio "estrella" de finanzas
  const quickChips = [
    { label: 'finanzas personales',     val: 'finanzas personales' },
    { label: 'app de delivery',          val: 'app de delivery' },
    { label: 'clínica',                  val: 'clínica médica' },
    { label: 'e-commerce',               val: 'e-commerce de ropa' },
    { label: 'reservas de hotel',        val: 'reservas de hotel' },
    { label: 'biblioteca',               val: 'biblioteca universitaria' },
    { label: 'gimnasio',                 val: 'gimnasio / fitness' },
    { label: 'inmobiliaria',             val: 'inmobiliaria' },
    { label: 'CRM ventas',               val: 'CRM de ventas' },
    { label: 'eventos',                  val: 'conferencia / evento' }
  ];
  quickChips.forEach(c => {
    const b = document.createElement('button');
    b.className = 'sug-chip';
    b.textContent = c.label;
    b.addEventListener('click', () => { input.value = c.val; generate(); });
    chips.appendChild(b);
  });

  /* Estado: array de entidades con fields[] enriquecidos */
  let state = [];
  let currentTplKey = 'generico';
  let currentProjectName = 'Proyecto';
  let currentTagline = '';

  /* ---------- Generación desde template ---------- */
  function generate() {
    const q = (input.value || '').trim();
    if (!q) { input.focus(); return; }

    const { key, tpl, matched } = window.pickTemplate(q);
    currentTplKey = key;
    currentProjectName = tpl.projectName || q;
    currentTagline = tpl.tagline || '';

    // Clonar profundamente las entidades del template
    state = tpl.entities.map(e => ({
      name: e.name,
      note: e.note,
      fields: e.fields.map(f => ({ ...f })),
      indexes: e.indexes ? e.indexes.map(i => ({ ...i, cols: [...i.cols] })) : undefined,
      records: e.records ? {
        cols: [...e.records.cols],
        rows: e.records.rows.map(r => [...r])
      } : undefined
    }));

    // Banner
    tplBanner.style.display = 'block';
    tplLabel.textContent = matched ? 'Plantilla reconocida' : 'No encontré un dominio exacto · uso plantilla genérica';
    tplName.textContent = tpl.projectName;
    tplTagline.textContent = tpl.tagline || '';

    workspace.style.display = 'block';
    renderAll();
  }

  genBtn.addEventListener('click', generate);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') generate(); });

  /* ---------- Añadir entidad en blanco ---------- */
  addBtn.addEventListener('click', () => {
    const base = 'nueva_entidad_' + (state.length + 1);
    state.push({
      name: base,
      fields: [
        { k: 'id', t: 'integer', pk: true, inc: true },
        { k: 'nombre', t: 'varchar(120)', nn: true }
      ]
    });
    renderAll();
  });

  /* ---------- Render UI ---------- */
  function renderAll() {
    countEl.textContent = `(${state.length})`;
    tplStats.textContent = `${state.length} tablas · ${totalFieldCount()} columnas`;

    // Lista de entidades
    list.innerHTML = '';
    state.forEach((e, idx) => {
      const row = buildEntityRow(e, idx);
      list.appendChild(row);
    });

    drawMap();
    renderDBML();
  }

  function totalFieldCount() {
    return state.reduce((acc, e) => acc + (e.fields ? e.fields.length : 0), 0);
  }

  function buildEntityRow(e, idx) {
    const row = document.createElement('div');
    row.className = 'ent-row';

    const fieldChips = (e.fields || []).map(f => {
      const cls = ['attr'];
      if (f.pk) cls.push('pk');
      else if (f.ref) cls.push('fk');
      else if (f.unique) cls.push('unique');
      const label = f.ref
        ? `${f.k} → ${f.ref.split('.')[0]}`
        : f.k;
      const title = `${f.k} ${f.t}` + (f.note ? ` — ${f.note}` : '');
      return `<span class="${cls.join(' ')}" title="${escapeHtml(title)}">${escapeHtml(label)}</span>`;
    }).join('');

    const idxBadge = (e.indexes && e.indexes.length)
      ? `<span class="attr idx" title="Índice compuesto">idx: ${e.indexes[0].cols.join('+')}${e.indexes[0].pk ? ' [pk]' : ''}</span>`
      : '';

    row.innerHTML = `
      <div class="top">
        <input class="ent-name" value="${escapeHtml(e.name)}" data-idx="${idx}">
        <span class="ent-meta mono">${(e.fields || []).length} col${(e.fields || []).length === 1 ? '' : 's'}</span>
        <button class="del" title="Eliminar entidad">✕</button>
      </div>
      <div class="attrs">
        ${fieldChips}${idxBadge}
      </div>
    `;

    row.querySelector('.del').addEventListener('click', () => {
      state.splice(idx, 1);
      renderAll();
    });
    row.querySelector('.ent-name').addEventListener('input', (ev) => {
      state[idx].name = (ev.target.value || 'sin_nombre').replace(/\s+/g, '_').toLowerCase();
      renderAll();
    });

    return row;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ---------- DBML render + acciones ---------- */
  function renderDBML() {
    const dbml = window.toDBML(state, {
      projectName: currentProjectName,
      tagline: currentTagline
    });
    dbmlOut.textContent = dbml;
  }

  dbmlCopyBtn.addEventListener('click', async () => {
    const text = dbmlOut.textContent;
    try {
      await navigator.clipboard.writeText(text);
      dbmlCopyLbl.textContent = '✓ Copiado';
      setTimeout(() => { dbmlCopyLbl.textContent = 'Copiar DBML'; }, 1800);
    } catch {
      // Fallback antiguo
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      dbmlCopyLbl.textContent = '✓ Copiado';
      setTimeout(() => { dbmlCopyLbl.textContent = 'Copiar DBML'; }, 1800);
    }
  });

  dbmlDlBtn.addEventListener('click', () => {
    const text = dbmlOut.textContent;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (currentTplKey || 'modelo') + '.dbml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  /* ---------- SVG: mapa de relaciones ---------- */
  function inferRelations() {
    const nameToIdx = new Map();
    state.forEach((e, i) => nameToIdx.set(e.name.toLowerCase(), i));
    const rels = [];

    state.forEach((e, i) => {
      (e.fields || []).forEach(f => {
        if (f.ref) {
          const target = f.ref.split('.')[0].toLowerCase();
          const j = nameToIdx.get(target);
          if (typeof j === 'number' && j !== i) {
            rels.push({ from: j, to: i, card: '1:N' });
          }
        }
      });
    });
    return rels;
  }

  function drawMap() {
    svg.innerHTML = '';
    if (state.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const W = rect.width || 500;
    const H = 420;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

    const cx = W / 2, cy = H / 2;
    const R = Math.min(W, H) * 0.38;
    const n = state.length;
    const positions = state.map((_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
    });

    const rels = inferRelations();
    rels.forEach(r => {
      const p1 = positions[r.from], p2 = positions[r.to];
      if (!p1 || !p2) return;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('class', 'rel-line');
      line.setAttribute('x1', p1.x); line.setAttribute('y1', p1.y);
      line.setAttribute('x2', p2.x); line.setAttribute('y2', p2.y);
      svg.appendChild(line);

      const lx = p1.x + (p2.x - p1.x) * 0.65;
      const ly = p1.y + (p2.y - p1.y) * 0.65;
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('class', 'cardinality');
      t.setAttribute('x', lx); t.setAttribute('y', ly);
      t.setAttribute('text-anchor', 'middle');
      t.textContent = r.card;
      svg.appendChild(t);
    });

    state.forEach((e, i) => {
      const p = positions[i];
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'ent-node');
      const w = Math.max(80, e.name.length * 8 + 18);
      const h = 30;
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', p.x - w / 2); r.setAttribute('y', p.y - h / 2);
      r.setAttribute('width', w); r.setAttribute('height', h);
      g.appendChild(r);
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', p.x); t.setAttribute('y', p.y + 4);
      t.setAttribute('text-anchor', 'middle');
      t.textContent = e.name;
      g.appendChild(t);
      svg.appendChild(g);
    });
  }
})();


/* =========================================================
   MÓDULO 3 — ER → SQL → API
   ========================================================= */
(function m3Init() {
  const nameIn = document.getElementById('e3-name');
  const fieldsEl = document.getElementById('e3-fields');
  const addBtn = document.getElementById('e3-add');
  const sqlOut = document.getElementById('sql-out');
  const apiOut = document.getElementById('api-out');
  if (!nameIn) return;

  const presets = {
    cliente: {
      name: 'Cliente',
      fields: [
        { k: 'id',              t: 'INT',          pk: true },
        { k: 'nombre',          t: 'VARCHAR(80)',  pk: false },
        { k: 'email',           t: 'VARCHAR(120)', pk: false },
        { k: 'telefono',        t: 'VARCHAR(20)',  pk: false },
        { k: 'creado_en',       t: 'TIMESTAMP',    pk: false }
      ]
    },
    producto: {
      name: 'Producto',
      fields: [
        { k: 'id',          t: 'INT',           pk: true },
        { k: 'sku',         t: 'VARCHAR(32)',   pk: false },
        { k: 'nombre',      t: 'VARCHAR(120)',  pk: false },
        { k: 'precio',      t: 'DECIMAL(10,2)', pk: false },
        { k: 'stock',       t: 'INT',           pk: false }
      ]
    },
    reserva: {
      name: 'Reserva',
      fields: [
        { k: 'id',           t: 'INT',       pk: true },
        { k: 'cliente_id',   t: 'INT',       pk: false },
        { k: 'fecha',        t: 'DATE',      pk: false },
        { k: 'estado',       t: 'VARCHAR(20)', pk: false }
      ]
    }
  };

  const TYPES = ['INT','VARCHAR(80)','VARCHAR(120)','VARCHAR(255)','TEXT','DECIMAL(10,2)','DATE','TIMESTAMP','BOOLEAN'];

  let state = JSON.parse(JSON.stringify(presets.cliente));

  function renderFields() {
    fieldsEl.innerHTML = '';
    state.fields.forEach((f, i) => {
      const row = document.createElement('div');
      row.className = 'fld';
      row.innerHTML = `
        <input value="${f.k}" data-i="${i}" data-p="k">
        <select data-i="${i}" data-p="t">
          ${TYPES.map(t => `<option ${t === f.t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
        <button class="del-fld" title="Eliminar" data-i="${i}">✕</button>
      `;
      fieldsEl.appendChild(row);
    });
    // Listeners
    fieldsEl.querySelectorAll('input, select').forEach(el => {
      el.addEventListener('input', (ev) => {
        const i = +ev.target.dataset.i;
        const p = ev.target.dataset.p;
        state.fields[i][p] = ev.target.value;
        renderAll();
      });
    });
    fieldsEl.querySelectorAll('.del-fld').forEach(b => {
      b.addEventListener('click', () => {
        const i = +b.dataset.i;
        state.fields.splice(i, 1);
        renderAll();
      });
    });
  }

  function renderSQL() {
    const n = state.name || 'entidad';
    const tableName = n.toLowerCase().replace(/[^a-z0-9]/g,'_');
    const lines = state.fields.map(f => {
      const col = f.k.toLowerCase().replace(/[^a-z0-9_]/g,'_');
      const type = f.t;
      let extras = '';
      if (f.pk) extras = ' <span class="pk">PRIMARY KEY</span>';
      else if (/_id$/.test(col)) extras = ' <span class="com">-- FK</span>';
      return `  ${col.padEnd(16)} <span class="ty">${type}</span>${extras}`;
    }).join(',\n');
    sqlOut.innerHTML =
      `<span class="kw">CREATE TABLE</span> ${tableName} (\n${lines}\n);`;
  }

  function renderAPI() {
    const n = state.name || 'entidad';
    const base = '/api/' + n.toLowerCase().replace(/[^a-z0-9]/g,'') + 's';
    const endpoints = [
      { v: 'GET',    p: base,          d: 'listar todos' },
      { v: 'GET',    p: `${base}/:id`, d: 'obtener por id' },
      { v: 'POST',   p: base,          d: 'crear nuevo' },
      { v: 'PUT',    p: `${base}/:id`, d: 'reemplazar' },
      { v: 'DELETE', p: `${base}/:id`, d: 'eliminar' }
    ];
    apiOut.innerHTML = endpoints.map(e => `
      <div class="api-row">
        <span class="verb v-${e.v}">${e.v}</span>
        <span class="path">${e.p}</span>
        <span class="desc">${e.d}</span>
      </div>
    `).join('');
  }

  function flashArrows() {
    document.querySelectorAll('.pipe-arrow').forEach(a => {
      a.classList.add('flow');
      setTimeout(() => a.classList.remove('flow'), 1200);
    });
  }

  function renderAll() {
    renderFields();
    renderSQL();
    renderAPI();
    flashArrows();
  }

  nameIn.addEventListener('input', () => {
    state.name = nameIn.value || 'Entidad';
    renderSQL();
    renderAPI();
    flashArrows();
  });

  addBtn.addEventListener('click', () => {
    state.fields.push({ k: 'campo', t: 'VARCHAR(80)', pk: false });
    renderAll();
  });

  document.querySelectorAll('[data-preset]').forEach(b => {
    b.addEventListener('click', () => {
      const p = presets[b.dataset.preset];
      if (!p) return;
      state = JSON.parse(JSON.stringify(p));
      nameIn.value = state.name;
      renderAll();
    });
  });

  renderAll();
})();


/* =========================================================
   MÓDULO 4 — ER vs UML toggle
   ========================================================= */
(function m4Init() {
  const toggle = document.getElementById('view-toggle');
  const grid = document.getElementById('compare-grid');
  if (!toggle) return;

  toggle.querySelectorAll('.tg').forEach(btn => {
    btn.addEventListener('click', () => {
      toggle.querySelectorAll('.tg').forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      const v = btn.dataset.view;
      const panels = grid.querySelectorAll('.compare-panel');
      panels.forEach(p => p.classList.remove('hide'));
      grid.classList.remove('single');
      if (v === 'er') {
        grid.querySelector('[data-panel="uml"]').classList.add('hide');
        grid.classList.add('single');
      } else if (v === 'uml') {
        grid.querySelector('[data-panel="er"]').classList.add('hide');
        grid.classList.add('single');
      }
    });
  });
})();


/* =========================================================
   MÓDULO 5 — Quiz de Cardinalidad
   ========================================================= */
(function m5Init() {
  const body = document.getElementById('quiz-body');
  const result = document.getElementById('quiz-result');
  const progressEl = document.getElementById('quiz-progress');
  if (!body) return;

  const questions = [
    {
      scenario: 'En una universidad, un estudiante puede inscribirse en muchos cursos, y cada curso puede tener muchos estudiantes inscritos.',
      answer: 'N:M',
      explain: {
        '1:1': 'No. Si fuera 1:1, cada estudiante solo podría inscribirse en un único curso — algo que no refleja la realidad académica.',
        '1:N': 'Casi. La relación no es unidireccional: si fuera 1:N un curso solo tendría un estudiante (o viceversa). Aquí ambos lados son múltiples.',
        'N:M': '¡Correcto! Ambos extremos son múltiples, por lo que necesitas una tabla intermedia tipo MATRICULA(estudiante_id, curso_id).'
      }
    },
    {
      scenario: 'Cada persona tiene un único número de cédula, y cada número de cédula pertenece a una sola persona.',
      answer: '1:1',
      explain: {
        '1:1': '¡Correcto! Relación uno a uno. Suele modelarse como una única tabla, o dos tablas con una FK única (UNIQUE).',
        '1:N': 'No. La cédula no se reparte entre varias personas — es estrictamente uno a uno.',
        'N:M': 'No. Implicaría múltiples cédulas por persona y múltiples personas por cédula.'
      }
    },
    {
      scenario: 'Un cliente en un e-commerce puede hacer muchas órdenes de compra, pero cada orden pertenece a un único cliente.',
      answer: '1:N',
      explain: {
        '1:1': 'No. Un cliente puede tener muchas órdenes a lo largo del tiempo.',
        '1:N': '¡Correcto! Uno a muchos. Se implementa con una FK cliente_id en la tabla ORDEN.',
        'N:M': 'No. Una orden no se comparte entre varios clientes.'
      }
    },
    {
      scenario: 'En una red social, un usuario puede seguir a muchos usuarios, y a su vez puede ser seguido por muchos.',
      answer: 'N:M',
      explain: {
        '1:1': 'No. Un usuario sigue y es seguido por múltiples personas.',
        '1:N': 'No. Ambos extremos son múltiples; además es una relación reflexiva (usuario con usuario).',
        'N:M': '¡Correcto! N:M reflexiva. Tabla SEGUIMIENTO(seguidor_id, seguido_id) con PK compuesta.'
      }
    },
    {
      scenario: 'Cada país tiene una única capital oficial, y cada capital es capital de un solo país.',
      answer: '1:1',
      explain: {
        '1:1': '¡Correcto! Clásico 1:1. La FK va en cualquiera de los dos lados con constraint UNIQUE.',
        '1:N': 'No. Un país no tiene múltiples capitales oficiales (salvo casos excepcionales ignorados en el modelado base).',
        'N:M': 'No. No hay multiplicidad en ninguno de los dos lados.'
      }
    }
  ];

  const OPTIONS = [
    { id: '1:1', sym: '1 : 1', label: 'Uno a uno' },
    { id: '1:N', sym: '1 : N', label: 'Uno a muchos' },
    { id: 'N:M', sym: 'N : M', label: 'Muchos a muchos' }
  ];

  let idx = 0;
  let score = 0;

  function renderQuestion() {
    if (idx >= questions.length) return renderFinal();
    const q = questions[idx];
    progressEl.textContent = `Pregunta ${idx + 1} / ${questions.length}`;
    body.innerHTML = `
      <div class="q-scenario">“${q.scenario}”</div>
      <div class="q-options">
        ${OPTIONS.map(o => `
          <button class="q-opt" data-id="${o.id}">
            <span class="sym">${o.sym}</span>
            <span class="label">${o.label}</span>
          </button>
        `).join('')}
      </div>
      <div class="q-feedback" id="qfb"></div>
      <div class="q-nav">
        <div class="q-dots">
          ${questions.map((_, i) =>
            `<div class="dot ${i < idx ? 'done' : ''} ${i === idx ? 'cur' : ''}"></div>`
          ).join('')}
        </div>
        <button class="btn primary" id="q-next" style="display:none;">
          ${idx === questions.length - 1 ? 'Ver resultado →' : 'Siguiente →'}
        </button>
      </div>
    `;
    body.querySelectorAll('.q-opt').forEach(b => {
      b.addEventListener('click', () => pick(b));
    });
    document.getElementById('q-next').addEventListener('click', () => {
      idx++; renderQuestion();
    });
  }

  function pick(btn) {
    const q = questions[idx];
    const chosen = btn.dataset.id;
    const isCorrect = chosen === q.answer;

    body.querySelectorAll('.q-opt').forEach(b => {
      b.disabled = true;
      if (b.dataset.id === q.answer) b.classList.add('correct');
      else if (b === btn) b.classList.add('wrong');
    });

    const fb = document.getElementById('qfb');
    fb.classList.add('show', isCorrect ? 'ok' : 'err');
    fb.innerHTML = `
      <b>${isCorrect ? '✓ Correcto' : '✕ Incorrecto — la respuesta era ' + q.answer}</b>
      ${q.explain[chosen]}
    `;

    if (isCorrect) score++;
    document.getElementById('q-next').style.display = 'inline-flex';
  }

  function renderFinal() {
    body.style.display = 'none';
    result.style.display = 'block';
    progressEl.textContent = 'Resultado';

    const pct = Math.round((score / questions.length) * 100);
    let msg, sub;
    if (score === 5) {
      msg = 'Excelente — dominas la cardinalidad.';
      sub = 'Estás listo para pasar al modelado de esquemas completos y al diseño de APIs a partir de ellos.';
    } else if (score === 4) {
      msg = 'Muy bien — un desliz menor.';
      sub = 'Revisa el caso que fallaste y vuelve a correr el módulo 1 para consolidar la intuición.';
    } else if (score === 3) {
      msg = 'Bien, pero conviene repasar.';
      sub = 'Vuelve al módulo 1 y juega con los ejemplos de N:M — es donde más se confunden los criterios.';
    } else {
      msg = 'Hay base, pero falta práctica.';
      sub = 'Sugerencia: modela 2 sistemas sencillos en dbdiagram.io y vuelve al quiz en 10 minutos.';
    }

    result.innerHTML = `
      <div class="q-final">
        <div class="score">${score}<span style="color:var(--text-3); font-size:24px;"> / ${questions.length}</span></div>
        <div class="msg">${msg}</div>
        <div class="sub-msg">${sub}</div>
        <div style="display:flex; gap:10px; justify-content:center;">
          <button class="btn" id="q-restart">↻ Intentar de nuevo</button>
          <button class="btn primary" id="q-tom1">Volver al módulo 01</button>
        </div>
      </div>
    `;
    document.getElementById('q-restart').addEventListener('click', () => {
      idx = 0; score = 0; body.style.display = ''; result.style.display = 'none'; renderQuestion();
    });
    document.getElementById('q-tom1').addEventListener('click', () => {
      document.querySelector('.tab[data-tab="m1"]').click();
    });
  }

  renderQuestion();
})();
