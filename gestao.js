/* Contas do negócio: estoque, dinheiro, clientes e reposição. Aqui não há tela, só cálculo. */
const DIA = 864e5;
const p2 = n => String(n).padStart(2, '0');
const diaDe = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const mesDe = t => diaDe(t).slice(0, 7);
const cent = v => Math.round((v + Number.EPSILON) * 100) / 100;
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dataBr = d => d ? d.slice(8, 10) + '/' + d.slice(5, 7) : '';
const nomeMes = m => { const s = new Date(+m.slice(0, 4), +m.slice(5) - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); return s[0].toUpperCase() + s.slice(1); };
const somaMes = (m, n) => mesDe(new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1));

const PAGAMENTOS = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito' };
const CANAIS = { site: 'Site', whatsapp: 'WhatsApp', instagram: 'Instagram', pessoal: 'Pessoalmente' };
const CAT_DESPESA = ['Estoque', 'Embalagem', 'Transporte', 'Marketing', 'Internet e celular', 'Impostos e taxas', 'Equipamentos', 'Retirada da Tati', 'Outros'];

/* ---------- estoque ---------- */
/** Todas as combinações de opções de um produto: "D, 11 mm". */
function combos(p) { return Object.values(p.op || {}).reduce((l, v) => l.flatMap(a => v.map(o => a ? a + ', ' + o : o)), ['']).filter(Boolean); }
const estoque = (p, op) => p.vs && op ? p.vs[op] || 0 : p.est;
function somarEstoque(p) { if (p.vs) p.est = Object.values(p.vs).reduce((a, b) => a + b, 0); }
/** Toda entrada e saída passa por aqui e fica registrada no histórico. */
function movimentar(id, op, q, tipo, obs = '') {
  const p = produto(id); if (!p || !q) return;
  if (p.vs && op) p.vs[op] = Math.max(0, (p.vs[op] || 0) + q); else if (!p.vs) p.est = Math.max(0, p.est + q);
  somarEstoque(p);
  bd.movs.unshift({ t: Date.now(), id, nome: p.nome, op, q, tipo, obs }); bd.movs.length = Math.min(bd.movs.length, 400);
}

/* ---------- pedidos e dinheiro ---------- */
const valendo = p => p.pagoEm && p.status !== 'cancelado';
const bruto = p => somaItens(p.itens) - (p.desconto || 0);
const custoItens = p => p.itens.reduce((t, i) => t + (i.custo || 0) * i.q, 0);
/** Quanto a entrega custou para a loja. Sem valor informado, considera o frete cobrado. */
const custoFrete = p => p.freteReal ?? (p.entrega === 'retirada' ? 0 : p.freteCheio ?? p.frete);
const taxaPag = p => cent((bruto(p) + p.frete) * (bd.config.taxas[p.pag || 'pix'] || 0) / 100);
const lucroPedido = p => cent(bruto(p) + p.frete - custoItens(p) - custoFrete(p) - taxaPag(p));

/** Resumo entre duas datas (AAAA-MM-DD, as duas incluídas). */
function resumo(ini, fim) {
  const ps = bd.pedidos.filter(p => valendo(p) && diaDe(p.pagoEm) >= ini && diaDe(p.pagoEm) <= fim), s = f => cent(ps.reduce((t, p) => t + f(p), 0));
  // compra de estoque não entra no lucro: ela já aparece como custo quando o produto é vendido
  const desp = cent(bd.despesas.filter(d => !d.estoque && d.venc >= ini && d.venc <= fim).reduce((t, d) => t + d.valor, 0));
  const r = { n: ps.length, pedidos: ps, produtos: s(p => somaItens(p.itens)), desconto: s(p => p.desconto || 0), frete: s(p => p.frete), cmv: s(custoItens), fretePago: s(custoFrete), taxas: s(taxaPag), desp };
  r.total = cent(r.produtos - r.desconto + r.frete);
  r.bruto = cent(r.total - r.cmv - r.fretePago - r.taxas);
  r.lucro = cent(r.bruto - desp);
  r.ticket = r.n ? cent(r.total / r.n) : 0;
  r.margem = r.total ? Math.round(r.lucro / r.total * 100) : 0;
  return r;
}
const limitesMes = m => [m + '-01', m + '-31'];
/** Dinheiro que entrou e saiu de verdade no mês, com a compra de estoque. */
function caixa(m) {
  const l = [], no = t => t && t.slice(0, 7) === m;
  bd.pedidos.filter(valendo).forEach(p => { const d = diaDe(p.pagoEm); if (!no(d)) return; const t = totalPedido(p); l.push({ d, t: p.pagoEm, desc: `Pedido ${p.num}, ${p.nome}`, v: t }); const c = custoFrete(p) + taxaPag(p); if (c) l.push({ d, t: p.pagoEm - 1, desc: `Entrega e taxa do pedido ${p.num}`, v: -cent(c) }); });
  bd.despesas.filter(x => no(x.pagoEm)).forEach(x => l.push({ d: x.pagoEm, t: 0, desc: x.desc, v: -x.valor }));
  l.sort((a, b) => b.d.localeCompare(a.d) || b.t - a.t);
  return { l, entrou: cent(l.filter(x => x.v > 0).reduce((t, x) => t + x.v, 0)), saiu: cent(-l.filter(x => x.v < 0).reduce((t, x) => t + x.v, 0)) };
}
/** Repete as despesas fixas até o mês atual, sem duplicar. */
function gerarFixas() {
  const alvo = mesDe(Date.now()), series = {};
  bd.despesas.filter(d => d.serie).forEach(d => { if (!series[d.serie] || d.venc > series[d.serie].venc) series[d.serie] = d; });
  Object.values(series).forEach(u => {
    if (!u.fixa) return; let m = u.venc.slice(0, 7);
    while (m < alvo) { m = somaMes(m, 1); const ult = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(); bd.despesas.push({ ...u, id: u.serie + '-' + m, venc: m + '-' + p2(Math.min(u.dia, ult)), pagoEm: '' }); }
  });
}

/* ---------- clientes ---------- */
const chaveTel = t => digitos(t).replace(/^55(?=\d{10,11}$)/, '');
function clientes() {
  const m = new Map();
  [...bd.pedidos].sort((a, b) => a.criado - b.criado).forEach(p => {
    const k = chaveTel(p.tel || ''); if (!k) return;
    const c = m.get(k) || { tel: k, n: 0, total: 0, lucro: 0, pedidos: [], datas: [] };
    c.nome = p.nome; if (p.end) { c.end = p.end; c.cep = p.cep; }
    c.pedidos.unshift(p); if (valendo(p)) { c.n++; c.total = cent(c.total + totalPedido(p)); c.lucro = cent(c.lucro + lucroPedido(p)); c.datas.push(p.pagoEm); }
    m.set(k, c);
  });
  return [...m.values()].map(c => {
    const d = c.datas, f = bd.fichas[c.tel] || {}; c.ultima = d.at(-1) || 0;
    c.ciclo = d.length > 1 ? Math.max(5, Math.round((d.at(-1) - d[0]) / DIA / (d.length - 1))) : bd.config.cicloPadrao;
    c.dias = c.ultima ? Math.floor((Date.now() - c.ultima) / DIA) : 0;
    // está na hora de repor quando já passou o intervalo normal de compra dela
    c.repor = !!c.ultima && c.dias >= c.ciclo && c.dias < c.ciclo * 4 && !(f.avisadaEm > c.ultima) && !c.pedidos.some(p => !['entregue', 'cancelado'].includes(p.status));
    c.nota = f.nota || ''; c.vip = !!f.vip; c.avisadaEm = f.avisadaEm || 0; return c;
  });
}

/* ---------- reposição ---------- */
function vendidos(ini, fim) {
  const m = {};
  resumo(ini, fim).pedidos.forEach(p => { const b = somaItens(p.itens) || 1, k = 1 - (p.desconto || 0) / b; p.itens.forEach(i => { const x = m[i.id] = m[i.id] || { id: i.id, nome: i.nome, q: 0, v: 0, l: 0 }; x.q += i.q; x.v = cent(x.v + i.preco * i.q * k); x.l = cent(x.l + (i.preco * k - (i.custo || 0)) * i.q); }); });
  return m;
}
/** O que comprar para 30 dias, pela saída dos últimos 30 dias e pelo estoque mínimo. */
function reposicao() {
  const v = vendidos(diaDe(Date.now() - 29 * DIA), diaDe(Date.now()));
  return bd.produtos.filter(p => !p.oculto).map(p => {
    const mes = v[p.id] ? v[p.id].q : 0, min = p.min || 0, dura = mes ? Math.floor(p.est / (mes / 30)) : null;
    return { p, mes, dura, falta: Math.max(0, Math.ceil(mes + min - p.est)), baixo: p.est <= min || (dura !== null && dura < 10) };
  });
}

/* ---------- cupons ---------- */
/** Confere um cupom e diz quanto ele desconta. */
function cupom(cod, total, frete) {
  const c = [bd.cupomLido, ...bd.cupons].find(c => c && c.cod === String(cod || '').trim().toUpperCase());
  if (!c || !c.ativo) return { erro: 'Cupom não encontrado.' };
  if (c.ate && diaDe(Date.now()) > c.ate) return { erro: 'Esse cupom venceu.' };
  if (c.max && c.usos >= c.max) return { erro: 'Esse cupom já foi todo usado.' };
  if (total < (c.min || 0)) return { erro: `Vale para compras a partir de ${real(c.min)}.` };
  if (c.tipo === 'frete') return { c, desc: 0, frete: 0, texto: 'Frete grátis' };
  const d = cent(Math.min(total, c.tipo === 'pct' ? total * c.valor / 100 : c.valor));
  return { c, desc: d, frete, texto: '-' + real(d) };
}

/* ---------- mensagens ---------- */
const MSGS = {
  novo: ['Pedido recebido', 'Oi {nome}! Recebi seu pedido {pedido}, total {total}. Assim que o Pix cair, já separo para você.'],
  pago: ['Pix confirmado', 'Pix confirmado, {nome}! Já estou separando seu pedido {pedido}.'],
  separado: ['Pedido pronto', '{nome}, seu pedido {pedido} está pronto e sai em instantes.'],
  caminho: ['Saiu para entrega', 'Seu pedido {pedido} saiu para entrega, {nome}. {rastreio}'],
  entregue: ['Depois da entrega', '{nome}, seu pedido {pedido} chegou certinho? Obrigada por comprar com a gente!'],
  cancelado: ['Pedido cancelado', 'Oi {nome}, seu pedido {pedido} foi cancelado. Qualquer dúvida, me chama aqui.'],
  cobrar: ['Lembrar do Pix', 'Oi {nome}! Seu pedido {pedido} está reservado, falta só o Pix de {total}. Quer que eu mande a chave de novo?'],
  repor: ['Hora de repor', 'Oi {nome}! Já faz {dias} dias da sua última compra. Quer que eu separe {itens} de novo? {loja}']
};
function mensagem(k, p, extra = {}) {
  const v = { nome: (p.nome || '').split(' ')[0], pedido: p.num || '', total: p.itens ? real(totalPedido(p)) : '', itens: p.itens ? p.itens.map(i => i.nome + (i.op ? ' (' + i.op + ')' : '')).join(', ') : '', rastreio: p.rastreio ? 'Acompanhe aqui: ' + p.rastreio : '', loja: bd.config.site || '', ...extra };
  return (bd.config.msgs[k] || MSGS[k][1]).replace(/\{(\w+)\}/g, (t, n) => v[n] ?? t).replace(/ +$/, '');
}

/* ---------- horário de funcionamento ---------- */
const SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
/** Dia da semana em São Paulo (0 = domingo). */
const diaSemana = () => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(new Date()));
/** Diz se a expressa está aberta e, se não, quando abre de novo. */
function funcionamento(agora = agoraSp()) {
  const d = bd.config.dias, h0 = diaSemana(), a = d[h0];
  if (a.on && agora >= minutos(a.abre) && agora < minutos(a.fecha)) return { aberto: true };
  for (let i = 0; i < 8; i++) { const n = (h0 + i) % 7, x = d[n]; if (x.on && (i || agora < minutos(x.abre))) return { aberto: false, volta: (i === 0 ? 'hoje' : i === 1 ? 'amanhã' : SEMANA[n].toLowerCase()) + ' às ' + x.abre }; }
  return { aberto: false, volta: '' };
}
/** Quando o prazo da expressa começa a contar: no pagamento ou, com a loja fechada, na próxima abertura.
    São Paulo fica sempre em UTC-3. */
function inicioPrazo(t) {
  const s = new Date(t - 3 * 36e5);
  for (let i = 0; i < 8; i++) { const zero = Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate() + i, 3), x = bd.config.dias[(s.getUTCDay() + i) % 7]; if (x.on && t < zero + minutos(x.fecha) * 6e4) return Math.max(t, zero + minutos(x.abre) * 6e4); }
  return t;
}
const chegaEm = p => inicioPrazo(p.pagoEm) + p.prazo * 6e4;
