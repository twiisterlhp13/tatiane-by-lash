/* Painel da loja. Cada função t... monta uma tela; as contas ficam em gestao.js. */
let aba = 'inicio', fStatus = 'abertos', bPed = '', bProd = '', fProd = 'todos', bCli = '', fCli = 'todos', mes = '', fDin = 'resumo', periodo = '30', novaFoto = '', linhas = [], rasc = {};
Object.assign(IC, {
  casa: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', lista: 'M5 4h14v17l-3-2-2 2-2-2-2 2-2-2-3 2zM9 9h6M9 13h6', dinheiro: 'M3 6h18v12H3zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 9v0M18 15v0', grade: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  gente: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500', grafico: 'M4 20V10M10 20V4M16 20v-8M22 20H2', etiqueta: 'M3 12V4h8l10 10-8 8zM7.500 8v0', carrinho: 'M3 4h3l2.500 11h10L21 7H7M9 20v0M18 20v0', conta: 'M5 3h14v18H5zM8 7h8v3H8zM8.500 14v0M12 14v0M15.500 14v0M8.500 17.500v0M12 17.500v0M15.500 17.500v0',
  ajuste: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', balao: 'M4 5h16v11H9l-5 4z', alerta: 'M12 4 2.500 20h19zM12 10v5M12 17.500v0', copia: 'M8 8h12v12H8zM16 8V4H4v12h4', impre: 'M7 8V3h10v5M5 8h14v8H5zM7 13h10v8H7z', baixa: 'M12 3v12M7 11l5 5 5-5M4 21h16'
});
const MENU = [
  ['inicio', 'Início', 'casa', 'Dia a dia'], ['pedidos', 'Pedidos', 'lista', 'Dia a dia'], ['clientes', 'Clientes', 'gente', 'Dia a dia'],
  ['dinheiro', 'Financeiro', 'dinheiro', 'Dinheiro'], ['relatorios', 'Relatórios', 'grafico', 'Dinheiro'], ['preco', 'Calcular preço', 'conta', 'Dinheiro'],
  ['produtos', 'Produtos', 'caixa', 'Loja'], ['compras', 'Estoque e compras', 'carrinho', 'Loja'], ['cupons', 'Cupons', 'etiqueta', 'Loja'],
  ['entrega', 'Entrega', 'raio', 'Ajustes'], ['mensagens', 'Mensagens', 'balao', 'Ajustes'], ['loja', 'Dados da loja', 'ajuste', 'Ajustes']
];
const TELAS = { inicio: tInicio, pedidos: tPedidos, clientes: tClientes, dinheiro: tDinheiro, relatorios: tRelatorios, preco: tPreco, produtos: tProdutos, compras: tCompras, cupons: tCupons, entrega: tEntrega, mensagens: tMensagens, loja: tLoja, mais: tMais };
const abertos = () => bd.pedidos.filter(p => !['entregue', 'cancelado'].includes(p.status));
const temExemplo = () => bd.pedidos.some(p => p.exemplo) || bd.despesas.some(d => d.exemplo);

function verPainel(manter) {
  if (LIGADA && !logada()) return entrar();
  if (!mes) mes = mesDe(Date.now());
  if (LIGADA && window.painelPronto) painelPronto();
  const y = scrollY, foco = document.activeElement && document.activeElement.id, pos = foco && document.activeElement.selectionStart;
  const nota = temExemplo() && ['inicio', 'pedidos', 'clientes', 'dinheiro', 'relatorios'].includes(aba);
  const item = ([k, n, i]) => `<button data-a="aba" data-id="${k}" ${aba === k ? 'aria-current="page"' : ''}>${ic(i)}<span>${n}</span>${k === 'pedidos' && abertos().length ? `<b>${abertos().length}</b>` : ''}</button>`;
  $('#app').innerHTML = `<header class="topo adm">${LIGADA ? `<span class="nome">${marca()}</span>` : `<a class="nome" href="#inicio" aria-label="Ver a loja">${marca()}</a>`}${LIGADA ? `<button class="ver" data-a="som" aria-pressed="${somLigado}">${somLigado ? 'Som ligado' : 'Ligar som'}</button>` : ''}${LIGADA ? `<a class="ver" href="${h(bd.config.site)}" target="_blank" rel="noopener">Ver a loja</a>` : '<a class="ver" href="#inicio">Ver a loja</a>'}</header>
  <div class="corpo"><nav class="lateral" aria-label="Painel"><button class="forte" data-a="venda">${ic('mais')}Nova venda</button>${['Dia a dia', 'Dinheiro', 'Loja', 'Ajustes'].map(g => `<p>${g}</p>${MENU.filter(m => m[3] === g).map(item).join('')}`).join('')}</nav>
  <main class="painel">${nota ? `<div class="aviso-ex"><span>Vendas, clientes e contas de exemplo, para você ver o painel funcionando.</span><button data-a="limpar">Começar do zero</button></div>` : ''}${TELAS[aba]()}</main></div>
  <nav class="rodape" aria-label="Atalhos">${[MENU[0], MENU[1]].map(item).join('')}<button class="mais" data-a="venda" aria-label="Nova venda">${ic('mais')}</button>${item(MENU[3])}<button data-a="aba" data-id="mais" ${!['inicio', 'pedidos', 'dinheiro'].includes(aba) ? 'aria-current="page"' : ''}>${ic('grade')}<span>Mais</span></button></nav>`;
  if (manter) scrollTo({ top: y, behavior: 'instant' });
  if (manter && foco) { const e = document.getElementById(foco); if (e) { e.focus({ preventScroll: true }); try { if (pos != null) e.setSelectionRange(pos, pos); } catch (x) { /* campo sem cursor */ } } }
}
const cabeca = (t, b = '') => `<div class="tit"><h1>${t}</h1>${b}</div>`;
const vazio = t => `<p class="vazio">${t}</p>`;
const chips = (acao, l, at) => `<div class="filtros">${l.map(([k, n]) => `<button data-a="${acao}" data-id="${k}" aria-pressed="${at === k}">${n}</button>`).join('')}</div>`;
const num = (t, v, x = '', c = '') => `<div class="num ${c}"><span>${t}</span><b>${v}</b>${x ? `<small>${x}</small>` : ''}</div>`;
const pct = (a, b) => b > 0 ? `${a >= b ? '+' : ''}${Math.round((a / b - 1) * 100)}%` : '';
const campo = (id, r, v = '', at = '') => `<label for="${id}">${r}<input id="${id}" value="${h(v)}" ${at}></label>`;
const din = v => v === '' || v == null ? '' : (Number.isInteger(+v) ? String(v) : (+v).toFixed(2)).replace('.', ',');
const sel = (id, r, op, v) => `<label for="${id}">${r}<select id="${id}">${op.map(([k, n]) => `<option value="${h(k)}" ${String(k) === String(v) ? 'selected' : ''}>${h(n)}</option>`).join('')}</select></label>`;
const folha = (t, c) => abrirFolha(`<button class="fecha" data-a="fechar" aria-label="Fechar">${ic('x')}</button><h2>${t}</h2>${c}`, 'lado');
const marcaCx = (id, r, on) => `<label class="chk" for="${id}"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}>${r}</label>`;
/** Barras simples, com o valor de cada uma ao tocar. */
function barras(l, fmt = real, titulo = '') {
  const m = Math.max(1, ...l.map(x => x.v)), i = l.findLastIndex(x => x.v > 0);
  return `<figure class="graf" role="img" aria-label="${h(titulo)}: ${h(l.map(x => x.n + ' ' + fmt(x.v)).join(', '))}"><figcaption data-padrao="${h(titulo)}">${h(titulo)}</figcaption><div>${l.map((x, k) => `<button type="button" data-a="barra" data-id="${h(x.n + ': ' + fmt(x.v))}" tabindex="-1" class="${k === i ? 'ult' : ''}"><i style="height:${Math.max(x.v > 0 ? 3 : 1, x.v / m * 100)}%"></i><span>${h(x.r ?? x.n)}</span></button>`).join('')}</div></figure>`;
}
/** Lista com barra proporcional: ranking de produtos, regiões, horários. */
const ranking = (l, fmt = real) => { const m = Math.max(1, ...l.map(x => x.v)); return l.length ? `<ul class="rank">${l.map(x => `<li><span>${h(x.n)}${x.x ? `<small>${h(x.x)}</small>` : ''}</span><b>${fmt(x.v)}</b><i style="width:${Math.max(1, x.v / m * 100)}%"></i></li>`).join('')}</ul>` : vazio('Sem vendas no período.'); };

/* ================= início ================= */
function tInicio() {
  const hj = diaDe(Date.now()), on = diaDe(Date.now() - DIA), r = resumo(hj, hj), o = resumo(on, on), m = resumo(...limitesMes(mesDe(Date.now()))), meta = bd.config.meta || 0;
  const a = abertos(), rep = reposicao().filter(x => x.baixo), cl = clientes().filter(c => c.repor), pg = bd.despesas.filter(d => !d.pagoEm && d.venc <= diaDe(Date.now() + 5 * DIA)).sort((x, y) => x.venc.localeCompare(y.venc));
  const av = [];
  a.filter(p => p.status === 'pago').forEach(p => av.push(['raio', `Separar o pedido ${p.num}`, `${p.nome}${prazoTxt(p) ? ', ' + prazoTxt(p) : ''}`, 'ped', p.num, prazoMin(p) < 15]));
  a.filter(p => p.status === 'separado').forEach(p => av.push(['caixa', `${p.entrega === 'retirada' ? 'Entregar' : 'Enviar'} o pedido ${p.num}`, `${p.nome}${prazoTxt(p) ? ', ' + prazoTxt(p) : ''}`, 'ped', p.num, prazoMin(p) < 15]));
  a.filter(p => p.status === 'novo').forEach(p => av.push(['dinheiro', `Conferir o Pix do pedido ${p.num}`, `${p.nome}, ${real(totalPedido(p))}`, 'ped', p.num]));
  pg.forEach(d => av.push(['alerta', `${d.venc < hj ? 'Conta vencida' : d.venc === hj ? 'Conta vence hoje' : 'Conta vence em ' + dataBr(d.venc)}: ${d.desc}`, real(d.valor), 'desp', d.id, d.venc <= hj]));
  if (rep.length) av.push(['carrinho', `${rep.length} ${rep.length === 1 ? 'produto acabando' : 'produtos acabando'}`, rep.slice(0, 3).map(x => x.p.nome).join(', '), 'aba', 'compras']);
  if (cl.length) av.push(['gente', `${cl.length} ${cl.length === 1 ? 'cliente na hora de repor' : 'clientes na hora de repor'}`, cl.slice(0, 3).map(c => c.nome.split(' ')[0]).join(', '), 'clirepor', '']);
  const dias = [...Array(14)].map((_, i) => { const d = diaDe(Date.now() - (13 - i) * DIA); return { n: dataBr(d), r: d.slice(8), v: resumo(d, d).total }; });
  const fim = new Date(+hj.slice(0, 4), +hj.slice(5, 7), 0).getDate(), falta = Math.max(0, meta - m.total), rest = fim - +hj.slice(8) + 1;
  return cabeca(bd.config.pausada ? 'Loja em pausa' : 'Hoje', `<button class="claro peq" data-a="pausar">${bd.config.pausada ? 'Reabrir a loja' : 'Pausar a loja'}</button>`) + (window.cartaoAvisos ? cartaoAvisos() : '') + `
  <div class="nums">${num('Vendido hoje', real(r.total), o.total ? `Ontem: ${real(o.total)}` : `${r.n} ${r.n === 1 ? 'pedido' : 'pedidos'}`, 'g')}${num('Lucro das vendas', real(r.bruto), 'Antes das despesas fixas')}${num('Em aberto', a.length, `Expressas: ${a.filter(p => p.entrega === 'expressa').length}`)}</div>
  <section class="cx"><h2>O que fazer agora</h2>${av.length ? `<ul class="tarefas">${av.map(x => `<li><button data-a="${x[3]}" data-id="${h(x[4])}" class="${x[5] ? 'urg' : ''}">${ic(x[0])}<span><b>${h(x[1])}</b><small>${h(x[2])}</small></span>${ic('vai')}</button></li>`).join('')}</ul>` : vazio('Tudo em dia. Bom momento para postar um produto.')}</section>
  <div class="duo"><section class="cx"><div class="tit2"><h2>Meta do mês</h2><button data-a="meta">Mudar</button></div><p class="gde">${real(m.total)}</p><div class="prog" role="img" aria-label="${meta ? Math.round(m.total / meta * 100) : 0}% da meta"><i style="width:${meta ? Math.min(100, m.total / meta * 100) : 0}%"></i></div><p>${!meta ? 'Defina uma meta para acompanhar.' : falta ? `Faltam ${real(falta)} para ${real(meta)}. Dá ${real(cent(falta / rest))} por dia até o fim do mês.` : `Meta de ${real(meta)} batida!`}</p></section>
  <section class="cx">${barras(dias, real, 'Vendas dos últimos 14 dias')}</section></div>`;
}

/* ================= pedidos ================= */
const PROX = { novo: ['pago', 'Pagamento confirmado'], pago: ['separado', 'Já separei'], separado: ['caminho', 'Entregador saiu'], caminho: ['entregue', 'Foi entregue'] };
const linkPedido = p => bd.config.site.replace(/\/$/, '') + '/#pedido/' + p.codigo;
const etapa = p => p.motivo === 'vencido' ? 'Pagamento venceu' : p.entrega === 'retirada' && p.status === 'separado' ? 'Pronto para retirar' : ETAPAS.find(e => e[0] === p.status)[1];
const proximo = p => p.entrega === 'retirada' && p.status === 'separado' ? ['entregue', 'Cliente retirou'] : PROX[p.status];
const prazoMin = p => p.entrega === 'expressa' && p.pagoEm && ['pago', 'separado', 'caminho'].includes(p.status) ? Math.round((chegaEm(p) - Date.now()) / 6e4) : 999;
const prazoTxt = p => { const r = prazoMin(p); return r === 999 ? '' : r > 180 ? 'entregar até ' + quando(chegaEm(p)).replace(',', '') : r >= 0 ? `restam ${r} min` : `atrasado ${-r} min`; };
const relo = p => prazoTxt(p) ? `<span class="relo ${prazoMin(p) < 15 ? 'aperta' : ''}">${ic('raio')}${prazoTxt(p)[0].toUpperCase() + prazoTxt(p).slice(1)}</span>` : '';
const pedido = n => bd.pedidos.find(p => p.num === +n);
const quando = t => { const d = diaDe(t), hh = new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return (d === diaDe(Date.now()) ? 'Hoje' : d === diaDe(Date.now() - DIA) ? 'Ontem' : dataBr(d)) + ', ' + hh; };
const semAcento = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function listaPedidos() {
  const b = semAcento(bPed.trim());
  let l = bd.pedidos.filter(p => b ? semAcento([p.num, p.nome, p.tel, p.end, ...p.itens.map(i => i.nome)].join(' ')).includes(b) : fStatus === 'abertos' ? !['entregue', 'cancelado'].includes(p.status) : fStatus === 'todos' || p.status === fStatus);
  const peso = p => prazoMin(p) !== 999 ? prazoMin(p) : p.status === 'novo' ? 5e3 : 4e3;
  l = fStatus === 'abertos' && !b ? l.sort((x, y) => peso(x) - peso(y) || x.criado - y.criado) : l.sort((x, y) => y.criado - x.criado);
  return `<div class="pedidos">${l.slice(0, 60).map(cartaoPedido).join('') || vazio(b ? 'Nenhum pedido encontrado.' : 'Nenhum pedido aqui.')}</div>${l.length > 60 ? `<p class="nota">Mostrando os 60 mais recentes. Use a busca para achar os outros.</p>` : ''}`;
}
function tPedidos() {
  const c = s => bd.pedidos.filter(p => p.status === s).length;
  return cabeca('Pedidos', `<button class="claro peq" data-a="venda">Nova venda</button>`) + `<label class="busca clara">${ic('busca')}<input id="bped" type="search" placeholder="Número, cliente, telefone ou produto" aria-label="Buscar pedido" value="${h(bPed)}"></label>
  ${chips('fstatus', [['abertos', `Em aberto (${abertos().length})`], ['novo', `Aguardando Pix (${c('novo')})`], ['pago', `Separar (${c('pago')})`], ['separado', `Enviar (${c('separado')})`], ['caminho', `A caminho (${c('caminho')})`], ['entregue', 'Entregues'], ['cancelado', 'Cancelados'], ['todos', 'Todos']], fStatus)}<div id="lped">${listaPedidos()}</div>`;
}
function cartaoPedido(p) {
  const px = proximo(p);
  return `<article class="ped ${p.entrega} ${p.status}"><button class="l1" data-a="ped" data-id="${p.num}"><b>Pedido ${p.num}</b><span>${etapa(p)}</span></button>${relo(p)}
  <h3>${h(p.nome)}</h3><ul>${p.itens.map(i => `<li>${i.q}x ${h(i.nome)}${i.op ? ` <small>${h(i.op)}</small>` : ''}</li>`).join('')}</ul>
  <p>${nomeEntrega(p)}${p.zona ? ', ' + h(p.zona) : ''} · ${quando(p.criado)}</p><p class="soma"><span>${PAGAMENTOS[p.pag || 'pix']}</span><b>${real(totalPedido(p))}</b></p>
  <div class="dupla">${px ? `<button class="forte" data-a="avancar" data-id="${p.num}">${px[1]}</button>` : ''}<button class="claro" data-a="ped" data-id="${p.num}">Ver tudo</button></div></article>`;
}
function verPedido(n) {
  const p = pedido(n); if (!p) return; const px = proximo(p), d = p.desconto || 0, est = p.freteReal == null && p.entrega !== 'retirada';
  folha(`Pedido ${p.num}`, `<p class="sub">${etapa(p)} · ${quando(p.criado)} · ${CANAIS[p.canal] || 'Site'}</p>${relo(p)}
  ${px ? `<button class="forte" data-a="avancar" data-id="${p.num}">${px[1]}</button>` : ''}
  <a class="claro" href="${h(linkZap(p.tel, mensagem(p.status, p)))}" target="_blank" rel="noopener">${ic('balao')}Avisar no WhatsApp</a>
  ${p.status === 'novo' ? `<a class="claro" href="${h(linkZap(p.tel, mensagem('cobrar', p)))}" target="_blank" rel="noopener">Lembrar do Pix</a>` : ''}
  <h3>Cliente</h3><p><b>${h(p.nome)}</b><br>${h(p.tel)}${p.end ? `<br>${h(p.end)}, CEP ${h(p.cep)}` : ''}${p.obs ? `<br>Obs.: ${h(p.obs)}` : ''}</p>
  ${p.end ? `<div class="dupla"><button class="claro" data-a="copiaend" data-id="${p.num}">${ic('copia')}Copiar endereço</button><a class="claro" href="https://m.uber.com/" target="_blank" rel="noopener">Abrir Uber</a></div>` : ''}
  <h3>Itens</h3><ul class="linhas">${p.itens.map(i => `<li><span>${i.q}x ${h(i.nome)}${i.op ? `<small>${h(i.op)}</small>` : ''}</span><b>${real(i.preco * i.q)}</b></li>`).join('')}
  ${d ? `<li><span>Desconto${p.cupom ? ' ' + h(p.cupom) : ''}</span><b>-${real(d)}</b></li>` : ''}<li><span>Frete, ${nomeEntrega(p).toLowerCase()}</span><b>${p.frete ? real(p.frete) : 'Grátis'}</b></li><li class="tt"><span>Total</span><b>${real(totalPedido(p))}</b></li></ul>
  <form id="fpedi" data-id="${p.num}">${sel('xpag', 'Forma de pagamento', Object.entries(PAGAMENTOS), p.pag || 'pix')}
  ${p.entrega !== 'retirada' ? campo('xfr', 'Quanto você pagou na entrega (R$)', din(p.freteReal), 'inputmode="decimal" placeholder="Valor da Uber ou dos Correios"') + campo('xras', 'Link ou código de acompanhamento', p.rastreio || '') : ''}
  <label for="xnota">Anotação só sua<textarea id="xnota" rows="2">${h(p.nota || '')}</textarea></label><p class="erro" role="alert"></p><button class="claro">Salvar alterações</button></form>
  <h3>Resultado deste pedido</h3><ul class="linhas"><li><span>Cliente pagou</span><b>${real(totalPedido(p))}</b></li><li><span>Custo dos produtos</span><b>-${real(custoItens(p))}</b></li>${p.entrega !== 'retirada' ? `<li><span>Entrega${est ? ' (estimada)' : ''}</span><b>-${real(custoFrete(p))}</b></li>` : ''}${taxaPag(p) ? `<li><span>Taxa do pagamento</span><b>-${real(taxaPag(p))}</b></li>` : ''}<li class="tt"><span>Sobra para você</span><b>${real(lucroPedido(p))}</b></li></ul>
  <div class="dupla"><button class="claro" data-a="imprimir" data-id="${p.num}">${ic('impre')}Imprimir etiqueta</button><button class="claro" data-a="recibo" data-id="${p.num}">${ic('copia')}Copiar recibo</button></div>
  ${p.codigo ? `<button class="claro" data-a="linkped" data-id="${p.num}">Copiar link de acompanhamento</button>` : ''}
  ${LIGADA && p.status === 'cancelado' ? `<button class="claro" data-a="reativar" data-id="${p.num}">O pagamento caiu: reativar pedido</button>` : ''}
  ${p.status !== 'cancelado' ? `<button class="fino" data-a="cancelar" data-id="${p.num}">${p.status === 'entregue' ? 'Registrar devolução' : 'Cancelar pedido'}</button>` : ''}`);
}

/* ================= nova venda e entrada de estoque ================= */
/** Bloco para escolher produto, opção e quantidade. Serve para venda e para compra. */
function escolha(compra) {
  const l = bd.produtos.filter(p => compra || !p.oculto).sort((a, b) => a.nome.localeCompare(b.nome)), p = produto(rasc.prod) || l[0]; if (!p) return vazio('Cadastre um produto primeiro.');
  rasc.prod = p.id; const c = combos(p);
  return `<ul class="linhas">${linhas.map((i, n) => `<li><span>${i.q}x ${h(i.nome)}${i.op ? `<small>${h(i.op)}</small>` : ''}</span><b>${real(cent(i.preco * i.q))}</b><button type="button" class="tira" data-a="tiralinha" data-id="${n}" aria-label="Tirar ${h(i.nome)}">${ic('x')}</button></li>`).join('')}</ul>
  <div class="esc">${sel('eprod', 'Produto', l.map(x => [x.id, `${x.nome} (${x.est} em estoque)`]), p.id)}${c.length ? sel('eop', 'Opção', c.map(k => [k, `${k} (${p.vs[k] || 0})`]), rasc.op && c.includes(rasc.op) ? rasc.op : (rasc.op = c.find(k => p.vs[k]) || c[0])) : ''}
  <div class="dupla">${campo('eq', 'Quantidade', '1', 'type="number" min="1" step="1"')}${campo('epr', compra ? 'Custo de cada (R$)' : 'Preço de cada (R$)', din(compra ? p.custo : p.preco), 'inputmode="decimal"')}</div><button type="button" class="claro" data-a="${compra ? 'poecompra' : 'poevenda'}">${ic('mais')}Pôr na lista</button></div>`;
}
const totalLinhas = () => cent(linhas.reduce((t, i) => t + i.preco * i.q, 0));
function resumoVenda() { const d = numero(rasc.vdesc || '0') || 0, f = numero(rasc.vfrete || '0') || 0; return `<p class="soma total"><span>Total</span><b>${real(cent(totalLinhas() - d + f))}</b></p>`; }
function verVenda() {
  const v = rasc;
  folha('Nova venda', `<p class="sub">Para vendas pelo WhatsApp, Instagram ou pessoalmente.</p><div id="esc">${escolha(false)}</div>
  <form id="fvenda">${campo('vnome', 'Nome da cliente', v.vnome, 'list="lcli" autocomplete="off"')}<datalist id="lcli">${clientes().map(c => `<option value="${h(c.nome)}">`).join('')}</datalist>${campo('vtel', 'WhatsApp', v.vtel, 'inputmode="tel"')}
  <div class="dupla">${sel('vcanal', 'De onde veio', Object.entries(CANAIS).filter(c => c[0] !== 'site'), v.vcanal)}${sel('vpag', 'Pagamento', Object.entries(PAGAMENTOS), v.vpag)}</div>
  ${sel('vent', 'Entrega', [['retirada', 'Retirada ou em mãos'], ['expressa', 'Expressa'], ['correio', 'Correios']], v.vent || 'retirada')}<div id="vend" ${(v.vent || 'retirada') === 'retirada' ? 'hidden' : ''}>${campo('vcep', 'CEP', v.vcep, 'inputmode="numeric" maxlength="9"')}${campo('vendr', 'Endereço completo', v.vendr)}</div>
  <div class="dupla">${campo('vfrete', 'Frete cobrado (R$)', v.vfrete, 'inputmode="decimal"')}${campo('vdesc', 'Desconto (R$)', v.vdesc, 'inputmode="decimal"')}</div>
  ${sel('vsit', 'Situação', [['entregue', 'Paga e entregue'], ['pago', 'Paga, falta separar'], ['novo', 'Ainda não pagou']], v.vsit || 'pago')}
  <div id="vtot">${resumoVenda()}</div><p class="erro" role="alert"></p><button class="forte">Registrar venda</button></form>`);
}
function verCompra() {
  folha('Entrada de estoque', `<p class="sub">Registre o que chegou do fornecedor. O estoque sobe e o custo do produto é atualizado pela média.</p><div id="esc">${escolha(true)}</div>
  <form id="fcompra">${campo('cforn', 'Fornecedor', rasc.cforn, 'list="lforn" autocomplete="off"')}<datalist id="lforn">${bd.fornecedores.map(f => `<option value="${h(f.nome)}">`).join('')}</datalist>${campo('cfrete', 'Frete da compra (R$)', rasc.cfrete, 'inputmode="decimal"')}
  ${sel('cpago', 'Pagamento', [['sim', 'Já paguei'], ['nao', 'Vou pagar depois']], rasc.cpago)}${campo('cvenc', 'Data do pagamento', rasc.cvenc || diaDe(Date.now()), 'type="date" required')}
  <div id="vtot"><p class="soma total"><span>Total da compra</span><b>${real(cent(totalLinhas() + (numero(rasc.cfrete || '0') || 0)))}</b></p></div><p class="erro" role="alert"></p><button class="forte">Dar entrada</button></form>`);
}

/* ================= clientes ================= */
function listaClientes() {
  const b = semAcento(bCli.trim());
  const l = clientes().filter(c => (!b || semAcento(c.nome + ' ' + c.tel).includes(b)) && (b || fCli === 'todos' || (fCli === 'repor' ? c.repor : fCli === 'vip' ? c.vip : fCli === 'sumidas' ? c.ultima && c.dias >= c.ciclo * 2 : c.n === 1))).sort((x, y) => fCli === 'repor' ? y.dias / y.ciclo - x.dias / x.ciclo : y.total - x.total);
  return l.length ? `<ul class="clis">${l.map(c => `<li><button data-a="cli" data-id="${c.tel}"><span><b>${h(c.nome)}${c.vip ? ' <em>Especial</em>' : ''}</b><small>${c.n} ${c.n === 1 ? 'compra' : 'compras'} · ${c.ultima ? (c.dias ? `última há ${c.dias} dias` : 'comprou hoje') : 'ainda não pagou'}</small></span><strong>${real(c.total)}</strong></button>${c.repor ? `<a class="claro peq" data-a="avisei" data-id="${c.tel}" href="${h(linkZap(c.tel, mensagem('repor', c.pedidos.find(valendo), { dias: c.dias, total: '' })))}" target="_blank" rel="noopener">Chamar para repor</a>` : ''}</li>`).join('')}</ul>` : vazio(fCli === 'repor' ? 'Ninguém na hora de repor. O aviso aparece quando passa o intervalo normal de compra da cliente.' : 'Nenhuma cliente aqui.');
}
function tClientes() {
  const c = clientes(), r = c.filter(x => x.n > 1).length, n = c.filter(x => x.n).length;
  return cabeca('Clientes') + `<div class="nums">${num('Clientes', n)}${num('Voltaram a comprar', n ? Math.round(r / n * 100) + '%' : '0%', `${r} de ${n}`)}${num('Gasto médio', real(n ? cent(c.reduce((t, x) => t + x.total, 0) / n) : 0), 'Por cliente, no total')}</div>
  <label class="busca clara">${ic('busca')}<input id="bcli" type="search" placeholder="Nome ou telefone" aria-label="Buscar cliente" value="${h(bCli)}"></label>${chips('fcli', [['todos', 'Que mais compram'], ['repor', `Hora de repor (${c.filter(x => x.repor).length})`], ['sumidas', 'Sumidas'], ['novas', 'Uma compra só'], ['vip', 'Especiais']], fCli)}<div id="lcl">${listaClientes()}</div>`;
}
function verCliente(tel) {
  const c = clientes().find(x => x.tel === tel); if (!c) return; const m = {};
  c.pedidos.filter(valendo).forEach(p => p.itens.forEach(i => { const k = i.nome + (i.op ? ', ' + i.op : ''); m[k] = (m[k] || 0) + i.q; }));
  folha(h(c.nome), `<p class="sub">${h(c.tel)}${c.end ? `<br>${h(c.end)}` : ''}</p><a class="forte" href="${h(linkZap(c.tel, `Oi ${c.nome.split(' ')[0]}!`))}" target="_blank" rel="noopener">${ic('balao')}Conversar no WhatsApp</a>
  <div class="nums tres">${num('Total gasto', real(c.total))}${num('Compras', c.n)}${num('Compra a cada', c.n > 1 ? c.ciclo + ' dias' : 'Sem média')}</div>
  <h3>O que ela mais leva</h3>${ranking(Object.entries(m).map(([n, v]) => ({ n, v })).sort((a, b) => b.v - a.v).slice(0, 5), v => v + ' un.')}
  <form id="fcli" data-id="${c.tel}">${marcaCx('kvip', 'Cliente especial', c.vip)}<label for="knota">Anotações<textarea id="knota" rows="3" placeholder="Preferências, aniversário, combinados">${h(c.nota)}</textarea></label><button class="claro">Salvar</button></form>
  <h3>Pedidos</h3><ul class="linhas">${c.pedidos.map(p => `<li><button data-a="ped" data-id="${p.num}"><span>Pedido ${p.num}<small>${quando(p.criado)}, ${etapa(p).toLowerCase()}</small></span><b>${real(totalPedido(p))}</b></button></li>`).join('')}</ul>`);
}

/* ================= financeiro ================= */
function tDinheiro() {
  const r = resumo(...limitesMes(mes)), a = resumo(...limitesMes(somaMes(mes, -1))), cx = caixa(mes), hj = diaDe(Date.now()), ds = bd.despesas.filter(d => d.venc.slice(0, 7) === mes).sort((x, y) => x.venc.localeCompare(y.venc)), pend = bd.despesas.filter(d => !d.pagoEm).sort((x, y) => x.venc.localeCompare(y.venc)), receber = bd.pedidos.filter(p => p.status === 'novo');
  const lin = (t, v, c = '', x = '') => `<li class="${c}"><span>${t}${x ? `<small>${x}</small>` : ''}</span><b>${v < 0 ? '-' : ''}${real(Math.abs(v))}</b></li>`;
  const des = d => `<li><button data-a="desp" data-id="${d.id}"><span>${h(d.desc)}<small>${dataBr(d.venc)}, ${h(d.cat)}${d.serie && d.fixa ? ', todo mês' : ''}</small></span><b>${real(d.valor)}</b></button><button class="claro peq" data-a="pagar" data-id="${d.id}">${d.pagoEm ? 'Paga' : d.venc < hj ? 'Vencida, pagar' : 'Pagar'}</button></li>`;
  const corpo = {
    resumo: () => `<div class="duo"><section class="cx"><h2>Quanto sobrou</h2><ul class="linhas dre">${lin('Produtos vendidos', r.produtos)}${r.desconto ? lin('Descontos', -r.desconto) : ''}${lin('Frete cobrado das clientes', r.frete)}${lin('Entrou com as vendas', r.total, 'tt')}${lin('Custo dos produtos vendidos', -r.cmv)}${lin('Entregas que você pagou', -r.fretePago)}${r.taxas ? lin('Taxas de pagamento', -r.taxas) : ''}${lin('Lucro das vendas', r.bruto, 'tt')}${lin('Despesas do mês', -r.desp, '', 'Sem a compra de estoque, que já conta no custo dos produtos')}${lin('Lucro final', r.lucro, 'tt fim')}</ul></section>
      <section class="cx">${barras([...Array(6)].map((_, i) => { const m = somaMes(mes, i - 5); return { n: nomeMes(m), r: m.slice(5), v: Math.max(0, resumo(...limitesMes(m)).total) }; }), real, 'Vendas por mês')}<h2>Para onde foi o dinheiro</h2>${ranking(Object.entries(ds.reduce((m, d) => { m[d.cat] = cent((m[d.cat] || 0) + d.valor); return m; }, {})).map(([n, v]) => ({ n, v })).sort((x, y) => y.v - x.v))}</section></div>`,
    contas: () => `<section class="cx"><div class="tit2"><h2>Contas a pagar</h2><button data-a="desp" data-id="">Nova despesa</button></div><p class="gde">${real(cent(pend.reduce((t, d) => t + d.valor, 0)))}</p>${pend.length ? `<ul class="linhas btn">${pend.map(des).join('')}</ul>` : vazio('Nenhuma conta em aberto.')}</section><section class="cx"><h2>A receber</h2>${receber.length ? `<ul class="linhas">${receber.map(p => `<li><button data-a="ped" data-id="${p.num}"><span>Pedido ${p.num}, ${h(p.nome)}<small>${quando(p.criado)}</small></span><b>${real(totalPedido(p))}</b></button></li>`).join('')}</ul>` : vazio('Nenhum pedido esperando pagamento.')}</section><section class="cx"><h2>Todas de ${nomeMes(mes).toLowerCase()}</h2>${ds.length ? `<ul class="linhas btn">${ds.map(des).join('')}</ul>` : vazio('Nenhuma despesa neste mês.')}</section>`,
    caixa: () => `<div class="nums">${num('Entrou', real(cx.entrou))}${num('Saiu', real(cx.saiu))}${num('Saldo do mês', real(cent(cx.entrou - cx.saiu)), 'Com a compra de estoque')}</div><section class="cx"><div class="tit2"><h2>Entradas e saídas</h2><button data-a="csvcaixa">Baixar planilha</button></div>${cx.l.length ? `<ul class="linhas">${cx.l.slice(0, 120).map(x => `<li><span>${h(x.desc)}<small>${dataBr(x.d)}</small></span><b>${x.v < 0 ? '-' : '+'}${real(Math.abs(x.v))}</b></li>`).join('')}</ul>` : vazio('Nenhum movimento neste mês.')}</section>`
  };
  return cabeca('Financeiro', `<button class="claro peq" data-a="desp" data-id="">Nova despesa</button>`) + `<div class="mesn"><button data-a="mes" data-id="-1" aria-label="Mês anterior">${ic('volta')}</button><b>${nomeMes(mes)}</b><button data-a="mes" data-id="1" aria-label="Próximo mês" ${mes >= mesDe(Date.now()) ? 'disabled' : ''}>${ic('vai')}</button></div>
  <div class="nums">${num('Vendas', real(r.total), pct(r.total, a.total) ? `${pct(r.total, a.total)} que o mês anterior` : `${r.n} pedidos`)}${num('Lucro final', real(r.lucro), r.total ? `${r.margem}% das vendas` : '', 'g')}${num('Contas em aberto', real(cent(pend.reduce((t, d) => t + d.valor, 0))), `${pend.length} para pagar`)}</div>
  ${chips('fdin', [['resumo', 'Resultado'], ['contas', 'Contas'], ['caixa', 'Entradas e saídas']], fDin)}${corpo[fDin]()}`;
}
function verDespesa(id) {
  const d = bd.despesas.find(x => x.id === id) || { desc: '', valor: '', cat: 'Outros', venc: diaDe(Date.now()), pagoEm: '', fixa: 0 };
  folha(id ? 'Editar despesa' : 'Nova despesa', `<form id="fdesp" data-id="${h(id)}">${campo('ddesc', 'O que é', d.desc, 'required placeholder="Ex.: caixas para envio"')}<div class="dupla">${campo('dval', 'Valor (R$)', din(d.valor), 'inputmode="decimal" required')}${campo('dvenc', 'Vencimento', d.venc, 'type="date" required')}</div>${sel('dcat', 'Categoria', CAT_DESPESA.map(c => [c, c]), d.cat)}${marcaCx('dpago', 'Já paguei', d.pagoEm)}${marcaCx('dfixa', 'Repete todo mês', d.fixa)}
  ${id ? '' : '<p class="nota">Para compra de produtos, use Entrada de estoque: ela já lança a despesa e atualiza o estoque.</p>'}<p class="erro" role="alert"></p><button class="forte">Salvar</button>${id ? `<button type="button" class="fino" data-a="apagadesp" data-id="${h(id)}">Apagar despesa</button>` : ''}</form>`);
}

/* ================= relatórios ================= */
function tRelatorios() {
  const hj = diaDe(Date.now()), n = periodo === 'mes' ? +hj.slice(8) : +periodo, ini = diaDe(Date.now() - (n - 1) * DIA), r = resumo(ini, hj), a = resumo(diaDe(Date.now() - (2 * n - 1) * DIA), diaDe(Date.now() - n * DIA)), v = Object.values(vendidos(ini, hj));
  const grupo = f => Object.values(r.pedidos.reduce((m, p) => { const k = f(p); if (k == null) return m; m[k] = m[k] || { n: k, v: 0, q: 0 }; m[k].v = cent(m[k].v + totalPedido(p)); m[k].q++; return m; }, {})).map(x => ({ ...x, x: x.q + (x.q === 1 ? ' pedido' : ' pedidos') })).sort((x, y) => y.v - x.v);
  const sem = SEMANA.map((s, i) => ({ n: s, r: s.slice(0, 3), v: cent(r.pedidos.filter(p => new Date(p.pagoEm).getDay() === i).reduce((t, p) => t + totalPedido(p), 0)) })), hs = [...Array(16)].map((_, i) => i + 7).map(k => ({ n: k + 'h', r: k % 3 === 1 ? k : '', v: r.pedidos.filter(p => new Date(p.pagoEm).getHours() === k).length }));
  const vend30 = vendidos(diaDe(Date.now() - 44 * DIA), hj), par = bd.produtos.filter(p => p.est > 0 && !vend30[p.id]).sort((x, y) => y.est * y.custo - x.est * x.custo), catN = Object.fromEntries(CATEGORIAS);
  const ent = r.pedidos.filter(p => p.entrega === 'expressa' && p.entregueEm), ok = ent.filter(p => p.entregueEm <= chegaEm(p)).length;
  return cabeca('Relatórios', `<button class="claro peq" data-a="csvvendas">Baixar planilha</button>`) + chips('periodo', [['7', '7 dias'], ['mes', 'Este mês'], ['30', '30 dias'], ['90', '90 dias']], periodo) + `
  <div class="nums">${num('Vendas', real(r.total), pct(r.total, a.total) ? `${pct(r.total, a.total)} que o período anterior` : `${r.n} pedidos`)}${num('Gasto por pedido', real(r.ticket), `${r.n} pedidos`)}${num('Entregas no prazo', ent.length ? Math.round(ok / ent.length * 100) + '%' : 'Sem dados', ent.length ? `${ok} de ${ent.length} expressas` : '')}</div>
  <div class="duo"><section class="cx"><h2>Produtos que mais vendem</h2>${ranking(v.sort((x, y) => y.v - x.v).slice(0, 8).map(x => ({ n: x.nome, v: x.v, x: `${x.q} un., lucro ${real(cent(x.l))}` })))}</section>
  <section class="cx"><h2>Produtos que mais dão lucro</h2>${ranking([...v].sort((x, y) => y.l - x.l).slice(0, 8).map(x => ({ n: x.nome, v: cent(x.l), x: x.v ? Math.round(x.l / x.v * 100) + '% do preço' : '' })))}</section>
  <section class="cx">${barras(sem, real, 'Melhores dias da semana')}</section><section class="cx">${barras(hs, x => x + (x === 1 ? ' pedido' : ' pedidos'), 'Horário dos pedidos')}</section>
  <section class="cx"><h2>De onde são as clientes</h2>${ranking(grupo(p => p.zona || (p.entrega === 'correio' ? 'Correios' : 'Retirada')).slice(0, 8))}</section><section class="cx"><h2>De onde vêm os pedidos</h2>${ranking(grupo(p => CANAIS[p.canal] || 'Site'))}<h2>Categorias</h2>${ranking(Object.values(v.reduce((m, x) => { const k = catN[(produto(x.id) || {}).cat] || 'Outros'; m[k] = m[k] || { n: k, v: 0 }; m[k].v = cent(m[k].v + x.v); return m; }, {})).sort((x, y) => y.v - x.v))}</section></div>
  <section class="cx"><h2>Parados no estoque</h2><p>Sem nenhuma venda nos últimos 45 dias. Bons candidatos a promoção ou kit.</p>${par.length ? `<ul class="linhas">${par.map(p => `<li><button data-a="editar" data-id="${h(p.id)}"><span>${h(p.nome)}<small>${p.est} unidades</small></span><b>${real(cent(p.est * p.custo))}</b></button></li>`).join('')}</ul>` : vazio('Nenhum produto parado.')}</section>`;
}

/* ================= calcular preço ================= */
function contaPreco() {
  const c = numero(rasc.pc || '0') || 0, e = numero(rasc.pe || '0') || 0, t = numero(rasc.pt || '0') || 0, m = numero(rasc.pm || '0') || 0, k = 1 - (t + m) / 100;
  if (!c || k <= 0) return vazio(c ? 'A soma da taxa e do lucro precisa ser menor que 100%.' : 'Preencha o custo para ver o preço.');
  const p = (c + e) / k, b = Math.max(0, Math.ceil(p + .1) - .1), l = cent(b - c - e - b * t / 100);
  return `<div class="nums">${num('Preço sugerido', real(cent(b)), 'Arredondado para terminar em 90', 'g')}${num('Sobra por venda', real(l), Math.round(l / b * 100) + '% do preço')}${num('Preço mínimo', real(cent((c + e) / (1 - t / 100))), 'Abaixo disso, dá prejuízo')}</div>`;
}
function tPreco() {
  rasc = { pc: '', pe: '1,50', pt: din(bd.config.taxas.credito), pm: '40', ...(rasc.pm ? rasc : {}) };
  return cabeca('Calcular preço') + `<section class="cx"><p>Descubra por quanto vender para sobrar o que você quer.</p><form id="fpreco"><div class="dupla">${campo('pc', 'Custo do produto (R$)', rasc.pc, 'inputmode="decimal"')}${campo('pe', 'Embalagem (R$)', rasc.pe, 'inputmode="decimal"')}${campo('pt', 'Taxa do pagamento (%)', rasc.pt, 'inputmode="decimal"')}${campo('pm', 'Lucro que você quer (%)', rasc.pm, 'inputmode="decimal"')}</div></form><div id="rpreco">${contaPreco()}</div></section>
  <section class="cx"><h2>Lucro dos produtos de hoje</h2><ul class="linhas">${[...bd.produtos].filter(p => p.custo).sort((a, b) => (1 - a.custo / a.preco) - (1 - b.custo / b.preco)).map(p => `<li><button data-a="editar" data-id="${h(p.id)}"><span>${h(p.nome)}<small>Custa ${real(p.custo)}, vende por ${real(p.preco)}</small></span><b>${Math.round((1 - p.custo / p.preco) * 100)}%</b></button></li>`).join('')}</ul></section>`;
}

/* ================= produtos ================= */
function listaProd() {
  const b = semAcento(bProd.trim()), rp = new Set(reposicao().filter(x => x.baixo).map(x => x.p.id));
  const l = bd.produtos.filter(p => (!b || semAcento(p.nome + ' ' + (p.sku || '')).includes(b)) && (b || fProd === 'todos' || (fProd === 'baixo' ? rp.has(p.id) : fProd === 'zerado' ? p.est < 1 : fProd === 'promo' ? p.de > p.preco : p.oculto)));
  return l.length ? `<ul class="itens cad">${l.map(p => `<li class="${p.oculto ? 'off' : ''}"><label class="mini-foto troca">${foto(p)}<span>${p.foto ? 'Trocar' : 'Pôr foto'}</span><input type="file" accept="image/*" data-foto="${h(p.id)}" aria-label="Foto de ${h(p.nome)}"></label><div><b>${h(p.nome)}</b><small>${real(p.preco)}${p.custo ? `, lucro ${Math.round((1 - p.custo / p.preco) * 100)}%` : ''}${p.oculto ? ', fora da loja' : ''}</small><button class="claro peq" data-a="editar" data-id="${h(p.id)}">Editar</button></div><span class="est ${p.est <= p.min ? 'pouco' : ''}">${p.est < 1 ? 'Esgotado' : p.est + ' un.'}</span></li>`).join('')}</ul>` : vazio('Nenhum produto aqui.');
}
function tProdutos() {
  return cabeca('Produtos', `<button class="claro peq" data-a="editar" data-id="">Novo produto</button>`) + `<label class="busca clara">${ic('busca')}<input id="bprod" type="search" placeholder="Buscar produto" aria-label="Buscar produto" value="${h(bProd)}"></label>
  ${chips('fprodt', [['todos', `Todos (${bd.produtos.length})`], ['baixo', 'Acabando'], ['zerado', 'Esgotados'], ['promo', 'Em promoção'], ['oculto', 'Fora da loja']], fProd)}<button class="fino esq" data-a="reajuste">Reajustar preços de uma vez</button><div id="lprod">${listaProd()}</div>`;
}
/** Reduz a foto do celular sem cortar o produto: completa o quadro 4 por 5 com a cor do canto da foto. */
function lerFoto(campo, pronto) {
  const arq = campo.files[0]; if (!arq) return;
  const img = new Image(), url = URL.createObjectURL(arq);
  img.onload = () => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 640; c.height = 800;
    x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1); x.drawImage(img, 0, 0, 4, 4, 0, 0, 1, 1);
    const [r, g, b] = x.getImageData(0, 0, 1, 1).data; x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(0, 0, 640, 800);
    const e = Math.min(640 / img.width, 800 / img.height), w = img.width * e, a = img.height * e;
    x.drawImage(img, (640 - w) / 2, (800 - a) / 2, w, a); URL.revokeObjectURL(url); pronto(c.toDataURL('image/jpeg', .82));
  };
  img.onerror = () => avisar('Não consegui abrir essa foto.'); img.src = url;
}
/** Tabela de estoque: tamanhos nas linhas, curvaturas nas colunas. */
function gradeEstoque(p) {
  const gs = Object.entries(p.op || {}); if (!gs.length || gs.length > 2) return combos(p).length ? `<div class="dupla">${combos(p).map((k, i) => campo('vs-' + i, k, p.vs[k] || 0, 'type="number" min="0" step="1"')).join('')}</div>` : '';
  const cs = combos(p), col = gs.length === 2 ? gs[0][1] : [''], lin = gs.at(-1)[1];
  return `<div class="ge" style="grid-template-columns:1.300fr repeat(${col.length},1fr)"><span></span>${col.map(c => `<b>${h(c || 'Qtd.')}</b>`).join('')}${lin.map(l => `<span>${h(l)}</span>` + col.map(c => { const k = c ? c + ', ' + l : l; return `<input id="vs-${cs.indexOf(k)}" type="number" min="0" step="1" value="${p.vs[k] || 0}" aria-label="Estoque de ${h(k)}">`; }).join('')).join('')}</div>`;
}
function verEdicao(id) {
  const p = produto(id) || { nome: '', info: '', preco: '', custo: '', est: '', min: 3, cat: 'cilios' }; novaFoto = '';
  const txt = Object.entries(p.op || {}).map(([n, v]) => n + ': ' + v.join(', ')).join('\n');
  folha(id ? 'Editar produto' : 'Novo produto', `<form id="fcad" data-id="${h(id)}"><label class="envio" for="pfoto"><span id="pver">${foto(p)}</span><span>Foto do produto<small>Toque para escolher do celular</small></span><input type="file" id="pfoto" accept="image/*"></label>
  ${campo('pnome', 'Nome', p.nome, 'required')}${campo('pinfo', 'Descrição curta', p.info)}${sel('pcat', 'Categoria', CATEGORIAS, p.cat)}
  <div class="dupla">${campo('ppreco', 'Preço de venda (R$)', din(p.preco), 'inputmode="decimal" required')}${campo('pcusto', 'Quanto você paga (R$)', din(p.custo), 'inputmode="decimal"')}</div><p class="nota" id="pmarg">${margemTxt(p.preco, p.custo)}</p>
  ${campo('pde', 'Preço antigo, se for promoção (R$)', p.de ? din(p.de) : '', 'inputmode="decimal"')}
  ${p.vs ? `<h3>Estoque: ${p.est} unidades</h3>${gradeEstoque(p)}` : ''}<div class="dupla">${p.vs ? '' : campo('pest', 'Estoque', p.est, 'type="number" min="0" step="1" required')}${campo('pmin', 'Avisar quando chegar em', p.min, 'type="number" min="0" step="1"')}${campo('psku', 'Código (opcional)', p.sku || '')}</div>
  <label for="pop">Opções, uma por linha<textarea id="pop" rows="3" placeholder="Curvatura: C, D">${h(txt)}</textarea></label>${id ? '' : '<p class="nota">Se tiver opções, salve e abra de novo para informar o estoque de cada uma.</p>'}
  ${marcaCx('pdest', 'Mostrar em Destaques', p.dest)}${marcaCx('pnovo', 'Mostrar em Lançamentos', p.novo)}${marcaCx('purg', 'Mostrar em "Socorro agora"', p.urg)}
  <p class="erro" role="alert"></p><button class="forte">Salvar</button>${id ? `<div class="dupla"><button type="button" class="claro" data-a="ocultar" data-id="${h(id)}">${p.oculto ? 'Voltar para a loja' : 'Tirar da loja'}</button><button type="button" class="claro" data-a="duplicar" data-id="${h(id)}">Duplicar</button></div><button type="button" class="fino" data-a="apagaprod" data-id="${h(id)}">Apagar produto</button>` : ''}</form>
  ${id && bd.movs.some(m => m.id === id) ? `<h3>Últimos movimentos</h3>${listaMovs(bd.movs.filter(m => m.id === id).slice(0, 8))}` : ''}`);
}
const margemTxt = (p, c) => { p = +p; c = +c; return p > 0 && c > 0 ? c >= p ? 'Atenção: o preço não cobre o custo.' : `Sobram ${real(cent(p - c))} por unidade, ${Math.round((1 - c / p) * 100)}% do preço.` : 'Informe o custo para o painel calcular o seu lucro.'; };
const listaMovs = l => `<ul class="linhas">${l.map(m => `<li><span>${h(m.nome)}${m.op ? ', ' + h(m.op) : ''}<small>${quando(m.t)}, ${h(m.tipo.toLowerCase())}${m.obs ? ', ' + h(m.obs) : ''}</small></span><b>${m.q > 0 ? '+' : ''}${m.q}</b></li>`).join('')}</ul>`;

/* ================= estoque e compras ================= */
function tCompras() {
  const r = reposicao(), f = r.filter(x => x.baixo).sort((a, b) => (a.dura ?? 99) - (b.dura ?? 99)), cu = cent(bd.produtos.reduce((t, p) => t + p.est * (p.custo || 0), 0)), ve = cent(bd.produtos.reduce((t, p) => t + p.est * p.preco, 0));
  return cabeca('Estoque e compras', `<button class="claro peq" data-a="compra">Entrada de estoque</button>`) + `<div class="nums">${num('Dinheiro em estoque', real(cu), 'Pelo que você pagou')}${num('Se vender tudo', real(ve), `Sobram ${real(cent(ve - cu))}`)}${num('Acabando', f.length, 'Produtos para repor')}</div>
  <section class="cx"><div class="tit2"><h2>Lista de compras</h2>${f.length ? '<button data-a="copialista">Copiar lista</button>' : ''}</div><p>Sugestão para 30 dias, pela saída dos últimos 30.</p>${f.length ? `<ul class="linhas btn">${f.map(x => `<li><button data-a="editar" data-id="${h(x.p.id)}"><span>${h(x.p.nome)}<small>Tem ${x.p.est}. ${x.mes ? `Saem ${x.mes} por mês${x.dura !== null ? `, dura ${x.dura} dias` : ''}` : 'Sem venda no mês'}</small></span><b>Comprar ${Math.max(1, x.falta)}</b></button></li>`).join('')}</ul><p class="soma"><span>Gasto previsto</span><b>${real(cent(f.reduce((t, x) => t + Math.max(1, x.falta) * (x.p.custo || 0), 0)))}</b></p>` : vazio('Nada para repor agora.')}</section>
  <div class="duo"><section class="cx"><div class="tit2"><h2>Fornecedores</h2><button data-a="forn" data-id="">Novo</button></div>${bd.fornecedores.length ? `<ul class="linhas btn">${bd.fornecedores.map(x => `<li><button data-a="forn" data-id="${x.id}"><span>${h(x.nome)}<small>${h(x.obs || x.tel || 'Sem telefone')}</small></span></button>${x.tel ? `<a class="claro peq" href="${h(linkZap(x.tel, 'Oi! Quero fazer um pedido.'))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</li>`).join('')}</ul>` : vazio('Cadastre quem vende para você, com telefone e prazo.')}</section>
  <section class="cx"><div class="tit2"><h2>Movimentos do estoque</h2><button data-a="acerto">Perda ou acerto</button></div>${bd.movs.length ? listaMovs(bd.movs.slice(0, 20)) : vazio('As entradas e saídas aparecem aqui.')}</section></div>`;
}

/* ================= cupons ================= */
function tCupons() {
  return cabeca('Cupons', `<button class="claro peq" data-a="cupome" data-id="">Novo cupom</button>`) + `<p>A cliente digita o código na hora de fechar o pedido.</p>${bd.cupons.length ? `<ul class="clis">${bd.cupons.map(c => `<li class="${c.ativo ? '' : 'off'}"><button data-a="cupome" data-id="${h(c.cod)}"><span><b>${h(c.cod)}${c.ativo ? '' : ' <em>Desligado</em>'}</b><small>${c.min ? `A partir de ${real(c.min)}` : 'Sem valor mínimo'}${c.ate ? `, até ${dataBr(c.ate)}` : ''}. Usado ${c.usos} ${c.usos === 1 ? 'vez' : 'vezes'}${c.max ? ` de ${c.max}` : ''}</small></span><strong>${c.tipo === 'pct' ? c.valor + '%' : c.tipo === 'valor' ? real(c.valor) : 'Frete grátis'}</strong></button><button class="claro peq" data-a="copiacupom" data-id="${h(c.cod)}">Copiar convite</button></li>`).join('')}</ul>` : vazio('Nenhum cupom criado.')}`;
}
function verCupom(cod) {
  const c = bd.cupons.find(x => x.cod === cod) || { cod: '', tipo: 'pct', valor: 10, min: '', max: '', ate: '', ativo: true };
  folha(cod ? 'Editar cupom' : 'Novo cupom', `<form id="fcup" data-id="${h(cod)}">${campo('ucod', 'Código', c.cod, 'required autocapitalize="characters" maxlength="20" placeholder="Ex.: LASH10"')}${sel('utipo', 'Tipo', [['pct', 'Porcentagem'], ['valor', 'Valor em reais'], ['frete', 'Frete grátis']], c.tipo)}${campo('uval', 'Desconto (% ou R$)', din(c.valor), 'inputmode="decimal"')}<div class="dupla">${campo('umin', 'Compra mínima (R$)', c.min ? din(c.min) : '', 'inputmode="decimal"')}${campo('umax', 'Limite de usos', c.max || '', 'type="number" min="0"')}</div>${campo('uate', 'Válido até', c.ate, 'type="date"')}${marcaCx('uat', 'Ligado', c.ativo)}<p class="erro" role="alert"></p><button class="forte">Salvar</button>${cod ? `<button type="button" class="fino" data-a="apagacupom" data-id="${h(cod)}">Apagar cupom</button>` : ''}</form>`);
}

/* ================= entrega, mensagens e loja ================= */
function tEntrega() {
  const cn = (id, r, k) => `<label for="${id}">${r}<input id="${id}" data-n="${k}" inputmode="decimal" value="${h(din(bd.config[k]))}"></label>`;
  return cabeca('Entrega') + `<form id="fzon">${marcaCx('cexp', 'Entrega expressa ligada', bd.config.expressa)}
  <section class="cx"><h2>Dias e horários da expressa</h2><ul class="dias">${bd.config.dias.map((d, i) => `<li>${marcaCx('zd-' + i, SEMANA[i], d.on)}<input type="time" id="za-${i}" value="${h(d.abre)}" aria-label="${SEMANA[i]}, abre"><input type="time" id="zf-${i}" value="${h(d.fecha)}" aria-label="${SEMANA[i]}, último envio"></li>`).join('')}</ul></section>
  <section class="cx"><h2>Conta do tempo</h2><div class="dupla">${cn('zprep', 'Preparo e motoboy (min)', 'preparo')}${cn('zkmh', 'Velocidade média (km/h)', 'kmh')}${cn('zlim', 'Atender até (km)', 'limiteKm')}</div><h2>Conta do frete</h2><div class="dupla">${cn('zbase', 'Valor fixo (R$)', 'freteBase')}${cn('zpkm', 'Por km (R$)', 'freteKm')}${cn('zminf', 'Frete mínimo (R$)', 'freteMinimo')}</div><div class="dupla">${campo('ccsp', 'Correios, SP (R$)', din(bd.config.correioSp), 'inputmode="decimal"')}${campo('ccbr', 'Correios, Brasil (R$)', din(bd.config.correioBr), 'inputmode="decimal"')}</div></section>
  <details class="cx"><summary>Distância de cada região</summary><ul class="zonas"><li><span>Região</span><span>Km</span><span>Resultado</span></li>${bd.zonas.map((z, i) => `<li class="${z.km > bd.config.limiteKm ? 'off' : ''}"><span>${h(z.nome)}</span><input id="zk-${i}" aria-label="Km, ${h(z.nome)}" type="number" min="1" max="200" value="${z.km}"><span>${z.km > bd.config.limiteKm ? 'Correios' : z.max + ' min<br>' + real(z.frete)}</span></li>`).join('')}</ul></details>
  <p class="erro" role="alert"></p><button class="forte">Salvar entrega</button></form>`;
}
function tMensagens() {
  return cabeca('Mensagens') + `<p>Textos que vão prontos para o WhatsApp. Pode usar: {nome}, {pedido}, {total}, {itens}, {rastreio}, {dias} e {loja}.</p><form id="fmsg">${Object.entries(MSGS).map(([k, [n, t]]) => `<label for="m-${k}">${n}<textarea id="m-${k}" rows="3">${h(bd.config.msgs[k] || t)}</textarea></label>`).join('')}<button class="forte">Salvar mensagens</button></form><button class="fino" data-a="msgpadrao">Voltar aos textos originais</button>`;
}
function tLoja() {
  const c = bd.config, f = (id, r, k, at = '') => `<label for="${id}">${r}<input id="${id}" data-k="${k}" value="${h(c[k])}" ${at}></label>`;
  return cabeca('Dados da loja') + (window.cartaoAvisos ? cartaoAvisos(true) : '') + `<form id="floja"><section class="cx"><h2>Contato e pagamento</h2>${f('lzap', 'WhatsApp que recebe os pedidos', 'whatsapp', 'inputmode="tel" placeholder="(11) 90000-0000"')}${f('lpix', 'Chave Pix', 'pixChave', 'placeholder="Celular com +55, e-mail, CPF ou CNPJ só com números"')}${f('lpixn', 'Nome do titular do Pix', 'pixNome')}${f('lins', 'Instagram', 'instagram', 'placeholder="@tatianebylash"')}${f('lend', 'Endereço que aparece no site', 'endereco')}${f('lcnpj', 'CNPJ', 'cnpj')}${campo('lval', 'Minutos para pagar o Pix antes de o pedido vencer', c.validadePix, 'type="number" min="10" max="1440"')}</section>
  <section class="cx"><h2>Na loja</h2>${f('laviso', 'Aviso no topo do site', 'aviso', 'maxlength="70" placeholder="Ex.: Hoje frete grátis para Itaquera"')}${marcaCx('lpausa', 'Loja em pausa (ninguém consegue pedir)', c.pausada)}</section>
  <section class="cx"><h2>Taxas do pagamento (%)</h2><p>Veja no contrato da maquininha ou do banco. Entram na conta do lucro.</p><div class="dupla">${Object.entries(PAGAMENTOS).map(([k, n]) => campo('lt-' + k, n, din(c.taxas[k]), 'inputmode="decimal"')).join('')}</div>${campo('lciclo', 'Chamar para repor depois de quantos dias', c.cicloPadrao, 'type="number" min="5" max="180"')}</section>
  <p class="erro" role="alert"></p><button class="forte">Salvar dados</button></form>
  <section class="cx"><h2>Cópia de segurança</h2><p>${LIGADA ? 'Os dados ficam no banco da loja. A cópia é uma garantia a mais, e também traz o que estava no painel antigo.' : 'Por enquanto, tudo fica guardado só neste aparelho. Baixe uma cópia de vez em quando.'}</p>${LIGADA && copiaAntiga() ? '<button class="claro" data-a="trazer">Trazer os dados do painel antigo deste aparelho</button>' : ''}<div class="dupla"><button class="claro" data-a="backup">${ic('baixa')}Baixar cópia</button><label class="claro arq" for="bkp">Restaurar cópia<input type="file" id="bkp" accept=".json,application/json"></label></div>${temExemplo() ? '<button class="fino" data-a="limpar">Apagar exemplos e começar do zero</button>' : ''}${LIGADA ? '<button class="fino" data-a="sair">Sair do painel</button>' : '<button class="fino" data-a="zerar">Apagar tudo e voltar ao exemplo</button>'}</section>`;
}
function tMais() { return cabeca('Mais') + ['Dia a dia', 'Dinheiro', 'Loja', 'Ajustes'].map(g => `<h2 class="g">${g}</h2><div class="menu">${MENU.filter(m => m[3] === g && !['inicio', 'pedidos', 'dinheiro'].includes(m[0])).map(([k, n, i]) => `<button data-a="aba" data-id="${k}">${ic(i)}<span>${n}</span></button>`).join('')}</div>`).join(''); }

/* ================= toques ================= */
const numero = s => { const t = String(s).trim().replace(/[R$\s%]/g, ''), n = +(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); return t && isFinite(n) && n >= 0 ? cent(n) : NaN; };
/** Ação que apaga: só vale no segundo toque. */
const certeza = (b, t) => { if (b.dataset.certeza) return true; b.dataset.certeza = 1; b.textContent = t; return false; };
const pronto = t => { salvar(); fecharFolha(); verPainel(true); avisar(t); };
function baixar(nome, texto, tipo) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
/** Planilha para Excel e Google Sheets. O apóstrofo impede que um texto vire fórmula. */
const csv = l => '\ufeff' + l.map(r => r.map(c => typeof c === 'number' ? String(c).replace('.', ',') : '"' + String(c ?? '').replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""') + '"').join(';')).join('\r\n');
function devolver(p) { if (!p.exemplo) p.itens.forEach(i => movimentar(i.id, i.op, i.q, 'Devolução', 'Pedido ' + p.num)); }
function etiqueta(p) {
  let e = $('#imp'); if (!e) { e = document.createElement('div'); e.id = 'imp'; document.body.append(e); }
  e.innerHTML = `<h1>Pedido ${p.num}</h1><p><b>${h(p.nome)}</b><br>${h(p.tel)}</p>${p.end ? `<p>${h(p.end)}<br>CEP ${h(p.cep)}</p>` : ''}${p.obs ? `<p>Obs.: ${h(p.obs)}</p>` : ''}<hr><ul>${p.itens.map(i => `<li>${i.q}x ${h(i.nome)}${i.op ? ', ' + h(i.op) : ''}</li>`).join('')}</ul><hr><p>Tatiane by Lash</p>`; print();
}
Object.assign(ACOES, {
  aba: id => { aba = id; if (id === 'preco') rasc = {}; verPainel(); scrollTo({ top: 0, behavior: 'instant' }); },
  barra: (id, b) => { const f = b.closest('figure'); f.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); f.querySelector('figcaption').textContent = id; },
  ped: verPedido, cli: verCliente, desp: verDespesa, editar: verEdicao, cupome: verCupom,
  clirepor: () => { fCli = 'repor'; ACOES.aba('clientes'); },
  fstatus: k => { fStatus = k; bPed = ''; verPainel(true); }, fcli: k => { fCli = k; bCli = ''; verPainel(true); }, fdin: k => { fDin = k; verPainel(true); }, periodo: k => { periodo = k; verPainel(true); }, fprodt: k => { fProd = k; bProd = ''; verPainel(true); },
  mes: d => { mes = somaMes(mes, +d); verPainel(true); },
  pausar: () => { bd.config.pausada = !bd.config.pausada; salvar(); verPainel(true); avisar(bd.config.pausada ? 'Loja em pausa. Ninguém consegue pedir.' : 'Loja aberta de novo.'); },
  meta: () => folha('Meta do mês', `<form id="fmeta">${campo('xmeta', 'Quanto quer vender por mês (R$)', din(bd.config.meta), 'inputmode="decimal"')}<p class="erro" role="alert"></p><button class="forte">Salvar</button></form>`),
  avancar: n => { if (LIGADA) { const p = pedido(n), px = proximo(p); if (px) mudar(p, px[0]); return; } const p = pedido(n), px = proximo(p); if (!px) return; p.status = px[0]; if (p.status === 'pago') p.pagoEm = Date.now(); if (p.status === 'entregue') p.entregueEm = Date.now(); salvar(); verPainel(true); if ($('#folha').open) verPedido(n); avisar(`Pedido ${n}: ${etapa(p).toLowerCase()}.`); },
  reativar: (n, b) => { if (certeza(b, 'Toque de novo: o Pix caiu mesmo?')) mudar(pedido(n), 'pago'); },
  cancelar: (n, b) => { if (!certeza(b, 'Toque de novo para confirmar')) return; const p = pedido(n); if (LIGADA) return mudar(p, 'cancelado'); p.status = 'cancelado'; p.canceladoEm = Date.now(); devolver(p); const c = bd.cupons.find(c => c.cod === p.cupom); if (c && c.usos) c.usos--; pronto('Pedido cancelado. Os itens voltaram para o estoque.'); },
  copiaend: n => { const p = pedido(n); copiar(`${p.end}, CEP ${p.cep}\n${p.nome}, ${p.tel}${p.obs ? '\n' + p.obs : ''}`, 'Endereço copiado.'); },
  recibo: n => { const p = pedido(n); copiar(`*Tatiane by Lash*\nRecibo do pedido ${p.num}, ${dataBr(diaDe(p.pagoEm || p.criado))}\n\n${p.itens.map(i => `${i.q}x ${i.nome}${i.op ? ' (' + i.op + ')' : ''}: ${real(i.preco * i.q)}`).join('\n')}${p.desconto ? '\nDesconto: -' + real(p.desconto) : ''}\nFrete: ${real(p.frete)}\n*Total: ${real(totalPedido(p))}*\n${p.pagoEm ? 'Pago com ' + PAGAMENTOS[p.pag || 'pix'] : 'Aguardando pagamento'}`, 'Recibo copiado. É só colar no WhatsApp.'); },
  linkped: n => copiar(linkPedido(pedido(n)), 'Link copiado.'),
  imprimir: n => etiqueta(pedido(n)),
  venda: () => { linhas = []; rasc = { vent: 'retirada', vsit: 'pago', vcanal: 'whatsapp', vpag: 'pix' }; verVenda(); }, compra: () => { linhas = []; rasc = { cpago: 'sim' }; verCompra(); },
  poevenda: () => porLinha(false), poecompra: () => porLinha(true),
  tiralinha: n => { linhas.splice(n, 1); refazEscolha(); },
  avisei: tel => { bd.fichas[tel] = { ...bd.fichas[tel], avisadaEm: Date.now() }; salvar(); setTimeout(() => verPainel(true), 400); },
  pagar: id => { const d = bd.despesas.find(x => x.id === id); d.pagoEm = d.pagoEm ? '' : diaDe(Date.now()); salvar(); verPainel(true); avisar(d.pagoEm ? 'Conta paga.' : 'Conta voltou para em aberto.'); },
  apagadesp: (id, b) => { if (!certeza(b, 'Toque de novo para apagar')) return; const x = bd.despesas.find(d => d.id === id); if (x && x.serie) bd.despesas.forEach(d => { if (d.serie === x.serie) d.fixa = 0; }); /* apagar a do mês também encerra a repetição */ bd.despesas = bd.despesas.filter(d => d.id !== id); pronto('Despesa apagada.'); },
  ocultar: id => { const p = produto(id); p.oculto = !p.oculto; pronto(p.oculto ? 'Produto fora da loja.' : 'Produto de volta à loja.'); },
  duplicar: id => { const p = structuredClone(produto(id)); Object.assign(p, { id: 'p' + novoId(), foto: p.foto || `img/${id}.webp`, nome: p.nome + ' (cópia)', oculto: true, est: 0 }); if (p.vs) Object.keys(p.vs).forEach(k => { p.vs[k] = 0; }); bd.produtos.unshift(p); salvar(); verPainel(true); verEdicao(p.id); avisar('Cópia criada, ainda fora da loja.'); },
  apagaprod: (id, b) => { if (!certeza(b, 'Toque de novo para apagar')) return; bd.produtos = bd.produtos.filter(p => p.id !== id); pronto('Produto apagado.'); },
  reajuste: () => folha('Reajustar preços', `<p class="sub">Muda o preço de vários produtos de uma vez. O resultado termina em 90 centavos.</p><form id="freaj">${sel('jcat', 'Quais produtos', [['', 'Todos'], ...CATEGORIAS], '')}${sel('jsin', 'O que fazer', [['1', 'Aumentar'], ['-1', 'Diminuir']], '1')}${campo('jpct', 'Quanto (%)', '5', 'inputmode="decimal"')}<div id="jprev"></div><p class="erro" role="alert"></p><button class="forte">Reajustar</button></form>`),
  forn: id => { const f = bd.fornecedores.find(x => x.id === id) || {}; folha(id ? 'Fornecedor' : 'Novo fornecedor', `<form id="fforn" data-id="${h(id)}">${campo('onome', 'Nome', f.nome, 'required')}${campo('otel', 'WhatsApp', f.tel, 'inputmode="tel"')}<label for="oobs">Prazo, pedido mínimo e anotações<textarea id="oobs" rows="3">${h(f.obs || '')}</textarea></label><button class="forte">Salvar</button>${id ? `<button type="button" class="fino" data-a="apagaforn" data-id="${h(id)}">Apagar fornecedor</button>` : ''}</form>`); },
  apagaforn: (id, b) => { if (!certeza(b, 'Toque de novo para apagar')) return; bd.fornecedores = bd.fornecedores.filter(f => f.id !== id); pronto('Fornecedor apagado.'); },
  acerto: () => { rasc = { prod: rasc.prod }; const p = produto(rasc.prod) || bd.produtos[0]; if (!p) return; rasc.prod = p.id; const c = combos(p); folha('Perda ou acerto', `<p class="sub">Para produto quebrado, vencido, usado por você ou contagem errada.</p><form id="facer">${sel('aprod', 'Produto', bd.produtos.map(x => [x.id, `${x.nome} (${x.est})`]), p.id)}${c.length ? sel('aop', 'Opção', c.map(k => [k, `${k} (${p.vs[k] || 0})`]), c[0]) : ''}${sel('asin', 'O que aconteceu', [['-Perda', 'Perdi ou quebrou'], ['-Uso próprio', 'Usei no meu atendimento'], ['-Acerto', 'Contagem: tem menos'], ['+Acerto', 'Contagem: tem mais']], '-Perda')}${campo('aq', 'Quantidade', '1', 'type="number" min="1" step="1"')}<p class="erro" role="alert"></p><button class="forte">Registrar</button></form>`); },
  copialista: () => copiar('Lista de compras\n' + reposicao().filter(x => x.baixo).map(x => `${Math.max(1, x.falta)}x ${x.p.nome}`).join('\n'), 'Lista copiada.'),
  apagacupom: (c, b) => { if (!certeza(b, 'Toque de novo para apagar')) return; bd.cupons = bd.cupons.filter(x => x.cod !== c); pronto('Cupom apagado.'); },
  copiacupom: k => { const c = bd.cupons.find(x => x.cod === k); copiar(`Use o cupom *${c.cod}* e ganhe ${c.tipo === 'pct' ? c.valor + '% de desconto' : c.tipo === 'valor' ? real(c.valor) + ' de desconto' : 'frete grátis'} na Tatiane by Lash${c.min ? ', em compras a partir de ' + real(c.min) : ''}. ${bd.config.site}`, 'Convite copiado.'); },
  msgpadrao: (_, b) => { if (!certeza(b, 'Toque de novo para voltar aos originais')) return; bd.config.msgs = {}; salvar(); verPainel(); avisar('Textos originais de volta.'); },
  csvvendas: () => { const hj = diaDe(Date.now()), n = periodo === 'mes' ? +hj.slice(8) : +periodo, r = resumo(diaDe(Date.now() - (n - 1) * DIA), hj); baixar('vendas.csv', csv([['Data', 'Pedido', 'Cliente', 'WhatsApp', 'Itens', 'Produtos', 'Desconto', 'Frete', 'Total', 'Custo', 'Entrega paga', 'Taxa', 'Lucro', 'Pagamento', 'Origem', 'Região'], ...r.pedidos.map(p => [diaDe(p.pagoEm), p.num, p.nome, p.tel, p.itens.map(i => `${i.q}x ${i.nome} ${i.op}`.trim()).join(', '), cent(somaItens(p.itens)), p.desconto || 0, p.frete, totalPedido(p), cent(custoItens(p)), custoFrete(p), taxaPag(p), lucroPedido(p), PAGAMENTOS[p.pag || 'pix'], CANAIS[p.canal] || 'Site', p.zona || ''])]), 'text/csv'); avisar('Planilha de vendas baixada.'); },
  csvcaixa: () => { baixar(`caixa-${mes}.csv`, csv([['Data', 'Descrição', 'Valor'], ...caixa(mes).l.map(x => [x.d, x.desc, x.v])]), 'text/csv'); avisar('Planilha baixada.'); },
  backup: () => { baixar(`tatiane-by-lash-${diaDe(Date.now())}.json`, JSON.stringify(LIGADA ? { v: 4, ...soPainel() } : bd), 'application/json'); avisar('Cópia baixada. Guarde em um lugar seguro.'); },
  limpar: (_, b) => { if (!certeza(b, 'Toque de novo para apagar os exemplos')) return; bd.pedidos = bd.pedidos.filter(p => !p.exemplo); bd.despesas = bd.despesas.filter(d => !d.exemplo); salvar(); verPainel(); avisar('Exemplos apagados. Agora é tudo de verdade.'); },
  zerar: (_, b) => { if (!certeza(b, 'Toque de novo para apagar tudo')) return; try { localStorage.removeItem(CHAVE); } catch (e) { /* sem memória */ } carregar(); aba = 'inicio'; verPainel(); avisar('Loja de volta ao exemplo.'); }
});
function refazEscolha() { const c = !!$('#fcompra'); $('#esc').innerHTML = escolha(c); $('#vtot').innerHTML = c ? `<p class="soma total"><span>Total da compra</span><b>${real(cent(totalLinhas() + (numero(rasc.cfrete || '0') || 0)))}</b></p>` : resumoVenda(); }
function porLinha(compra) {
  const p = produto($('#eprod').value), op = $('#eop') ? $('#eop').value : '', q = parseInt($('#eq').value, 10), v = numero($('#epr').value);
  if (!(q > 0) || isNaN(v)) return avisar('Confira a quantidade e o valor.');
  const ja = linhas.filter(i => i.id === p.id && i.op === op).reduce((t, i) => t + i.q, 0);
  if (!compra && ja + q > estoque(p, op)) return avisar(`Só tem ${estoque(p, op)} em estoque${op ? ' em ' + op : ''}.`);
  const i = linhas.find(i => i.id === p.id && i.op === op && i.preco === v); if (i) i.q += q; else linhas.push({ id: p.id, nome: p.nome, op, q, preco: v, custo: p.custo || 0 });
  refazEscolha();
}
/** Digitação no painel: buscas e contas na hora. */
function painelDigitou(t) {
  if (!document.body.classList.contains('adm')) return;
  if (t.id === 'bped') { bPed = t.value; $('#lped').innerHTML = listaPedidos(); } else if (t.id === 'bcli') { bCli = t.value; $('#lcl').innerHTML = listaClientes(); } else if (t.id === 'bprod') { bProd = t.value; $('#lprod').innerHTML = listaProd(); }
  else if (t.id === 'ppreco' || t.id === 'pcusto') $('#pmarg').textContent = margemTxt(numero($('#ppreco').value), numero($('#pcusto').value));
  else if (t.form && t.form.id === 'fpreco') { rasc[t.id] = t.value; $('#rpreco').innerHTML = contaPreco(); }
  else if (t.form && ['fvenda', 'fcompra'].includes(t.form.id)) { rasc[t.id] = t.value; if (t.id === 'vcep') { t.value = mascaraCep(t.value); const e = expressa(t.value); if (digitos(t.value).length === 8) { rasc.vfrete = din(rasc.vent === 'expressa' && e.ok ? e.z.frete : freteCorreio(t.value)); $('#vfrete').value = rasc.vfrete; } } if (['vfrete', 'vdesc', 'vcep'].includes(t.id)) $('#vtot').innerHTML = resumoVenda(); if (t.id === 'cfrete') refazEscolha(); if (t.id === 'vnome') { const c = clientes().find(c => c.nome === t.value); if (c) { rasc.vtel = c.tel; $('#vtel').value = c.tel; if (c.end) { rasc.vendr = c.end; $('#vendr').value = c.end; rasc.vcep = c.cep; $('#vcep').value = c.cep; } } } }
}
function painelMudou(t) {
  if (t.id === 'eprod') { rasc.prod = t.value; rasc.op = ''; refazEscolha(); } else if (t.id === 'eop') rasc.op = t.value;
  else if (t.id === 'aprod') { rasc.prod = t.value; ACOES.acerto(); }
  else if (t.id === 'vent') { rasc.vent = t.value; $('#vend').hidden = t.value === 'retirada'; if (t.value === 'retirada') { rasc.vfrete = ''; $('#vfrete').value = ''; $('#vtot').innerHTML = resumoVenda(); } else if ($('#vcep').value) painelDigitou($('#vcep')); }
  else if (t.id === 'bkp' && t.files[0]) t.files[0].text().then(x => { const s = JSON.parse(x); if (!s || !Array.isArray(s.produtos) || !Array.isArray(s.pedidos) || !s.config) throw 0; if (LIGADA) return pedirImportar(s); aplicar(s); bd.zonas.forEach(calcular); salvar(); verPainel(); avisar('Cópia restaurada.'); }).catch(() => avisar('Esse arquivo não é uma cópia da loja.'));
}

/* ================= salvar formulários ================= */
const SALVAR = {
  fpedi(f, v, erro) { const p = pedido(f.dataset.id); if ($('#xfr')) { const x = v('xfr') ? numero(v('xfr')) : null; if (Number.isNaN(x)) return erro('Confira o valor da entrega.'); if (x === null) delete p.freteReal; else p.freteReal = x; p.rastreio = v('xras'); } p.pag = v('xpag'); p.nota = v('xnota'); salvar(); verPainel(true); verPedido(p.num); avisar('Salvo.'); },
  fvenda(f, v, erro) {
    if (!linhas.length) return erro('Ponha pelo menos um produto na lista.'); if (v('vnome').length < 2) return erro('Escreva o nome da cliente.');
    const tel = digitos(v('vtel')); if (tel && tel.length < 10) return erro('Confira o WhatsApp com DDD.');
    const d = v('vdesc') ? numero(v('vdesc')) : 0, fr = v('vfrete') ? numero(v('vfrete')) : 0, t = totalLinhas(); if (isNaN(d) || isNaN(fr) || d > t) return erro('Confira o frete e o desconto.');
    const e = v('vent'), x = e === 'expressa' ? expressa(v('vcep')) : {}; if (e !== 'retirada' && (!v('vendr') || digitos(v('vcep')).length !== 8)) return erro('Confira o CEP e o endereço.'); if (e === 'expressa' && !x.z) return erro('Esse CEP não tem expressa. Escolha Correios.');
    if (LIGADA) { const b = f.querySelector('.forte'); b.disabled = true; return venderNoBanco({ status: v('vsit'), canal: v('vcanal'), pag: v('vpag'), entrega: e, zona: x.z ? x.z.nome : '', grupo: x.z ? x.z.grupo : '', prazo: x.z ? x.z.max : 0, frete: fr, desconto: d, nome: v('vnome'), tel, cep: e === 'retirada' ? '' : v('vcep'), end: e === 'retirada' ? '' : v('vendr'), itens: linhas }).catch(m => { b.disabled = false; erro(m.message); }); }
    const n = Math.max(0, ...bd.pedidos.map(p => p.num)) + 1, ag = Date.now(), s = v('vsit');
    bd.pedidos.unshift({ num: n, criado: ag, status: s, ...(s !== 'novo' ? { pagoEm: ag } : {}), ...(s === 'entregue' ? { entregueEm: ag } : {}), canal: v('vcanal'), pag: v('vpag'), entrega: e, zona: x.z ? x.z.nome : '', grupo: x.z ? x.z.grupo : '', prazo: x.z ? x.z.max : 0, frete: fr, desconto: d, nome: v('vnome'), tel, cep: e === 'retirada' ? '' : v('vcep'), end: e === 'retirada' ? '' : v('vendr'), itens: structuredClone(linhas) });
    linhas.forEach(i => movimentar(i.id, i.op, -i.q, 'Venda', 'Pedido ' + n)); pronto(`Venda ${n} registrada.`);
  },
  fcompra(f, v, erro) {
    if (!linhas.length) return erro('Ponha pelo menos um produto na lista.'); const fr = v('cfrete') ? numero(v('cfrete')) : 0; if (isNaN(fr)) return erro('Confira o frete.'); if (!v('cvenc')) return erro('Escolha a data do pagamento.');
    const t = totalLinhas(), forn = v('cforn');
    linhas.forEach(i => { const p = produto(i.id), c = i.preco * (t ? 1 + fr / t : 1); p.custo = cent((p.est * (p.custo || c) + i.q * c) / (p.est + i.q)); movimentar(i.id, i.op, i.q, 'Compra', forn); });
    if (forn && !bd.fornecedores.some(x => x.nome.toLowerCase() === forn.toLowerCase())) bd.fornecedores.push({ id: novoId(), nome: forn, tel: '', obs: '' });
    if (t + fr) bd.despesas.push({ id: novoId(), desc: `Estoque${forn ? ', ' + forn : ''}`, cat: 'Estoque', valor: cent(t + fr), venc: v('cvenc'), pagoEm: v('cpago') === 'sim' ? v('cvenc') : '', estoque: 1, fornecedor: forn }); pronto('Estoque atualizado.');
  },
  fcli(f, v) { bd.fichas[f.dataset.id] = { ...bd.fichas[f.dataset.id], vip: $('#kvip').checked, nota: v('knota') }; pronto('Salvo.'); },
  fdesp(f, v, erro) {
    const valor = numero(v('dval')); if (!v('ddesc')) return erro('Escreva o que é.'); if (!(valor > 0)) return erro('Confira o valor.'); if (!v('dvenc')) return erro('Escolha a data.');
    const a = bd.despesas.find(d => d.id === f.dataset.id), fixa = $('#dfixa').checked ? 1 : 0, n = { desc: v('ddesc'), valor, cat: v('dcat'), venc: v('dvenc'), pagoEm: $('#dpago').checked ? (a && a.pagoEm) || diaDe(Date.now()) : '', fixa, dia: +v('dvenc').slice(8), estoque: v('dcat') === 'Estoque' ? 1 : 0 };
    if (a) { Object.assign(a, n); if (fixa && !a.serie) a.serie = novoId(); if (a.serie) bd.despesas.filter(d => d.serie === a.serie).forEach(d => { d.fixa = fixa; }); } else bd.despesas.push({ id: novoId(), ...n, ...(fixa ? { serie: novoId() } : {}) });
    gerarFixas(); pronto('Despesa salva.');
  },
  fcad(f, v, erro) {
    const p = produto(f.dataset.id), preco = numero(v('ppreco')), custo = v('pcusto') ? numero(v('pcusto')) : 0, min = parseInt(v('pmin') || 0, 10), op = {}, de = v('pde') ? numero(v('pde')) : 0;
    if (!v('pnome')) return erro('Escreva o nome.'); if (!(preco > 0)) return erro('Confira o preço.'); if (isNaN(custo)) return erro('Confira o custo.'); if (isNaN(de) || (de && de <= preco)) return erro('O preço antigo precisa ser maior que o atual.');
    v('pop').split('\n').forEach(l => { const [n, ...r] = l.split(':'), o = [...new Set(r.join(':').split(',').map(s => s.trim()).filter(Boolean))]; if (n.trim() && o.length) op[n.trim()] = o; });
    const novo = { nome: v('pnome'), info: v('pinfo'), preco, custo, min, sku: v('psku'), cat: v('pcat'), urg: $('#purg').checked ? 1 : 0, dest: $('#pdest').checked ? 1 : 0, novo: $('#pnovo').checked ? 1 : 0, de, op: Object.keys(op).length ? op : undefined };
    if (novaFoto) novo.foto = novaFoto; const x = p || { id: 'p' + novoId(), est: 0 }, antes = { ...(x.vs || {}) }, cs = combos(x);
    const acerto = (k, q) => { const d = q - (x.vs && k ? x.vs[k] || 0 : x.est); if (d) movimentar(x.id, k, d, p ? 'Acerto' : 'Cadastro'); };
    if (x.vs) { for (const [i, k] of cs.entries()) { const q = parseInt(v('vs-' + i) || 0, 10); if (!(q >= 0)) return erro('Confira o estoque de ' + k + '.'); antes[k] = q; } }
    const est = $('#pest') ? parseInt(v('pest'), 10) : 0; if ($('#pest') && !(est >= 0)) return erro('Confira o estoque.');
    if (!p) bd.produtos.unshift(x); if (x.vs) cs.forEach(k => acerto(k, antes[k])); else if (!novo.op) acerto('', est);
    Object.assign(x, novo); const c = combos(x); if (c.length) { x.vs = Object.fromEntries(c.map(k => [k, antes[k] || 0])); if (!cs.length && est) x.vs[c[0]] = est; somarEstoque(x); } else if (x.vs) { delete x.vs; }
    pronto('Produto salvo.');
  },
  freaj(f, v, erro) { const k = numero(v('jpct')), s = +v('jsin'); if (!(k > 0) || (s < 0 && k >= 90)) return erro('Confira a porcentagem.'); const l = bd.produtos.filter(p => !v('jcat') || p.cat === v('jcat')); l.forEach(p => { p.preco = cent(Math.max(.9, Math.round(p.preco * (1 + s * k / 100) + .1) - .1)); if (p.de && p.de <= p.preco) p.de = 0; }); pronto(`${l.length} preços reajustados.`); },
  fforn(f, v) { const a = bd.fornecedores.find(x => x.id === f.dataset.id), n = { nome: v('onome'), tel: digitos(v('otel')), obs: v('oobs') }; if (a) Object.assign(a, n); else bd.fornecedores.push({ id: novoId(), ...n }); pronto('Fornecedor salvo.'); },
  facer(f, v, erro) { const p = produto(v('aprod')), op = $('#aop') ? v('aop') : '', q = parseInt(v('aq'), 10), s = v('asin'); if (!(q > 0)) return erro('Confira a quantidade.'); if (s[0] === '-' && q > estoque(p, op)) return erro(`Só tem ${estoque(p, op)} em estoque.`); movimentar(p.id, op, s[0] === '-' ? -q : q, s.slice(1)); pronto('Estoque acertado.'); },
  fcup(f, v, erro) { const cod = v('ucod').toUpperCase().replace(/\s/g, ''), a = bd.cupons.find(c => c.cod === f.dataset.id), tipo = v('utipo'), valor = tipo === 'frete' ? 0 : numero(v('uval')), min = v('umin') ? numero(v('umin')) : 0; if (!cod) return erro('Escreva o código.'); if (bd.cupons.some(c => c.cod === cod && c !== a)) return erro('Já existe um cupom com esse código.'); if (tipo !== 'frete' && !(valor > 0)) return erro('Confira o desconto.'); if (tipo === 'pct' && valor > 100) return erro('A porcentagem vai até 100.'); if (isNaN(min)) return erro('Confira a compra mínima.'); const n = { cod, tipo, valor, min, max: parseInt(v('umax') || 0, 10), ate: v('uate'), ativo: $('#uat').checked }; if (a) Object.assign(a, n); else bd.cupons.unshift({ ...n, usos: 0 }); pronto('Cupom salvo.'); },
  fmeta(f, v, erro) { const m = numero(v('xmeta')); if (isNaN(m)) return erro('Confira o valor.'); bd.config.meta = m; pronto('Meta salva.'); },
  fmsg(f, v) { Object.keys(MSGS).forEach(k => { const t = v('m-' + k); if (t && t !== MSGS[k][1]) bd.config.msgs[k] = t; else delete bd.config.msgs[k]; }); pronto('Mensagens salvas.'); },
  fzon(f, v, erro) {
    const km = bd.zonas.map((z, i) => parseInt(v('zk-' + i), 10)), ns = {}, sp = numero(v('ccsp')), br = numero(v('ccbr')), dias = bd.config.dias.map((d, i) => ({ on: $('#zd-' + i).checked, abre: v('za-' + i), fecha: v('zf-' + i) }));
    f.querySelectorAll('[data-n]').forEach(i => { ns[i.dataset.n] = numero(i.value); });
    if (km.some(k => !(k > 0)) || Object.values(ns).some(isNaN) || !(ns.kmh > 0) || isNaN(sp) || isNaN(br)) return erro('Confira os números: há um campo vazio ou inválido.');
    const r = dias.findIndex(d => d.on && (!d.abre || !d.fecha || minutos(d.abre) >= minutos(d.fecha))); if (r >= 0) return erro(`${SEMANA[r]}: o último envio precisa ser depois da abertura.`);
    bd.zonas.forEach((z, i) => { z.km = km[i]; }); Object.assign(bd.config, ns, { expressa: $('#cexp').checked, dias, correioSp: sp, correioBr: br }); bd.zonas.forEach(calcular); pronto('Entrega salva.');
  },
  floja(f, v, erro) { const t = {}; for (const k of Object.keys(PAGAMENTOS)) { t[k] = v('lt-' + k) ? numero(v('lt-' + k)) : 0; if (isNaN(t[k]) || t[k] >= 100) return erro('Confira as taxas.'); } f.querySelectorAll('[data-k]').forEach(i => { bd.config[i.dataset.k] = i.value.trim(); }); Object.assign(bd.config, { taxas: t, pausada: $('#lpausa').checked, validadePix: Math.min(1440, Math.max(10, parseInt(v('lval'), 10) || 60)), cicloPadrao: Math.max(5, parseInt(v('lciclo'), 10) || 25) }); pronto('Dados salvos.'); }
};
function salvarPainel(f) { const g = SALVAR[f.id]; if (!g) return; const e = f.querySelector('.erro'); if (e) e.textContent = ''; g(f, id => $('#' + id).value.trim(), t => { e.textContent = t; e.scrollIntoView({ block: 'center' }); }); }
setInterval(() => { if (location.hash === '#painel' && ['inicio', 'pedidos'].includes(aba) && !$('#folha').open && !(document.activeElement && document.activeElement.matches('input'))) verPainel(true); }, 60000);
Object.assign(ACOES, ACOES_BANCO);
