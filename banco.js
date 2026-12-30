/* Ligação com o banco. A cliente usa só quatro funções públicas, por uma chamada simples;
   a biblioteca de login (supabase.js) carrega apenas no painel. */
const LIGADA = !!(window.BANCO && BANCO.url), MINHAS = ['sacola', 'cliente', 'meus', 'cep', 'cupom', 'cupomLido', 'envio'];
const DO_PAINEL = ['config', 'produtos', 'zonas', 'pedidos', 'despesas', 'cupons', 'movs', 'fichas', 'fornecedores'];
const CHAVE_CLIENTE = 'tatiane_by_lash_cliente', CHAVE_VITRINE = 'tatiane_by_lash_vitrine';
let sb = null, sessao = null, dona = false, base = null, fila = Promise.resolve(), pendente = 0, somLigado = false, audio = null;
const logada = () => !!sessao && dona;

const lerLocal = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const porLocal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem memória: segue sem guardar */ } };

/** Chama uma função do banco. Os avisos do banco já vêm em português. */
async function chamar(nome, dados = {}, token) {
  let r; try { r = await fetch(`${BANCO.url}/rest/v1/rpc/${nome}`, { method: 'POST', headers: { apikey: BANCO.chave, 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : BANCO.chave.startsWith('ey') ? { authorization: 'Bearer ' + BANCO.chave } : {}) }, body: JSON.stringify(dados) }); }
  catch (e) { throw new Error('Sem conexão. Confira a internet e tente de novo.'); }
  const t = await r.text(), j = t ? JSON.parse(t) : null;
  if (!r.ok) throw Object.assign(new Error(/^P0|^42501$/.test((j || {}).code) && !/permission denied/.test(j.message) ? j.message : 'Algo deu errado. Tente de novo em instantes.'), { codigo: (j || {}).code });
  return j;
}
/** No painel: mesma chamada, com o login (renovado sozinho pela biblioteca). */
async function chamarDona(nome, dados) { const { data } = await sb.auth.getSession(); if (!data.session) { sessao = null; throw new Error('Seu login venceu. Entre de novo.'); } return chamar(nome, dados, data.session.access_token); }

/* Opções vão ao banco como lista [["Curvatura", [...]], ["Tamanho", [...]]]: o banco reordena as chaves
   de um objeto, e a ordem faz parte do nome da combinação ("D, 11 mm"). */
const paraBanco = l => l.map(p => ({ ...p, op: p.op ? Object.entries(p.op) : null }));
const doBanco = l => l.map(p => { const x = { ...p }; if (p.op) x.op = Object.fromEntries(p.op); else delete x.op; return x; });

/* ---------- vitrine ---------- */
async function ligar() {
  bd = { v: 5, config: structuredClone(CONFIG), produtos: [], zonas: [], pedidos: [], despesas: [], cupons: [], movs: [], fichas: {}, fornecedores: [], sacola: [], cliente: {}, meus: [], cep: '', cupom: '', cupomLido: null, envio: null };
  const m = lerLocal(CHAVE_CLIENTE); if (m) MINHAS.forEach(k => { if (m[k] !== undefined) bd[k] = m[k]; });
  if (location.hash === '#painel' || lerLocal('tatiane_by_lash_dona')) await abrirSessao().catch(() => 0);
  if (logada() && location.hash === '#painel') { try { await recarregar(); return; } catch (e) { sessao = null; } }
  if (location.hash === '#painel') return; // tela de login: não precisa da vitrine
  const v = lerLocal(CHAVE_VITRINE); if (v) aplicarVitrine(v); // mostra na hora a última vitrine e atualiza em seguida
  const nova = atualizarVitrine().then(mudou => { if (v && mudou && $('.abre') && !$('#folha').open && !busca) verLoja(); }, () => { if (!v) avisar('Sem conexão. Puxe a página para atualizar.'); });
  if (!v) await nova;
}
function aplicarVitrine(v) { bd.config = { ...CONFIG, ...v.config }; bd.zonas = v.zonas; bd.produtos = doBanco(v.produtos); bd.zonas.forEach(calcular); }
async function atualizarVitrine() {
  if (logada() && base) { await recarregar(); return true; }
  const v = await chamar('vitrine'), antes = JSON.stringify(lerLocal(CHAVE_VITRINE)); aplicarVitrine(v); porLocal(CHAVE_VITRINE, v); return antes !== JSON.stringify(v);
}

/* ---------- login ---------- */
function carregarScript(src) { return new Promise((ok, nao) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = nao; document.head.append(s); }); }
async function abrirSessao() {
  if (!sb) { await carregarScript('supabase.js'); sb = supabase.createClient(BANCO.url, BANCO.chave); }
  const { data } = await sb.auth.getSession(); sessao = data.session; dona = false;
  if (sessao) { const { data: d } = await sb.from('config').select('id'); dona = !!(d && d.length); if (dona) porLocal('tatiane_by_lash_dona', 1); }
}
function entrar(erro = '') {
  $('#app').innerHTML = `<header class="topo adm"><span class="nome">${marca()}</span></header>
  <main class="entrar"><h1>Painel da loja</h1>${window.dicaIphone ? dicaIphone() : ''}<section class="cx"><form id="fentrar"><label for="eemail">E-mail<input id="eemail" type="email" autocomplete="username" required></label><label for="esenha">Senha<input id="esenha" type="password" autocomplete="current-password" required></label><p class="erro" role="alert">${h(erro)}</p><button class="forte">Entrar</button></form></section></main>`;
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fentrar') return; e.preventDefault();
  const b = e.target.querySelector('button'), er = e.target.querySelector('.erro'); b.disabled = true; er.textContent = '';
  try {
    if (!sb) await abrirSessao();
    const { error } = await sb.auth.signInWithPassword({ email: $('#eemail').value.trim(), password: $('#esenha').value });
    if (error) throw new Error(error.status === 400 ? 'E-mail ou senha incorretos.' : 'Não consegui entrar agora. Tente de novo.');
    await abrirSessao(); if (!dona) { await sb.auth.signOut(); sessao = null; throw new Error('Esta conta não tem acesso ao painel.'); }
    await recarregar(); if (location.hash === '#painel') verPainel();
  } catch (x) { b.disabled = false; er.textContent = x.message; }
});

/* ---------- painel: ler, gravar e avisar ---------- */
const soPainel = () => Object.fromEntries(DO_PAINEL.map(k => [k, bd[k]]));
let ultimoVisto = 0, canal = null;
async function recarregar() {
  let d, v; do { await fila; v = versao; d = await chamarDona('painel'); } while (v !== versao); // chegou edição no meio: lê de novo depois de gravar
  d.config = { ...CONFIG, ...d.config, taxas: { ...CONFIG.taxas, ...(d.config.taxas || {}) }, msgs: d.config.msgs || {} };
  d.produtos = doBanco(d.produtos); Object.assign(bd, d); bd.zonas.forEach(calcular);
  bd.movs.forEach(m => { m.s = 1; }); base = structuredClone(soPainel()); base.zonas.forEach(z => { delete z.max; delete z.frete; });
  const novo = Math.max(0, ...bd.pedidos.filter(p => p.canal === 'site').map(p => p.num));
  if (ultimoVisto && novo > ultimoVisto) { tocar(); avisar(`Pedido novo: ${novo}`); document.title = `(${abertos().length}) Pedido novo`; }
  ultimoVisto = novo; vigiar();
  const n = bd.despesas.length; gerarFixas(); if (bd.despesas.length > n) guardar();
}
/** Pedido novo entra na hora pelo aviso do banco; a consulta a cada 20 s cobre queda de conexão. */
function vigiar() {
  if (canal) return; let t;
  const olhar = () => { clearTimeout(t); t = setTimeout(() => recarregar().then(redesenhar, () => 0), 300); };
  canal = sb.channel('pedidos').on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, olhar).subscribe();
  setInterval(() => { if (logada() && location.hash === '#painel') olhar(); }, 20000);
}
function redesenhar() {
  const f = document.activeElement; if (location.hash !== '#painel' || $('#folha').open || (f && f.matches('.painel input, .painel textarea, .painel select')) || document.querySelector('[data-certeza]')) return;
  if (['inicio', 'pedidos', 'clientes', 'dinheiro', 'relatorios', 'compras'].includes(aba)) verPainel(true);
}
const tituloPagina = document.title; addEventListener('focus', () => { document.title = tituloPagina; });
/** Duas notas curtas, criadas na hora. O navegador só deixa tocar depois de um toque da pessoa. */
function tocar() {
  if (!somLigado || !audio) return;
  [[0, 880], [.18, 1174.700], [.5, 880], [.68, 1174.700]].forEach(([t, f]) => { const o = audio.createOscillator(), g = audio.createGain(), i = audio.currentTime + t; o.frequency.value = f; g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(.35, i + .02); g.gain.exponentialRampToValueAtTime(.001, i + .3); o.connect(g).connect(audio.destination); o.start(i); o.stop(i + .32); });
}

/** Compara com o que estava no banco e manda só a diferença. */
function diferenca() {
  const d = { apagar: {} }, j = JSON.stringify, limpo = (o, ...s) => { const c = { ...o }; s.forEach(k => delete c[k]); return c; };
  const muda = (k, id, ...s) => { const a = new Map(base[k].map(x => [x[id], j(limpo(x, ...s))])), l = bd[k].filter(x => a.get(x[id]) !== j(limpo(x, ...s))); if (l.length) d[k] = l.map(x => limpo(x, ...s)); const ids = new Set(bd[k].map(x => x[id])), fora = [...a.keys()].filter(x => !ids.has(x)); if (fora.length) d.apagar[k] = fora; };
  muda('produtos', 'id', 'est', 'vs'); muda('zonas', 'de', 'max', 'frete'); muda('despesas', 'id'); muda('cupons', 'cod', 'usos'); muda('fornecedores', 'id');
  const cfg = Object.fromEntries(Object.entries(bd.config).filter(([k, v]) => j(v) !== j(base.config[k]))); if (Object.keys(cfg).length) d.config = cfg;
  const fi = Object.entries(bd.fichas).filter(([t, f]) => j(f) !== j(base.fichas[t])).map(([tel, f]) => ({ ...f, tel })); if (fi.length) d.fichas = fi;
  const ed = p => j([p.pag, p.nota, p.rastreio, p.freteReal]), pa = new Map(base.pedidos.map(p => [p.num, ed(p)])), pe = bd.pedidos.filter(p => pa.get(p.num) !== ed(p)); if (pe.length) d.pedidos = pe.map(p => ({ num: p.num, pag: p.pag, nota: p.nota, rastreio: p.rastreio, freteReal: p.freteReal }));
  const saldo = p => p.vs || { '': p.est }, pb = new Map(base.produtos.map(p => [p.id, saldo(p)])), est = [], ch = [];
  bd.produtos.forEach(p => { const a = pb.get(p.id) || {}, n = saldo(p); new Set([...Object.keys(a), ...Object.keys(n)]).forEach(op => { const q = (n[op] || 0) - (a[op] || 0); if (q) est.push({ id: p.id, op, d: q }); }); if (j(Object.keys(a).sort()) !== j(Object.keys(n).sort())) ch.push({ id: p.id, ops: Object.keys(n) }); });
  if (est.length) d.estoque = est; if (ch.length) d.chaves = ch;
  const mv = bd.movs.filter(m => !m.s); enviados = mv; if (mv.length) d.movs = mv.map(m => ({ ...m }));
  if (!Object.keys(d.apagar).length) delete d.apagar; return Object.keys(d).length ? d : null;
}
/** Foto nova vai para o armazenamento; no cadastro fica só o endereço. */
async function subirFotos(l) {
  for (const p of l) if ((p.foto || '').startsWith('data:')) {
    const b = await (await fetch(p.foto)).blob(), nome = `${p.id}-${Date.now()}.jpg`, { error } = await sb.storage.from('produtos').upload(nome, b, { contentType: 'image/jpeg', cacheControl: '31536000' });
    if (error) throw new Error('A foto não subiu. Tente de novo.');
    const url = sb.storage.from('produtos').getPublicUrl(nome).data.publicUrl, x = produto(p.id); if (x && x.foto === p.foto) x.foto = url; p.foto = url;
  }
}
/** salvar() da loja ligada: memória da cliente no aparelho e, no painel, gravação no banco em fila. */
function guardar() {
  porLocal(CHAVE_CLIENTE, Object.fromEntries(MINHAS.map(k => [k, bd[k]])));
  if (!logada() || !base) return;
  pendente++; versao++; fila = fila.then(async () => {
    try {
      const d = diferenca(); if (!d) return; const mv = enviados; await subirFotos(d.produtos || []); await chamarDona('salvar_painel', { p: { ...d, ...(d.produtos ? { produtos: paraBanco(d.produtos) } : {}) } });
      mv.forEach(m => { m.s = 1; }); marcarBase(d);
    } catch (e) { falhou = e.message; }
  }).then(() => { pendente--; if (falhou && !pendente) { const m = falhou; falhou = ''; return recarregar2(m); } });
}
let falhou = '', versao = 0, enviados = [];
const recarregar2 = m => { setTimeout(() => recarregar().then(() => { fecharFolha(); if (location.hash === '#painel') verPainel(true); avisar('Não salvou. ' + m); }, () => { avisar('Não salvou. ' + m); if (!sessao && location.hash === '#painel') entrar(m); }), 0); };
/** Depois de gravar, o que foi enviado vira a nova base. Edições feitas durante o envio continuam pendentes. */
function marcarBase(d) {
  const por = (k, id) => { (d[k] || []).forEach(x => { const i = base[k].findIndex(y => y[id] === x[id]); if (i < 0) base[k].push(structuredClone(x)); else base[k][i] = { ...structuredClone(x), ...(base[k][i].vs ? { vs: base[k][i].vs } : {}), ...(base[k][i].est !== undefined ? { est: base[k][i].est } : {}), ...(k === 'cupons' ? { usos: base[k][i].usos } : {}) }; }); const f = (d.apagar || {})[k]; if (f) base[k] = base[k].filter(x => !f.includes(x[id])); };
  ['produtos', 'despesas', 'fornecedores'].forEach(k => por(k, 'id')); por('zonas', 'de'); por('cupons', 'cod');
  Object.assign(base.config, structuredClone(d.config || {})); (d.fichas || []).forEach(({ tel, ...f }) => { base.fichas[tel] = f; });
  (d.pedidos || []).forEach(x => Object.assign(base.pedidos.find(p => p.num === x.num) || {}, x));
  (d.estoque || []).forEach(x => { const p = base.produtos.find(p => p.id === x.id), n = produto(x.id); if (!p) return; if (n && n.vs) { p.vs = p.vs || {}; if (x.op) p.vs[x.op] = (p.vs[x.op] || 0) + x.d; } else { delete p.vs; if (!x.op) p.est = (p.est || 0) + x.d; } });
  (d.chaves || []).forEach(x => { const p = base.produtos.find(p => p.id === x.id); if (!p) return; if (x.ops[0] === '') { delete p.vs; p.est ??= 0; } else { p.vs = p.vs || {}; x.ops.forEach(o => { p.vs[o] ??= 0; }); Object.keys(p.vs).forEach(o => { if (!x.ops.includes(o)) delete p.vs[o]; }); } });
}
async function mudar(p, para) {
  try { await fila; await chamarDona('mudar_pedido', { p_num: p.num, p_de: p.status, p_para: para }); await recarregar(); verPainel(true); if (para === 'cancelado') fecharFolha(); else if ($('#folha').open) verPedido(p.num); avisar(para === 'cancelado' ? 'Pedido cancelado. Os itens voltaram para o estoque.' : `Pedido ${p.num}: ${etapa(pedido(p.num)).toLowerCase()}.`); }
  catch (e) { await recarregar().catch(() => 0); verPainel(true); if ($('#folha').open) verPedido(p.num); avisar(e.message); }
}
async function venderNoBanco(v) { await fila; const n = await chamarDona('criar_venda', { p: v }); await recarregar(); fecharFolha(); verPainel(true); avisar(`Venda ${n} registrada.`); }

/* ---------- trazer dados do painel antigo ---------- */
const copiaAntiga = () => { const s = lerLocal('tatiane_by_lash_loja_v2'); return s && Array.isArray(s.produtos) ? s : null; };
let aImportar = null;
function pedirImportar(s) {
  s = structuredClone(s); prepararProdutos(s.produtos); s.config = Object.fromEntries(Object.entries(s.config).filter(([k, v]) => k in CONFIG && v != null)); aImportar = s; const reais = s.pedidos.filter(p => !p.exemplo).length;
  abrirFolha(`<button class="fecha" data-a="fechar" aria-label="Fechar">${ic('x')}</button><h2>Trazer esta cópia?</h2><p>${s.produtos.length} produtos e ${reais} ${reais === 1 ? 'pedido' : 'pedidos'}. Vendas e contas de exemplo ficam de fora.</p><p>Preços, custos, estoque e configurações passam a valer como na cópia, para todas as clientes. Os pedidos que já estão no banco continuam.</p><button class="forte" data-a="importar">Trazer dados</button><button class="claro" data-a="fechar">Agora não</button>`, 'lado');
}
Object.assign(window, { ACOES_BANCO: {
  trazer: () => pedirImportar(copiaAntiga()),
  importar: async (_, b) => { b.disabled = true; b.textContent = 'Trazendo dados'; try { const s = structuredClone(aImportar); s.produtos.forEach(p => { p.custo ??= 0; }); await subirFotos(s.produtos); const r = await chamarDona('importar', { p: { ...s, produtos: paraBanco(s.produtos) } }); await recarregar(); fecharFolha(); verPainel(); avisar(`${r.produtos} produtos e ${r.pedidos} pedidos no banco.`); } catch (e) { b.disabled = false; b.textContent = 'Tentar de novo'; avisar(e.message); } },
  som: () => { somLigado = !somLigado; if (somLigado) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); tocar(); } verPainel(true); avisar(somLigado ? 'Som ligado. Deixe esta página aberta para ouvir os pedidos.' : 'Som desligado.'); },
  sair: async () => { await fila; if (window.removerAparelho) await removerAparelho().catch(() => 0); await sb.auth.signOut(); try { localStorage.removeItem('tatiane_by_lash_dona'); } catch (e) { /* sem memória */ } location.reload(); }
} });
