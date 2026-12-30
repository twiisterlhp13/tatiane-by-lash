// Função "avisar": envia a notificação aos celulares autorizados.
// Só o banco consegue chamar: cada chamada traz uma senha que existe apenas em
// private.avisos. Por isso a verificação de login (verify_jwt) fica desligada.
import webpush from "npm:web-push@3.6.7";
import postgres from "npm:postgres@3.4.5";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 1, idle_timeout: 20 });
const SITE = "https://painel-tatiane-by-lash.vercel.app";
const ENTREGA: Record<string, string> = { expressa: "expressa", correio: "Correios", retirada: "retirada" };

function igual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const responder = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });
const real = (v: number) => "R$ " + v.toFixed(2).replace(".", ",");

Deno.serve(async (req) => {
  if (req.method !== "POST") return responder(405, { erro: "metodo" });
  let [c] = await sql`select senha, chave_publica, chave_privada from private.avisos`;
  if (!c || !igual(req.headers.get("x-senha") ?? "", c.senha)) return responder(401, { erro: "senha" });

  // Primeira chamada: cria as chaves aqui dentro. A privada nunca sai do servidor.
  if (!c.chave_publica) {
    const k = webpush.generateVAPIDKeys();
    await sql`update private.avisos set chave_publica = ${k.publicKey}, chave_privada = ${k.privateKey} where chave_publica is null`;
    [c] = await sql`select senha, chave_publica, chave_privada from private.avisos`;
  }
  const e = await req.json().catch(() => ({}));
  if (e.preparar) return responder(200, { pronto: true });

  let m: Record<string, unknown>;
  if (e.teste) {
    m = { titulo: "Notificações ligadas", texto: "É assim que cada pedido novo vai chegar.", marca: "teste" };
  } else {
    const [p] = await sql`select num, nome, entrega, zona, frete::float8 frete, desconto::float8 desconto,
      (select sum(preco * q)::float8 from public.itens where pedido = num) produtos,
      (select string_agg(q || 'x ' || nome || case when op <> '' then ' (' || op || ')' else '' end, ', ' order by n) from public.itens where pedido = num) itens
      from public.pedidos where num = ${Number(e.pedido)}`;
    if (!p) return responder(404, { erro: "pedido" });
    m = {
      titulo: `Pedido ${p.num}: ${real(p.produtos - p.desconto + p.frete)}`,
      texto: `${String(p.nome).split(" ")[0]}, ${ENTREGA[p.entrega]}${p.zona ? " em " + p.zona : ""}\n${String(p.itens).slice(0, 160)}`,
      marca: "pedido-" + p.num, pedido: p.num,
    };
  }

  webpush.setVapidDetails(SITE, c.chave_publica, c.chave_privada);
  const celulares = await sql`select endereco, p256dh, auth from public.aparelhos`;
  let enviados = 0, removidos = 0;
  const erros: unknown[] = [];
  await Promise.all(celulares.map(async (d) => {
    try {
      // Fica guardado por 24 horas: celular desligado ou sem internet recebe quando voltar.
      await webpush.sendNotification({ endpoint: d.endereco, keys: { p256dh: d.p256dh, auth: d.auth } },
        JSON.stringify(m), { TTL: 86400, urgency: "high", timeout: 10000 });
      enviados++;
    } catch (x) {
      const s = (x as { statusCode?: number }).statusCode ?? 0;
      if (s === 404 || s === 410) { // app desinstalado ou aviso desligado no aparelho
        await sql`delete from public.aparelhos where endereco = ${d.endereco}`;
        removidos++;
      } else erros.push(s || String(x).slice(0, 200));
    }
  }));
  return responder(200, { enviados, removidos, erros });
});
