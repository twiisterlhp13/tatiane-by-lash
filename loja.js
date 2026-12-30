/* Vitrine: abertura, produtos, sacola e fechamento do pedido. */
const $ = s => document.querySelector(s);
let filtro = 'tudo', curva = '', busca = '', entrega = '', ultimo = null;

const sacolaTotal = () => somaItens(bd.sacola);
const qtdSacola = () => bd.sacola.reduce((t, i) => t + i.q, 0);
const naSacola = id => bd.sacola.filter(i => i.id === id).reduce((t, i) => t + i.q, 0);

function avisar(t) { const a = $('#aviso'); a.textContent = t; a.className = 'on'; clearTimeout(avisar.t); avisar.t = setTimeout(() => a.className = '', 2800); }
function abrirFolha(html, classe = '') { const f = $('#folha'); f.className = classe; f.innerHTML = html; if (!f.open) f.showModal(); f.scrollTop = 0; }
const fecharFolha = () => $('#folha').close();
const mascaraCep = v => { v = digitos(v).slice(0, 8); return v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v; };

function respostaCep() {
  if (digitos(bd.cep).length !== 8) return '';
  const e = expressa(bd.cep);
  if (e.ok) return `<p class="res">${ic('raio')}<span><b>${e.fechado ? `Expressa em até ${e.z.max} min` : 'Chega até ' + e.chega}</b>${h(e.z.nome)}, frete ${real(e.z.frete)}. ${e.fechado ? `Fechada agora: sai ${h(e.volta)}.` : 'Conta a partir do Pix confirmado.'}</span></p>`;
  if (e.motivo === 'pausada') return `<p class="res">${ic('caixa')}<span><b>Expressa pausada agora</b>Você ainda pode receber pelos Correios.</span></p>`;
  return `<p class="res">${ic('caixa')}<span><b>Enviamos pelos Correios</b>Seu CEP fica fora da área da expressa. Frete ${real(freteCorreio(bd.cep))}.</span></p>`;
}
const textoCep = () => { const e = expressa(bd.cep); return digitos(bd.cep).length !== 8 ? 'Informe seu CEP' : e.ok ? `${h(e.z.nome)}, ${e.z.max} min` : 'Envio por Correios'; };

const preco = p => `<span class="pr">${p.de > p.preco ? `<s>${real(p.de)}</s>` : ''}<strong>${real(p.preco)}</strong></span>`;
function cartao(p) {
  const selo = p.est < 1 ? 'Esgotado' : p.de > p.preco ? `${Math.round((1 - p.preco / p.de) * 100)}% off` : p.est <= 3 ? `Últimas ${p.est}` : p.novo ? 'Novo' : '';
  return `<article class="${p.est < 1 ? 'fim' : ''}"><div class="foto"><button data-a="ver" data-id="${h(p.id)}" aria-label="Ver ${h(p.nome)}">${foto(p)}</button>${selo ? `<em>${selo}</em>` : ''}${p.foto ? '' : '<small>Foto ilustrativa</small>'}
  <button class="add" data-a="${p.op ? 'ver' : 'add'}" data-id="${h(p.id)}" ${p.est < 1 ? 'disabled' : ''} aria-label="${p.op ? 'Escolher opções de' : 'Pôr na sacola'} ${h(p.nome)}">${ic('mais')}</button></div>
  <h3>${h(p.nome)}</h3><p>${h(p.info)}</p>${preco(p)}</article>`;
}
const visiveis = () => bd.produtos.filter(p => !p.oculto);
function listaProdutos() {
  const sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), b = sem(busca.trim());
  const l = visiveis().filter(p => (filtro === 'tudo' || (filtro === 'urgente' ? p.urg : filtro === 'promo' ? p.de > p.preco : p.cat === filtro)) && (!curva || ((p.op || {}).Curvatura || []).includes(curva))
    && (!b || b.split(/\s+/).every(t => (' ' + sem([p.nome, p.info, ...Object.values(p.op || {}).flat()].join(' '))).includes(t.length < 3 ? ' ' + t : t))));
  return (curva ? `<p class="ativo">Curvatura ${curva}<button data-a="curva" data-id="">Limpar</button></p>` : '') + (l.map(cartao).join('') || `<p class="vazio">Nenhum produto encontrado. Tente outro nome ou veja todos.</p>`);
}
const trilho = (id, t, l) => l.length ? `<section class="trilho"><div class="cab"><h2>${t}</h2><div class="setas"><button data-a="rolar" data-id="-1" aria-label="Anteriores">${ic('volta')}</button><button data-a="rolar" data-id="1" aria-label="Próximos">${ic('vai')}</button></div></div><div class="fila" id="${id}" tabindex="0" role="group" aria-label="${t}">${l.map(cartao).join('')}</div></section>` : '';
/** "Todos os dias, das 08:00 às 20:00" ou só os dias que abrem. */
function horario() {
  const d = bd.config.dias, on = d.map((x, i) => x.on ? i : -1).filter(i => i >= 0); if (!on.length) return '';
  const iguais = on.every(i => d[i].abre === d[on[0]].abre && d[i].fecha === d[on[0]].fecha);
  return iguais ? `${on.length === 7 ? 'Todos os dias' : on.map(i => SEMANA[i]).join(', ')}, das ${h(d[on[0]].abre)} às ${h(d[on[0]].fecha)}.` : on.map(i => `${SEMANA[i]} ${h(d[i].abre)} às ${h(d[i].fecha)}`).join(', ') + '.';
}
const DEPTOS = [['tudo', 'Todos'], ...CATEGORIAS, ['promo', 'Promoções'], ['urgente', 'Socorro agora']];

function verLoja() {
  const c = bd.config, rep = bd.meus[0], zs = [...atendidas()].sort((a, b) => a.max - b.max), rapida = zs[0], grupos = [...new Set(zs.map(z => z.grupo))], v = visiveis();
  $('#app').innerHTML = `
  <p class="faixa">${c.pausada ? '<span>Loja em pausa: estamos sem receber pedidos agora</span>' : c.aviso ? `<span>${h(c.aviso)}</span>` : rapida ? `<span>${h(rapida.grupo)} a partir de ${rapida.max} minutos</span>` : ''}<span>Enviamos para todo o Brasil</span></p>
  <header class="topo"><a class="nome" href="#inicio" data-a="inicio" aria-label="Tatiane by Lash, início">${marca()}</a>
    <label class="busca">${ic('busca')}<input id="busca" type="search" placeholder="Buscar cola, pinça, D 11" aria-label="Buscar produto" value="${h(busca)}"></label>
    <button class="local" data-a="ircep">${ic('pino')}<span><small>Entregar em</small><b id="tcep">${textoCep()}</b></span></button>
    <button class="bolsa" data-a="sacola" aria-label="Abrir sacola">${ic('sacola')}<b id="qtd">${qtdSacola()}</b></button></header>
  <nav class="deptos" aria-label="Departamentos">${DEPTOS.map(([k, n]) => `<button data-a="depto" data-id="${k}">${n}</button>`).join('')}</nav>
  <main>
  <section class="abre" id="inicio"><picture><source media="(min-width:860px)" srcset="img/capa-real.webp"><img src="img/capa-real-m.webp" alt="Olho de cliente com extensão de cílios em volume" width="900" height="710"></picture>
    <div class="txt"><h1>Acabou no meio do atendimento?</h1><p>Cílios, cola e descartáveis na sua porta. ${rapida ? `Na ${h(rapida.grupo.toLowerCase())}, a partir de ${rapida.max} minutos.` : ''}</p>
    <form id="fcep"><label for="cep">Veja a que horas chega</label><div><input id="cep" inputmode="numeric" autocomplete="postal-code" placeholder="Seu CEP" maxlength="9" value="${h(bd.cep)}"><button>Consultar</button></div></form><div id="rcep" aria-live="polite">${respostaCep()}</div></div></section>
  ${rep && rep.codigo ? `<section class="repor"><div><b>Pedido ${rep.num}</b><span>Veja em que etapa está</span></div><a href="#pedido/${h(rep.codigo)}">Acompanhar</a></section>` : ''}
  ${rep ? `<section class="repor"><div><b>Repor o de sempre</b><span>${h(rep.itens.map(i => i.q + ' ' + i.nome + (i.op ? ' (' + i.op + ')' : '')).join(', '))}</span></div><button data-a="repetir">Pôr na sacola</button></section>` : ''}
  ${trilho('destaques', 'Destaques', v.filter(p => p.dest))}
  <section class="curvas"><h2>Compre pela curvatura</h2><div>${Object.entries(CURVAS).map(([k, x]) => `<button data-a="curva" data-id="${k}">${fio(k)}<b>${k}</b><span>${x[2]}</span></button>`).join('')}</div></section>
  ${trilho('novos', 'Lançamentos', v.filter(p => p.novo))}
  <section class="express" id="entrega"><img src="img/expressa.webp" alt="Sacola preta da Tatiane by Lash com produtos" width="1400" height="1120" loading="lazy"><div><h2>Do estoque à sua maca, sem parar o atendimento</h2>
    <p>Pix confirmado, pedido separado, motoboy a caminho. ${horario()}</p>
    ${grupos.map((g, i) => { const l = zs.filter(z => z.grupo === g), t = l.at(-1).max; return `<details ${i ? '' : 'open'}><summary><span>${h(g)}</span><b>${l[0].max === t ? t : l[0].max + ' a ' + t} min</b>${ic('mais')}</summary><ul>${l.map(z => `<li><span>${h(z.nome)}</span><b>${z.max} min</b><i>${real(z.frete)}</i></li>`).join('')}</ul></details>`; }).join('')}<small>Prazo máximo estimado, contado do Pix confirmado. Trânsito e chuva podem atrasar.</small></div></section>
  ${trilho('promos', 'Promoções', v.filter(p => p.de > p.preco))}
  <section class="vitrine" id="produtos"><div class="cab"><h2>Loja completa</h2></div>
    <div class="filtros" role="group" aria-label="Filtrar">${DEPTOS.map(([k, n]) => `<button data-a="filtro" data-id="${k}" aria-pressed="${filtro === k}">${n}</button>`).join('')}</div>
    <div class="grade" id="grade">${listaProdutos()}</div><p class="nota">Loja em montagem: produtos, imagens, preços e fretes são exemplos.</p></section>
  <section class="modos"><div>${ic('raio')}<h3>Expressa</h3><p>São Paulo e Grande São Paulo, por motoboy da Uber, ${zs.length ? 'a partir de ' + real(Math.min(...zs.map(z => z.frete))) : 'conforme a distância'}.</p></div>
    <div>${ic('caixa')}<h3>Correios</h3><p>Todo o Brasil, com rastreio pelo WhatsApp. ${real(c.correioSp)} no estado de São Paulo e ${real(c.correioBr)} nos outros.</p></div>
    <div>${ic('loja')}<h3>Retirada</h3><p>Sem frete, na zona leste. Horário e endereço combinados pelo WhatsApp.</p></div></section>
  </main>
  <footer><img class="logo" src="img/logo.webp" alt="Logo da Tatiane by Lash" width="900" height="686" loading="lazy"><div class="cols"><p>Insumos para lash designers. Para quem vive disso e para quem está começando.</p>
    <ul>${DEPTOS.slice(1, 6).map(([k, n]) => `<li><button data-a="depto" data-id="${k}">${n}</button></li>`).join('')}</ul>
    <ul>${c.whatsapp ? `<li><a href="${h(linkZap(c.whatsapp, 'Oi! Vim pela loja.'))}" target="_blank" rel="noopener">WhatsApp</a></li>` : ''}${c.instagram ? `<li>${h(c.instagram)}</li>` : ''}<li><a href="#entrega">Prazos de entrega</a></li><li><a href="#painel">Painel da loja (teste)</a></li></ul></div>
    <small>${['Tatiane by Lash', c.endereco, c.cnpj && 'CNPJ ' + c.cnpj, 'Pagamento por Pix'].filter(Boolean).map(h).join(' · ')}</small></footer>`;
}

/* ---------- produto ---------- */
function verProduto(id) {
  const p = produto(id); if (!p) return;
  const e = expressa(bd.cep);
  abrirFolha(`<button class="fecha" data-a="fechar" aria-label="Fechar">${ic('x')}</button><div class="det"><div class="foto">${foto(p)}</div><form id="fprod" data-id="${h(id)}"><h2>${h(p.nome)}</h2><p>${h(p.info)}</p><p class="preco">${preco(p)}</p>
    ${Object.entries(p.op || {}).map(([n, v]) => `<fieldset><legend>${h(n)}</legend>${v.map((o, i) => `<label><input type="radio" name="${h(n)}" value="${h(o)}" ${(curva && v.includes(curva) ? o === curva : i === 0 && v.length < 4) ? 'checked' : ''} required><span>${h(o)}</span></label>`).join('')}</fieldset>`).join('')}
    <p class="erro" role="alert"></p><button class="forte" ${p.est < 1 ? 'disabled' : ''}>${p.est < 1 ? 'Esgotado' : 'Pôr na sacola'}</button>${e.ok ? `<p class="mini">${ic('raio')}${h(e.texto)}</p>` : ''}</form></div>`, 'larga'); marcarEsgotados();
}
/** Risca o que está esgotado na combinação escolhida. */
function marcarEsgotados() {
  const f = $('#fprod'), p = f && produto(f.dataset.id); if (!p || !p.vs) return;
  const gs = Object.keys(p.op), ult = gs.at(-1), antes = gs.slice(0, -1).map(g => f.elements[g].value);
  f.querySelectorAll(`[name="${CSS.escape(ult)}"]`).forEach(i => { const tem = antes.every(Boolean) ? (p.vs[[...antes, i.value].join(', ')] || 0) > 0 : true; i.disabled = !tem; if (!tem) i.checked = false; });
}
function adicionar(id, op = '', q = 1) {
  const p = produto(id); if (!p) return false;
  const tem = estoque(p, op), ja = bd.sacola.filter(i => i.id === id && i.op === op).reduce((t, i) => t + i.q, 0);
  if (ja + q > tem) { avisar(tem ? `Só temos ${tem} em estoque${op ? ' em ' + op : ''}.` : 'Essa opção está esgotada.'); return false; }
  const i = bd.sacola.find(i => i.id === id && i.op === op);
  if (i) i.q += q; else bd.sacola.push({ id, nome: p.nome, op, q, preco: p.preco });
  salvar(); contar(); return true;
}
const contar = () => { const q = $('#qtd'); if (q) q.textContent = qtdSacola(); };

/* ---------- sacola ---------- */
/** Preço e estoque sempre vêm do cadastro atual, nunca da sacola antiga. */
function conferirSacola() {
  bd.sacola = bd.sacola.filter(i => { const p = produto(i.id); if (!p || p.oculto) return false; i.preco = p.preco; i.nome = p.nome; return true; });
}
function verSacola() {
  conferirSacola();
  abrirFolha(`<button class="fecha" data-a="fechar" aria-label="Fechar">${ic('x')}</button><h2>Sua sacola</h2>
  ${bd.sacola.length ? `<ul class="itens">${bd.sacola.map((i, n) => `<li><span class="mini-foto">${foto(produto(i.id))}</span><div><b>${h(i.nome)}</b><small>${h(i.op || produto(i.id).info)}</small><div class="qt"><button data-a="menos" data-id="${n}" aria-label="Diminuir">${ic('menos')}</button><output>${i.q}</output><button data-a="maisum" data-id="${n}" aria-label="Aumentar">${ic('mais')}</button></div></div><strong>${real(i.preco * i.q)}</strong></li>`).join('')}</ul>
  <p class="soma"><span>Produtos</span><b>${real(sacolaTotal())}</b></p><button class="forte" data-a="fechamento">Escolher entrega</button>` : `<p class="vazio">Sua sacola está vazia. Escolha os produtos e eles aparecem aqui.</p><button class="forte" data-a="fechar">Ver produtos</button>`}`, 'lado');
}

/* ---------- fechamento ---------- */
function opcoesEntrega() {
  const cep = bd.cep, e = expressa(cep), total = sacolaTotal(), alto = total > bd.config.tetoExpressa, l = [];
  if (digitos(cep).length === 8) {
    if (e.ok) l.push({ k: 'expressa', n: 'Expressa', t: alto ? `Disponível para pedidos de até ${real(bd.config.tetoExpressa)} em produtos.` : e.texto, f: e.z.frete, off: alto, z: e.z });
    l.push({ k: 'correio', n: 'Correios', t: 'Prazo e rastreio enviados pelo WhatsApp.', f: freteCorreio(cep) });
  }
  l.push({ k: 'retirada', n: 'Retirada', t: 'Horário e endereço combinados pelo WhatsApp.', f: 0 });
  if (!l.some(o => o.k === entrega && !o.off)) entrega = (l.find(o => !o.off) || {}).k;
  return l;
}
function blocoEntrega() {
  const l = opcoesEntrega(), s = l.find(o => o.k === entrega), t = sacolaTotal(), x = bd.cupom ? cupom(bd.cupom, t, s.f) : {}, cp = x.erro ? {} : x, f = cp.c ? cp.frete : s.f;
  return `<fieldset class="modo"><legend>Como quer receber?</legend>${l.map(o => `<label class="${o.off ? 'off' : ''}"><input type="radio" name="entrega" value="${o.k}" ${o.k === entrega ? 'checked' : ''} ${o.off ? 'disabled' : ''}><span><b>${o.k === 'expressa' ? ic('raio') : ''}${o.n}</b><small>${h(o.t)}</small></span><strong>${o.f ? real(o.f) : 'Grátis'}</strong></label>`).join('')}</fieldset>
  ${cp.c ? `<p class="soma cup"><span>Cupom ${h(cp.c.cod)} <button type="button" data-a="tiracupom">Tirar</button></span><b>${cp.texto}</b></p>` : `<label class="lcup" for="fcupom">Cupom de desconto<span><input id="fcupom" autocapitalize="characters" autocomplete="off"><button type="button" class="claro" data-a="poecupom">Aplicar</button></span></label><p class="erro" id="ecupom" role="alert"></p>`}
  <p class="soma"><span>Produtos</span><b>${real(t)}</b></p><p class="soma"><span>Frete</span><b>${f ? real(f) : 'Grátis'}</b></p><p class="soma total"><span>Total no Pix</span><b>${real(cent(t - (cp.desc || 0) + f))}</b></p>`;
}
function verFechamento() {
  if (LIGADA) atualizarVitrine().then(() => { if ($('#bent')) { conferirSacola(); refazerEntrega(); } }, () => 0);
  conferirSacola(); if (!bd.sacola.length) return verSacola();
  const c = bd.cliente, campo = (id, r, at = '') => `<label for="${id}">${r}<input id="${id}" value="${h(c[id] || '')}" ${at}></label>`;
  abrirFolha(`<button class="fecha" data-a="fechar" aria-label="Fechar">${ic('x')}</button><button class="volta" data-a="sacola">${ic('volta')}Sacola</button><h2>Entrega</h2><form id="fped" novalidate>
    ${campo('fnome', 'Seu nome', 'autocomplete="name"')}${campo('ftel', 'WhatsApp com DDD', 'inputmode="tel" autocomplete="tel" placeholder="(11) 90000-0000"')}
    <label for="fcepx">CEP<input id="fcepx" inputmode="numeric" maxlength="9" autocomplete="postal-code" value="${h(bd.cep)}"></label>
    <div id="ender">${campo('fend', 'Rua e número', 'autocomplete="address-line1"')}${campo('fcomp', 'Complemento e bairro', 'autocomplete="address-line2"')}${campo('fcid', 'Cidade', 'autocomplete="address-level2"')}</div>
    <div id="bent">${blocoEntrega()}</div><label for="fobs">Observação (opcional)<input id="fobs" value="${h(c.fobs || '')}" placeholder="Ex.: tocar a campainha 2"></label>
    <p class="erro" role="alert"></p><button class="forte">Fazer pedido</button></form>`, 'lado');
  ajustarEndereco();
}
const ajustarEndereco = () => { const e = $('#ender'); if (e) e.hidden = entrega === 'retirada'; };
function refazerEntrega() { $('#bent').innerHTML = blocoEntrega(); ajustarEndereco(); }

async function fazerPedido() {
  const v = id => $('#' + id).value.trim(), erro = (t, id) => { $('#fped > .erro').textContent = t; if (id) $('#' + id).focus(); };
  if (v('fnome').length < 2) return erro('Escreva seu nome.', 'fnome');
  const tel = digitos(v('ftel')); if (tel.length < 10 || tel.length > 13) return erro('Confira o WhatsApp com DDD.', 'ftel');
  const op = opcoesEntrega().find(o => o.k === entrega);
  if (entrega !== 'retirada') { if (digitos(bd.cep).length !== 8) return erro('Confira o CEP.', 'fcepx'); if (!/\d/.test(v('fend'))) return erro('Escreva a rua e o número.', 'fend'); if (!v('fcid')) return erro('Escreva a cidade.', 'fcid'); }
  conferirSacola();
  if (bd.config.pausada) return erro('A loja está em pausa agora. Tente mais tarde.');
  const falta = bd.sacola.find(i => i.q > estoque(produto(i.id), i.op));
  if (falta) return erro(`${falta.nome}${falta.op ? ' (' + falta.op + ')' : ''}: só temos ${estoque(produto(falta.id), falta.op)} em estoque. Ajuste a sacola.`);
  if (LIGADA) return enviarPedido(v, erro, tel, op);
  const num = Math.max(0, ...bd.pedidos.map(p => p.num)) + 1, cp = bd.cupom ? cupom(bd.cupom, sacolaTotal(), op.f) : {};
  if (cp.erro) { bd.cupom = ''; refazerEntrega(); return erro(cp.erro); }
  const p = { num, criado: Date.now(), status: 'novo', entrega, zona: op.z ? op.z.nome : '', grupo: op.z ? op.z.grupo : '', prazo: op.z ? op.z.max : 0, canal: 'site', pag: 'pix', frete: cp.c ? cp.frete : op.f, freteCheio: op.f, desconto: cp.desc || 0, cupom: cp.c ? cp.c.cod : '', nome: v('fnome'), tel, cep: entrega === 'retirada' ? '' : bd.cep, end: entrega === 'retirada' ? '' : [v('fend'), v('fcomp'), v('fcid')].filter(Boolean).join(', '), obs: v('fobs'), itens: bd.sacola.map(i => ({ ...i, custo: produto(i.id).custo || 0 })) };
  p.itens.forEach(i => movimentar(i.id, i.op, -i.q, 'Venda', 'Pedido ' + num)); if (cp.c) cp.c.usos++;
  bd.pedidos.unshift(p); bd.meus.unshift({ num, itens: structuredClone(p.itens) }); bd.meus.length = Math.min(bd.meus.length, 5);
  bd.sacola = []; bd.cupom = ''; salvar(); ultimo = p; verLoja(); verPronto(p);
}
const totalPedido = p => cent(somaItens(p.itens) - (p.desconto || 0) + p.frete);
const nomeEntrega = p => ({ expressa: 'Expressa', correio: 'Correios', retirada: 'Retirada' }[p.entrega]);
function textoPedido(p) {
  return `Oi! Fiz o pedido *${p.num}* na Tatiane by Lash.\n\n${p.itens.map(i => `${i.q}x ${i.nome}${i.op ? ' (' + i.op + ')' : ''}: ${real(i.preco * i.q)}`).join('\n')}${p.desconto ? '\nDesconto: -' + real(p.desconto) : ''}\n\nEntrega: ${nomeEntrega(p)}, ${real(p.frete)}\n*Total: ${real(totalPedido(p))}*\n\n${p.nome}${p.end ? '\n' + p.end + '\nCEP ' + p.cep : ''}${p.obs ? '\nObs.: ' + p.obs : ''}\n\nVou mandar o comprovante do Pix aqui.`;
}
/** Manda o pedido ao banco, que confere preço, frete, cupom e estoque e devolve o número. */
async function enviarPedido(v, erro, tel, op) {
  const b = $('#fped > .forte'); if (b.disabled) return; b.disabled = true; b.textContent = 'Enviando pedido';
  const cp = bd.cupom ? cupom(bd.cupom, sacolaTotal(), op.f) : {};
  const total = cent(sacolaTotal() - (cp.desc || 0) + (cp.c ? cp.frete : op.f));
  // a chave repete enquanto o pedido for o mesmo: dois toques, ou internet caindo, não criam dois pedidos
  const corpo = { nome: v('fnome'), tel, cep: bd.cep, end: entrega === 'retirada' ? '' : [v('fend'), v('fcomp'), v('fcid')].filter(Boolean).join(', '), obs: v('fobs'), entrega, cupom: cp.c ? cp.c.cod : '', total, itens: bd.sacola.map(i => ({ id: i.id, op: i.op, q: i.q })) };
  const marca = JSON.stringify(corpo); if (!bd.envio || bd.envio.marca !== marca) bd.envio = { marca, chave: crypto.randomUUID() }; guardar();
  try {
    const p = await chamar('criar_pedido', { p: { ...corpo, chave: bd.envio.chave } });
    bd.meus.unshift({ num: p.num, codigo: p.codigo, itens: p.itens }); bd.meus.length = Math.min(bd.meus.length, 5);
    Object.assign(bd, { sacola: [], cupom: '', cupomLido: null, envio: null }); guardar();
    fecharFolha(); location.hash = '#pedido/' + p.codigo;
  } catch (e) {
    await atualizarVitrine().catch(() => 0); conferirSacola(); refazerEntrega();
    b.disabled = false; b.textContent = 'Fazer pedido'; erro(e.message);
  }
}

/* ---------- acompanhamento do pedido, pelo link que só a cliente tem ---------- */
let acompanha = '', relogioPedido = 0;
async function verAcompanha(codigo, quieto) {
  acompanha = codigo; clearTimeout(relogioPedido);
  if (!quieto) $('#app').innerHTML = `<header class="topo adm"><a class="nome" href="#inicio">${marca()}</a><a class="ver" href="#inicio">Voltar à loja</a></header><main class="acomp" id="acomp" aria-live="polite"><p class="vazio">Buscando seu pedido.</p></main>`;
  let p; try { p = await chamar('ver_pedido', { p_codigo: codigo }); } catch (e) { p = undefined; }
  if (acompanha !== codigo || !$('#acomp')) return;
  if (p === null) { $('#acomp').innerHTML = '<h1>Pedido não encontrado</h1><p>Confira se o link está completo ou chame a loja no WhatsApp.</p>'; return; }
  relogioPedido = setTimeout(() => { if (location.hash === '#pedido/' + codigo) verAcompanha(codigo, true); }, document.hidden ? 60000 : 15000);
  if (!p) { if (!quieto) $('#acomp').innerHTML = '<h1>Sem conexão agora</h1><p>Vou tentar de novo sozinha em alguns segundos.</p>'; return; }
  const html = telaAcompanha(p, codigo); if (verAcompanha.html !== html || !quieto) { $('#acomp').innerHTML = html; verAcompanha.html = html; }
}
function telaAcompanha(p, codigo) {
  const c = bd.config, hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }), ordem = ['novo', 'pago', 'separado', 'caminho', 'entregue'], n = ordem.indexOf(p.status), ret = p.entrega === 'retirada';
  const nomes = ['Pedido recebido', 'Pagamento confirmado', ret ? 'Pronto para retirar' : 'Pedido separado', 'Saiu para entrega', ret ? 'Retirado' : 'Entregue'].filter((_, i) => !(ret && i === 3)), at = ret && n > 2 ? n - 1 : n;
  const link = /^https:\/\//.test(p.rastreio || '');
  return `<h1>Pedido ${p.num}</h1>${p.status === 'cancelado' ? `<p class="res claroo"><span><b>${p.motivo === 'vencido' ? 'O tempo para pagar terminou' : 'Pedido cancelado'}</b>${p.motivo === 'vencido' ? 'Os produtos voltaram para a loja. Se você já pagou, chame a gente no WhatsApp.' : 'Qualquer dúvida, chame a gente no WhatsApp.'}</span></p>` : `<ol class="etapas">${nomes.map((t, i) => `<li class="${i < at ? 'ok' : i === at ? 'ok ja' : ''}" ${i === at ? 'aria-current="step"' : ''}>${t}</li>`).join('')}</ol>`}
  ${p.status === 'novo' ? `<section class="cx"><h2>Pague com Pix</h2><p class="gde">${real(totalPedido(p))}</p>${p.venceEm ? `<p>Seus produtos ficam reservados até ${hora(p.venceEm)}.</p>` : ''}${c.pixChave ? `<label for="copia">Pix copia e cola<textarea id="copia" readonly rows="4">${h(pix(totalPedido(p), p.num))}</textarea></label><button class="forte" data-a="copiarpix">Copiar código Pix</button>` : '<p>A loja vai mandar a chave Pix pelo WhatsApp.</p>'}<p class="nota">Depois de pagar, mande o comprovante. Esta página muda sozinha quando o pagamento for confirmado.</p></section>` : ''}
  ${p.entrega === 'expressa' && p.pagoEm && ['pago', 'separado', 'caminho'].includes(p.status) ? `<section class="cx"><h2>Chega ${diaDe(chegaEm(p)) === diaDe(Date.now()) ? '' : dataBr(diaDe(chegaEm(p))) + ', '}até ${hora(chegaEm(p))}</h2><p>${h(p.zona)}. Trânsito e chuva podem atrasar.</p></section>` : ''}
  ${p.rastreio ? `<section class="cx"><h2>Acompanhe a entrega</h2>${link ? `<a class="claro" href="${h(p.rastreio)}" target="_blank" rel="noopener">Abrir rastreio</a>` : `<p>Código: <b>${h(p.rastreio)}</b></p>`}</section>` : ''}
  <section class="cx"><h2>Resumo</h2><ul class="linhas">${p.itens.map(i => `<li><span>${i.q}x ${h(i.nome)}${i.op ? `<small>${h(i.op)}</small>` : ''}</span><b>${real(i.preco * i.q)}</b></li>`).join('')}${p.desconto ? `<li><span>Desconto ${h(p.cupom)}</span><b>-${real(p.desconto)}</b></li>` : ''}<li><span>${nomeEntrega(p)}${p.end ? `<small>${h(p.end)}</small>` : ''}</span><b>${p.frete ? real(p.frete) : 'Grátis'}</b></li><li class="tt"><span>Total</span><b>${real(totalPedido(p))}</b></li></ul></section>
  ${c.whatsapp ? `<a class="claro" href="${h(linkZap(c.whatsapp, p.status === 'novo' ? textoPedido(p) : `Oi! É sobre o pedido ${p.num}.`))}" target="_blank" rel="noopener">${p.status === 'novo' ? 'Enviar comprovante no WhatsApp' : 'Falar com a loja'}</a>` : ''}<button class="fino" data-a="copialink">Copiar o link deste pedido</button>`;
}
function verPronto(p) {
  const c = bd.config;
  abrirFolha(`<button class="fecha" data-a="fechar" aria-label="Fechar">${ic('x')}</button><h2>Pedido ${p.num} recebido</h2><p>Agora faça o Pix e mande o comprovante no WhatsApp.${p.entrega === 'expressa' ? ' O prazo da expressa começa quando o Pix for confirmado.' : ''}</p>
  <p class="valor">${real(totalPedido(p))}</p>
  ${c.pixChave ? `<label for="copia">Pix copia e cola<textarea id="copia" readonly rows="4">${h(pix(totalPedido(p), p.num))}</textarea></label><button class="claro" data-a="copiarpix">Copiar código Pix</button>` : `<p class="res claroo"><span><b>Chave Pix ainda não cadastrada</b>Ela entra no painel, em Loja. Depois disso, o código com o valor aparece aqui.</span></p>`}
  <a class="forte" href="${h(linkZap(c.whatsapp, textoPedido(p)))}" target="_blank" rel="noopener">Enviar pedido no WhatsApp</a>`, 'lado');
}

/* ---------- toques ---------- */
const ACOES = {
  fechar: fecharFolha, sacola: verSacola, fechamento: verFechamento, ver: verProduto, inicio: () => scrollTo(0, 0),
  add: id => adicionar(id) && avisar('Na sacola.'),
  filtro: (id, b, k = '') => { filtro = id; curva = k; busca = ''; $('#busca').value = ''; document.querySelectorAll('.filtros button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); $('#grade').innerHTML = listaProdutos(); },
  depto: id => { ACOES.filtro(id); $('#produtos').scrollIntoView(); },
  curva: k => { curva = k; filtro = 'tudo'; ACOES.filtro('tudo', null, k); if (k) $('#produtos').scrollIntoView(); },
  ircep: () => { scrollTo(0, 0); $('#cep').focus(); },
  rolar: (d, b) => { const f = b.closest('.trilho').querySelector('.fila'); f.scrollBy({ left: d * f.clientWidth * .8, behavior: 'smooth' }); },
  copialink: () => copiar(location.href, 'Link copiado. Guarde para acompanhar.'),
  poecupom: async () => { const c = $('#fcupom').value, t = sacolaTotal(); if (LIGADA) { try { bd.cupomLido = await chamar('conferir_cupom', { p_cod: c, p_total: t }); } catch (e) { $('#ecupom').textContent = e.message; return; } } const r = cupom(c, t, 0); if (r.erro) { $('#ecupom').textContent = r.erro; return; } bd.cupom = r.c.cod; salvar(); refazerEntrega(); },
  tiracupom: () => { bd.cupom = ''; salvar(); refazerEntrega(); },
  menos: n => { const i = bd.sacola[n]; if (--i.q < 1) bd.sacola.splice(n, 1); salvar(); contar(); verSacola(); },
  maisum: n => { const i = bd.sacola[n]; if (adicionar(i.id, i.op)) verSacola(); },
  repetir: () => { let falta = 0; bd.meus[0].itens.forEach(i => { if (!adicionar(i.id, i.op, i.q)) falta++; }); verSacola(); if (falta) avisar('Alguns itens não têm estoque agora.'); },
  copiarpix: () => copiar($('#copia').value, 'Código Pix copiado.')
};
function copiar(t, ok) { Promise.resolve().then(() => navigator.clipboard.writeText(t)).then(() => avisar(ok), () => avisar('Segure o texto para copiar.')); }

function rota() {
  document.body.classList.toggle('adm', location.hash === '#painel');
  const ped = /^#pedido\/([0-9a-f]{32})$/.exec(location.hash);
  if (ped && LIGADA) { document.body.classList.add('adm'); verAcompanha(ped[1]); scrollTo(0, 0); return; }
  if (location.hash === '#painel') { if (LIGADA && !logada()) entrar(); else verPainel(); scrollTo(0, 0); return; }
  if (!$('.abre')) verLoja();
  const alvo = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (alvo) alvo.scrollIntoView();
}
async function iniciar() {
  if (LIGADA) await ligar(); else carregar();
  rota(); addEventListener('hashchange', rota);
  document.addEventListener('click', e => {
    if (e.target.id === 'folha') return fecharFolha();
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const f = ACOES[b.dataset.a]; if (f) f(b.dataset.id, b);
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'cep' || t.id === 'fcepx') { t.value = mascaraCep(t.value); bd.cep = t.value; salvar(); if (t.id === 'cep') { $('#rcep').innerHTML = respostaCep(); $('#tcep').innerHTML = textoCep(); } else { entrega = ''; refazerEntrega(); } }
    else if (t.id === 'busca') { busca = t.value; filtro = 'tudo'; curva = ''; document.querySelectorAll('.filtros button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === 'tudo')); $('#grade').innerHTML = listaProdutos(); if (busca) $('#produtos').scrollIntoView({ behavior: 'instant' }); }
    else if (t.form && t.form.id === 'fprod') { marcarEsgotados(); t.form.querySelector('.erro').textContent = ''; }
    else if (t.name === 'entrega') { entrega = t.value; refazerEntrega(); $('#bent input:checked').focus(); }
    else if (t.form && t.form.id === 'fped' && t.id !== 'fcupom') { bd.cliente[t.id] = t.value; $('#fped > .erro').textContent = ''; salvar(); }
    else painelDigitou(t);
  });
  document.addEventListener('change', e => { painelMudou(e.target); const t = e.target; if (t.id === 'pfoto') lerFoto(t, f => { novaFoto = f; $('#pver').innerHTML = `<img src="${f}" alt="">`; });
    if (t.dataset.foto) lerFoto(t, f => { produto(t.dataset.foto).foto = f; avisar('Foto trocada.'); salvar(); verPainel(true); }); });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if (f.id === 'fcep') { $('#rcep').innerHTML = respostaCep() || '<p class="res">' + ic('pino') + '<span><b>CEP incompleto</b>Digite os 8 números.</span></p>'; $('#cep').blur(); }
    else if (f.id === 'fprod') { const p = produto(f.dataset.id), op = Object.keys(p.op || {}).map(n => f.elements[n].value).join(', '); if (adicionar(p.id, op)) verSacola(); }
    else if (f.id === 'fped') fazerPedido();
    else salvarPainel(f);
  });
  // campo obrigatório esquecido no produto: avisa em português
  document.addEventListener('invalid', e => { const f = e.target.form; if (f && f.id === 'fprod') { e.preventDefault(); f.querySelector('.erro').textContent = 'Escolha ' + e.target.name.toLowerCase() + '.'; } }, true);
}
