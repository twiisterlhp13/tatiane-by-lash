/* Painel da loja: pedidos, produtos, entrega e dados. */
let aba = 'pedidos';
const abertos = () => bd.pedidos.filter(p => !['entregue', 'cancelado'].includes(p.status));
const PROX = { novo: ['pago', 'Pix confirmado'], pago: ['separado', 'Já separei'], separado: ['caminho', 'Entregador saiu'], caminho: ['entregue', 'Foi entregue'] };

function verPainel() {
  const hoje = d => new Date(d).toDateString() === new Date().toDateString();
  const pagos = bd.pedidos.filter(p => p.pagoEm && hoje(p.pagoEm) && p.status !== 'cancelado');
  $('#app').innerHTML = `<header class="topo"><a class="nome" href="#inicio">${marca()}</a><a class="ver" href="#inicio">Ver a loja</a></header>
  <main class="painel"><div class="resumo"><p><b>${abertos().length}</b>em aberto</p><p><b>${abertos().filter(p => p.entrega === 'expressa').length}</b>expressas</p><p><b>${real(pagos.reduce((t, p) => t + totalPedido(p), 0))}</b>recebido hoje</p></div>
  <div class="filtros abas">${[['pedidos', 'Pedidos'], ['produtos', 'Produtos'], ['zonas', 'Entrega'], ['loja', 'Loja']].map(([k, n]) => `<button data-a="aba" data-id="${k}" aria-pressed="${aba === k}">${n}</button>`).join('')}</div>
  <p class="nota">Versão de teste: tudo fica guardado só neste aparelho.</p>${{ pedidos: pPedidos, produtos: pProdutos, zonas: pZonas, loja: pLoja }[aba]()}</main>`;
}

/* ---------- pedidos ---------- */
function prazoPedido(p) {
  if (p.entrega !== 'expressa' || !p.pagoEm || ['entregue', 'cancelado'].includes(p.status)) return '';
  const r = Math.round((p.pagoEm + p.prazo * 60000 - Date.now()) / 60000);
  return `<span class="relo ${r < 15 ? 'aperta' : ''}">${ic('raio')}${r >= 0 ? 'Restam ' + r + ' min' : 'Atrasado ' + -r + ' min'}</span>`;
}
function pPedidos() {
  const peso = p => p.entrega === 'expressa' ? (p.pagoEm ? p.pagoEm + p.prazo * 60000 : p.criado + 3e9) : p.criado + 6e9;
  const a = abertos().sort((x, y) => peso(x) - peso(y)), f = bd.pedidos.filter(p => !abertos().includes(p)).slice(0, 20);
  return `<div class="pedidos">${a.map(cartaoPedido).join('') || '<p class="vazio">Nenhum pedido em aberto. Os novos aparecem aqui.</p>'}</div>${f.length ? `<h2>Finalizados</h2><div class="pedidos">${f.map(cartaoPedido).join('')}</div>` : ''}`;
}
function cartaoPedido(p) {
  const etapa = ETAPAS.find(e => e[0] === p.status)[1], total = totalPedido(p), px = PROX[p.status], uber = p.entrega === 'expressa' && p.status === 'separado';
  const zap = {
    novo: `Oi ${p.nome.split(' ')[0]}! Recebi seu pedido ${p.num}, total ${real(total)}. Assim que o Pix cair, já separo para você.`,
    pago: `Pix confirmado! Já estou separando seu pedido ${p.num}.`, separado: `Seu pedido ${p.num} está pronto e sai em instantes.`,
    caminho: `Seu pedido ${p.num} saiu para entrega.${p.rastreio ? ' Acompanhe aqui: ' + p.rastreio : ''}`, entregue: `Seu pedido ${p.num} chegou certinho? Obrigada por comprar com a gente!`, cancelado: `Seu pedido ${p.num} foi cancelado. Qualquer dúvida, me chama aqui.`
  }[p.status];
  return `<article class="ped ${p.entrega} ${p.status}"><div class="l1"><b>Pedido ${p.num}</b><span>${etapa}</span></div>${prazoPedido(p)}
  <h3>${h(p.nome)}</h3><ul>${p.itens.map(i => `<li>${i.q}x ${h(i.nome)}${i.op ? ` <small>${h(i.op)}</small>` : ''}</li>`).join('')}</ul>
  <p>${nomeEntrega(p)}${p.zona && p.entrega === 'expressa' ? ', ' + h(p.zona) : ''}${p.end ? `<br>${h(p.end)}, CEP ${h(p.cep)}` : ''}${p.obs ? `<br>Obs.: ${h(p.obs)}` : ''}</p><p class="soma"><span>Total com frete</span><b>${real(total)}</b></p>
  ${uber ? `<div class="uber"><p>1. Copie o endereço. 2. Abra a Uber, em Envios, e cole. 3. Cole aqui o link de acompanhamento.</p>${somaItens(p.itens) > bd.config.tetoExpressa ? `<p class="erro">Produtos acima de ${real(bd.config.tetoExpressa)}: confira o limite do envio na Uber.</p>` : ''}<div class="dupla"><button class="claro" data-a="copiaend" data-id="${p.num}">Copiar endereço</button><a class="claro" href="https://m.uber.com/" target="_blank" rel="noopener">Abrir Uber</a></div><label for="r${p.num}">Link de acompanhamento<input id="r${p.num}" value="${h(p.rastreio || '')}" inputmode="url"></label></div>` : ''}
  <div class="dupla">${px ? `<button class="forte" data-a="avancar" data-id="${p.num}">${px[1]}</button>` : ''}<a class="claro" href="${h(linkZap(p.tel, zap))}" target="_blank" rel="noopener">Avisar no WhatsApp</a></div>
  ${['novo', 'pago', 'separado'].includes(p.status) ? `<button class="fino" data-a="cancelar" data-id="${p.num}">Cancelar pedido</button>` : ''}</article>`;
}
const pedido = n => bd.pedidos.find(p => p.num === +n);
/** Devolve os itens ao estoque; os pedidos de exemplo nunca saíram dele. */
function devolver(p) { if (!p.exemplo) p.itens.forEach(i => { const x = produto(i.id); if (x) x.est += i.q; }); }
Object.assign(ACOES, {
  aba: id => { aba = id; verPainel(); },
  avancar: n => { const p = pedido(n), r = $('#r' + n); if (r) p.rastreio = r.value.trim(); p.status = PROX[p.status][0]; if (p.status === 'pago') p.pagoEm = Date.now(); salvar(); verPainel(); avisar('Pedido ' + n + ': ' + ETAPAS.find(e => e[0] === p.status)[1].toLowerCase() + '.'); },
  cancelar: (n, b) => { if (!b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = 'Toque de novo para cancelar'; return; } const p = pedido(n); p.status = 'cancelado'; devolver(p); salvar(); verPainel(); avisar('Pedido cancelado.'); },
  copiaend: n => { const p = pedido(n); copiar(`${p.end}, CEP ${p.cep}\n${p.nome}, ${p.tel}${p.obs ? '\n' + p.obs : ''}`, 'Endereço copiado.'); },
  editar: verEdicao,
  ocultar: id => { const p = produto(id); p.oculto = !p.oculto; salvar(); fecharFolha(); verPainel(); },
  zerar: (_, b) => { if (!b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = 'Toque de novo para apagar'; return; } try { localStorage.removeItem(CHAVE); } catch (e) { /* sem memória */ } carregar(); verPainel(); avisar('Loja de volta ao exemplo.'); }
});

/* ---------- produtos ---------- */
let novaFoto = '';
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
function pProdutos() {
  return `<button class="forte novo" data-a="editar" data-id="">Novo produto</button><ul class="itens cad">${bd.produtos.map(p => `<li class="${p.oculto ? 'off' : ''}"><label class="mini-foto troca">${foto(p)}<span>${p.foto ? 'Trocar' : 'Pôr foto'}</span><input type="file" accept="image/*" data-foto="${h(p.id)}" aria-label="Foto de ${h(p.nome)}"></label><div><b>${h(p.nome)}</b><small>${real(p.preco)}${p.oculto ? ', fora da loja' : ''}</small></div><span class="est ${p.est <= 3 ? 'pouco' : ''}">${p.est < 1 ? 'Esgotado' : p.est + ' un.'}</span><button class="claro" data-a="editar" data-id="${h(p.id)}">Editar</button></li>`).join('')}</ul>`;
}
function verEdicao(id) {
  const p = produto(id) || { nome: '', info: '', preco: '', est: '', cat: 'cilios' }; novaFoto = '';
  const txt = Object.entries(p.op || {}).map(([n, v]) => n + ': ' + v.join(', ')).join('\n');
  abrirFolha(`<button class="fecha" data-a="fechar" aria-label="Fechar">${ic('x')}</button><h2>${id ? 'Editar produto' : 'Novo produto'}</h2><form id="fcad" data-id="${h(id)}">
  <label class="envio" for="pfoto"><span id="pver">${foto(p)}</span><span>Foto do produto<small>Toque para escolher do celular</small></span><input type="file" id="pfoto" accept="image/*"></label>
  <label for="pnome">Nome<input id="pnome" required value="${h(p.nome)}"></label><label for="pinfo">Descrição curta<input id="pinfo" value="${h(p.info)}"></label>
  <div class="dupla"><label for="ppreco">Preço (R$)<input id="ppreco" inputmode="decimal" required value="${h(String(p.preco).replace('.', ','))}"></label><label for="pest">Estoque<input id="pest" type="number" min="0" step="1" required value="${h(p.est)}"></label></div>
  <label for="pde">Preço antigo, se for promoção (R$)<input id="pde" inputmode="decimal" value="${h(p.de ? String(p.de).replace('.', ',') : '')}"></label>
  <label for="pcat">Categoria<select id="pcat">${CATEGORIAS.map(([k, n]) => `<option value="${k}" ${k === p.cat ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label for="pop">Opções, uma por linha<textarea id="pop" rows="3" placeholder="Curvatura: C, D">${h(txt)}</textarea></label>
  <label class="chk" for="purg"><input type="checkbox" id="purg" ${p.urg ? 'checked' : ''}>Mostrar em "Socorro agora"</label>
  <label class="chk" for="pdest"><input type="checkbox" id="pdest" ${p.dest ? 'checked' : ''}>Mostrar em Destaques</label><label class="chk" for="pnovo"><input type="checkbox" id="pnovo" ${p.novo ? 'checked' : ''}>Mostrar em Lançamentos</label>
  <p class="erro" role="alert"></p><button class="forte">Salvar</button>${id ? `<button type="button" class="fino" data-a="ocultar" data-id="${h(id)}">${p.oculto ? 'Voltar para a loja' : 'Tirar da loja'}</button>` : ''}</form>`, 'lado');
}

/* ---------- entrega e loja ---------- */
function pZonas() {
  const cn = (id, r, k) => `<label for="${id}">${r}<input id="${id}" data-n="${k}" inputmode="decimal" value="${h(String(bd.config[k]).replace('.', ','))}"></label>`;
  return `<form id="fzon"><label class="chk" for="cexp"><input type="checkbox" id="cexp" ${bd.config.expressa ? 'checked' : ''}>Entrega expressa ligada</label>
  <div class="dupla"><label for="cabre">Abre<input type="time" id="cabre" value="${h(bd.config.abre)}" required></label><label for="cfecha">Último envio<input type="time" id="cfecha" value="${h(bd.config.fecha)}" required></label></div>
  <h2>Conta do tempo</h2><div class="dupla">${cn('zprep', 'Preparo e motoboy (min)', 'preparo')}${cn('zkmh', 'Velocidade média (km/h)', 'kmh')}${cn('zlim', 'Atender até (km)', 'limiteKm')}</div>
  <h2>Conta do frete</h2><div class="dupla">${cn('zbase', 'Valor fixo (R$)', 'freteBase')}${cn('zpkm', 'Por km (R$)', 'freteKm')}${cn('zminf', 'Frete mínimo (R$)', 'freteMinimo')}</div>
  <h2>Distâncias</h2><ul class="zonas"><li><span>Região</span><span>Km</span><span>Resultado</span></li>${bd.zonas.map((z, i) => `<li class="${z.km > bd.config.limiteKm ? 'off' : ''}"><span>${h(z.nome)}</span><input id="zk-${i}" aria-label="Km, ${h(z.nome)}" type="number" min="1" max="200" value="${z.km}"><span>${z.km > bd.config.limiteKm ? 'Correios' : z.max + ' min<br>' + real(z.frete)}</span></li>`).join('')}</ul>
  <div class="dupla"><label for="ccsp">Correios, SP (R$)<input id="ccsp" inputmode="decimal" value="${h(String(bd.config.correioSp).replace('.', ','))}"></label><label for="ccbr">Correios, Brasil (R$)<input id="ccbr" inputmode="decimal" value="${h(String(bd.config.correioBr).replace('.', ','))}"></label></div>
  <p class="erro" role="alert"></p><button class="forte">Salvar entrega</button></form>`;
}
function pLoja() {
  const c = bd.config, f = (id, r, k, at = '') => `<label for="${id}">${r}<input id="${id}" data-k="${k}" value="${h(c[k])}" ${at}></label>`;
  return `<form id="floja">${f('lzap', 'WhatsApp que recebe os pedidos', 'whatsapp', 'inputmode="tel" placeholder="(11) 90000-0000"')}${f('lpix', 'Chave Pix', 'pixChave', 'placeholder="Celular com +55, e-mail, CPF ou CNPJ só com números"')}${f('lpixn', 'Nome do titular do Pix', 'pixNome')}${f('lins', 'Instagram', 'instagram', 'placeholder="@tatianebylash"')}${f('lend', 'Endereço da loja', 'endereco')}${f('lcnpj', 'CNPJ', 'cnpj')}
  <button class="forte">Salvar dados</button></form><button class="fino" data-a="zerar">Apagar testes e voltar ao exemplo</button>`;
}
const numero = s => { const t = String(s).trim().replace(/[R$\s]/g, ''), n = +(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); return t && isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN; };

function salvarPainel(f) {
  const v = id => $('#' + id).value.trim(), erro = t => { f.querySelector('.erro').textContent = t; };
  if (f.id === 'fcad') {
    const preco = numero(v('ppreco')), est = parseInt(v('pest'), 10), op = {};
    if (!v('pnome')) return erro('Escreva o nome.'); if (!(preco > 0)) return erro('Confira o preço.'); if (!(est >= 0)) return erro('Confira o estoque.');
    v('pop').split('\n').forEach(l => { const [n, ...r] = l.split(':'), o = r.join(':').split(',').map(s => s.trim()).filter(Boolean); if (n.trim() && o.length) op[n.trim()] = o; });
    const de = v('pde') ? numero(v('pde')) : 0; if (isNaN(de) || (de && de <= preco)) return erro('O preço antigo precisa ser maior que o atual.');
    const novo = { nome: v('pnome'), info: v('pinfo'), preco, est, cat: v('pcat'), urg: $('#purg').checked ? 1 : 0, dest: $('#pdest').checked ? 1 : 0, novo: $('#pnovo').checked ? 1 : 0, de, op: Object.keys(op).length ? op : undefined }, p = produto(f.dataset.id);
    if (novaFoto) novo.foto = novaFoto;
    if (p) Object.assign(p, novo); else bd.produtos.unshift({ id: 'p' + Date.now(), ...novo });
    fecharFolha();
  } else if (f.id === 'fzon') {
    const km = bd.zonas.map((z, i) => parseInt(v('zk-' + i), 10)), ns = {}, sp = numero(v('ccsp')), br = numero(v('ccbr'));
    f.querySelectorAll('[data-n]').forEach(i => { ns[i.dataset.n] = numero(i.value); });
    if (km.some(k => !(k > 0)) || Object.values(ns).some(isNaN) || !(ns.kmh > 0) || isNaN(sp) || isNaN(br)) return erro('Confira os números: há um campo vazio ou inválido.');
    if (minutos(v('cabre')) >= minutos(v('cfecha'))) return erro('O último envio precisa ser depois da abertura.');
    bd.zonas.forEach((z, i) => { z.km = km[i]; }); Object.assign(bd.config, ns, { expressa: $('#cexp').checked, abre: v('cabre'), fecha: v('cfecha'), correioSp: sp, correioBr: br }); bd.zonas.forEach(calcular);
  } else if (f.id === 'floja') f.querySelectorAll('[data-k]').forEach(i => { bd.config[i.dataset.k] = i.value.trim(); });
  else return;
  salvar(); verPainel(); avisar('Salvo.');
}
setInterval(() => { if (location.hash === '#painel' && aba === 'pedidos' && !(document.activeElement && document.activeElement.matches('input')) && !$('#folha').open) verPainel(); }, 60000);
