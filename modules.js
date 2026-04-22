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

  // Panel de sugerencias
  const sugCard     = document.getElementById('rel-suggestions-card');
  const sugList     = document.getElementById('rel-suggestions-list');
  const sugCount    = document.getElementById('rel-sug-count');
  const sugApplyAll = document.getElementById('rel-sug-apply-all');

  // Set de índices expandidos (se conserva entre renders)
  const expandedSet = new Set();
  // Set de ids de sugerencias descartadas por el usuario
  const dismissedSugs = new Set();

  // Tipos comunes en el editor
  const COMMON_TYPES = [
    'integer', 'bigint', 'serial',
    'varchar(40)', 'varchar(80)', 'varchar(120)', 'varchar(255)',
    'text',
    'decimal(10,2)', 'decimal(12,2)', 'numeric',
    'boolean',
    'date', 'timestamp', 'time',
    'uuid', 'json', 'jsonb'
  ];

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

  /* ---------- Añadir entidad en blanco (expandida) ---------- */
  addBtn.addEventListener('click', () => {
    const base = 'nueva_entidad_' + (state.length + 1);
    state.push({
      name: base,
      fields: [
        { k: 'id', t: 'integer', pk: true, inc: true },
        { k: 'nombre', t: 'varchar(120)', nn: true }
      ]
    });
    // Abrir el editor de la entidad recién creada
    expandedSet.add(state.length - 1);
    renderAll();
    // Llevar foco al nombre de la nueva entidad
    setTimeout(() => {
      const rows = list.querySelectorAll('.ent-row');
      const last = rows[rows.length - 1];
      if (last) {
        const ni = last.querySelector('input.ent-name');
        if (ni) { ni.focus(); ni.select(); }
        last.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 0);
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
    renderSuggestions();
  }

  function totalFieldCount() {
    return state.reduce((acc, e) => acc + (e.fields ? e.fields.length : 0), 0);
  }

  function buildEntityRow(e, idx) {
    const row = document.createElement('div');
    row.className = 'ent-row' + (expandedSet.has(idx) ? ' expanded' : '');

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

    const colCount = (e.fields || []).length;
    const colLabel = `${colCount} col${colCount === 1 ? '' : 's'}`;

    row.innerHTML = `
      <div class="top">
        <button class="expand" title="Editar atributos"><span class="arrow">▸</span> editar</button>
        <input class="ent-name" value="${escapeHtml(e.name)}" data-idx="${idx}">
        <span class="ent-meta mono">${colLabel}</span>
        <button class="del" title="Eliminar entidad">✕</button>
      </div>
      <div class="attrs">
        ${fieldChips}${idxBadge}
      </div>
      <div class="editor">
        <div class="editor-head">Atributos · nombre / tipo / flags / FK</div>
        <div class="flds-wrap"></div>
        <button class="add-fld" type="button">+ Añadir atributo</button>
      </div>
    `;

    // Eliminar entidad
    row.querySelector('.del').addEventListener('click', () => {
      state.splice(idx, 1);
      // Reindexar expansión (quitar el borrado y shiftear mayores)
      const next = new Set();
      expandedSet.forEach(i => {
        if (i < idx) next.add(i);
        else if (i > idx) next.add(i - 1);
      });
      expandedSet.clear();
      next.forEach(i => expandedSet.add(i));
      renderAll();
    });

    // Renombrar entidad
    row.querySelector('.ent-name').addEventListener('input', (ev) => {
      state[idx].name = (ev.target.value || 'sin_nombre').replace(/\s+/g, '_').toLowerCase();
      renderAll();
    });

    // Toggle expandir
    row.querySelector('.expand').addEventListener('click', () => {
      if (expandedSet.has(idx)) expandedSet.delete(idx);
      else expandedSet.add(idx);
      renderAll();
    });

    // Editor de atributos (solo si está expandida — ahorra DOM)
    if (expandedSet.has(idx)) {
      const wrap = row.querySelector('.flds-wrap');
      (e.fields || []).forEach((f, fi) => {
        wrap.appendChild(buildFieldRow(idx, fi, f));
      });
      row.querySelector('.add-fld').addEventListener('click', () => {
        const base = suggestNewFieldName(e.fields || []);
        state[idx].fields = state[idx].fields || [];
        state[idx].fields.push({ k: base, t: 'varchar(120)' });
        renderAll();
      });
    }

    return row;
  }

  /* ---------- Fila de atributo ---------- */
  function buildFieldRow(entIdx, fldIdx, f) {
    const row = document.createElement('div');
    row.className = 'fld-row';

    // Opciones de FK: todas las otras entidades (.id)
    const fkOptions = ['<option value="">— sin FK —</option>']
      .concat(state
        .map((ent, i) => i !== entIdx ? ent : null)
        .filter(Boolean)
        .map(ent => {
          const ref = `${ent.name}.id`;
          const selected = f.ref === ref ? 'selected' : '';
          return `<option value="${escapeHtml(ref)}" ${selected}>→ ${escapeHtml(ent.name)}.id</option>`;
        })).join('');

    const typeOpts = COMMON_TYPES.map(t =>
      `<option ${t === f.t ? 'selected' : ''}>${t}</option>`
    ).join('');
    // Si el tipo actual no está en la lista común, lo añadimos arriba
    const customType = (f.t && !COMMON_TYPES.includes(f.t))
      ? `<option selected>${escapeHtml(f.t)}</option>`
      : '';

    row.innerHTML = `
      <input type="text" class="fld-k" value="${escapeHtml(f.k || '')}" placeholder="nombre_columna">
      <select class="fld-t">${customType}${typeOpts}</select>
      <div class="fld-flags">
        <label class="${f.pk ? 'on' : ''}" title="Primary Key">
          <input type="checkbox" class="f-pk" ${f.pk ? 'checked' : ''}>PK
        </label>
        <label class="${f.nn ? 'on' : ''}" title="NOT NULL">
          <input type="checkbox" class="f-nn" ${f.nn ? 'checked' : ''}>NN
        </label>
        <label class="${f.unique ? 'on' : ''}" title="UNIQUE">
          <input type="checkbox" class="f-un" ${f.unique ? 'checked' : ''}>UQ
        </label>
        <label class="${f.inc ? 'on' : ''}" title="Auto-increment">
          <input type="checkbox" class="f-inc" ${f.inc ? 'checked' : ''}>AI
        </label>
        <select class="fld-ref" title="Foreign Key">${fkOptions}</select>
      </div>
      <button class="del-fld" title="Eliminar atributo">✕</button>
    `;

    // Nombre del atributo
    row.querySelector('.fld-k').addEventListener('input', (ev) => {
      state[entIdx].fields[fldIdx].k = (ev.target.value || 'col').replace(/\s+/g, '_').toLowerCase();
      // No re-renderizar entera para no perder foco; actualizamos lo mínimo
      partialRefresh();
    });
    row.querySelector('.fld-k').addEventListener('blur', renderAll);

    // Tipo
    row.querySelector('.fld-t').addEventListener('change', (ev) => {
      state[entIdx].fields[fldIdx].t = ev.target.value;
      renderAll();
    });

    // Flags
    const bindFlag = (sel, key) => {
      row.querySelector(sel).addEventListener('change', (ev) => {
        if (ev.target.checked) state[entIdx].fields[fldIdx][key] = true;
        else delete state[entIdx].fields[fldIdx][key];
        renderAll();
      });
    };
    bindFlag('.f-pk',  'pk');
    bindFlag('.f-nn',  'nn');
    bindFlag('.f-un',  'unique');
    bindFlag('.f-inc', 'inc');

    // FK
    row.querySelector('.fld-ref').addEventListener('change', (ev) => {
      const v = ev.target.value;
      if (v) state[entIdx].fields[fldIdx].ref = v;
      else delete state[entIdx].fields[fldIdx].ref;
      renderAll();
    });

    // Borrar atributo
    row.querySelector('.del-fld').addEventListener('click', () => {
      state[entIdx].fields.splice(fldIdx, 1);
      renderAll();
    });

    return row;
  }

  // Re-render ligero: solo chips de la entidad y panel DBML/sugerencias (evita
  // perder el foco del input mientras el usuario escribe el nombre del atributo)
  function partialRefresh() {
    // Actualizar contador
    countEl.textContent = `(${state.length})`;
    tplStats.textContent = `${state.length} tablas · ${totalFieldCount()} columnas`;
    drawMap();
    renderDBML();
    renderSuggestions();
  }

  function suggestNewFieldName(fields) {
    const existing = new Set(fields.map(f => f.k));
    const candidates = ['descripcion', 'fecha', 'estado', 'monto', 'activo', 'notas', 'codigo'];
    for (const c of candidates) if (!existing.has(c)) return c;
    let i = 1;
    while (existing.has(`col_${i}`)) i++;
    return `col_${i}`;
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

  /* ---------- Motor de sugerencias de relaciones ----------
     Reglas deterministas:
      R1. Atributo "X_id" sin ref, y existe entidad "X" (o plural)
          → sugerir FK X.id (1:N).
      R2. Atributo con nombre exacto de otra entidad (ej. "cliente"
          en tabla "factura") → sugerir renombrar a X_id + FK.
      R3. Entidad con ≥2 FKs y total de columnas ≤ 4 (proxy de
          tabla puente N:M) → sugerir índice compuesto único.
      R4. Entidad nueva sin FKs, y existen otras entidades del
          dominio financiero/base con convención conocida →
          sugerir FK a la más plausible (muy conservadora).
  ---------------------------------------------------------- */
  function inferSuggestions() {
    const sugs = [];
    if (state.length < 2) return sugs;

    // Lookup de nombres de entidad (singular y plural simple)
    const entities = state.map((e, i) => ({
      idx: i,
      name: e.name.toLowerCase(),
      singular: singularize(e.name.toLowerCase())
    }));
    const findEntityByName = (raw) => {
      if (!raw) return null;
      const s = raw.toLowerCase();
      const sg = singularize(s);
      return entities.find(x => x.name === s || x.name === sg || x.singular === s || x.singular === sg) || null;
    };

    // R1 + R2
    state.forEach((e, i) => {
      (e.fields || []).forEach((f, fi) => {
        if (f.pk) return;           // no sugerir sobre la PK
        if (f.ref) return;           // ya tiene FK

        const k = (f.k || '').toLowerCase();

        // R1: patrón foo_id
        const m = k.match(/^(.+)_id$/);
        if (m) {
          const target = findEntityByName(m[1]);
          if (target && target.idx !== i) {
            const id = `r1:${i}:${fi}:${target.name}`;
            if (!dismissedSugs.has(id)) {
              sugs.push({
                id,
                kind: 'fk',
                title: `<span class="mono">${escapeHtml(e.name)}.${escapeHtml(f.k)}</span> → <span class="mono">${escapeHtml(target.name)}.id</span>`,
                reason: `La columna <b>${escapeHtml(f.k)}</b> sigue la convención <span class="mono">&lt;entidad&gt;_id</span> y existe la entidad <b>${escapeHtml(target.name)}</b>. Sugiero declarar la clave foránea (1:N).`,
                apply: () => {
                  state[i].fields[fi].ref = `${target.name}.id`;
                  if (!state[i].fields[fi].t || /^varchar/.test(state[i].fields[fi].t)) {
                    state[i].fields[fi].t = 'integer';
                  }
                }
              });
            }
            return;
          }
        }

        // R2: nombre coincide con otra entidad (ej. atributo "cliente"
        // en tabla "factura") — sugerir renombrar a X_id + FK
        if (!/_id$/.test(k) && !/^id$/.test(k)) {
          const target = findEntityByName(k);
          if (target && target.idx !== i) {
            const newK = target.name + '_id';
            const id = `r2:${i}:${fi}:${target.name}`;
            if (!dismissedSugs.has(id)) {
              sugs.push({
                id,
                kind: 'rename',
                title: `Renombrar <span class="mono">${escapeHtml(e.name)}.${escapeHtml(f.k)}</span> → <span class="mono">${escapeHtml(newK)}</span> + FK`,
                reason: `El atributo se llama igual que otra entidad (<b>${escapeHtml(target.name)}</b>). Por convención debería ser una FK llamada <span class="mono">${escapeHtml(newK)}</span>.`,
                apply: () => {
                  state[i].fields[fi].k = newK;
                  state[i].fields[fi].t = 'integer';
                  state[i].fields[fi].ref = `${target.name}.id`;
                }
              });
            }
          }
        }
      });
    });

    // R3: tabla puente detectada — sugerir índice compuesto único
    state.forEach((e, i) => {
      const fields = e.fields || [];
      const fks = fields.filter(f => f.ref);
      if (fks.length < 2) return;
      if (fields.length > 4) return;  // muy ancha para ser puente
      const hasIdx = (e.indexes || []).some(ix =>
        ix.cols && ix.cols.length >= 2 && (ix.unique || ix.pk)
      );
      if (hasIdx) return;
      const cols = fks.map(f => f.k);
      const id = `r3:${i}`;
      if (dismissedSugs.has(id)) return;

      // Identificar los dos extremos por nombre de entidad referida
      const refs = fks.map(f => f.ref.split('.')[0]);
      sugs.push({
        id,
        kind: 'bridge',
        title: `<span class="mono">${escapeHtml(e.name)}</span> parece tabla puente N:M entre <span class="mono">${escapeHtml(refs[0])}</span> y <span class="mono">${escapeHtml(refs[1] || '?')}</span>`,
        reason: `Tiene ${fks.length} FKs y solo ${fields.length} columnas. Sugiero añadir índice único compuesto sobre (<span class="mono">${cols.join(', ')}</span>) para evitar duplicados.`,
        apply: () => {
          state[i].indexes = state[i].indexes || [];
          state[i].indexes.push({ cols: [...cols], unique: true });
        }
      });
    });

    // R4: entidades nuevas sin FKs — sugerir una FK plausible
    //     buscando candidatos por convención de dominio común.
    const COMMON_PARENTS = ['cliente','usuario','producto','categoria','pedido',
                            'factura','cuenta','proyecto','evento','curso'];
    state.forEach((e, i) => {
      const fields = e.fields || [];
      const hasFK = fields.some(f => f.ref);
      if (hasFK) return;
      // Solo si es una entidad "nueva" (empieza con nueva_entidad_) o no tiene FK
      // y hay un candidato padre plausible entre las entidades existentes.
      if (!/^nueva_entidad_/.test(e.name)) return;
      const candidate = state.find((other, j) =>
        j !== i && COMMON_PARENTS.includes(singularize(other.name.toLowerCase()))
      );
      if (!candidate) return;
      const id = `r4:${i}:${candidate.name}`;
      if (dismissedSugs.has(id)) return;
      const newCol = singularize(candidate.name.toLowerCase()) + '_id';
      // No sugerir si ya existe la columna
      if (fields.some(f => f.k === newCol)) return;

      sugs.push({
        id,
        kind: 'fk',
        title: `Añadir <span class="mono">${escapeHtml(newCol)}</span> a <span class="mono">${escapeHtml(e.name)}</span> → <span class="mono">${escapeHtml(candidate.name)}.id</span>`,
        reason: `<b>${escapeHtml(e.name)}</b> aún no tiene relaciones. Si pertenece a un <b>${escapeHtml(candidate.name)}</b>, conviene añadir esa FK (1:N).`,
        apply: () => {
          state[i].fields = state[i].fields || [];
          state[i].fields.push({
            k: newCol, t: 'integer',
            ref: `${candidate.name}.id`, nn: true
          });
        }
      });
    });

    return sugs;
  }

  // Singularizador ingenuo (suficiente para nombres españoles comunes)
  function singularize(s) {
    if (!s) return s;
    if (/ciones$/.test(s))   return s.replace(/ciones$/, 'cion');
    if (/ses$/.test(s))      return s.replace(/ses$/, 's');
    if (/[aeiou]s$/.test(s)) return s.slice(0, -1);
    if (/es$/.test(s))       return s.slice(0, -2);
    return s;
  }

  function renderSuggestions() {
    const sugs = inferSuggestions();
    if (sugs.length === 0) {
      sugCard.style.display = 'none';
      return;
    }
    sugCard.style.display = 'block';
    sugCount.textContent = `(${sugs.length})`;
    sugList.innerHTML = '';

    sugs.forEach(s => {
      const el = document.createElement('div');
      el.className = `rel-sug ${s.kind}`;
      const ico = s.kind === 'bridge' ? 'N:M' : (s.kind === 'rename' ? '↻' : 'FK');
      el.innerHTML = `
        <div class="icon">${ico}</div>
        <div class="body">
          <div class="title">${s.title}</div>
          <div class="reason">${s.reason}</div>
        </div>
        <div class="actions">
          <button class="apply" type="button">Aplicar</button>
          <button class="dismiss" type="button" title="Descartar">✕</button>
        </div>
      `;
      el.querySelector('.apply').addEventListener('click', () => {
        s.apply();
        renderAll();
      });
      el.querySelector('.dismiss').addEventListener('click', () => {
        dismissedSugs.add(s.id);
        renderSuggestions();
      });
      sugList.appendChild(el);
    });
  }

  // Aplicar todas las sugerencias a la vez
  sugApplyAll.addEventListener('click', () => {
    const sugs = inferSuggestions();
    if (sugs.length === 0) return;
    sugs.forEach(s => s.apply());
    renderAll();
  });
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
