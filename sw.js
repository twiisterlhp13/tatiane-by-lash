/* Service worker: recebe a notificação mesmo com o app fechado.
 * Não guarda páginas em cache, então as atualizações chegam na hora. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var m = {};
  try { m = e.data.json(); } catch (err) { /* sem conteúdo: usa o texto padrão */ }
  e.waitUntil(self.registration.showNotification(m.title || 'Novo agendamento', {
    body: m.body || 'Abra o app para ver.',
    icon: 'assets/icon-192.png', badge: 'assets/badge.png',
    tag: m.tag || 'agenda', vibrate: [200, 100, 200], data: { day: m.day || '' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var day = e.notification.data && e.notification.data.day || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    // Só o painel serve: a página das clientes também vive neste endereço.
    var app = list.find(function (c) { return !/agendar/.test(new URL(c.url).pathname); });
    if (app) { app.postMessage({ day: day }); return app.focus(); }
    return self.clients.openWindow('index.html' + (day ? '?dia=' + day : '') + '#agenda');
  }));
});
