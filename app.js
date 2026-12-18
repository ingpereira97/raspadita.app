const KEY = 'frutasuerte_demo_v1';
const fruits = ['🍋', '🍊', '🍒', '🍇', '🍉', '🍓', '⭐', '🎟️'];
const fruitCatalog = {
  '🍒': { file: 'cereza', label: 'Cereza', className: 'cherry', prize: 5000 },
  '🍊': { file: 'naranja', label: 'Naranja', className: 'orange', prize: 10000 },
  '🍇': { file: 'uva', label: 'Uva', className: 'grape', prize: 20000 },
  '🍋': { file: 'limon', label: 'Limón', className: 'lemon', prize: 50000 },
  '🍉': { file: 'sandia', label: 'Sandía', className: 'watermelon', prize: 100000 },
  '🍓': { file: 'frutilla', label: 'Frutilla', className: 'strawberry', prize: 500000 },
  '⭐': { file: 'estrella', label: 'Estrella', className: 'star', prize: 1000000 },
  '🎟️': { file: 'ticket', label: 'Ticket extra', className: 'ticket', prize: 0, reward: 'free_game' }
};
const initial = {
  pool: 125000, sales: 12, totalSold: 60000, paid: 35000,
  tickets: [
    { id: 'FS-8K2M-Q7', token: 'demo-gana', status: 'Pendiente', amount: 5000, created: 'Hoy, 10:42', symbols: ['🍋', '🍋', '🍋'], prize: 25000 },
    { id: 'FS-4P9D-X1', token: 'demo-pierde', status: 'Jugado', amount: 5000, created: 'Hoy, 10:18', symbols: ['🍉', '🍇', '🍒'], prize: 0 },
    { id: 'FS-1T6A-B3', token: 'demo-cobrado', status: 'Pagado', amount: 5000, created: 'Hoy, 09:51', symbols: ['🍊', '🍊', '🍊'], prize: 15000 }
  ],
  ledger: [{ id: 'FS-1T6A-B3', type: 'Premio pagado', amount: 15000, status: 'Completado', time: 'Hoy, 09:51' }]
};

function normalize(db) {
  db.jackpotReserved = 0;
  db.tickets = (db.tickets || []).map(order => {
    if (Array.isArray(order.games)) {
      order.games.forEach(game => {
        if (game.status === 'Sin jugar' && (!Array.isArray(game.symbols) || game.symbols.length !== 9)) game.symbols = makeBoard(db.pool > 1000000 && db.jackpotReserved === 0, game.freeGame !== true);
        if (game.status !== 'Pagado' && matchedFruit(game.symbols || []) === '⭐') db.jackpotReserved += 1000000;
      });
      return order;
    }
    const game = {
      id: order.id || gameId(), amount: order.amount || 5000,
      status: order.status || 'Sin jugar', symbols: order.symbols || null,
      prize: order.prize || 0
    };
    if (game.status === 'Sin jugar' && (!Array.isArray(game.symbols) || game.symbols.length !== 9)) game.symbols = makeBoard(db.pool > 1000000 && db.jackpotReserved === 0, game.freeGame !== true);
    if (game.status !== 'Pagado' && matchedFruit(game.symbols || []) === '⭐') db.jackpotReserved += 1000000;
    return {
      token: order.token || crypto.randomUUID(), client: order.client || 'Cliente de demo',
      created: order.created || 'Hoy', unitPrice: game.amount, opportunities: 1, games: [game]
    };
  });
  if (typeof db.totalSold !== 'number') {
    const additionalGames = db.tickets.slice(3).flatMap(order => order.games);
    db.totalSold = 60000 + additionalGames.reduce((sum, game) => sum + (game.amount || 0), 0);
  }
  return db;
}
function state() {
  try {
    const saved = localStorage.getItem(KEY);
    const data = normalize(saved ? JSON.parse(saved) : structuredClone(initial));
    if (saved) localStorage.setItem(KEY, JSON.stringify(data));
    return data;
  } catch { return normalize(structuredClone(initial)); }
}
let db = state();
function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
const money = n => 'Gs. ' + Number(n).toLocaleString('es-PY');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function brand() { return '<div class="brand"><span class="brand-icon">✳</span><span class="brand-text">Fruta Suerte<small>RASPADITAS</small></span></div>'; }
function fruitMarkup(symbol) {
  const fruit = fruitCatalog[symbol] || fruitCatalog['🍋'];
    return `<span class="fruit-cell fruit-${fruit.className}"><span class="fruit-art"><img class="fruit-image" src="assets/frutas/${fruit.file}.png?v=3" alt="${fruit.label}" onerror="tryFruitFormat(this,'${fruit.file}','${symbol}')"></span></span>`;
}
function tryFruitFormat(image, file, symbol) {
  const attempt = Number(image.dataset.formatAttempt || 0);
    const alternatives = ['jpeg', 'jpg'];
  if (attempt < alternatives.length) { image.dataset.formatAttempt = String(attempt + 1); image.src = `assets/frutas/${file}.${alternatives[attempt]}`; return; }
  image.replaceWith(document.createTextNode(symbol));
}
function prizeLegend() {
  const jackpotReady = db.pool > 1000000 && db.jackpotReserved < 1000000;
  const chances = { '🍒': jackpotReady ? '59,89%' : '59,9%', '🍊': '25%', '🍇': '10%', '🍋': '4%', '🍉': '0,8%', '🍓': '0,2%', '⭐': jackpotReady ? '0,01%' : 'Bloqueada', '🎟️': '0,1%' };
  const items = fruits.map(symbol => {
    const fruit = fruitCatalog[symbol];
    const chanceText = symbol === '⭐' ? (jackpotReady ? '0,01% de los premios' : db.pool <= 1000000 ? 'Se habilita al superar Gs. 1.000.000' : 'Pozo reservado para un premio') : symbol === '🎟️' ? '0,1% · regala otra raspadita' : `${chances[symbol]} de los premios`;
    const reward = fruit.reward === 'free_game' ? '1 raspadita gratis' : money(fruit.prize);
    return `<div class="prize-item">${fruitMarkup(symbol)}<span>${fruit.label}<b>${reward}</b><small>${chanceText}</small></span></div>`;
  }).join('');
  return `<section class="prize-legend"><div><h2>Premios por tres iguales</h2><p>30% de probabilidad de premio por raspadita. Los porcentajes indican qué símbolo sale entre los premios.</p><p>El ticket regala una raspadita extra y solo aparece en juegos comprados. La estrella se habilita cuando el pozo supera Gs. 1.000.000.</p></div><div class="prize-items">${items}</div></section>`;
}
function isCustomer() { return new URLSearchParams(location.search).has('juego'); }
function allGames() { return db.tickets.flatMap(order => order.games.map(game => ({ ...game, token: order.token, client: order.client, created: order.created }))); }
const ADMIN_PAGE_SIZE = 15;
const adminPages = { orders: 0, games: 0, ledger: 0 };
let gameCodeSearch = '';
function ledgerRow(entry) {
  return `<tr><td>${esc(entry.id)}</td><td>${esc(entry.type)}</td><td>${money(entry.amount)}</td><td><span class="tag paid">${esc(entry.status)}</span></td><td>${esc(entry.time)}</td></tr>`;
}
function renderAdminList(type) {
  let records = type === 'orders' ? db.tickets.slice().reverse() : type === 'games' ? allGames().reverse() : db.ledger;
  if (type === 'games' && gameCodeSearch.trim()) {
    const query = gameCodeSearch.trim().toLowerCase();
    records = records.filter(game => String(game.id).toLowerCase().includes(query));
  }
  const pages = Math.max(1, Math.ceil(records.length / ADMIN_PAGE_SIZE));
  adminPages[type] = Math.min(Math.max(0, adminPages[type]), pages - 1);
  const start = adminPages[type] * ADMIN_PAGE_SIZE;
  const visible = records.slice(start, start + ADMIN_PAGE_SIZE);
  const body = type === 'orders' ? document.getElementById('orders-list') : document.getElementById(`${type}-list`);
  const pager = document.getElementById(`${type}-pager`);
  if (!body || !pager) return;
  const empty = type === 'orders' ? 'Todavía no hay raspaditas.' : type === 'games' ? 'No se encontraron códigos.' : 'Aún no hay pagos registrados.';
  body.innerHTML = visible.length ? visible.map(type === 'orders' ? orderRow : type === 'games' ? gameRow : ledgerRow).join('') : type === 'orders' ? `<div class="empty">${empty}</div>` : `<tr><td colspan="${type === 'games' ? 6 : 5}" class="empty">${empty}</td></tr>`;
  const first = records.length ? start + 1 : 0, last = Math.min(start + ADMIN_PAGE_SIZE, records.length);
  pager.innerHTML = `<span>Mostrando ${first}–${last} de ${records.length}</span><div><button class="btn-secondary" onclick="changeAdminPage('${type}',-1)" ${adminPages[type] === 0 ? 'disabled' : ''}>‹ Anterior</button><b>Página ${adminPages[type] + 1} de ${pages}</b><button class="btn-secondary" onclick="changeAdminPage('${type}',1)" ${adminPages[type] >= pages - 1 ? 'disabled' : ''}>Siguiente ›</button></div>`;
}
function refreshAdminLists() { ['orders', 'games', 'ledger'].forEach(renderAdminList); }
function changeAdminPage(type, delta) { adminPages[type] += delta; renderAdminList(type); }
function filterGameCode(value) { gameCodeSearch = value; adminPages.games = 0; renderAdminList('games'); }
function render() {
  db = state();
  if (isCustomer()) { renderGame(); return; }
  if (!sessionStorage.getItem('fs-admin')) { renderLogin(); return; }
  renderAdmin();
}
function renderLogin() {
  document.getElementById('app').innerHTML = `<div class="login-wrap"><form class="login-card" id="login">${brand()}<h1>Bienvenido de nuevo</h1><p>Ingresa al panel de control de Fruta Suerte. Esta versión funciona en modo demostración.</p><div class="field"><label>Correo electrónico</label><input type="email" value="admin@frutasuerte.demo" required></div><div class="field"><label>Contraseña de demo</label><input id="pass" type="password" value="demo123" required></div><button class="btn-primary">Ingresar al panel</button><div class="subtext">Demo: usa <b>demo123</b> como contraseña</div></form></div>`;
  document.getElementById('login').onsubmit = e => { e.preventDefault(); if (document.getElementById('pass').value === 'demo123') { sessionStorage.setItem('fs-admin', '1'); render(); } else toast('Contraseña incorrecta'); };
}
function renderAdmin() {
  const orders = db.tickets.slice().reverse();
  const games = allGames().reverse();
  const pending = games.filter(g => g.status === 'Pendiente').length;
  document.getElementById('app').innerHTML = `<div class="shell"><aside class="sidebar">${brand()}<div class="nav-label">MENÚ PRINCIPAL</div><nav class="nav"><button class="active"><span class="ico">▦</span><span>Resumen</span></button><button onclick="document.getElementById('create-card').scrollIntoView({behavior:'smooth'})"><span class="ico">＋</span><span>Nueva raspadita</span></button><button onclick="document.getElementById('games-card').scrollIntoView({behavior:'smooth'})"><span class="ico">▧</span><span>Juegos y premios</span></button><button onclick="document.getElementById('ledger-card').scrollIntoView({behavior:'smooth'})"><span class="ico">◷</span><span>Movimientos</span></button></nav><div class="side-bottom"><div class="nav-label">CUENTA</div><button onclick="resetDemo()"><span class="ico">↺</span><span>Reiniciar demo</span></button><div class="admin-chip"><span class="avatar">AD</span><div><strong>Admin Demo</strong><small>Administrador</small></div></div></div></aside><main class="main"><header class="topbar"><div><div class="eyebrow">Panel de administración / General</div><h1 class="title">Resumen general</h1></div><div class="right-head"><span class="live-pill">● Sistema activo</span><span class="date">18 dic 2026</span></div></header><section class="stats"><article class="stat-card"><div class="stat-top">Raspaditas compradas <span class="stat-icon">▧</span></div><div class="stat-value">${db.sales}</div><div class="stat-foot">Unidades registradas</div></article><article class="stat-card"><div class="stat-top">Total comprado <span class="stat-icon">↗</span></div><div class="stat-value">${money(db.totalSold)}</div><div class="stat-foot">Importe de compras registradas</div></article><article class="stat-card"><div class="stat-top">Pozo acumulado <span class="stat-icon">◈</span></div><div class="stat-value">${money(db.pool)}</div><div class="stat-foot">Aporte ilustrativo de demo</div></article><article class="stat-card"><div class="stat-top">Premios pagados <span class="stat-icon">✓</span></div><div class="stat-value">${money(db.paid)}</div><div class="stat-foot">Pagos manuales registrados</div></article><article class="stat-card"><div class="stat-top">Compras menos premios <span class="stat-icon">＝</span></div><div class="stat-value">${money(db.totalSold-db.paid)}</div><div class="stat-foot">Diferencia bruta antes de gastos</div></article></section><div class="content-grid"><div class="left-col"><section class="card" id="create-card"><div class="card-head"><div><div class="card-title">Crear enlace de juego</div><div class="subtext">Un enlace puede incluir varias raspaditas.</div></div><span class="tag">● Listo</span></div><form class="create-form" id="create-form"><div class="field"><label>Nombre o referencia del cliente</label><input id="client" placeholder="Ej. María G. / compra 104" required maxlength="40"></div><div class="field"><label>Precio por raspadita</label><select id="price"><option value="5000">Gs. 5.000</option><option value="10000">Gs. 10.000</option><option value="20000">Gs. 20.000</option></select></div><div class="field"><label>Cantidad de raspaditas</label><select id="quantity">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1} ${i === 0 ? 'raspadita' : 'raspaditas'}</option>`).join('')}</select></div><button class="btn-primary">＋ Crear enlace</button></form><div class="subtext total-preview" id="total-preview" style="margin-top:12px">Total de compra: <b>${money(5000)}</b></div><div class="links" id="orders-list"></div><div class="pager" id="orders-pager"></div></section><section class="card" id="games-card"><div class="card-head"><div><div class="card-title">Raspaditas recientes</div><div class="subtext">Cada oportunidad tiene su ID y premio por separado.</div></div><div class="game-list-tools"><input id="game-search" type="search" placeholder="Buscar por código del ticket" oninput="filterGameCode(this.value)"><button class="btn-secondary" onclick="render()">Actualizar</button></div></div><div class="table-wrap"><table class="table"><thead><tr><th>ID de juego</th><th>Cliente</th><th>Resultado</th><th>Premio</th><th>Estado</th><th>Acción</th></tr></thead><tbody id="games-list"></tbody></table></div><div class="pager" id="games-pager"></div></section><section class="card" id="ledger-card"><div class="card-head"><div><div class="card-title">Movimientos de premio</div><div class="subtext">Registro de pagos de prueba.</div></div></div><div class="table-wrap"><table class="table"><thead><tr><th>ID</th><th>Movimiento</th><th>Importe</th><th>Estado</th><th>Fecha</th></tr></thead><tbody id="ledger-list"></tbody></table></div><div class="pager" id="ledger-pager"></div></section></div><div class="right-col"><section class="card pool-card"><div class="card-title">Pozo comunitario</div><div class="pool-amount">${money(db.pool)}</div><div class="subtext">Saldo ilustrativo de demostración. El aporte por raspadita no representa fondos reales.</div><div class="pool-track"><i></i></div></section><section class="card"><div class="card-head"><div><div class="card-title">Reglas de esta demo</div><div class="subtext">Parámetros visibles para el administrador.</div></div></div><div class="subtext" style="line-height:1.8;color:#bdc5b7">• Cuadrícula de 3 × 3 frutas.<br>• Tres frutas iguales en cualquier lugar: premio de prueba.<br>• Probabilidad de premio configurada: 30% por oportunidad.<br>• Cada raspadita tiene un ID independiente.<br>• El premio requiere revisión manual.</div><div class="subtext warn" style="margin-top:12px">Resultados y pagos simulados. No está habilitada para operar con dinero real.</div></section></div></div></main></div>`;
  document.getElementById('create-form').onsubmit = e => { e.preventDefault(); createTicket(document.getElementById('client').value, Number(document.getElementById('price').value), Number(document.getElementById('quantity').value)); };
  const updateTotal = () => { document.querySelector('#total-preview b').textContent = money(Number(document.getElementById('price').value) * Number(document.getElementById('quantity').value)); };
  document.getElementById('price').onchange = updateTotal;
  document.getElementById('quantity').onchange = updateTotal;
  document.getElementById('game-search').value = gameCodeSearch;
  refreshAdminLists();
}
function orderRow(order) {
  const played = order.games.filter(g => g.status !== 'Sin jugar').length;
  const freeCount = order.games.filter(g => g.freeGame).length;
  const label = `${order.opportunities} compradas${freeCount ? ` + ${freeCount} gratis` : ''} · ${played}/${order.games.length} jugadas`;
  return `<div class="link-row"><div class="link-main"><strong>${esc(order.client || 'Cliente de demo')}</strong><small>${esc(order.created)} · ${label} · Total ${money(order.unitPrice * order.opportunities)}</small></div><button class="btn-secondary" onclick="copyLink('${order.token}')">Copiar enlace</button><span class="tag">${played === order.opportunities ? 'Completado' : 'Disponible'}</span></div>`;
}
function gameRow(game) {
  const symbols = game.symbols ? game.symbols.map(s => Array.isArray(s) ? s.join('') : s).join(' ') : '—';
  const reward = game.reward === 'free_game' ? '1 raspadita gratis' : money(game.prize || 0);
  return `<tr><td>${esc(game.id)}</td><td>${esc(game.client || '')}</td><td>${symbols}</td><td>${reward}</td><td><span class="tag ${game.status === 'Pendiente' ? 'pending' : game.status === 'Pagado' || game.status === 'Otorgado' ? 'paid' : ''}">${esc(game.status)}</span></td><td>${game.status === 'Pendiente' ? `<button class="small-link" onclick="pay('${game.token}','${game.id}')">Marcar pagado</button>` : '—'}</td></tr>`;
}
function gameId() { return 'FS-' + rand(4) + '-' + rand(2); }
function rand(n) { const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < n; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)]; return s; }
function createTicket(client, unitPrice, quantity) {
  const token = crypto.randomUUID ? crypto.randomUUID() : rand(24);
  db.sales += quantity;
  db.totalSold += unitPrice * quantity;
  db.pool += Math.round(unitPrice * quantity * .15);
  let ticketOutcomeReserved = false;
  const games = Array.from({ length: quantity }, () => {
    const symbols = makeBoard(db.pool > 1000000 && db.jackpotReserved < 1000000, !ticketOutcomeReserved);
    if (matchedFruit(symbols) === '⭐') db.jackpotReserved += 1000000;
    if (matchedFruit(symbols) === '🎟️') ticketOutcomeReserved = true;
    return { id: gameId(), amount: unitPrice, status: 'Sin jugar', symbols, prize: 0 };
  });
  const order = {
    token, client: client.trim(), created: 'Hoy, ' + new Date().toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit' }),
    unitPrice, opportunities: quantity, games, ticketBonusIssued: false
  };
  db.tickets.push(order);
  save(); render(); toast(`${quantity} ${quantity === 1 ? 'raspadita creada' : 'raspaditas creadas'} · Total ${money(unitPrice * quantity)}`);
}
async function copyLink(token) {
  const link = new URL(location.href); link.search = ''; link.searchParams.set('juego', token); const url = link.href;
  try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); toast('Enlace copiado'); return; } } catch { }
  const field = document.createElement('textarea'); field.value = url; field.setAttribute('readonly', ''); field.style.position = 'fixed'; field.style.opacity = '0'; document.body.appendChild(field); field.select(); field.setSelectionRange(0, field.value.length);
  let copied = false; try { copied = document.execCommand('copy'); } catch { }
  field.remove(); if (copied) toast('Enlace copiado'); else window.prompt('El navegador bloqueó la copia automática. Copia este enlace:', url);
}
async function copyCode(code) {
  try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(code); toast('Código copiado'); return; } } catch { }
  const field = document.createElement('textarea'); field.value = code; field.setAttribute('readonly', ''); field.style.position = 'fixed'; field.style.opacity = '0'; document.body.appendChild(field); field.select(); field.setSelectionRange(0, field.value.length);
  let copied = false; try { copied = document.execCommand('copy'); } catch { }
  field.remove(); if (copied) toast('Código copiado'); else window.prompt('Copia el código del ticket:', code);
}
function renderGame() {
  const token = new URLSearchParams(location.search).get('juego');
  const order = db.tickets.find(t => t.token === token);
  if (!order) { document.getElementById('app').innerHTML = `<div class="customer-shell"><div class="customer-nav">${brand()}<span class="live-pill">JUEGO DE DEMOSTRACIÓN</span></div><div class="empty">Este enlace no existe en este navegador. Solicita un enlace nuevo al administrador.</div><div class="notice">Demo de producto · No se aceptan pagos ni se entregan premios reales.</div></div>`; return; }
  const game = order.games.find(g => g.status === 'Sin jugar');
  if (!game) { showOrderFinished(order); return; }
  document.getElementById('app').innerHTML = `<div class="customer-shell"><div class="customer-nav">${brand()}<span class="live-pill">${order.games.filter(g => g.status === 'Sin jugar').length} OPORTUNIDAD(ES) DISPONIBLE(S)</span></div><div class="game-wrap"><div class="game-copy"><div class="eyebrow">TU MOMENTO DE SUERTE</div><h1>Rasca y<br><span>descubre.</span></h1><p>Tienes <b>${order.games.filter(g => g.status === 'Sin jugar').length} ${order.games.filter(g => g.status === 'Sin jugar').length === 1 ? 'oportunidad' : 'oportunidades'}</b>. Encuentra tres frutas iguales en cualquier lugar para obtener un premio de prueba.</p><div class="game-meta"><div class="meta-pill"><b>${money(order.unitPrice * order.opportunities)}</b>Total de compra</div><div class="meta-pill"><b>${order.games.filter(g => g.status === 'Sin jugar').length} de ${order.opportunities}</b>Oportunidades restantes</div></div></div><div class="ticket"><div class="ticket-header"><h2>🍓 Frutas de la suerte 🍋</h2><p>Raspadita ${order.games.length - order.games.filter(g => g.status === 'Sin jugar').length + 1} de ${order.opportunities}</p></div><div class="scratch-area" id="scratch-area"><div class="symbols grid-3x3">${game.symbols.map(fruitMarkup).join(String())}</div><canvas class="scratch-layer" id="scratch"></canvas></div><div class="scratch-hint">Raspa con calma. Si descubres tres frutas iguales, el juego termina automáticamente.</div><div class="ticket-foot"><span>ID DE JUEGO</span><b>${esc(game.id)}</b></div><div class="notice">Si ganas, guarda este ID. Cada oportunidad tiene un código distinto.</div></div></div>${prizeLegend()}<div class="how"><div class="how-item"><b>01 · RASPA</b><p>Desliza sobre los nueve cuadros para revelar tus frutas.</p></div><div class="how-item"><b>02 · DESCUBRE</b><p>Tres frutas iguales en cualquier lugar revelan un premio de prueba.</p></div><div class="how-item"><b>03 · CANJEA</b><p>Guarda el ID de esta raspadita para validarlo con el administrador.</p></div></div><p class="notice">Modo de demostración · No se mueve dinero real.</p></div>`;
  initScratch(order.token, game.id, game.symbols);
}
function initScratch(token, id, symbols) {
  const c = document.getElementById('scratch'), box = c.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  c.width = box.width * dpr; c.height = box.height * dpr;
  const ctx = c.getContext('2d'); ctx.scale(dpr, dpr); ctx.fillStyle = '#778071'; ctx.fillRect(0, 0, box.width, box.height);
  ctx.fillStyle = '#d0d5c8'; ctx.font = '700 15px Manrope'; ctx.textAlign = 'center'; ctx.fillText('RASCA AQUÍ', box.width / 2, box.height / 2); ctx.globalCompositeOperation = 'destination-out';
  const canvasRect = c.getBoundingClientRect();
  const winningFruit = matchedFruit(symbols);
  const matchingCells = winningFruit ? Array.from(document.querySelectorAll('#scratch-area .fruit-cell'))
    .map((cell, index) => symbols[index] === winningFruit ? cell.getBoundingClientRect() : null).filter(Boolean)
    .map(rect => ({ left: Math.floor((rect.left - canvasRect.left) * c.width / canvasRect.width), right: Math.ceil((rect.right - canvasRect.left) * c.width / canvasRect.width), top: Math.floor((rect.top - canvasRect.top) * c.height / canvasRect.height), bottom: Math.ceil((rect.bottom - canvasRect.top) * c.height / canvasRect.height) })) : [];
  let down = false, done = false, previousPoint = null, lastCheck = 0;
  function checkCoverage(force = false) {
    const now = performance.now();
    if (done || (!force && now - lastCheck < 250)) return;
    lastCheck = now;
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let clear = 0, sampled = 0;
    for (let i = 3; i < data.length; i += 64) { sampled++; if (data[i] === 0) clear++; }
    const allWinningFruitVisible = matchingCells.length === 3 && matchingCells.every(cell => {
      let cellClear = 0, cellSamples = 0;
      for (let y = cell.top; y < cell.bottom; y += 6) {
        for (let x = cell.left; x < cell.right; x += 6) {
          const alpha = data[(y * c.width + x) * 4 + 3];
          cellSamples++; if (alpha === 0) cellClear++;
        }
      }
      return cellSamples > 0 && cellClear / cellSamples >= .8;
    });
    if (allWinningFruitVisible || (sampled && clear / sampled >= .88)) {
      done = true; down = false; c.style.transition = 'opacity .8s ease'; c.style.opacity = 0;
      setTimeout(() => finishGame(token, id), 800);
    }
  }
  function scratch(e) {
    if (!down || done) return;
    e.preventDefault();
    const rect = c.getBoundingClientRect(), point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 30;
    ctx.beginPath();
    if (previousPoint) { ctx.moveTo(previousPoint.x, previousPoint.y); ctx.lineTo(point.x, point.y); }
    else { ctx.moveTo(point.x, point.y); ctx.lineTo(point.x + .1, point.y + .1); }
    ctx.stroke(); previousPoint = point; checkCoverage();
  }
  c.onpointerdown = e => { down = true; previousPoint = null; c.setPointerCapture(e.pointerId); scratch(e); };
  c.onpointerup = () => { down = false; previousPoint = null; checkCoverage(true); };
  c.onpointercancel = () => { down = false; previousPoint = null; };
  c.onpointermove = scratch;
}
function isWinningGame(game) { return game.prize > 0 || game.reward === 'free_game'; }
function hasTriple(symbols) { return symbols.some(fruit => symbols.filter(item => item === fruit).length >= 3); }
function matchedFruit(symbols) { return fruits.find(fruit => symbols.filter(item => item === fruit).length === 3) || null; }
function drawPrizeSymbol(jackpotAvailable, ticketAvailable) {
  const tiers = [
    ['🍒', jackpotAvailable ? (ticketAvailable ? 59.89 : 59.99) : (ticketAvailable ? 59.9 : 60)], ['🍊', 25], ['🍇', 10],
    ['🍋', 4], ['🍉', .8], ['🍓', .2]
  ];
  if (jackpotAvailable) tiers.push(['⭐', .01]);
  if (ticketAvailable) tiers.push(['🎟️', .1]);
  const draw = Math.random() * 100;
  let cumulative = 0;
  for (const [symbol, chance] of tiers) { cumulative += chance; if (draw < cumulative) return symbol; }
  return '🍒';
}
function makeBoard(jackpotAvailable, ticketAvailable = true) {
  if (Math.random() >= .3) {
    let losingBoard;
    const ordinarySymbols = fruits.filter(symbol => symbol !== '🎟️');
    do { losingBoard = Array.from({ length: 9 }, () => ordinarySymbols[Math.floor(Math.random() * ordinarySymbols.length)]); } while (hasTriple(losingBoard));
    return losingBoard;
  }
  const chosenFruit = drawPrizeSymbol(jackpotAvailable, ticketAvailable);
  const symbols = Array(9).fill(null);
  const winningPositions = [];
  while (winningPositions.length < 3) {
    const position = Math.floor(Math.random() * 9);
    if (!winningPositions.includes(position)) winningPositions.push(position);
  }
  winningPositions.forEach(position => symbols[position] = chosenFruit);
  const otherFruits = fruits.filter(fruit => fruit !== chosenFruit && fruit !== '🎟️');
  let otherIndex = 0;
  symbols.forEach((fruit, index) => {
    if (fruit === null) symbols[index] = otherFruits[Math.floor(otherIndex++ / 2) % otherFruits.length];
  });
  return symbols;
}
function finishGame(token, id) {
  db = state(); const order = db.tickets.find(t => t.token === token); const game = order?.games.find(g => g.id === id);
  if (!game || game.status !== 'Sin jugar') return;
  game.winningFruit = matchedFruit(game.symbols);
  if (game.winningFruit === '🎟️') {
    game.reward = 'free_game'; game.prize = 0; game.status = 'Otorgado';
    if (!order.ticketBonusIssued) {
      order.ticketBonusIssued = true;
      const symbols = makeBoard(db.pool > 1000000 && db.jackpotReserved < 1000000, false);
      order.games.push({ id: gameId(), amount: 0, status: 'Sin jugar', symbols, prize: 0, freeGame: true });
    }
  } else {
    game.prize = game.winningFruit ? fruitCatalog[game.winningFruit].prize : 0;
    game.status = game.prize ? 'Pendiente' : 'Jugado';
  }
  save();
  if (order.games.every(item => item.status !== 'Sin jugar')) showOrderFinished(order);
  else showGameResult(order, game);
}
function celebrateWin() {
  const canvas = document.createElement('canvas');
  canvas.className = 'win-confetti';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth, height = window.innerHeight;
  canvas.width = width * ratio; canvas.height = height * ratio;
  ctx.scale(ratio, ratio);
  const colors = ['#c1f27a', '#ffb86b', '#ff827d', '#8ed9ff', '#d6a8ff', '#fff29a'];
  const pieces = Array.from({ length: 90 }, () => ({
    x: Math.random() * width, y: -20 - Math.random() * height * .45,
    size: 4 + Math.random() * 6, speed: 2.2 + Math.random() * 3.2,
    drift: (Math.random() - .5) * 2.4, spin: Math.random() * 6,
    spinSpeed: (Math.random() - .5) * .18, color: colors[Math.floor(Math.random() * colors.length)]
  }));
  let frame;
  function draw() {
    ctx.clearRect(0, 0, width, height);
    pieces.forEach(piece => {
      piece.y += piece.speed; piece.x += piece.drift + Math.sin(piece.spin) * .8; piece.spin += piece.spinSpeed;
      ctx.save(); ctx.translate(piece.x, piece.y); ctx.rotate(piece.spin);
      ctx.fillStyle = piece.color; ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * .65); ctx.restore();
    });
    if (pieces.some(piece => piece.y < height + 20)) frame = requestAnimationFrame(draw);
    else { cancelAnimationFrame(frame); canvas.remove(); }
  }
  frame = requestAnimationFrame(draw);
  window.setTimeout(() => { cancelAnimationFrame(frame); canvas.remove(); }, 4500);
}
function showGameResult(order, game) {
  const win = isWinningGame(game);
  const freeGame = game.reward === 'free_game';
  const rewardText = freeGame ? '1 raspadita gratis' : money(game.prize);
  const winText = freeGame
    ? '¡Ganaste una raspadita gratis! Ya se agregó a este mismo enlace; continúa para jugarla.'
    : '¡Has ganado! Conserva este ticket y presenta su código para recibir tu premio de prueba.';
  document.getElementById('app').innerHTML = `<div class="customer-shell"><div class="customer-nav">${brand()}<span class="live-pill">RESULTADO</span></div><div class="game-wrap"><div class="game-copy"><div class="eyebrow">PARTIDA COMPLETADA</div><h1>${win ? '¡Felicidades!' : 'Gracias por<br><span>jugar.</span>'}</h1><p>${win ? winText : 'Esta vez no hubo tres frutas iguales. Puedes guardar tu ID de juego como comprobante.'}</p><div class="game-meta"><div class="meta-pill"><b>${rewardText}</b>Premio</div><div class="meta-pill"><b>${order.games.filter(g => g.status === 'Sin jugar').length}</b>Oportunidades restantes</div></div></div><div class="ticket"><div class="ticket-header"><h2>🍓 Tus símbolos 🍋</h2><p>${win ? freeGame ? '¡Tres tickets iguales!' : '¡Tres iguales!' : 'Resultado de esta raspadita'}</p></div><div class="scratch-area"><div class="symbols grid-3x3">${game.symbols.map(fruitMarkup).join(String())}</div></div><div class="result ${win ? 'win' : 'lose'}">${win ? freeGame ? 'RASPADITA EXTRA OTORGADA. Ya está disponible en este enlace.' : 'HAS GANADO. Conserva tu ticket y preséntalo para reclamar el premio.' : 'Resultado registrado'}</div><div class="claim-box ticket-code-box" style="display:block"><small>GUARDA TU ID DE JUEGO</small><div class="receipt-code-row"><strong>${esc(game.id)}</strong><button class="btn-secondary copy-code" data-code="${esc(game.id)}" onclick="copyCode(this.dataset.code)">Copiar</button></div></div><button class="btn-secondary print-ticket" onclick="window.print()">Imprimir o guardar ticket</button><div class="ticket-foot" style="margin-top:13px"><span>ESTADO</span><b>${esc(game.status.toUpperCase())}</b></div>${order.games.some(g => g.status === 'Sin jugar') ? '<button class="btn-primary next-game" onclick="nextGame()">Jugar siguiente raspadita →</button>' : ''}</div></div><p class="notice">Premios y pagos simulados. No se procesa dinero real.</p></div>`;
  if (win) celebrateWin();
}function nextGame() { render(); }
function showOrderFinished(order) {
  const wins = order.games.filter(isWinningGame);
  const totalWon = wins.reduce((sum, game) => sum + (game.prize || 0), 0);
  const freeGamesWon = wins.filter(game => game.reward === 'free_game').length;
  const receipts = wins.map((game, index) => {
    const label = game.reward === 'free_game' ? 'RASPADITA EXTRA OTORGADA' : game.status === 'Pagado' ? 'PREMIO PAGADO' : 'PREMIO PENDIENTE · PRESENTA ESTE TICKET';
    const reward = game.reward === 'free_game' ? '1 raspadita gratis' : money(game.prize);
    return `<div class="claim-box receipt-item" style="display:block"><small>Ticket ganador ${index + 1} · ${label}</small><div class="receipt-code-row"><strong>${esc(game.id)}</strong><button class="btn-secondary copy-code" data-code="${esc(game.id)}" onclick="copyCode(this.dataset.code)">Copiar</button></div><span>Premio: ${reward} · Estado: ${esc(game.status)}</span></div>`;
  }).join('');
  const freeGameSummary = freeGamesWon ? `<div class="total-won"><span>Raspaditas extra ganadas</span><strong>${freeGamesWon}</strong></div>` : '';
  document.getElementById('app').innerHTML = `<div class="customer-shell"><div class="customer-nav">${brand()}<span class="live-pill">JUEGO COMPLETADO</span></div><div class="card receipt-summary"><h2>${wins.length ? '¡Has ganado!' : 'Terminaste tus raspaditas'}</h2><p>Compra de prueba: ${money(order.unitPrice * order.opportunities)}</p><div class="total-won"><span>Premios en efectivo</span><strong>${money(totalWon)}</strong></div>${freeGameSummary}<p>${wins.length ? 'Conserva los tickets ganadores y presenta sus códigos para reclamar los premios.' : 'Esta vez no hubo premios.'}</p>${wins.length ? `<h3>Tickets ganadores y sus códigos</h3>${receipts}<button class="btn-primary print-ticket" onclick="window.print()">Imprimir o guardar tickets ganadores</button>` : ''}</div><p class="notice">Esta es una demostración. No se realizan pagos reales.</p></div>`;
  if (wins.length) celebrateWin();
}function pay(token, id) {
  db = state(); const order = db.tickets.find(t => t.token === token); const game = order?.games.find(g => g.id === id);
  if (!game || game.status !== 'Pendiente') return;
  game.status = 'Pagado'; db.paid += game.prize;
  if (matchedFruit(game.symbols || []) === '⭐') {
    db.pool = Math.max(0, db.pool - 1000000);
    db.jackpotReserved = Math.max(0, db.jackpotReserved - 1000000);
  }
  db.ledger.unshift({ id: game.id, type: 'Premio pagado (demo)', amount: game.prize, status: 'Completado', time: 'Hoy, ' + new Date().toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit' }) });
  save(); render(); toast('Pago de prueba registrado');
}
function resetDemo() { if (!confirm('¿Restablecer todos los datos de demostración?')) return; localStorage.removeItem(KEY); db = state(); render(); toast('Demo restablecida'); }
let toastTimer;
function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }
render();
