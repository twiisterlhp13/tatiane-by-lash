/* Dados da loja. Produtos, preços, fretes e prazos abaixo são EXEMPLOS:
   a Tatiane troca tudo pelo painel. */
const CHAVE = 'tatiane_by_lash_loja_v2';

const CATEGORIAS = [
  ['cilios', 'Cílios'], ['colas', 'Colas e químicos'], ['pincas', 'Pinças'],
  ['descartaveis', 'Descartáveis'], ['kits', 'Kits']
];
const TAM = ['8 mm', '9 mm', '10 mm', '11 mm', '12 mm', '13 mm', '14 mm', 'Mix 8 a 14'];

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

/* Regiões da entrega expressa. "de" e "ate" são os 3 primeiros números do CEP.
   km = distância de rua estimada a partir da saída da loja, na zona leste.
   O tempo e o frete saem desta distância, com os valores de CONFIG. */
const ZONAS = [
  { de: 10, ate: 10, grupo: 'Centro', nome: 'Sé e República', km: 23 },
  { de: 11, ate: 11, grupo: 'Centro', nome: 'Bom Retiro e Barra Funda', km: 24 },
  { de: 12, ate: 12, grupo: 'Centro', nome: 'Santa Cecília e Higienópolis', km: 25 },
  { de: 13, ate: 13, grupo: 'Centro', nome: 'Bela Vista', km: 24 },
  { de: 14, ate: 14, grupo: 'Zona oeste', nome: 'Jardins', km: 26 },
  { de: 15, ate: 15, grupo: 'Centro', nome: 'Liberdade e Cambuci', km: 20 },
  { de: 20, ate: 20, grupo: 'Zona norte', nome: 'Santana', km: 24 },
  { de: 21, ate: 21, grupo: 'Zona norte', nome: 'Vila Maria e Vila Guilherme', km: 19 },
  { de: 22, ate: 22, grupo: 'Zona norte', nome: 'Tucuruvi e Jaçanã', km: 24 },
  { de: 23, ate: 23, grupo: 'Zona norte', nome: 'Tremembé', km: 28 },
  { de: 24, ate: 24, grupo: 'Zona norte', nome: 'Mandaqui', km: 27 },
  { de: 25, ate: 25, grupo: 'Zona norte', nome: 'Casa Verde', km: 29 },
  { de: 26, ate: 26, grupo: 'Zona norte', nome: 'Cachoeirinha', km: 32 },
  { de: 27, ate: 27, grupo: 'Zona norte', nome: 'Limão e Freguesia do Ó', km: 33 },
  { de: 28, ate: 28, grupo: 'Zona norte', nome: 'Brasilândia', km: 35 },
  { de: 29, ate: 29, grupo: 'Zona norte', nome: 'Pirituba', km: 39 },
  { de: 30, ate: 30, grupo: 'Zona leste', nome: 'Brás e Belém', km: 18 },
  { de: 31, ate: 31, grupo: 'Zona leste', nome: 'Mooca', km: 17 },
  { de: 32, ate: 32, grupo: 'Zona leste', nome: 'Vila Prudente e São Lucas', km: 12 },
  { de: 33, ate: 33, grupo: 'Zona leste', nome: 'Tatuapé', km: 14 },
  { de: 34, ate: 34, grupo: 'Zona leste', nome: 'Carrão e Aricanduva', km: 9 },
  { de: 35, ate: 35, grupo: 'Zona leste', nome: 'Vila Matilde', km: 10 },
  { de: 36, ate: 36, grupo: 'Zona leste', nome: 'Penha', km: 14 },
  { de: 37, ate: 37, grupo: 'Zona leste', nome: 'Cangaíba', km: 16 },
  { de: 38, ate: 38, grupo: 'Zona leste', nome: 'Ermelino Matarazzo', km: 13 },
  { de: 39, ate: 39, grupo: 'Zona leste', nome: 'Sapopemba', km: 3 },
  { de: 40, ate: 40, grupo: 'Zona sul', nome: 'Moema e Vila Clementino', km: 24 },
  { de: 41, ate: 41, grupo: 'Zona sul', nome: 'Vila Mariana e Saúde', km: 21 },
  { de: 42, ate: 42, grupo: 'Zona sul', nome: 'Ipiranga e Sacomã', km: 17 },
  { de: 43, ate: 43, grupo: 'Zona sul', nome: 'Jabaquara', km: 24 },
  { de: 44, ate: 44, grupo: 'Zona sul', nome: 'Cidade Ademar', km: 28 },
  { de: 45, ate: 45, grupo: 'Zona sul', nome: 'Itaim Bibi e Brooklin', km: 28 },
  { de: 46, ate: 46, grupo: 'Zona sul', nome: 'Campo Belo', km: 29 },
  { de: 47, ate: 47, grupo: 'Zona sul', nome: 'Santo Amaro', km: 33 },
  { de: 48, ate: 48, grupo: 'Zona sul', nome: 'Interlagos e Grajaú', km: 36 },
  { de: 49, ate: 49, grupo: 'Zona sul', nome: 'Jardim Ângela', km: 41 },
  { de: 50, ate: 50, grupo: 'Zona oeste', nome: 'Perdizes e Lapa', km: 30 },
  { de: 51, ate: 51, grupo: 'Zona norte', nome: 'Jaraguá', km: 40 },
  { de: 52, ate: 52, grupo: 'Zona norte', nome: 'Perus', km: 49 },
  { de: 53, ate: 53, grupo: 'Zona oeste', nome: 'Jaguaré', km: 37 },
  { de: 54, ate: 54, grupo: 'Zona oeste', nome: 'Pinheiros', km: 30 },
  { de: 55, ate: 55, grupo: 'Zona oeste', nome: 'Butantã', km: 35 },
  { de: 56, ate: 56, grupo: 'Zona sul', nome: 'Morumbi', km: 34 },
  { de: 57, ate: 57, grupo: 'Zona sul', nome: 'Campo Limpo', km: 38 },
  { de: 58, ate: 59, grupo: 'Zona sul', nome: 'Capão Redondo', km: 42 },
  { de: 60, ate: 62, grupo: 'Osasco e região', nome: 'Osasco', km: 44 },
  { de: 63, ate: 63, grupo: 'Osasco e região', nome: 'Carapicuíba', km: 51 },
  { de: 64, ate: 64, grupo: 'Osasco e região', nome: 'Barueri', km: 56 },
  { de: 65, ate: 65, grupo: 'Osasco e região', nome: 'Santana de Parnaíba', km: 63 },
  { de: 66, ate: 66, grupo: 'Osasco e região', nome: 'Jandira e Itapevi', km: 61 },
  { de: 67, ate: 67, grupo: 'Osasco e região', nome: 'Cotia e Taboão da Serra', km: 51 },
  { de: 68, ate: 68, grupo: 'Osasco e região', nome: 'Embu e Itapecerica', km: 53 },
  { de: 70, ate: 70, grupo: 'Guarulhos e região', nome: 'Guarulhos, centro', km: 20 },
  { de: 71, ate: 71, grupo: 'Guarulhos e região', nome: 'Guarulhos, Bonsucesso', km: 24 },
  { de: 72, ate: 72, grupo: 'Guarulhos e região', nome: 'Guarulhos, Cumbica e Pimentas', km: 23 },
  { de: 73, ate: 73, grupo: 'Guarulhos e região', nome: 'Guarulhos, Taboão', km: 25 },
  { de: 74, ate: 74, grupo: 'Guarulhos e região', nome: 'Arujá', km: 36 },
  { de: 76, ate: 76, grupo: 'Guarulhos e região', nome: 'Mairiporã', km: 44 },
  { de: 77, ate: 78, grupo: 'Guarulhos e região', nome: 'Caieiras e Franco da Rocha', km: 51 },
  { de: 80, ate: 80, grupo: 'Zona leste', nome: 'São Miguel Paulista', km: 16 },
  { de: 81, ate: 81, grupo: 'Zona leste', nome: 'Itaim Paulista', km: 18 },
  { de: 82, ate: 82, grupo: 'Zona leste', nome: 'Itaquera', km: 8 },
  { de: 83, ate: 83, grupo: 'Zona leste', nome: 'São Mateus', km: 3 },
  { de: 84, ate: 84, grupo: 'Zona leste', nome: 'Guaianases e Cidade Tiradentes', km: 11 },
  { de: 85, ate: 85, grupo: 'Alto Tietê', nome: 'Ferraz, Poá e Itaquá', km: 20 },
  { de: 86, ate: 86, grupo: 'Alto Tietê', nome: 'Suzano', km: 25 },
  { de: 87, ate: 88, grupo: 'Alto Tietê', nome: 'Mogi das Cruzes', km: 41 },
  { de: 90, ate: 92, grupo: 'ABC Paulista', nome: 'Santo André', km: 11 },
  { de: 93, ate: 93, grupo: 'ABC Paulista', nome: 'Mauá', km: 11 },
  { de: 94, ate: 94, grupo: 'ABC Paulista', nome: 'Ribeirão Pires', km: 21 },
  { de: 95, ate: 95, grupo: 'ABC Paulista', nome: 'São Caetano', km: 11 },
  { de: 96, ate: 98, grupo: 'ABC Paulista', nome: 'São Bernardo', km: 19 },
  { de: 99, ate: 99, grupo: 'ABC Paulista', nome: 'Diadema', km: 24 }
];

const CONFIG = {
  whatsapp: '', pixChave: '', pixNome: 'Tatiane by Lash', cnpj: '', endereco: '', instagram: '',
  expressa: true, pausada: false, aviso: '', site: 'https://tatiane-by-lash-loja.vercel.app',
  dias: Array.from({ length: 7 }, () => ({ on: true, abre: '08:00', fecha: '20:00' })),
  meta: 5000, cicloPadrao: 25, taxas: { pix: 0, dinheiro: 0, debito: 0, credito: 0 }, msgs: {},
  // tempo = preparo + percurso. Preparo inclui separar o pedido e o motoboy chegar.
  preparo: 15, kmh: 30, limiteKm: 40,
  // frete = base + valor por km, com um mínimo
  freteBase: 5, freteKm: 1.5, freteMinimo: 12,
  tetoExpressa: 500,            // limite de valor do envio pela Uber sem proteção de item
  correioSp: 18.9, correioBr: 29.9
};

const ETAPAS = [
  ['novo', 'Aguardando Pix'], ['pago', 'Separar agora'], ['separado', 'Chamar entrega'],
  ['caminho', 'A caminho'], ['entregue', 'Entregue'], ['cancelado', 'Cancelado']
];

/* ---------- memória do navegador (versão de teste, sem servidor) ---------- */
let bd = null;
/** Espalha o estoque de exemplo pelas combinações de curvatura e tamanho. */
function prepararProdutos(l) {
  l.forEach((p, n) => {
    p.custo ??= 0; p.min ??= 0; const c = combos(p);
    if (!c.length) { delete p.vs; return; }
    if (!p.vs) { p.vs = {}; let r = p.est; c.forEach(k => { p.vs[k] = 0; }); for (let i = 0; r > 0 && i < 500; i++) { const k = c[(i * 7 + n) % c.length]; p.vs[k]++; r--; } }
    somarEstoque(p);
  });
  return l;
}
function carregar() {
  const zonas = structuredClone(ZONAS), config = structuredClone(CONFIG);
  bd = { v: 4, config, produtos: prepararProdutos(structuredClone(PRODUTOS)), zonas, pedidos: [], despesas: [], cupons: [{ cod: 'BEMVINDA10', tipo: 'pct', valor: 10, min: 80, max: 0, ate: '', usos: 0, ativo: true }], movs: [], fichas: {}, fornecedores: [], sacola: [], cliente: {}, meus: [], cep: '', cupom: '' };
  zonas.forEach(calcular);
  let s = null; try { s = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { /* sem memória: segue com o exemplo */ }
  if (s) aplicar(s); else Object.assign(bd, dadosExemplo(bd.produtos, zonas));
  gerarFixas(); bd.zonas.forEach(calcular);
}
/** Junta dados guardados (ou um backup) ao formato atual, sem perder nada de versões antigas. */
function aplicar(s) {
  const ex = dadosExemplo(bd.produtos, bd.zonas), c = { ...bd.config, ...s.config };
  c.taxas = { ...CONFIG.taxas, ...c.taxas }; if (!Array.isArray(c.dias)) c.dias = structuredClone(CONFIG.dias);
  if (s.v !== 4 && s.config && s.config.abre) c.dias = c.dias.map(() => ({ on: true, abre: s.config.abre, fecha: s.config.fecha }));
  Object.keys(bd).forEach(k => { if (s[k] !== undefined && k !== 'config' && k !== 'v') bd[k] = s[k]; });
  bd.config = c; if (!bd.zonas[0] || !bd.zonas[0].km) bd.zonas = structuredClone(ZONAS);
  if (s.v !== 4) {
    bd.produtos.forEach(p => { const o = PRODUTOS.find(x => x.id === p.id); if (o) { p.custo ??= o.custo; p.min ??= o.min; } });
    const meus = bd.pedidos.filter(p => !p.exemplo); if (meus.length) bd.pedidos = meus; else Object.assign(bd, ex);
  }
  prepararProdutos(bd.produtos);
}
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(bd)); } catch (e) { if (bd.produtos.some(p => p.foto)) avisar('A memória deste aparelho encheu. Use menos fotos no teste.'); } }

/* ---------- contas ---------- */
/** Prazo máximo (de 5 em 5 minutos) e frete de uma região, a partir da distância. */
function calcular(z) {
  const c = bd.config;
  z.max = Math.ceil((c.preparo + z.km / c.kmh * 60) / 5) * 5;
  z.frete = Math.max(c.freteMinimo, Math.round(c.freteBase + c.freteKm * z.km));
}
const atendidas = () => bd.zonas.filter(z => z.km <= bd.config.limiteKm);
const real = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const digitos = s => String(s || '').replace(/\D/g, '');
const produto = id => bd.produtos.find(p => p.id === id);
const somaItens = itens => itens.reduce((t, i) => t + i.preco * i.q, 0);
const minutos = hhmm => { const [a, b] = hhmm.split(':').map(Number); return a * 60 + b; };

/** Minutos desde a meia-noite em São Paulo, qualquer que seja o fuso do aparelho. */
function agoraSp() {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
  return minutos(p);
}
const relogio = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

/** Situação da entrega expressa para um CEP. */
function expressa(cep, agora = agoraSp()) {
  const n = digitos(cep), c = bd.config;
  if (n.length !== 8) return { ok: false, motivo: 'cep' };
  const z = atendidas().find(z => +n.slice(0, 3) >= z.de && +n.slice(0, 3) <= z.ate);
  if (!z) return { ok: false, motivo: 'fora' };
  if (!c.expressa) return { ok: false, motivo: 'pausada', z };
  const f = funcionamento(agora);
  if (!f.aberto) return f.volta ? { ok: true, z, fechado: true, volta: f.volta, texto: `Agora a expressa está fechada. Seu pedido sai ${f.volta}.` } : { ok: false, motivo: 'pausada', z };
  return { ok: true, z, chega: relogio(agora + z.max), texto: `Pagando agora, chega até ${relogio(agora + z.max)}.` };
}
const freteCorreio = cep => /^[01]/.test(digitos(cep)) ? bd.config.correioSp : bd.config.correioBr;

/** Código "Pix copia e cola" com o valor do pedido (padrão BR Code do Banco Central). */
function crc16(s) {
  let c = 0xFFFF;
  for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xFFFF : c << 1 & 0xFFFF; }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
function pix(valor, num) {
  const c = bd.config, campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const limpo = (s, n) => s.normalize('NFD').replace(/[^\w .-]/g, '').slice(0, n);
  const t = campo('00', '01') + campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', c.pixChave.trim())) + campo('52', '0000') + campo('53', '986')
    + campo('54', valor.toFixed(2)) + campo('58', 'BR') + campo('59', limpo(c.pixNome || 'Tatiane by Lash', 25)) + campo('60', 'SAO PAULO') + campo('62', campo('05', 'PEDIDO' + num)) + '6304';
  return t + crc16(t);
}
function linkZap(tel, texto) {
  let n = digitos(tel); if (n && n.length <= 11) n = '55' + n;
  return 'https://wa.me/' + n + '?text=' + encodeURIComponent(texto);
}
