/* Recebe a notificação com o app fechado ou a tela bloqueada.
   Não guarda páginas, então as atualizações da loja chegam na hora. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) { /* sem conteúdo: usa o texto padrão */ }
  e.waitUntil(self.registration.showNotification(m.titulo || 'Pedido novo', {
    body: m.texto || 'Abra o painel para ver.', icon: '/img/app-192.png', badge: '/img/aviso.png', tag: m.marca || 'pedido', renotify: true, requireInteraction: true, vibrate: [300, 120, 300, 120, 500], data: { pedido: m.pedido || '' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const n = e.notification.data && e.notification.data.pedido;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const a = l.find(c => /\/painel/.test(new URL(c.url).pathname));
    if (a) { a.postMessage({ pedido: n }); return a.focus(); }
    return self.clients.openWindow('/painel.html' + (n ? '?pedido=' + n : '') + '#painel');
  }));
});
