/* Loja de exemplo, só para demonstração sem banco (config.js vazio). */
const PRODUTOS = [
  { id: 'fio', cat: 'cilios', nome: 'Fio a fio clássico', info: 'Caixinha com 16 linhas, espessura 0.15', preco: 34.9, custo: 15.5, min: 8, est: 24, op: { Curvatura: ['C', 'D'], Tamanho: TAM } },
  { id: 'russo', cat: 'cilios', nome: 'Volume russo', info: 'Caixinha com 16 linhas, espessura 0.07', preco: 36.9, custo: 16.9, min: 10, est: 30, dest: 1, op: { Curvatura: ['C', 'CC', 'D'], Tamanho: TAM } },
  { id: 'mega', cat: 'cilios', nome: 'Mega volume', info: 'Caixinha com 16 linhas, espessura 0.03', preco: 39.9, custo: 18.5, min: 6, est: 12, dest: 1, novo: 1, op: { Curvatura: ['C', 'CC', 'D'], Tamanho: TAM } },
  { id: 'ipsilon', cat: 'cilios', nome: 'Volume brasileiro Y', info: 'Fios em Y prontos, 12 linhas', preco: 38.9, custo: 17.9, min: 6, est: 18, de: 44.9, op: { Curvatura: ['C', 'D'], Tamanho: TAM } },
  { id: 'fox', cat: 'cilios', nome: 'Efeito fox', info: 'Base reta e ponta alta, espessura 0.07', preco: 42.9, custo: 19.9, min: 5, est: 3, novo: 1, op: { Curvatura: ['L', 'M'], Tamanho: TAM } },
  { id: 'cola', cat: 'colas', nome: 'Cola preta rápida', info: 'Frasco de 5 ml, para quem já tem prática', preco: 89.9, custo: 42, min: 4, est: 9, dest: 1, urg: 1 },
  { id: 'cola3', cat: 'colas', nome: 'Cola preta iniciante', info: 'Frasco de 5 ml, secagem mais lenta', preco: 79.9, custo: 36, min: 3, est: 7, urg: 1 },
  { id: 'primer', cat: 'colas', nome: 'Primer', info: 'Frasco de 15 ml, limpa antes da aplicação', preco: 32.9, custo: 12.5, min: 4, est: 14, novo: 1 },
  { id: 'removedor', cat: 'colas', nome: 'Removedor em creme', info: 'Pote de 5 g, não escorre', preco: 29.9, custo: 11.9, min: 4, est: 11, de: 36.9, urg: 1 },
  { id: 'pcurva', cat: 'pincas', nome: 'Pinça curva para volume', info: 'Aço inox, fecha até a ponta', preco: 64.9, custo: 27, min: 2, est: 6, dest: 1 },
  { id: 'preta', cat: 'pincas', nome: 'Pinça reta de isolamento', info: 'Aço inox, ponta fina', preco: 54.9, custo: 22, min: 2, est: 8, novo: 1 },
  { id: 'pads', cat: 'descartaveis', nome: 'Pads de gel', info: 'Pacote com 50 pares', preco: 44.9, custo: 19.5, min: 6, est: 20, dest: 1, urg: 1 },
  { id: 'fita', cat: 'descartaveis', nome: 'Fita microporosa', info: 'Rolo de 12 mm por 9 m', preco: 8.9, custo: 2.9, min: 10, est: 40, urg: 1 },
  { id: 'escova', cat: 'descartaveis', nome: 'Escovinhas', info: 'Pacote com 50 unidades', preco: 14.9, custo: 5.2, min: 8, est: 35, de: 18.9, op: { Cor: ['Preta', 'Rosa'] } },
  { id: 'kit', cat: 'kits', nome: 'Kit socorro', info: 'Cola rápida, pads, fita e escovinhas', preco: 139.9, custo: 63, min: 2, est: 5, dest: 1, urg: 1 },
  { id: 'kitini', cat: 'kits', nome: 'Kit primeira aplicação', info: 'Fio a fio, cola iniciante, 2 pinças e descartáveis', preco: 269.9, custo: 121, min: 1, est: 4 }
];

/* ---------- exemplos, para o painel não abrir vazio ---------- */
function dadosExemplo(prods, zonas) {
  let s = 11; const R = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, um = l => l[Math.floor(R() * l.length)];
  const gente = [['Camila Souza', 3], ['Renata Lima', 9], ['Juliana Alves', 36], ['Patrícia Rocha', 28], ['Bruna Martins', 25], ['Aline Costa', 32], ['Fernanda Dias', 52], ['Larissa Melo', 27], ['Vanessa Pires', 30], ['Débora Nunes', 0], ['Tainá Barros', 24], ['Michele Prado', 56]];
  const agora = Date.now(), base = new Date(); base.setHours(0, 0, 0, 0); const pedidos = []; let num = 1;
  const criar = (t, status) => {
    const g = Math.min(gente.length - 1, Math.floor(R() * R() * gente.length * 1.25)), z = zonas[gente[g][1]], itens = [], n = 1 + Math.floor(R() * 2.4);
    for (let i = 0; i < n; i++) { const p = um(prods), op = um(combos(p)) || ''; if (!itens.some(x => x.id === p.id)) itens.push({ id: p.id, nome: p.nome, op, q: R() < .25 ? 2 : 1, preco: p.preco, custo: p.custo }); }
    const entrega = g === 9 ? 'retirada' : R() < .8 ? 'expressa' : 'correio', frete = entrega === 'expressa' ? z.frete : entrega === 'correio' ? 18.9 : 0;
    const p = { num: num++, exemplo: 1, criado: t, status, canal: um(['site', 'site', 'site', 'whatsapp', 'whatsapp', 'instagram']), pag: R() < .85 ? 'pix' : 'credito', entrega, zona: entrega === 'expressa' ? z.nome : '', grupo: entrega === 'expressa' ? z.grupo : '', prazo: z.max, frete, nome: gente[g][0], tel: '119555501' + p2(g + 1), cep: entrega === 'retirada' ? '' : String(z.de).padStart(3, '0') + '10-000', end: entrega === 'retirada' ? '' : 'Rua de Exemplo, ' + (g * 13 + 20), itens, desconto: 0 };
    if (status !== 'novo') { p.pagoEm = t + 4 * 6e4; if (entrega === 'expressa') p.freteReal = cent(frete * (.8 + R() * .35)); }
    if (status === 'entregue') p.entregueEm = t + (25 + R() * 45) * 6e4;
    pedidos.unshift(p);
  };
  for (let d = 75; d >= 1; d--) { const q = R() < .28 ? 0 : 1 + (R() < .3 + (75 - d) / 250 ? 1 : 0); for (let i = 0; i < q; i++) criar(base.getTime() - d * DIA + (8 + R() * 11) * 36e5, R() < .04 ? 'cancelado' : 'entregue'); }
  criar(agora - 31 * 6e4, 'separado'); criar(agora - 17 * 6e4, 'pago'); criar(agora - 5 * 6e4, 'novo');
  pedidos.slice(0, 3).forEach((p, i) => { const z = zonas[[29, 35, 32][i]] || zonas[25]; Object.assign(p, { entrega: 'expressa', zona: z.nome, grupo: z.grupo, prazo: z.max, frete: z.frete, cep: String(z.de).padStart(3, '0') + '10-000', end: 'Rua de Exemplo, ' + (100 + i) }); });
  const m0 = mesDe(agora), m1 = somaMes(m0, -1), despesas = [];
  const d = (desc, cat, valor, venc, pago, x = {}) => despesas.push({ id: novoId() + despesas.length, desc, cat, valor, venc, pagoEm: pago ? venc : '', exemplo: 1, ...x });
  [m1, m0].forEach((m, i) => { d('Internet e celular', 'Internet e celular', 99.9, m + '-10', !i || diaDe(agora) >= m + '-10', { serie: 'net', fixa: 1, dia: 10 }); d('Anúncio no Instagram', 'Marketing', 150, m + '-05', !i || diaDe(agora) >= m + '-05'); d('Embalagens e etiquetas', 'Embalagem', 84.5, m + '-08', !i || diaDe(agora) >= m + '-08'); d('Reposição de cílios e cola', 'Estoque', i ? 890 : 1240, m + '-12', !i || diaDe(agora) >= m + '-12', { estoque: 1, fornecedor: 'Fornecedor de exemplo' }); });
  d('Pinças e pads', 'Estoque', 420, diaDe(agora + 3 * DIA), false, { estoque: 1, fornecedor: 'Fornecedor de exemplo' });
  return { pedidos, despesas };
}
