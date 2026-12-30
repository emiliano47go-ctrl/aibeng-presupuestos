/* AIBENG Presupuestos — app logic */
const $ = id => document.getElementById(id);
const DB_KEY = 'aibeng_presupuestos_db_v1';
const AUTH_KEY = 'aibeng_presupuestos_auth';
const DEFAULT_USER = 'EmilianoGomezCEO';
const DEFAULT_PASS = 'Aibeng2027';

/* ---------- storage ---------- */
function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    settings: { bizName: '', bizTel: '', bizCuit: '', logoBiz: '', logoAibeng: '', nextNum: 1, user: DEFAULT_USER, pass: DEFAULT_PASS },
    clientes: [], items: [], presupuestos: []
  };
}
let db = loadDB();
const save = () => localStorage.setItem(DB_KEY, JSON.stringify(db));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const money = n => '$ ' + Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2500);
}

function fileToDataURL(input, cb) {
  const f = input.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = e => cb(e.target.result);
  r.readAsDataURL(f);
}

/* ---------- auth ---------- */
function showApp() {
  $('loginScreen').classList.add('hidden');
  $('appScreen').classList.remove('hidden');
  renderAll();
}
function tryLogin() {
  const u = $('loginUser').value.trim(), p = $('loginPass').value;
  if (u === db.settings.user && p === db.settings.pass) {
    sessionStorage.setItem(AUTH_KEY, '1');
    showApp();
  } else $('loginError').classList.remove('hidden');
}
$('loginBtn').onclick = tryLogin;
$('loginPass').addEventListener('keydown', e => { if (e.key === 'Enter') tryLogin(); });
$('logoutBtn').onclick = () => { sessionStorage.removeItem(AUTH_KEY); location.reload(); };
if (sessionStorage.getItem(AUTH_KEY) === '1') showApp();

/* ---------- navigation ---------- */
document.querySelectorAll('.nav-tab').forEach(b => b.onclick = () => {
  document.querySelectorAll('.nav-tab').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  $('view-' + b.dataset.view).classList.remove('hidden');
});
if (navigator.userAgent.includes('Android')) {
  document.querySelectorAll('.desktop-only').forEach(el => el.classList.add('hidden'));
}

/* ---------- clientes ---------- */
let editClienteId = null, cLogoData = '';
$('cLogo').onchange = () => fileToDataURL($('cLogo'), d => { cLogoData = d; $('cLogoPrev').src = d; $('cLogoPrev').classList.remove('hidden'); });
$('cGuardar').onclick = () => {
  const nombre = $('cNombre').value.trim();
  if (!nombre) return toast('El nombre es obligatorio');
  const data = { nombre, tel: $('cTel').value.trim(), email: $('cEmail').value.trim(), logo: cLogoData };
  if (editClienteId) Object.assign(db.clientes.find(c => c.id === editClienteId), data);
  else db.clientes.push({ id: uid(), ...data });
  save(); resetClienteForm(); renderClientes(); renderClienteSelect(); toast('Cliente guardado');
};
$('cCancelar').onclick = resetClienteForm;
function resetClienteForm() {
  editClienteId = null; cLogoData = '';
  ['cNombre', 'cTel', 'cEmail'].forEach(i => $(i).value = '');
  $('cLogo').value = ''; $('cLogoPrev').classList.add('hidden'); $('cCancelar').classList.add('hidden');
}
function renderClientes() {
  $('clientesList').innerHTML = db.clientes.map(c => `
    <div class="card">
      ${c.logo ? `<img src="${c.logo}" style="max-height:40px;max-width:60px">` : ''}
      <div class="info"><b>${esc(c.nombre)}</b><small>${esc(c.tel)} ${esc(c.email)}</small></div>
      <div class="actions">
        <button class="btn btn-small" onclick="editCliente('${c.id}')">Editar</button>
        <button class="btn btn-small btn-danger" onclick="delCliente('${c.id}')">Eliminar</button>
      </div>
    </div>`).join('') || '<p style="color:#888">Sin clientes todavía.</p>';
}
window.editCliente = id => {
  const c = db.clientes.find(x => x.id === id); if (!c) return;
  editClienteId = id; cLogoData = c.logo || '';
  $('cNombre').value = c.nombre; $('cTel').value = c.tel; $('cEmail').value = c.email;
  if (c.logo) { $('cLogoPrev').src = c.logo; $('cLogoPrev').classList.remove('hidden'); }
  $('cCancelar').classList.remove('hidden');
  document.querySelector('[data-view=clientes]').click();
};
window.delCliente = id => {
  if (!confirm('¿Eliminar cliente?')) return;
  db.clientes = db.clientes.filter(c => c.id !== id); save(); renderClientes(); renderClienteSelect();
};

/* ---------- productos ---------- */
let editItemId = null;
$('iGuardar').onclick = () => {
  const codigo = $('iCodigo').value.trim(), desc = $('iDesc').value.trim(), precio = parseFloat($('iPrecio').value);
  if (!codigo || !desc || isNaN(precio)) return toast('Completá código, descripción y precio');
  const data = { codigo, desc, precio };
  if (editItemId) Object.assign(db.items.find(i => i.id === editItemId), data);
  else db.items.push({ id: uid(), ...data });
  save(); resetItemForm(); renderItems(); renderItemSelect(); toast('Guardado');
};
$('iCancelar').onclick = resetItemForm;
function resetItemForm() {
  editItemId = null;
  ['iCodigo', 'iDesc', 'iPrecio'].forEach(i => $(i).value = '');
  $('iCancelar').classList.add('hidden');
}
function renderItems() {
  $('itemsList').innerHTML = db.items.map(i => `
    <div class="card">
      <div class="info"><b>${esc(i.codigo)} — ${esc(i.desc)}</b><small>${money(i.precio)}</small></div>
      <div class="actions">
        <button class="btn btn-small" onclick="editItem('${i.id}')">Editar</button>
        <button class="btn btn-small btn-danger" onclick="delItem('${i.id}')">Eliminar</button>
      </div>
    </div>`).join('') || '<p style="color:#888">Sin productos/trabajos todavía.</p>';
}
window.editItem = id => {
  const i = db.items.find(x => x.id === id); if (!i) return;
  editItemId = id;
  $('iCodigo').value = i.codigo; $('iDesc').value = i.desc; $('iPrecio').value = i.precio;
  $('iCancelar').classList.remove('hidden');
  document.querySelector('[data-view=productos]').click();
};
window.delItem = id => {
  if (!confirm('¿Eliminar?')) return;
  db.items = db.items.filter(i => i.id !== id); save(); renderItems(); renderItemSelect();
};

/* ---------- config ---------- */
function renderConfig() {
  $('cfgNombre').value = db.settings.bizName; $('cfgTel').value = db.settings.bizTel; $('cfgCuit').value = db.settings.bizCuit;
  if (db.settings.logoBiz) { $('cfgLogoBizPrev').src = db.settings.logoBiz; $('cfgLogoBizPrev').classList.remove('hidden'); }
  if (db.settings.logoAibeng) { $('cfgLogoAibengPrev').src = db.settings.logoAibeng; $('cfgLogoAibengPrev').classList.remove('hidden'); }
}
$('cfgLogoBiz').onchange = () => fileToDataURL($('cfgLogoBiz'), d => { db.settings.logoBiz = d; $('cfgLogoBizPrev').src = d; $('cfgLogoBizPrev').classList.remove('hidden'); });
$('cfgLogoAibeng').onchange = () => fileToDataURL($('cfgLogoAibeng'), d => { db.settings.logoAibeng = d; $('cfgLogoAibengPrev').src = d; $('cfgLogoAibengPrev').classList.remove('hidden'); });
$('cfgGuardar').onclick = () => {
  db.settings.bizName = $('cfgNombre').value.trim();
  db.settings.bizTel = $('cfgTel').value.trim();
  db.settings.bizCuit = $('cfgCuit').value.trim();
  save(); toast('Configuración guardada');
};
$('cfgPassBtn').onclick = () => {
  const p1 = $('cfgPass1').value, p2 = $('cfgPass2').value;
  if (!p1 || p1 !== p2) return toast('Las contraseñas no coinciden');
  db.settings.pass = p1; save();
  $('cfgPass1').value = $('cfgPass2').value = '';
  toast('Contraseña actualizada');
};
$('exportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'respaldo-presupuestos.json'; a.click();
};
$('importFile').onchange = () => {
  const f = $('importFile').files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = e => {
    try { db = JSON.parse(e.target.result); save(); renderAll(); toast('Respaldo importado'); }
    catch { toast('Archivo inválido'); }
  };
  r.readAsText(f);
};

/* ---------- presupuestos ---------- */
let current = null; // {id?, numero, fecha, clienteId, validezDias, notas, items:[{codigo,desc,cant,precio}]}

function renderClienteSelect() {
  $('pCliente').innerHTML = '<option value="">Consumidor Final</option>' +
    db.clientes.map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('');
}
function renderItemSelect() {
  $('itemSelect').innerHTML = db.items.map(i => `<option value="${i.id}">${esc(i.codigo)} — ${esc(i.desc)} (${money(i.precio)})</option>`).join('') || '<option value="">(cargá productos primero)</option>';
}

function renderPresList() {
  $('presList').innerHTML = db.presupuestos.slice().reverse().map(p => {
    const c = db.clientes.find(x => x.id === p.clienteId);
    return `<div class="card">
      <div class="info"><b>${esc(p.numero)} — ${esc(c ? c.nombre : 'Consumidor Final')}</b>
      <small>${esc(p.tipo || 'PRESUPUESTO')}${p.confirmado ? ' · ✓ CONFIRMADO' : ''} · ${esc(p.fecha)} · ${money(p.items.reduce((s, i) => s + i.cant * i.precio, 0))}</small></div>
      <div class="actions">
        <button class="btn btn-small btn-primary" onclick="openPres('${p.id}')">Abrir</button>
        <button class="btn btn-small btn-danger" onclick="delPres('${p.id}')">Eliminar</button>
      </div>
    </div>`;
  }).join('') || '<p style="color:#888">Sin presupuestos todavía.</p>';
}
window.delPres = id => {
  if (!confirm('¿Eliminar presupuesto?')) return;
  db.presupuestos = db.presupuestos.filter(p => p.id !== id); save(); renderPresList();
};

$('nuevoPresBtn').onclick = () => {
  current = {
    id: null,
    numero: 'P-' + String(db.settings.nextNum).padStart(8, '0'),
    fecha: new Date().toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'medium' }),
    clienteId: '', validezDias: 7, notas: 'Precios sujetos a modificación', items: [],
    tipo: 'PRESUPUESTO', meses: 12, clausulas: '', confirmado: false, fechaConfirmado: '',
    firmaEmisor: '', firmaCliente: ''
  };
  openEditor('Nuevo presupuesto');
};
window.openPres = id => {
  const p = db.presupuestos.find(x => x.id === id); if (!p) return;
  current = JSON.parse(JSON.stringify(p));
  openEditor('Presupuesto ' + p.numero);
};

function openEditor(title) {
  $('editorTitle').textContent = title;
  $('pTipo').value = current.tipo || 'PRESUPUESTO';
  $('pMeses').value = current.meses || 12;
  $('pClausulas').value = current.clausulas || '';
  $('pConfirmado').checked = !!current.confirmado;
  $('contratoFields').classList.toggle('hidden', $('pTipo').value !== 'CONTRATO');
  $('pCliente').value = current.clienteId || '';
  $('pValidez').value = current.validezDias;
  $('pNotas').value = current.notas;
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  document.querySelectorAll('.nav-tab').forEach(x => x.classList.remove('active'));
  $('view-editor').classList.remove('hidden');
  renderEditorItems(); renderDoc();
  setTimeout(initSigPads, 50);
}
$('volverBtn').onclick = () => { document.querySelector('[data-view=presupuestos]').click(); renderPresList(); };

['pCliente', 'pValidez', 'pNotas', 'pMeses', 'pClausulas'].forEach(id => $(id).oninput = () => {
  current.clienteId = $('pCliente').value;
  current.validezDias = parseInt($('pValidez').value) || 7;
  current.notas = $('pNotas').value;
  current.meses = parseInt($('pMeses').value) || 0;
  current.clausulas = $('pClausulas').value;
  renderDoc();
});
$('pTipo').onchange = () => {
  current.tipo = $('pTipo').value;
  $('contratoFields').classList.toggle('hidden', current.tipo !== 'CONTRATO');
  renderDoc();
};
$('pConfirmado').onchange = () => {
  current.confirmado = $('pConfirmado').checked;
  current.fechaConfirmado = current.confirmado ? new Date().toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '';
  renderDoc();
};

/* ---------- signature pads ---------- */
const sigData = {};
function initSigPads() {
  [['sigEmisor', 'firmaEmisor'], ['sigCliente', 'firmaCliente']].forEach(([padId, key]) => {
    const cv = $(padId);
    if (!cv) return;
    const W = cv.offsetWidth || 300, H = 90;
    if (cv.width !== W * 2) { cv.width = W * 2; cv.height = H * 2; }
    const ctx = cv.getContext('2d');
    ctx.scale(2, 2);
    ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = '#0f172a';
    if (current[key]) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, W, H); img.src = current[key]; }
    sigData[padId] = { ctx, key, drawing: false };
    if (cv._sigInit) return;
    cv._sigInit = true;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); sigData[padId].drawing = true; const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); });
    cv.addEventListener('pointermove', e => { if (!sigData[padId].drawing) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); });
    cv.addEventListener('pointerup', () => { sigData[padId].drawing = false; current[key] = cv.toDataURL('image/png'); renderDoc(); });
  });
  const s = db.settings;
  const c = db.clientes.find(x => x.id === current.clienteId);
  $('sigEmisorName').textContent = s.bizName || 'Emisor';
  $('sigClienteName').textContent = c ? c.nombre : 'Cliente';
}
window.clearSig = padId => {
  const cv = $(padId), d = sigData[padId];
  if (d) { d.ctx.clearRect(0, 0, cv.width, cv.height); current[d.key] = ''; renderDoc(); }
};
$('addItemBtn').onclick = () => {
  const it = db.items.find(i => i.id === $('itemSelect').value); if (!it) return;
  const cant = parseInt($('itemCant').value) || 1;
  const ex = current.items.find(x => x.codigo === it.codigo);
  if (ex) ex.cant += cant; else current.items.push({ codigo: it.codigo, desc: it.desc, cant, precio: it.precio });
  renderEditorItems(); renderDoc();
};
function renderEditorItems() {
  $('editorItems').innerHTML = current.items.map((i, idx) => `
    <div class="editor-items-row">
      <span style="flex:1">${esc(i.codigo)} — ${esc(i.desc)}</span>
      <input type="number" min="1" value="${i.cant}" onchange="setCant(${idx},this.value)">
      <span>${money(i.cant * i.precio)}</span>
      <button class="btn btn-small btn-danger" onclick="delLine(${idx})">×</button>
    </div>`).join('');
}
window.setCant = (idx, v) => { current.items[idx].cant = Math.max(1, parseInt(v) || 1); renderEditorItems(); renderDoc(); };
window.delLine = idx => { current.items.splice(idx, 1); renderEditorItems(); renderDoc(); };

/* ---------- document render ---------- */
function docHTML() {
  const s = db.settings;
  const c = db.clientes.find(x => x.id === current.clienteId);
  const total = current.items.reduce((sum, i) => sum + i.cant * i.precio, 0);
  return `<div class="doc" id="docNode">
    <div class="doc-header">
      ${s.logoBiz ? `<img class="doc-logo" src="${s.logoBiz}">` : '<div></div>'}
      <div class="doc-biz"><h1>${esc(s.bizName || 'Mi Negocio')}</h1>
        ${s.bizTel ? `<p>Tel: ${esc(s.bizTel)}</p>` : ''}
        ${s.bizCuit ? `<p>CUIT: ${esc(s.bizCuit)}</p>` : ''}</div>
    </div>
    ${current.confirmado ? `<div class="doc-stamp">CONFIRMADO<br><small style="font-size:10px;letter-spacing:1px">${esc(current.fechaConfirmado)}</small></div>` : ''}
    <hr class="doc-rule">
    <div class="doc-title-bar"><h2>${esc(current.tipo || 'PRESUPUESTO')}</h2><span class="num">N° ${esc(current.numero)} | ${esc(current.fecha)}</span></div>
    <div class="doc-cols">
      <div class="doc-box"><h4>CLIENTE</h4>
        <p><b>${esc(c ? c.nombre : 'Consumidor Final')}</b></p>
        ${c && c.tel ? `<p>Tel: ${esc(c.tel)}</p>` : ''}
        ${c && c.logo ? `<img class="cl-logo" src="${c.logo}">` : ''}</div>
      <div class="doc-box"><h4>CONDICIONES</h4>
        <p>Validez: ${current.validezDias} días</p>
        ${current.tipo === 'CONTRATO' && current.meses ? `<p>Duración: ${current.meses} meses</p>` : ''}
        <p>${esc(current.notas)}</p>
        <p>${current.tipo === 'FACTURA' ? 'Documento no fiscal' : 'Documento no fiscal — no válido como factura'}</p></div>
    </div>
    ${current.tipo === 'CONTRATO' && current.clausulas ? `<div class="doc-clausulas"><h4>CLÁUSULAS DEL CONTRATO</h4><p>${esc(current.clausulas)}</p></div>` : ''}
    <table class="doc-table">
      <tr><th>#</th><th>CÓDIGO</th><th>DESCRIPCIÓN</th><th class="r">CANT.</th><th class="r">P. UNIT.</th><th class="r">SUBTOTAL</th></tr>
      ${current.items.map((i, n) => `<tr><td>${n + 1}</td><td>${esc(i.codigo)}</td><td>${esc(i.desc)}</td><td class="r">${i.cant}</td><td class="r">${money(i.precio)}</td><td class="r">${money(i.cant * i.precio)}</td></tr>`).join('')}
    </table>
    <div class="doc-totals">
      <div class="doc-sub"><span>Subtotal</span><span>${money(total)}</span></div>
      <div class="doc-total"><span>TOTAL</span><span>${money(total)}</span></div>
    </div>
    <div class="doc-signs">
      <div class="doc-sign">
        ${current.firmaEmisor ? `<img src="${current.firmaEmisor}">` : ''}
        <div class="line">FIRMA — ${esc(s.bizName || 'Emisor')}<small>Nombre y aclaración / DNI</small></div>
      </div>
      <div class="doc-sign">
        ${current.firmaCliente ? `<img src="${current.firmaCliente}">` : ''}
        <div class="line">FIRMA — ${esc(c ? c.nombre : 'Cliente')}<small>Nombre y aclaración / DNI — conforme de conformidad</small></div>
      </div>
    </div>
    <div class="doc-footer">
      <span>${esc(s.bizName || 'Mi Negocio')} — ${esc((current.tipo || 'PRESUPUESTO').toLowerCase())} ${esc(current.numero)}</span>
      <span class="aibeng">Powered by ${s.logoAibeng ? `<img src="${s.logoAibeng}">` : 'AIBENG'}</span>
    </div>
  </div>`;
}
function renderDoc() { $('docPreview').innerHTML = docHTML(); fitDoc(); }
function fitDoc() {
  const wrap = $('docPreview'), doc = $('docNode');
  if (!doc) return;
  doc.style.transform = 'none'; doc.style.marginBottom = '0';
  const scale = Math.min(1, wrap.clientWidth / 800);
  if (scale < 1) {
    doc.style.transformOrigin = 'top left';
    doc.style.transform = `scale(${scale})`;
    doc.style.marginBottom = `${-(1 - scale) * doc.offsetHeight}px`;
  }
}
window.addEventListener('resize', fitDoc);

/* ---------- save & export ---------- */
$('guardarBtn').onclick = () => {
  if (!current.items.length) return toast('Agregá al menos un ítem');
  if (current.id) {
    const i = db.presupuestos.findIndex(p => p.id === current.id);
    db.presupuestos[i] = current;
  } else {
    current.id = uid();
    db.presupuestos.push(current);
    db.settings.nextNum++;
  }
  save(); renderPresList(); toast('Presupuesto guardado');
};

async function docCanvas() {
  const node = $('docNode');
  node.style.transform = 'none'; node.style.marginBottom = '0';
  const canvas = await html2canvas(node, { scale: 2, backgroundColor: '#fff' });
  fitDoc();
  return canvas;
}
function fileName(ext) { return `Presupuesto_${current.numero}.${ext}`; }

const Cap = window.Capacitor;
const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
const Plugins = (Cap && Cap.Plugins) || {};

async function canvasToBlob(canvas) {
  return await new Promise(r => canvas.toBlob(r, 'image/png'));
}
function blobToBase64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(',')[1]);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
}
// Guarda el archivo. En Android lo escribe a Documentos (visible) con fallback al
// diálogo de compartir nativo; en PC/navegador usa descarga normal.
async function saveFile(name, base64, mime) {
  if (isNative && Plugins.Filesystem) {
    try {
      const r = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'DOCUMENTS', recursive: true });
      toast('Guardado en Documentos: ' + name);
      return r.uri;
    } catch (e) {
      const r = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
      await Plugins.Share.share({ title: name, url: r.uri, dialogTitle: 'Guardar o compartir' });
      return r.uri;
    }
  }
  const a = document.createElement('a');
  a.href = `data:${mime};base64,${base64}`;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
async function sharePNG() {
  const canvas = await docCanvas();
  const base64 = await blobToBase64(await canvasToBlob(canvas));
  const name = fileName('png');
  if (isNative && Plugins.Filesystem && Plugins.Share) {
    const r = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
    await Plugins.Share.share({
      title: `Presupuesto ${current.numero}`,
      text: `Presupuesto ${current.numero} — ${db.settings.bizName}`,
      url: r.uri,
      dialogTitle: 'Enviar presupuesto'
    });
    return;
  }
  // Web / Electron: intentar Web Share con archivo, si no descargar + wa.me
  try {
    const file = new File([await canvasToBlob(canvas)], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: `Presupuesto ${current.numero}` });
      return;
    }
  } catch (e) {}
  await saveFile(name, base64, 'image/png');
  const c = db.clientes.find(x => x.id === current.clienteId);
  let phone = c && c.tel ? c.tel.replace(/\D/g, '') : '';
  if (phone && !phone.startsWith('54')) phone = '54' + phone;
  const txt = encodeURIComponent(
    `*${db.settings.bizName || 'Presupuesto'}*\n` +
    `Presupuesto N° ${current.numero}\n` +
    current.items.map((i, n) => `${n + 1}. ${i.codigo} ${i.desc} x${i.cant} — ${money(i.cant * i.precio)}`).join('\n') +
    `\n*TOTAL: ${money(current.items.reduce((s, i) => s + i.cant * i.precio, 0))}*`
  );
  window.open(`https://wa.me/${phone}?text=${txt}`, '_blank');
  toast('Imagen descargada — adjuntala en WhatsApp');
}

$('pngBtn').onclick = async () => {
  try {
    const base64 = await blobToBase64(await canvasToBlob(await docCanvas()));
    await saveFile(fileName('png'), base64, 'image/png');
  } catch (e) { toast('Error al generar PNG: ' + e.message); }
};
$('pdfBtn').onclick = async () => {
  try {
    const canvas = await docCanvas();
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const w = 190, h = canvas.height * w / canvas.width;
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, 10, w, Math.min(h, 277));
    const base64 = pdf.output('datauristring').split(',')[1];
    await saveFile(fileName('pdf'), base64, 'application/pdf');
  } catch (e) { toast('Error al generar PDF: ' + e.message); }
};
$('printBtn').onclick = () => window.print();
$('wspBtn').onclick = async () => {
  try { await sharePNG(); } catch (e) { toast('Error al compartir: ' + e.message); }
};
$('mailBtn').onclick = async () => {
  const c = db.clientes.find(x => x.id === current.clienteId);
  if (isNative && Plugins.Filesystem && Plugins.Share) {
    try {
      const base64 = await blobToBase64(await canvasToBlob(await docCanvas()));
      const r = await Plugins.Filesystem.writeFile({ path: fileName('png'), data: base64, directory: 'CACHE' });
      await Plugins.Share.share({
        title: `Presupuesto ${current.numero}`,
        text: `Presupuesto ${current.numero} — ${db.settings.bizName}`,
        url: r.uri,
        dialogTitle: 'Enviar por correo'
      });
    } catch (e) { toast('Error: ' + e.message); }
    return;
  }
  const subject = encodeURIComponent(`Presupuesto ${current.numero} — ${db.settings.bizName}`);
  const body = encodeURIComponent(`Adjunto presupuesto ${current.numero}.\n\n(descargá el PDF/PNG y adjuntalo al correo)`);
  location.href = `mailto:${c && c.email ? c.email : ''}?subject=${subject}&body=${body}`;
};

/* ---------- init ---------- */
function renderAll() {
  renderClientes(); renderItems(); renderClienteSelect(); renderItemSelect(); renderPresList(); renderConfig();
}
