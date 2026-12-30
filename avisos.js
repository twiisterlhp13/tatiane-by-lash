/* Painel como aplicativo: instalar no celular e receber aviso de pedido com a tela bloqueada. */
let aviso = 'buscando', convite = null; // buscando | desligado | ligado | negado | instalar | sem
const instalado = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone, ehIphone = /iPhone|iPad/.test(navigator.userAgent);
const podeAvisar = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const redesenharAviso = () => { if (logada() && ['inicio', 'loja'].includes(aba) && !$('#folha').open && !(document.activeElement && document.activeElement.matches('.painel input'))) verPainel(true); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; redesenharAviso(); });
addEventListener('appinstalled', () => { convite = null; redesenharAviso(); });

function bytes(s) { const t = atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(t, c => c.charCodeAt(0)); }
async function registrarAparelho() {
  const r = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
  let s = await r.pushManager.getSubscription();
  if (!s) { const k = await chamarDona('chave_avisos', {}); if (!k) throw new Error('Os avisos ainda não estão prontos no servidor.'); s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(k) }); }
  await chamarDona('salvar_aparelho', { p: s.toJSON() }); aviso = 'ligado';
}
/** Ao abrir o app: confirma se este celular continua recebendo. */
async function conferirAvisos() {
  if (!podeAvisar()) aviso = ehIphone && !instalado() ? 'instalar' : 'sem';
  else if (Notification.permission === 'denied') aviso = 'negado';
  else if (Notification.permission === 'granted' && !lerLocal('tbl_avisos_desligados')) { try { await registrarAparelho(); } catch (e) { aviso = 'desligado'; } } else aviso = 'desligado';
  redesenharAviso();
}
async function removerAparelho() {
  if (!podeAvisar()) return; const r = await navigator.serviceWorker.getRegistration(), s = r && await r.pushManager.getSubscription();
  if (s) { await chamarDona('apagar_aparelho', { p_endereco: s.endpoint }); await s.unsubscribe(); } aviso = 'desligado';
}
const TEXTO_AVISO = {
  desligado: 'Receba cada pedido na hora, mesmo com o app fechado ou a tela bloqueada.', ligado: 'Ligados neste celular. Cada pedido do site chega como notificação, mesmo com a tela bloqueada.',
  negado: 'As notificações estão bloqueadas. Nas configurações do celular, abra as notificações deste app (ou do Chrome) e permita.',
  instalar: 'No iPhone, instale primeiro: abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Depois abra pelo ícone.', sem: 'Este navegador não recebe avisos. Use o Chrome no Android ou o app instalado no iPhone.'
};
/** No iPhone, o app instalado tem login próprio: melhor instalar antes de entrar. */
function dicaIphone() { return ehIphone && !instalado() ? `<section class="cx av"><h2>Instale antes de entrar</h2><ol class="passos"><li>No Safari, toque em Compartilhar, o quadrado com a seta para cima.</li><li>Toque em Adicionar à Tela de Início e confirme.</li><li>Abra pelo ícone Painel Lash e entre por lá.</li></ol></section>` : ''; }
/** Cartão do painel. No Início aparece só enquanto falta ligar ou instalar. */
function cartaoAvisos(completo) {
  if (!LIGADA || aviso === 'buscando' || (!completo && aviso === 'ligado' && !convite) || (!completo && ['sem', 'negado'].includes(aviso))) return '';
  return `<section class="cx av"><h2>${aviso === 'ligado' && !completo ? 'Instale o app' : 'Pedidos no celular'}</h2><p>${aviso === 'ligado' && !completo ? 'O painel vira um ícone na tela do celular e abre como aplicativo.' : TEXTO_AVISO[aviso]}</p>
  ${convite ? '<button class="claro" data-a="instalar">Instalar o app</button>' : ''}${aviso === 'desligado' ? '<button class="forte" data-a="ligaraviso">Ativar notificações</button>' : ''}${aviso === 'ligado' && completo ? '<div class="dupla"><button class="claro" data-a="testaraviso">Enviar teste</button><button class="claro" data-a="desligaraviso">Desligar</button></div>' : ''}</section>`;
}
Object.assign(ACOES, {
  instalar: async () => { if (!convite) return; const c = convite; convite = null; await c.prompt(); redesenharAviso(); },
  ligaraviso: async (_, b) => {
    b.disabled = true;
    try { if (await Notification.requestPermission() !== 'granted') { aviso = Notification.permission === 'denied' ? 'negado' : 'desligado'; return verPainel(true); } localStorage.removeItem('tbl_avisos_desligados'); await registrarAparelho(); await chamarDona('testar_aviso', {}); verPainel(true); avisar('Notificações ligadas. Um teste chega em instantes.'); }
    catch (e) { b.disabled = false; avisar(e.message && /[áéíóúãç ]/.test(e.message) && !/Failed|Registration/.test(e.message) ? e.message : 'Não consegui ligar. Confira a internet e tente de novo.'); }
  },
  testaraviso: async () => { try { await chamarDona('testar_aviso', {}); avisar('Teste enviado. Bloqueie a tela para ver chegar.'); } catch (e) { avisar(e.message); } },
  desligaraviso: async () => { try { await removerAparelho(); porLocal('tbl_avisos_desligados', 1); verPainel(true); avisar('Notificações desligadas neste celular.'); } catch (e) { avisar(e.message); } }
});
/** Toque na notificação: abre direto o pedido. */
async function abrirDoAviso(n) { if (!n || !logada()) return; await recarregar().catch(() => 0); aba = 'pedidos'; verPainel(); if (pedido(n)) verPedido(n); }
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => abrirDoAviso(e.data && e.data.pedido));
let aberto = false;
/** Chamado sempre que o painel aparece com login feito. */
function painelPronto() { if (aberto) return; aberto = true; conferirAvisos(); const n = new URLSearchParams(location.search).get('pedido'); if (n) { history.replaceState(null, '', location.pathname + '#painel'); abrirDoAviso(n); } }
