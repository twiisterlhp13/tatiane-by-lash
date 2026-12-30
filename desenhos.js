/* Imagens, ícones e a marca. As fotos dos produtos na pasta img são do Pexels
   (uso comercial livre) e só ilustram: no painel, cada produto recebe a foto do item vendido. */
const COM_FOTO = ['fio', 'russo', 'mega', 'ipsilon', 'fox', 'cola', 'cola3', 'primer', 'removedor', 'pcurva', 'preta', 'pads', 'fita', 'escova', 'kit', 'kitini'];
const PADRAO = { cilios: 'fio', colas: 'cola', pincas: 'pcurva', descartaveis: 'pads', kits: 'kit' };
const foto = (p, larg = 440) => `<img src="${h(p.foto || 'img/' + (COM_FOTO.includes(p.id) ? p.id : PADRAO[p.cat] || 'fio') + '.webp')}" alt="" width="${larg}" height="${larg * 1.25}" loading="lazy" decoding="async">`;

/* Perfil de cada curvatura: quanto o fio dobra (radianos) e em que parte começa a dobrar. */
const CURVAS = {
  C: [1.25, 0, 'Natural'], CC: [1.6, 0, 'Mais aberta'], D: [2.05, 0, 'Bem marcada'],
  L: [1.35, .52, 'Base reta, sobe na ponta'], M: [1.0, .42, 'Base reta, suave']
};
/** Desenha um fio de cílio de perfil, grosso na base e fino na ponta. */
function fio(k) {
  const [ang, ini] = CURVAS[k], n = 40, L = 178, a = [], b = []; let x = 14, y = 150;
  for (let i = 0; i <= n; i++) {
    const t = i / n, g = Math.max(0, (t - ini) / (1 - ini)), r = ang * Math.pow(g, 1.1), e = 6.5 * (1 - Math.pow(t, 1.7)) + .3;
    a.push(`${(x - Math.sin(r) * e).toFixed(1)} ${(y - Math.cos(r) * e).toFixed(1)}`); b.unshift(`${(x + Math.sin(r) * e).toFixed(1)} ${(y + Math.cos(r) * e).toFixed(1)}`);
    x += Math.cos(r) * L / n; y -= Math.sin(r) * L / n;
  }
  return `<svg viewBox="0 0 200 170" aria-hidden="true"><path d="M${a.concat(b).join('L')}Z"/></svg>`;
}

/* Ícones de linha */
const IC = {
  sacola: 'M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2', raio: 'M13 2 4 14h7l-1 8 9-12h-7z', x: 'M5 5l14 14M19 5 5 19',
  mais: 'M12 5v14M5 12h14', menos: 'M5 12h14', busca: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500 21 21',
  volta: 'M15 5l-7 7 7 7', vai: 'M9 5l7 7-7 7', pino: 'M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12zM12 6.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  caixa: 'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9', loja: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const marca = () => '<img class="marca" src="img/nome.webp" alt="Tatiane by Lash" width="640" height="240">';
