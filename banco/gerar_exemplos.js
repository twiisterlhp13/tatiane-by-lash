// Gera 003_exemplos.sql a partir de dados.js e exemplo.js. Uso: node banco/gerar_exemplos.js
const fs = require('fs'), vm = require('vm'), d = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
const c = vm.createContext({ LIGADA: false, structuredClone, console }); vm.runInContext(d('dados.js') + d('gestao.js') + d('exemplo.js') + ';this.R={CONFIG,ZONAS,P:prepararProdutos(structuredClone(PRODUTOS))}', c);
const { CONFIG, ZONAS, P } = c.R, q = o => "'" + (typeof o === 'string' ? o : JSON.stringify(o)).replace(/'/g, "''") + "'", b = v => !!v;
const { meta, cicloPadrao, taxas, msgs, ...pub } = CONFIG;
fs.writeFileSync(__dirname + '/003_exemplos.sql', `-- Configuração inicial, regiões e produtos de EXEMPLO (sem custo). Gerado por gerar_exemplos.js.
begin;
insert into public.config (publica, privada) values (${q(pub)}, ${q({ meta, cicloPadrao, taxas, msgs })});
insert into public.zonas (de, ate, grupo, nome, km) values
${ZONAS.map(z => `(${z.de}, ${z.ate}, ${q(z.grupo)}, ${q(z.nome)}, ${z.km})`).join(',\n')};
insert into public.produtos (id, nome, info, cat, preco, de, op, dest, novo, urg, ordem) values
${P.map((p, i) => `(${q(p.id)}, ${q(p.nome)}, ${q(p.info)}, ${q(p.cat)}, ${p.preco}, ${p.de || 0}, ${p.op ? q(Object.entries(p.op)) : 'null'}, ${b(p.dest)}, ${b(p.novo)}, ${b(p.urg)}, ${i})`).join(',\n')};
insert into public.custos (produto_id, custo, min) values ${P.map(p => `(${q(p.id)}, 0, ${p.min})`).join(', ')};
insert into public.estoque (produto_id, op, q) values
${P.map(p => Object.entries(p.vs || { '': p.est }).map(([o, n]) => `(${q(p.id)}, ${q(o)}, ${n})`).join(', ')).join(',\n')};
insert into public.cupons (cod, tipo, valor, min) values ('BEMVINDA10', 'pct', 10, 80);
commit;
`);
