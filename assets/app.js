/* =====================================================================
 * app.js: painel da Tati.
 * Cada tela é uma função que devolve HTML. Cliques em elementos com
 * data-act="nome" chamam a função actions.nome.
 * ===================================================================== */
(function () {
  'use strict';

  var S = window.Schedule, U = window.UI, Store = window.Store;
  var esc = U.esc, icon = U.icon, money = U.money;
  var root = document.getElementById('app');

  var SCREENS = [
    ['painel', 'Dashboard', 'home'], ['agenda', 'Agenda', 'calendar'], ['livres', 'Horários livres', 'clock'], ['espera', 'Lista de espera', 'hourglass'],
    ['link', 'Link Público', 'link'], null,
    ['clientes', 'Clientes', 'users'], ['volta', 'Volta.IA', 'refresh'], ['mensagem', 'Enviar mensagem', 'send'], null,
    ['financeiro', 'Financeiro', 'wallet'], ['relatorios', 'Relatórios', 'chart'], null,
    ['config', 'Serviços & Config', 'settings']
  ]; // null = linha separadora no menu
  function screenOf(id) { return SCREENS.find(function (s) { return s && s[0] === id; }); }
  var STATUS = { 'pendente': 'Pendente', 'confirmado': 'Confirmado', 'concluído': 'Concluído', 'cancelado': 'Cancelado', 'faltou': 'Faltou' };
  var PAY = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito', outro: 'Outro' };
  var WEEK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  function today() { return S.now().date; }
  function db() { return Store.db; }
  function byId(table, id) { return db()[table].find(function (r) { return r.id === id; }); }
  function pref(key, value) {
    try {
      if (value === undefined) return localStorage.getItem('tatangelis_' + key);
      localStorage.setItem('tatangelis_' + key, value);
    } catch (e) { /* preferências são opcionais */ }
    return null;
  }

  var state = {
    screen: 'painel', date: today(), calMode: pref('cal') || 'mes',
    dayView: pref('dia') || (matchMedia('(max-width: 960px)').matches ? 'lista' : 'grade'),
    search: '', from: today().slice(0, 8) + '01', to: today(), txLimit: 8, hours: null, dirty: false,
    free: { service: '', days: 7, tight: true }, report: 'geral', voltaTab: 'atrasadas', msg: { client: '', text: '', template: '' }
  };

  // ---------- consultas ------------------------------------------------
  function serviceName(a) { var s = byId('services', a.serviceId); return s ? s.name : 'Serviço'; }
  function endTime(a) { return S.toTime(S.toMin(a.startTime) + a.durationMinutes); }
  function statusClass(st) { return st === 'concluído' ? 'concluido' : st; }
  function isActive(a) { return S.ACTIVE.indexOf(a.status) >= 0; }
  function byTime(a, b) { return (a.date + a.startTime).localeCompare(b.date + b.startTime); }
  function sum(list, f) { return list.reduce(function (t, x) { return t + f(x); }, 0); }
  function monthStart(date, offset) {
    return new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1 + offset, 1)).toISOString().slice(0, 10);
  }
  function monday(date) { return S.addDays(date, -((S.weekday(date) + 6) % 7)); }
  function income(prefix) {
    return sum(db().transactions.filter(function (t) { return t.type === 'receita' && t.date.indexOf(prefix) === 0; }), function (t) { return t.value; });
  }
  function expenses(prefix) {
    return sum(db().transactions.filter(function (t) { return t.type === 'despesa' && t.date.indexOf(prefix) === 0; }), function (t) { return t.value; });
  }
  function upcoming() {
    var n = S.now();
    return db().appointments.filter(function (a) {
      return (a.status === 'pendente' || a.status === 'confirmado') &&
        (a.date > n.date || (a.date === n.date && S.toMin(a.startTime) + a.durationMinutes > n.minutes));
    }).sort(byTime);
  }
  function pendingCount() { return upcoming().filter(function (a) { return a.status === 'pendente'; }).length; }

  /** Clientes sem retorno há X dias ou mais. Fica de fora quem foi marcada
   *  como reativada há menos de X dias e quem já tem horário marcado. */
  function toReactivate() {
    var limit = db().settings.voltaDays, t = today(), booked = {};
    upcoming().forEach(function (a) { booked[a.clientId] = true; });
    return db().clients.filter(function (c) {
      if (!c.lastVisit || booked[c.id] || S.daysBetween(c.lastVisit, t) < limit) return false;
      return !c.reactivatedAt || S.daysBetween(c.reactivatedAt.slice(0, 10), t) >= limit;
    }).sort(function (a, b) { return a.lastVisit.localeCompare(b.lastVisit); });
  }

  function confirmText(a) {
    return U.fill(db().settings.confirmTemplate, {
      nome: U.firstName(a.clientName), data: U.dayMonth(a.date), hora: a.startTime, servico: serviceName(a),
      valor: money(a.price), endereco: db().settings.address, link: publicLink()
    });
  }
  function publicLink() { return new URL('agendar.html', location.href.split('#')[0]).href; }

  // ---------- pedaços de tela ------------------------------------------
  function tag(status) { return '<span class="tag ' + statusClass(status) + '">' + STATUS[status] + '</span>'; }
  function viaLink(a) { return a.source === 'link_publico' ? '<span class="tag">' + icon('globe') + 'via link</span>' : ''; }
  function empty(ico, text, extra) { return '<div class="empty">' + icon(ico) + '<p>' + text + '</p>' + (extra || '') + '</div>'; }
  function waButton(a, cls, label) {
    return '<a class="' + cls + '" data-act="sent" data-id="' + a.id + '" target="_blank" rel="noopener" ' +
      (a.clientPhone ? 'href="' + esc(U.waLink(a.clientPhone, confirmText(a))) + '"' : 'aria-disabled="true"') +
      (label ? '>' + icon('whatsapp') + label : ' title="Enviar confirmação no WhatsApp" aria-label="Enviar confirmação no WhatsApp para ' + esc(a.clientName) + '">' + icon('whatsapp')) + '</a>';
  }
  function field(name, label, control, hint) {
    return '<div class="field"><label for="f-' + name + '">' + label + '</label>' +
      control.replace(/^<(\w+)/, '<$1 id="f-' + name + '" name="' + name + '"') + (hint ? '<small>' + hint + '</small>' : '') + '</div>';
  }
  function input(value, attrs) { return '<input value="' + esc(value) + '" ' + (attrs || '') + '>'; }
  function select(options, value) {
    return '<select>' + options.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select>';
  }

  function apptCard(a, withDate) {
    return '<li><button class="appt ' + statusClass(a.status) + '" data-act="openAppt" data-id="' + a.id + '">' +
      '<span class="name">' + esc(a.clientName) + '</span>' +
      '<span class="meta num">' + (withDate ? U.dayMonth(a.date) + ' · ' : '') + a.startTime + '–' + endTime(a) + ' · ' + esc(serviceName(a)) +
      (a.source === 'link_publico' ? ' <span class="row" style="gap:4px" title="Agendado pelo link">' + icon('globe') + 'via link</span>' : '') + '</span>' +
      '<span class="right">' + tag(a.status) + '<b class="num">' + money(a.price) + '</b></span></button></li>';
  }

  // ---------- gráficos -------------------------------------------------
  function barChart(items, label) {
    var max = Math.max.apply(null, items.map(function (i) { return i.value; })) || 1;
    return '<div class="bars" role="img" aria-label="' + esc(label + ': ' + items.map(function (i) { return i.name + ' ' + money(i.value); }).join(', ')) + '">' +
      items.map(function (i) {
        return '<div class="bar' + (i.now ? ' now' : '') + '"><div class="area"><b>' + (i.value ? money(Math.round(i.value)).replace('R$ ', '') : '') + '</b>' +
          '<i style="height:' + (i.value / max * 82) + '%"></i></div><span>' + i.name + '</span></div>';
      }).join('') + '</div>';
  }
  function yearChart() {
    var months = [], t = today();
    for (var i = 11; i >= 0; i--) {
      var m = monthStart(t, -i);
      months.push({ name: U.monthName(m).slice(0, 3), value: income(m.slice(0, 7)) });
    }
    var max = Math.max.apply(null, months.map(function (m) { return m.value; })) || 1;
    var pts = months.map(function (m, i) { return [(i + .5) / 12 * 100, 100 - m.value / max * 82]; });
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2); }).join('');
    return '<div class="line" role="group" aria-label="Faturamento dos últimos 12 meses">' +
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="' + path + 'L' + pts[11][0] + ' 100L' + pts[0][0] + ' 100Z" fill="#FFF0F6"/>' +
      '<path d="' + path + '" fill="none" stroke="#E4006C" stroke-width="2.500" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' +
      months.map(function (m, i) {
        return '<span class="hit' + (i === 11 ? ' last edge-r' : i > 8 ? ' edge-r' : i < 2 ? ' edge-l' : '') + '" tabindex="0" role="img" aria-label="' + m.name + ': ' + money(m.value) + '" data-tip="' + m.name + ' · ' + money(m.value) +
          '" style="left:' + (i / 12 * 100) + '%;width:' + (100 / 12) + '%;--y:' + (100 - pts[i][1]) + '%"></span>';
      }).join('') + '</div><div class="line-labels" aria-hidden="true">' + months.map(function (m) { return '<span>' + m.name + '</span>'; }).join('') + '</div>';
  }

  // =================================================================
  // AVISOS NO CELULAR
  // =================================================================
  var push = { state: 'off' }; // off | on | denied | install | none
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function keyBytes(k) {
    var raw = atob(k.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((k.length + 3) % 4));
    return Uint8Array.from(raw, function (c) { return c.charCodeAt(0); });
  }
  async function pushSubscribe() {
    var reg = await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    var sub = await reg.pushManager.getSubscription();
    if (!sub) {
      var key = await Store.pushKey();
      if (!key) U.fail('Os avisos ainda não foram configurados no servidor.');
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(key) });
    }
    await Store.savePush(sub);
    push.state = 'on';
  }
  /** Descobre a situação deste aparelho e, se já autorizado, renova o registro. */
  async function pushCheck() {
    if (Store.mode === 'local') { push.state = 'none'; return; }
    if (!pushSupported()) {
      // No iPhone só funciona no app instalado na Tela de Início.
      push.state = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone ? 'install' : 'none';
      return;
    }
    if (Notification.permission === 'denied') { push.state = 'denied'; return; }
    if (Notification.permission === 'granted' && pref('avisos') !== 'nao') {
      try { await pushSubscribe(); } catch (e) { push.state = 'off'; }
    }
  }
  async function pushRemove() {
    if (!pushSupported()) return;
    var reg = await navigator.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription();
    if (sub) { await Store.removePush(sub.endpoint); await sub.unsubscribe(); }
    push.state = 'off';
  }
  function pushCard() {
    var text = { on: 'Ligados neste aparelho. Você recebe um aviso a cada agendamento pelo link.', off: 'Receba um aviso a cada agendamento pelo link, mesmo com o app fechado.',
      denied: 'Bloqueados neste aparelho. Libere as notificações deste app nas configurações do celular e abra o app de novo.',
      install: 'No iPhone, primeiro instale o app: no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Depois abra pelo ícone.', none: 'Este navegador não recebe avisos. Use o Chrome no Android ou o app instalado no iPhone.' }[push.state];
    return '<section class="card row wrap" id="push-card"><div class="grow" style="flex-basis:220px"><h2>Avisos no celular</h2><p class="muted">' + text + '</p></div>' +
      (push.state === 'off' ? '<button class="btn pink" data-act="pushOn">' + icon('bell') + 'Ativar avisos</button>' : '') +
      (push.state === 'on' ? '<button class="btn ghost" data-act="pushTest">' + icon('bell') + 'Enviar teste</button><button class="btn ghost" data-act="pushOff">Desligar</button>' : '') + '</section>';
  }

  // =================================================================
  // TELAS
  // =================================================================
  var views = {};

  views.painel = function () {
    var t = today(), next = upcoming(), pend = pendingCount(), week = monday(t);
    var active = db().clients.filter(function (c) { return c.lastVisit && S.daysBetween(c.lastVisit, t) <= 60; }).length;
    var todayCount = db().appointments.filter(function (a) { return a.date === t && isActive(a); }).length;
    var days = [0, 1, 2, 3, 4, 5, 6].map(function (i) {
      var d = S.addDays(week, i);
      return { name: WEEK[S.weekday(d)], value: income(d), now: d === t };
    });
    return '<div class="kpis">' +
      kpi('Agendamentos hoje', todayCount) + kpi('Faturamento do mês', money(income(t.slice(0, 7)))) +
      kpi('Clientes ativas (60 dias)', active) + kpi('Para reativar', toReactivate().length) + '</div>' +
      (pend ? '<div class="notice">' + icon('clock') + '<span class="grow"><b>' + pend + (pend > 1 ? ' agendamentos esperam' : ' agendamento espera') + '</b> sua confirmação.</span></div>' : '') +
      (Store.mode === 'supabase' && (push.state === 'off' || push.state === 'install') && !pref('avisos') ? '<div class="notice pink">' + icon('bell') + '<span class="grow"><b>Saiba na hora</b> quando uma cliente agendar.</span>' +
        (push.state === 'off' ? '<button class="btn pink sm" data-act="pushOn">Ativar avisos</button>' : '<a class="btn ghost sm" href="#config">Como ativar</a>') + '</div>' : '') +
      birthdays(0).map(function (b) { return '<div class="notice pink">' + icon('gift') + '<span class="grow"><b>' + esc(b.client.name) + '</b> faz aniversário hoje.</span><button class="btn ghost sm" data-act="birthdayMsg" data-id="' + b.client.id + '">Dar parabéns</button></div>'; }).join('') +
      '<div class="cols"><section class="card"><header><h2>Próximos agendamentos</h2><a class="btn ghost sm" href="#agenda">Ver agenda</a></header>' +
      (next.length ? '<ul class="list">' + next.slice(0, 6).map(function (a) {
        return '<li class="row"><button class="item" data-act="openAppt" data-id="' + a.id + '"><span class="avatar">' + esc(U.initials(a.clientName)) + '</span>' +
          '<span class="grow"><span class="name">' + esc(a.clientName) + '</span><br><span class="muted">' + esc(serviceName(a)) + '</span></span>' +
          '<span class="num" style="text-align:right"><b>' + a.startTime + '</b><br><span class="muted">' + (a.date === t ? 'hoje' : U.dayMonth(a.date)) + '</span></span></button>' +
          (a.status === 'pendente' ? '<button class="btn ghost sm" data-act="status" data-status="confirmado" data-id="' + a.id + '">Confirmar</button>' : '') + '</li>';
      }).join('') + '</ul>' : empty('calendar', 'Nenhum horário marcado daqui para frente.')) + '</section>' +
      '<section class="card"><header><h2>Ações rápidas</h2></header><div class="stack" style="gap:10px">' +
      '<button class="btn primary block" data-act="newAppt">' + icon('plus') + 'Novo agendamento</button>' +
      '<a class="btn ghost block" href="#volta">' + icon('refresh') + 'Ver Volta.IA</a>' +
      '<a class="btn ghost block" href="#link">' + icon('link') + 'Compartilhar link</a></div></section></div>' +
      '<div class="cols even"><section class="card"><header><h2>Faturamento anual</h2></header>' + yearChart() + '</section>' +
      '<section class="card"><header><h2>Faturamento da semana</h2><b class="num">' + money(sum(days, function (d) { return d.value; })) + '</b></header>' + barChart(days, 'Faturamento da semana') + '</section></div>';
  };
  function kpi(label, value) { return '<div class="card kpi"><span>' + label + '</span><b class="num">' + value + '</b></div>'; }

  // ---------- agenda ---------------------------------------------------
  views.agenda = function () {
    return '<div class="agenda"><section class="cal" aria-label="Calendário">' + calendar() + '</section><section>' + dayPanel() + '</section></div>';
  };

  function calendar() {
    var t = today(), monthly = state.calMode === 'mes';
    var first = monthly ? monday(monthStart(state.date, 0)) : monday(state.date);
    var last = monthly ? S.addDays(monday(S.addDays(monthStart(state.date, 1), -1)), 6) : S.addDays(first, 6);
    var html = '<div class="cal-head"><button class="icon-btn" data-act="calMove" data-dir="-1" aria-label="' + (monthly ? 'Mês' : 'Semana') + ' anterior">' + icon('left') + '</button>' +
      '<h2 aria-live="polite">' + U.monthName(state.date) + ' de ' + state.date.slice(0, 4) + '</h2>' +
      '<button class="icon-btn" data-act="calMove" data-dir="1" aria-label="' + (monthly ? 'Próximo mês' : 'Próxima semana') + '">' + icon('right') + '</button></div><div class="cal-grid">';
    for (var i = 1; i <= 7; i++) html += '<span>' + WEEK[i % 7] + '</span>';
    for (var d = first; d <= last; d = S.addDays(d, 1)) {
      var count = db().appointments.filter(function (a) { return a.date === d && isActive(a); }).length;
      var blocked = db().blocks.some(function (b) { return b.date === d; });
      html += '<button class="cal-day' + (d === t ? ' today' : '') + (d.slice(0, 7) !== state.date.slice(0, 7) ? ' out' : '') + '" data-act="pickDay" data-date="' + d + '" aria-pressed="' + (d === state.date) + '" aria-label="' +
        U.dayName(d) + ' ' + U.dayMonth(d) + ', ' + count + ' agendamento' + (count === 1 ? '' : 's') + (blocked ? ', com bloqueio' : '') + '">' + Number(d.slice(8)) +
        '<span class="marks">' + (count ? '<i>' + count + '</i>' : '') + (blocked ? '<i class="block"></i>' : '') + '</span></button>';
    }
    return html + '</div><div class="cal-foot"><button data-act="goToday">Hoje</button><button data-act="calMode">' + (monthly ? 'Ver só a semana' : 'Ver o mês') + '</button></div>';
  }

  function dayPanel() {
    var appts = db().appointments.filter(function (a) { return a.date === state.date; }).sort(byTime);
    var blocks = db().blocks.filter(function (b) { return b.date === state.date; });
    return '<div class="day-head"><h2>' + U.dayName(state.date) + ', ' + U.fullDate(state.date) + '</h2>' +
      '<div class="seg" role="group" aria-label="Modo de exibição"><button data-act="dayView" data-view="lista" aria-pressed="' + (state.dayView === 'lista') + '">Lista</button>' +
      '<button data-act="dayView" data-view="grade" aria-pressed="' + (state.dayView === 'grade') + '">Horários</button></div>' +
      '<button class="btn ghost sm" data-act="newBlock">' + icon('lock') + 'Bloquear horário</button></div>' +
      daySummary(appts.filter(isActive)) +
      (state.dayView === 'grade' ? slotGrid() : dayList(appts, blocks));
  }

  function daySummary(list) {
    return '<div class="day-sum"><div>' + icon('calendar') + '<span><small>Agendamentos</small><b class="num">' + list.length + '</b></span></div><div>' + icon('wallet') +
      '<span><small>Faturamento previsto</small><b class="num">' + money(sum(list, function (a) { return a.price; })) + '</b></span></div></div>';
  }

  function dayList(appts, blocks) {
    var rows = appts.map(function (a) { return { at: a.startTime, html: apptCard(a) }; }).concat(blocks.map(function (b) {
      return { at: b.startTime, html: '<li class="appt block"><span class="name">' + esc(b.reason || 'Bloqueado') + '</span><span class="meta num">' + icon('lock') + b.startTime + '–' + b.endTime +
        '</span><span class="right"><button class="btn ghost sm" data-act="unblock" data-id="' + b.id + '">Desbloquear</button></span></li>' };
    })).sort(function (a, b) { return a.at.localeCompare(b.at); });
    if (!rows.length) return '<div class="card">' + empty('calendar', 'Dia livre.', '<button class="btn primary" data-act="newAppt">' + icon('plus') + 'Novo agendamento</button>') + '</div>';
    return '<ul class="stack" style="gap:10px">' + rows.map(function (r) { return r.html; }).join('') + '</ul>';
  }

  /**
   * Grade de horários. Cada slot é uma linha do CSS grid. Um atendimento que
   * ocupa 3 slots vira UM card com "grid-row: linha / span 3".
   */
  function slotGrid() {
    var cfg = db().settings, size = cfg.slotMinutes, n = S.now();
    var items = S.busyItems(db(), state.date);
    // Se houver encaixe fora do expediente, a grade cresce para mostrá-lo.
    var from = Math.min.apply(null, [S.toMin(cfg.workStart)].concat(items.map(function (i) { return i.span.start; })));
    var to = Math.max.apply(null, [S.toMin(cfg.workEnd)].concat(items.map(function (i) { return i.span.end; })));
    var html = '', row = 1;
    for (var m = from; m < to; m += size, row++) {
      var time = S.toTime(m), first = row === 1 ? ' first' : '';
      html += '<time class="' + first + '" style="grid-row:' + row + '">' + time + '</time>';
      var busy = items.some(function (i) { return m >= i.span.start && m < i.span.end; });
      if (!busy) {
        var past = state.date < n.date || (state.date === n.date && m < n.minutes);
        html += '<button class="free' + first + (past ? ' past' : '') + '" style="grid-row:' + row + '" data-act="newAppt" data-time="' + time + '" aria-label="Agendar às ' + time + '">Disponível</button>';
      }
    }
    // Só acontece se o tamanho do slot foi aumentado depois: dois compromissos
    // passam a dividir a mesma linha e são mostrados lado a lado.
    items.forEach(function (it, idx) {
      it.lane = 0;
      items.slice(0, idx).forEach(function (o) { if (o.span.end > it.span.start && o.lane === it.lane) it.lane++; });
    });
    items.forEach(function (it) {
      var lanes = 1 + Math.max.apply(null, items.filter(function (o) { return o.span.start < it.span.end && it.span.start < o.span.end; }).map(function (o) { return o.lane; }));
      var style = 'grid-row:' + ((it.span.start - from) / size + 1) + '/span ' + ((it.span.end - it.span.start) / size) +
        (lanes > 1 ? ';width:' + (100 / lanes) + '%;margin-left:' + (it.lane * 100 / lanes) + '%' : '');
      html += it.kind === 'block' ? blockSlot(it.ref, style) : apptSlot(it.ref, style);
    });
    return '<div class="slots">' + html + '</div>';
  }
  function apptSlot(a, style) {
    var open = a.status === 'pendente' || a.status === 'confirmado';
    return '<article class="slot-card ' + statusClass(a.status) + '" style="' + style + '">' +
      '<button class="info" data-act="openAppt" data-id="' + a.id + '"><span class="name">' + esc(a.clientName) + '</span>' +
      '<small class="num">' + a.startTime + '–' + endTime(a) + ' · ' + esc(serviceName(a)) + '</small>' +
      (a.durationMinutes > db().settings.slotMinutes ? '<span class="row wrap" style="gap:6px;margin-top:6px">' + tag(a.status) + viaLink(a) + '</span>' : '') + '</button><div class="acts">' +
      (a.status === 'pendente' ? '<button class="icon-btn ok" data-act="status" data-status="confirmado" data-id="' + a.id + '" title="Confirmar" aria-label="Confirmar ' + esc(a.clientName) + '">' + icon('check') + '</button>' : '') +
      (open ? waButton(a, 'icon-btn wa') : '') +
      '<button class="icon-btn wide" data-act="editAppt" data-id="' + a.id + '" title="Editar" aria-label="Editar ' + esc(a.clientName) + '">' + icon('edit') + '</button>' +
      (open ? '<button class="icon-btn wide" data-act="cancelAppt" data-id="' + a.id + '" title="Cancelar" aria-label="Cancelar ' + esc(a.clientName) + '">' + icon('x') + '</button>' : '') +
      '<button class="icon-btn narrow" data-act="openAppt" data-id="' + a.id + '" aria-label="Mais ações de ' + esc(a.clientName) + '">' + icon('more') + '</button></div></article>';
  }
  function blockSlot(b, style) {
    return '<article class="slot-card block" style="' + style + '"><div class="info"><span class="name">' + esc(b.reason || 'Bloqueado') + '</span><small class="num">' + b.startTime + '–' + b.endTime + '</small></div>' +
      '<div class="acts"><button class="btn ghost sm" data-act="unblock" data-id="' + b.id + '">Desbloquear</button></div></article>';
  }

  // ---------- clientes -------------------------------------------------
  views.clientes = function () {
    return '<label class="sr-only" for="search">Buscar cliente</label><input id="search" class="input" type="search" placeholder="Buscar por nome ou telefone" value="' + esc(state.search) + '">' +
      birthdayCard() + '<section class="card" id="client-list">' + clientList() + '</section>' +
      (db().clients.length ? '<div><button class="btn ghost" data-act="csvClients">' + icon('download') + 'Baixar planilha de clientes</button></div>' : '');
  };
  /** Aniversariantes de hoje até daqui a "days" dias. birthday é "MM-DD". */
  function birthdays(days) {
    var t = today(), out = [];
    for (var i = 0; i <= days; i++) {
      var date = S.addDays(t, i), md = date.slice(5);
      // Em ano comum, quem nasceu em 29/02 aparece em 28/02.
      var leapDay = md === '02-28' && S.addDays(date, 1).slice(5) === '03-01';
      db().clients.forEach(function (c) { if (c.birthday && (c.birthday === md || (leapDay && c.birthday === '02-29'))) out.push({ client: c, days: i }); });
    }
    return out;
  }
  function birthdayCard() {
    var list = birthdays(30);
    if (!list.length) return '';
    return '<section class="card"><header><h2>Aniversários nos próximos 30 dias</h2></header><ul class="list">' + list.map(function (b) {
      var c = b.client, day = c.birthday.slice(3) + '/' + c.birthday.slice(0, 2);
      return '<li class="item"><span class="avatar">' + icon('gift') + '</span><span class="grow"><span class="name">' + esc(c.name) + '</span><br><span class="muted num">' + day + ' · ' + (b.days === 0 ? 'hoje' : b.days === 1 ? 'amanhã' : 'em ' + b.days + ' dias') + '</span></span>' +
        '<button class="btn ghost sm" data-act="birthdayMsg" data-id="' + c.id + '">Mensagem</button></li>';
    }).join('') + '</ul></section>';
  }
  function plain(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function clientList() {
    var q = plain(state.search.trim()), digits = q.replace(/\D/g, '');
    var list = db().clients.filter(function (c) {
      return !q || plain(c.name).indexOf(q) >= 0 || (digits && (c.phone || '').indexOf(digits) >= 0);
    }).sort(function (a, b) { return (b.lastVisit || '').localeCompare(a.lastVisit || '') || a.name.localeCompare(b.name); });
    if (!list.length) return empty('users', q ? 'Nenhuma cliente encontrada.' : 'Suas clientes aparecem aqui. Quem agenda pelo link entra sozinha.');
    return '<ul class="list">' + list.map(function (c) {
      return '<li class="row"><button class="item" data-act="editClient" data-id="' + c.id + '"><span class="avatar">' + esc(U.initials(c.name)) + '</span>' +
        '<span class="grow"><span class="name">' + esc(c.name) + '</span><br><span class="muted num nowrap">' + (c.phone ? U.phoneMask(c.phone) : 'Sem telefone') + '</span></span>' +
        '<span class="num" style="text-align:right"><b>' + money(c.totalSpent) + '</b><br><span class="muted">' + (c.lastVisit ? 'última ' + U.dayMonth(c.lastVisit) : 'sem visita') + '</span></span></button>' +
        '<a class="icon-btn wa" target="_blank" rel="noopener" aria-label="WhatsApp de ' + esc(c.name) + '" ' + (c.phone ? 'href="https://wa.me/' + c.phone + '"' : 'aria-disabled="true"') + '>' + icon('whatsapp') + '</a></li>';
    }).join('') + '</ul>';
  }

  // ---------- financeiro -----------------------------------------------
  views.financeiro = function () {
    var t = today(), month = t.slice(0, 7), inc = income(month), exp = expenses(month), bars = [];
    for (var i = 5; i >= 0; i--) {
      var m = monthStart(t, -i);
      bars.push({ name: U.monthName(m).slice(0, 3), value: income(m.slice(0, 7)), now: i === 0 });
    }
    var count = {};
    db().appointments.forEach(function (a) { if (a.status === 'concluído') count[a.serviceId] = (count[a.serviceId] || 0) + 1; });
    var rank = Object.keys(count).map(function (id) { return { name: byId('services', id).name, n: count[id] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
    var tx = db().transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt)); });
    return '<div class="kpis three">' + kpi('Receita do mês', money(inc)) + kpi('Despesas do mês', money(exp)) + kpi('Lucro líquido', money(inc - exp)) + '</div>' +
      '<div class="cols"><section class="card"><header><h2>Receita dos últimos 6 meses</h2><span class="muted">em R$</span></header>' + barChart(bars, 'Receita dos últimos 6 meses') + '</section>' +
      '<section class="card"><header><h2>Serviços mais vendidos</h2></header>' + (rank.length ? '<ol class="rank">' + rank.map(function (r) {
        return '<li><div class="row"><span class="grow">' + esc(r.name) + '</span><b class="num">' + r.n + '</b></div><div class="track"><i style="width:' + (r.n / rank[0].n * 100) + '%"></i></div></li>';
      }).join('') + '</ol>' : empty('lash', 'O ranking aparece quando você concluir atendimentos.')) + '</section></div>' +
      '<div class="cols even"><section class="card"><header><h2>Transações recentes</h2><button class="btn ghost sm" data-act="newExpense">' + icon('plus') + 'Despesa</button></header>' +
      (tx.length ? '<ul class="list">' + tx.slice(0, state.txLimit).map(function (x) {
        return '<li class="item"><span class="grow"><span class="name">' + esc(x.description) + '</span><br><span class="muted num">' + U.dayMonth(x.date) + '</span></span>' +
          '<b class="num" style="color:' + (x.type === 'receita' ? 'var(--green-ink)' : 'var(--ink)') + '">' + (x.type === 'receita' ? '+ ' : '- ') + money(x.value) + '</b>' +
          (x.appointmentId ? '' : '<button class="icon-btn" data-act="deleteTx" data-id="' + x.id + '" aria-label="Excluir ' + esc(x.description) + '">' + icon('trash') + '</button>') + '</li>';
      }).join('') + '</ul>' + (tx.length > state.txLimit ? '<button class="btn ghost block" data-act="moreTx">Mostrar mais</button>' : '') : empty('wallet', 'Conclua um atendimento ou lance uma despesa.')) + '</section>' +
      '<section class="card"><header><h2>Atendimentos por período</h2></header><div class="grid-2"><div class="field"><label for="from">De</label><input type="date" id="from" value="' + state.from + '"></div>' +
      '<div class="field"><label for="to">Até</label><input type="date" id="to" value="' + state.to + '"></div></div><div id="period">' + period() + '</div></section></div>';
  };
  function period() {
    var list = db().appointments.filter(function (a) { return a.status === 'concluído' && a.date >= state.from && a.date <= state.to; }).sort(function (a, b) { return byTime(b, a); });
    if (!list.length) return empty('calendar', 'Nenhum atendimento concluído nesse período.');
    return '<ul class="stack" style="gap:8px;margin-top:14px;max-height:380px;overflow-y:auto">' + list.map(function (a) { return apptCard(a, true); }).join('') + '</ul>' +
      '<div class="total-bar num"><span><small>Quantidade</small><b>' + list.length + '</b></span><span style="text-align:right"><small>Total</small><b>' + money(sum(list, function (a) { return a.price; })) + '</b></span></div>';
  }

  // ---------- Volta.IA -------------------------------------------------
  views.volta = function () {
    var list = toReactivate(), days = db().settings.voltaDays, tab = state.voltaTab;
    var tabs = segment('voltaTab', tab, [['atrasadas', 'Atrasadas'], ['proximas', 'Próximas'], ['agendadas', 'Agendadas']]);
    if (tab !== 'atrasadas') return tabs + '<section class="card">' + (tab === 'proximas' ? soonList(days) : bookedList()) + '</section>';
    return tabs + '<section class="banner"><span class="logo">' + icon('refresh') + '</span><div><h2>' + list.length + ' cliente' + (list.length === 1 ? '' : 's') + ' para reativar</h2><p>Sem retorno há ' + days + ' dias ou mais e sem horário marcado.</p></div></section>' +
      (list.length ? list.map(function (c) {
        var msg = voltaText(c);
        return '<article class="card stack"><div class="row"><span class="avatar">' + esc(U.initials(c.name)) + '</span><div><h3>' + esc(c.name) + '</h3><p class="muted">Sem retorno há ' + S.daysBetween(c.lastVisit, today()) + ' dias · ' +
          c.totalVisits + ' atendimento' + (c.totalVisits === 1 ? '' : 's') + ' · ' + money(c.totalSpent) + ' total</p></div></div><p class="bubble">' + esc(msg) + '</p><div class="row wrap" style="gap:10px">' +
          '<a class="btn whats" target="_blank" rel="noopener" ' + (c.phone ? 'href="' + esc(U.waLink(c.phone, msg)) + '"' : 'aria-disabled="true"') + '>' + icon('whatsapp') + 'Enviar no WhatsApp</a>' +
          '<button class="btn ghost" data-act="copyVolta" data-id="' + c.id + '">' + icon('copy') + 'Copiar mensagem</button>' +
          '<button class="btn ghost" data-act="reactivated" data-id="' + c.id + '">' + icon('check') + 'Marcar como reativada</button></div></article>';
      }).join('') : '<div class="card">' + empty('check', 'Ninguém para reativar agora. Todas voltaram nos últimos ' + days + ' dias ou já têm horário.') + '</div>');
  };
  /** Quem completa o prazo de retorno nos próximos 15 dias e ainda não marcou. */
  function soonList(days) {
    var t = today(), booked = {};
    upcoming().forEach(function (a) { booked[a.clientId] = true; });
    var list = db().clients.filter(function (c) {
      var left = c.lastVisit && days - S.daysBetween(c.lastVisit, t);
      return c.lastVisit && !booked[c.id] && left > 0 && left <= 15;
    }).sort(function (a, b) { return a.lastVisit.localeCompare(b.lastVisit); });
    if (!list.length) return empty('clock', 'Ninguém completa ' + days + ' dias sem retorno nas próximas duas semanas.');
    return '<ul class="list">' + list.map(function (c) {
      var left = days - S.daysBetween(c.lastVisit, t);
      return personRow(c, 'última visita há ' + S.daysBetween(c.lastVisit, t) + ' dias', 'em ' + left + (left === 1 ? ' dia' : ' dias'));
    }).join('') + '</ul>';
  }
  function bookedList() {
    var seen = {}, list = upcoming().filter(function (a) { var first = a.clientId && !seen[a.clientId]; seen[a.clientId] = true; return first; });
    if (!list.length) return empty('calendar', 'Nenhuma cliente com horário marcado.');
    return '<ul class="list">' + list.map(function (a) { return personRow(byId('clients', a.clientId), serviceName(a), U.dayMonth(a.date) + ' às ' + a.startTime); }).join('') + '</ul>';
  }
  function personRow(c, sub, right) {
    return '<li class="item"><span class="avatar">' + esc(U.initials(c.name)) + '</span><span class="grow"><span class="name">' + esc(c.name) + '</span><br><span class="muted">' + esc(sub) + '</span></span><b class="num nowrap">' + right + '</b>' +
      '<button class="icon-btn" data-act="writeTo" data-id="' + c.id + '" aria-label="Escrever para ' + esc(c.name) + '">' + icon('send') + '</button></li>';
  }
  function voltaText(c) { return U.fill(db().settings.voltaTemplate, { nome: U.firstName(c.name), dias: S.daysBetween(c.lastVisit, today()), link: publicLink() }); }

  // ---------- link público ---------------------------------------------
  views.link = function () {
    var link = publicLink(), local = Store.mode === 'local', open = db().settings.linkOpen;
    return '<section class="card row wrap"><div class="grow" style="flex-basis:220px"><h2>Link ' + (open ? 'aberto' : 'fechado') + '</h2><p class="muted">' + (open ? 'As clientes podem agendar agora.' : 'Quem abrir o link vê um aviso e o seu WhatsApp. Seus agendamentos continuam iguais.') + '</p></div><button class="btn ' + (open ? 'ghost' : 'pink') + '" data-act="toggleLink">' + (open ? 'Fechar link' : 'Abrir link') + '</button></section>' +
      (local ? '<div class="notice">' + icon('lock') + '<span><b>Modo demonstração.</b> O link só funciona neste navegador. Para as clientes agendarem do celular delas, conecte o Supabase em config.js.</span></div>' : '') +
      '<div class="cols even"><div class="stack"><section class="card stack"><h2>Seu link de agendamento</h2><p class="url">' + esc(link) + '</p><div class="row wrap" style="gap:10px"><button class="btn primary" data-act="copyLink">' + icon('copy') + 'Copiar link</button>' +
      '<a class="btn whats" target="_blank" rel="noopener" href="' + esc(U.waLink('', 'Oii! Agora você pode escolher seu horário comigo por aqui: ' + link)) + '">' + icon('whatsapp') + 'Compartilhar no WhatsApp</a><a class="btn ghost" target="_blank" rel="noopener" href="agendar.html">' + icon('globe') + 'Abrir</a></div>' +
      '<div class="row wrap" style="gap:18px"><div class="qr" role="img" aria-label="QR Code do link de agendamento">' + qr(link).createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div>' +
      '<div class="stack grow" style="gap:10px;flex-basis:180px"><p class="muted">Imprima e deixe no estúdio: a cliente aponta a câmera e já marca a próxima manutenção.</p><button class="btn ghost" data-act="saveQr">' + icon('download') + 'Baixar QR Code</button></div></div></section>' +
      '<section class="card stack"><h2>Como funciona</h2><ol class="steps"><li><span>Você envia o link ou coloca na bio do Instagram.</span></li><li><span>A cliente escolhe o serviço e vê só os horários em que ele cabe inteiro.</span></li>' +
      '<li><span>O pedido entra na sua agenda como <b>Pendente</b>, com a marca "via link".</span></li><li><span>Você confirma com um toque e manda a mensagem pronta no WhatsApp.</span></li></ol></section></div>' +
      '<section class="stack"><div class="phone"><iframe src="agendar.html#previa" title="Prévia do link público"></iframe></div><p class="muted" style="text-align:center">' +
      (local ? 'Pode testar: um agendamento feito aqui aparece na sua agenda.' : 'Prévia: a última etapa não grava nada.') + '</p></section></div>';
  };

  function qr(text) {
    var code = window.qrcode(0, 'M');
    code.addData(text); code.make();
    return code;
  }

  // ---------- horários livres ------------------------------------------
  function segment(act, value, options) {
    return '<div class="seg fit" role="group">' + options.map(function (o) {
      return '<button type="button" data-act="' + act + '" data-value="' + o[0] + '" aria-pressed="' + (o[0] === value) + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function activeServices() { return db().services.filter(function (s) { return s.active; }).sort(function (a, b) { return a.price - b.price; }); }

  views.livres = function () {
    var services = activeServices(), f = state.free;
    if (!services.length) return '<div class="card">' + empty('lash', 'Cadastre um serviço para ver os horários livres.', '<a class="btn primary" href="#config">Cadastrar serviço</a>') + '</div>';
    if (!services.some(function (s) { return s.id === f.service; })) f.service = services[0].id;
    return '<section class="card stack"><div class="grid-2 fold">' +
      field('freeService', 'Serviço', select(services.map(function (s) { return [s.id, s.name + ' · ' + U.duration(s.durationMinutes)]; }), f.service)) +
      field('freeDays', 'Período', select([[0, 'Hoje'], [1, 'Hoje e amanhã'], [7, 'Próximos 7 dias'], [14, 'Próximos 14 dias']], f.days)) + '</div>' +
      '<label class="check"><input type="checkbox" id="freeTight"' + (f.tight ? ' checked' : '') + '>Só horários em sequência, sem se sobrepor</label></section><section class="card" id="free-list">' + freeList() + '</section>';
  };
  /** Mesma conta do link público. "Em sequência" mostra 09:00, 11:00, 13:00
   *  em vez de 09:00, 09:30, 10:00: é o que faz sentido numa lista para divulgar. */
  function freeDays() {
    var s = byId('services', state.free.service), t = today(), out = [];
    for (var i = 0; i <= state.free.days; i++) {
      var date = S.addDays(t, i), next = 0;
      var times = S.getAvailableSlots(db(), date, s.durationMinutes).filter(function (time) {
        if (!state.free.tight) return true;
        if (S.toMin(time) < next) return false;
        next = S.slotSpan(db().settings, S.toMin(time), S.toMin(time) + s.durationMinutes).end;
        return true;
      });
      if (times.length) out.push({ date: date, times: times });
    }
    return out;
  }
  function freeText(days) {
    return 'Horários livres para ' + byId('services', state.free.service).name + ':\n\n' + days.map(function (d) {
      return WEEK[S.weekday(d.date)] + ' ' + U.dayMonth(d.date) + ': ' + d.times.join(', ');
    }).join('\n') + '\n\nAgende por aqui: ' + publicLink();
  }
  function freeList() {
    var days = freeDays();
    if (!days.length) return empty('clock', 'Nenhum horário livre para esse serviço no período.');
    return '<header><h2>' + sum(days, function (d) { return d.times.length; }) + ' horários livres</h2></header>' + days.map(function (d) {
      return '<div class="free-day"><h3>' + U.dayName(d.date) + ', ' + U.dayMonth(d.date) + '</h3><div class="chips">' + d.times.map(function (t) {
        return '<button class="chip" data-act="bookFree" data-date="' + d.date + '" data-time="' + t + '" aria-label="Agendar ' + U.dayMonth(d.date) + ' às ' + t + '">' + t + '</button>';
      }).join('') + '</div></div>';
    }).join('') + '<div class="row wrap" style="gap:10px;padding-top:16px;border-top:1px solid var(--border)"><a class="btn whats" target="_blank" rel="noopener" href="' + esc(U.waLink('', freeText(days))) + '">' + icon('whatsapp') + 'Enviar no WhatsApp</a>' +
      '<button class="btn ghost" data-act="copyFree">' + icon('copy') + 'Copiar lista</button></div>';
  }

  // ---------- lista de espera ------------------------------------------
  views.espera = function () {
    var list = db().waitlist.slice().sort(function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); });
    if (!list.length) return '<div class="card">' + empty('hourglass', 'Anote aqui quem quer um horário que ainda não existe. Quando abrir vaga, o painel mostra e você avisa com um toque.', '<button class="btn primary" data-act="newWait">' + icon('plus') + 'Adicionar pessoa</button>') + '</div>';
    return list.map(function (w) {
      var s = w.serviceId && byId('services', w.serviceId), slot = firstFree(s ? s.durationMinutes : db().settings.defaultServiceDuration);
      var offer = slot && 'Oii ' + U.firstName(w.clientName) + '! Abriu um horário' + (s ? ' para ' + s.name : '') + ': ' + WEEK[S.weekday(slot.date)] + ' ' + U.dayMonth(slot.date) + ' às ' + slot.time + '. Quer que eu reserve para você?';
      return '<article class="card stack"><div class="row"><span class="avatar">' + esc(U.initials(w.clientName)) + '</span><div class="grow"><h3>' + esc(w.clientName) + '</h3><p class="muted">' + esc(s ? s.name : 'Qualquer serviço') + (w.createdAt ? ' · desde ' + U.dayMonth(w.createdAt.slice(0, 10)) : '') + '</p></div>' +
        '<button class="icon-btn" data-act="editWait" data-id="' + w.id + '" aria-label="Editar ' + esc(w.clientName) + '">' + icon('edit') + '</button><button class="icon-btn" data-act="deleteWait" data-id="' + w.id + '" aria-label="Remover ' + esc(w.clientName) + '">' + icon('trash') + '</button></div>' +
        (w.notes ? '<p class="bubble">' + esc(w.notes) + '</p>' : '') +
        (slot ? '<p>Próximo horário livre: <b>' + U.dayName(slot.date) + ', ' + U.dayMonth(slot.date) + ' às ' + slot.time + '</b></p><div class="row wrap" style="gap:10px"><a class="btn whats" target="_blank" rel="noopener" ' + (w.clientPhone ? 'href="' + esc(U.waLink(w.clientPhone, offer)) + '"' : 'aria-disabled="true"') + '>' + icon('whatsapp') + 'Oferecer horário</a>' +
          '<button class="btn ghost" data-act="bookWait" data-id="' + w.id + '" data-date="' + slot.date + '" data-time="' + slot.time + '">' + icon('calendar') + 'Agendar</button></div>'
          : '<p class="muted">Sem horário livre nos próximos ' + db().settings.bookingWindowDays + ' dias.</p>') + '</article>';
    }).join('');
  };
  function firstFree(minutes) {
    for (var i = 0; i <= db().settings.bookingWindowDays; i++) {
      var date = S.addDays(today(), i), times = S.getAvailableSlots(db(), date, minutes);
      if (times.length) return { date: date, time: times[0] };
    }
    return null;
  }
  function waitForm(w) {
    var v = w || { clientName: '', clientPhone: '', serviceId: '', notes: '' };
    U.modal({
      title: w ? 'Editar lista de espera' : 'Adicionar à lista de espera', submit: 'Salvar',
      body: field('clientName', 'Nome', input(v.clientName, 'autocomplete="off"')) + field('clientPhone', 'WhatsApp', input(U.phoneMask(v.clientPhone), 'type="tel" data-mask="phone" placeholder="(11) 99999-9999"')) +
        field('serviceId', 'Serviço', select([['', 'Qualquer serviço']].concat(activeServices().map(function (s) { return [s.id, s.name]; })), v.serviceId || '')) + field('notes', 'Preferência', input(v.notes, 'placeholder="Sábado de manhã"')),
      onSubmit: async function (x) {
        if (!x.clientName.trim()) U.fail('Informe o nome.');
        await Store.save('waitlist', { id: w ? w.id : undefined, clientName: x.clientName.trim(), clientPhone: phoneOrFail(x.clientPhone), serviceId: x.serviceId || null, notes: x.notes.trim() });
        render(); U.toast(w ? 'Lista atualizada.' : 'Adicionada à lista de espera.');
      }
    });
  }

  // ---------- relatórios -----------------------------------------------
  views.relatorios = function () {
    return '<section class="card stack">' + '<div class="grid-2"><div class="field"><label for="from">De</label><input type="date" id="from" value="' + state.from + '"></div><div class="field"><label for="to">Até</label><input type="date" id="to" value="' + state.to + '"></div></div>' +
      '<div class="chips"><button class="chip" data-act="range" data-value="mes">Este mês</button><button class="chip" data-act="range" data-value="passado">Mês passado</button><button class="chip" data-act="range" data-value="90">90 dias</button><button class="chip" data-act="range" data-value="ano">Este ano</button></div></section>' +
      segment('report', state.report, [['geral', 'Geral'], ['servicos', 'Serviços'], ['clientes', 'Clientes'], ['pagamentos', 'Pagamentos'], ['descontos', 'Descontos'], ['lucro', 'Lucro']]) + '<section class="card" id="report">' + reportView() + '</section>';
  };
  /** Dados do relatório aberto. Cada linha: [nome, quantidade, valor]. */
  function reportData() {
    function inRange(x) { return x.date >= state.from && x.date <= state.to; }
    function group(list, key, value) {
      var map = {};
      list.forEach(function (x) { var k = key(x); map[k] = map[k] || [k, 0, 0]; map[k][1]++; map[k][2] += value(x); });
      return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b[2] - a[2]; });
    }
    var appts = db().appointments.filter(inRange), done = appts.filter(function (a) { return a.status === 'concluído'; }), price = function (a) { return a.price; };
    if (state.report === 'geral') return { title: 'Agendamentos por situação', unit: 'Agendamentos', rows: group(appts, function (a) { return STATUS[a.status]; }, price),
      note: appts.length ? Math.round(appts.filter(function (a) { return a.source === 'link_publico'; }).length / appts.length * 100) + '% vieram pelo link.' : '' };
    if (state.report === 'servicos') return { title: 'Totais por serviço', unit: 'Atendimentos', rows: group(done, serviceName, price), note: 'Só atendimentos concluídos.' };
    if (state.report === 'clientes') return { title: 'Clientes que mais vieram', unit: 'Atendimentos', rows: group(done, function (a) { return a.clientName; }, price).slice(0, 20), note: 'Até 20 clientes, por valor.' };
    if (state.report === 'pagamentos') return { title: 'Recebido por forma de pagamento', unit: 'Atendimentos', rows: group(done, function (a) { return PAY[a.paymentMethod] || 'Não informado'; }, price), note: 'Só atendimentos concluídos.' };
    if (state.report === 'descontos') {
      var off = done.filter(function (a) { return a.discount > 0; }), given = sum(off, function (a) { return a.discount; }), full = sum(done, function (a) { return a.price + (a.discount || 0); });
      return { title: 'Descontos por cliente', unit: 'Com desconto', rows: group(off, function (a) { return a.clientName; }, function (a) { return a.discount; }), note: full ? 'Os descontos somam ' + (given / full * 100).toFixed(1).replace('.', ',') + '% do preço cheio no período.' : '' };
    }
    var names = { atendimento: 'Atendimentos', produto: 'Produtos', aluguel: 'Aluguel', outro: 'Outros' };
    var tx = db().transactions.filter(inRange), value = function (t) { return t.type === 'receita' ? t.value : -t.value; };
    return { title: 'Lucro detalhado', unit: 'Lançamentos', rows: group(tx, function (t) { return (t.type === 'receita' ? 'Receita: ' : 'Despesa: ') + names[t.category]; }, value), note: '' };
  }
  function reportView() {
    var r = reportData(), profit = state.report === 'lucro';
    if (!r.rows.length) return empty('chart', 'Nada registrado nesse período.');
    var max = Math.max.apply(null, r.rows.map(function (x) { return Math.abs(x[2]); })) || 1;
    return '<header><h2>' + r.title + '</h2><button class="btn ghost sm" data-act="csv">' + icon('download') + 'Planilha</button></header><ul class="rank">' + r.rows.map(function (x) {
      return '<li><div class="row"><span class="grow">' + esc(x[0]) + '</span><span class="muted num">' + x[1] + '</span><b class="num nowrap" style="min-width:84px;text-align:right">' + money(x[2]) + '</b></div><div class="track"><i style="width:' + (Math.abs(x[2]) / max * 100) + '%' + (x[2] < 0 ? ';background:var(--hint)' : '') + '"></i></div></li>';
    }).join('') + '</ul><div class="total-bar num"><span><small>' + r.unit + '</small><b>' + sum(r.rows, function (x) { return x[1]; }) + '</b></span><span style="text-align:right"><small>' + (profit ? 'Lucro líquido' : state.report === 'geral' ? 'Valor agendado, com cancelados' : 'Total') + '</small><b>' + money(sum(r.rows, function (x) { return x[2]; })) + '</b></span></div>' +
      (r.note ? '<p class="muted" style="margin-top:12px">' + r.note + '</p>' : '');
  }
  function download(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  /** Texto seguro para planilha: um nome vindo do link que comece com "="
   *  seria executado como fórmula pelo Excel. */
  function csvCell(v) {
    var t = String(v);
    if (/^[=+\-@\t\r]/.test(t) && typeof v !== 'number') t = "'" + t;
    return '"' + (typeof v === 'number' ? t.replace('.', ',') : t.replace(/"/g, '""')) + '"';
  }

  // ---------- enviar mensagem ------------------------------------------
  var PARAMS = ['nome', 'serviço', 'data', 'hora', 'valor', 'endereço', 'link'];
  function paramChips(target, names) {
    return '<div class="chips" role="group" aria-label="Inserir na mensagem">' + names.map(function (n) { return '<button type="button" class="chip" data-act="insert" data-for="' + target + '" data-value="{' + n + '}">' + n + '</button>'; }).join('') + '</div>';
  }
  views.mensagem = function () {
    var clients = db().clients.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (!clients.length) return '<div class="card">' + empty('users', 'Cadastre uma cliente para escrever para ela.') + '</div>';
    return '<div class="cols even"><section class="card stack">' + field('msgClient', 'Cliente', select([['', 'Escolha a cliente']].concat(clients.map(function (c) { return [c.id, c.name]; })), state.msg.client)) +
      '<div class="field"><span class="label">Começar de um modelo</span><div class="chips"><button class="chip" data-act="useTemplate" data-value="confirmTemplate">Confirmação</button><button class="chip" data-act="useTemplate" data-value="voltaTemplate">Volta.IA</button>' + db().messageTemplates.map(function (t) { return '<button class="chip" data-act="useSaved" data-id="' + t.id + '" aria-pressed="' + (state.msg.template === t.id) + '">' + esc(t.title) + '</button>'; }).join('') + '</div></div>' +
      field('msgText', 'Mensagem', '<textarea rows="7" placeholder="Oii {nome}!">' + esc(state.msg.text) + '</textarea>') + '<div class="field"><span class="label">Inserir</span>' + paramChips('f-msgText', PARAMS) + '</div><div class="row wrap" style="gap:4px 18px"><button class="linkish" data-act="saveTemplate">Salvar como modelo</button>' +
      (byId('messageTemplates', state.msg.template) ? '<button class="linkish" data-act="updateTemplate">Atualizar este modelo</button><button class="linkish" data-act="deleteTemplate">Excluir modelo</button>' : '') + '</div></section>' +
      '<section class="card stack" id="msg-preview" aria-live="polite">' + messagePreview() + '</section></div>';
  };
  function messagePreview() {
    var c = byId('clients', state.msg.client), text = state.msg.text.trim();
    if (!c || !text) return '<h2>Prévia</h2>' + empty('send', 'Escolha a cliente e escreva a mensagem.');
    var a = upcoming().find(function (x) { return x.clientId === c.id; }), data = { nome: U.firstName(c.name), endereco: db().settings.address, link: publicLink() };
    if (a) Object.assign(data, { servico: serviceName(a), data: U.dayMonth(a.date), hora: a.startTime, valor: money(a.price) });
    if (c.lastVisit) data.dias = S.daysBetween(c.lastVisit, today());
    var final = U.fill(text, data), missing = final.match(/\{[^{}]+\}/g);
    var problem = !c.phone ? 'Esta cliente não tem telefone cadastrado.' : missing ? 'Não há valor para ' + missing.join(', ') + (a ? '.' : '. Ela não tem próximo horário marcado.') : '';
    return '<h2>Prévia para ' + esc(c.name) + '</h2><p class="bubble">' + esc(final) + '</p>' + (problem ? '<p class="hint-box bad">' + esc(problem) + '</p>' : '') +
      '<a class="btn whats" target="_blank" rel="noopener" ' + (problem ? 'aria-disabled="true"' : 'href="' + esc(U.waLink(c.phone, final)) + '"') + '>' + icon('whatsapp') + 'Abrir no WhatsApp</a>';
  }

  // ---------- serviços e configurações ---------------------------------
  views.config = function () {
    var c = db().settings;
    if (!state.hours) state.hours = db().workingHours.map(function (w) { return { weekday: w.weekday, startTime: w.startTime, endTime: w.endTime }; });
    var services = db().services.slice().sort(function (a, b) { return b.active - a.active || a.price - b.price; });
    return '<section class="card"><header><h2>Serviços</h2><button class="btn ghost sm" data-act="editService">' + icon('plus') + 'Novo serviço</button></header>' +
      (services.length ? '<ul class="list">' + services.map(function (s) {
        return '<li><button class="item" data-act="editService" data-id="' + s.id + '">' + thumb(s) + '<span class="grow"><span class="name">' + esc(s.name) + '</span>' + (s.active ? '' : ' <span class="tag">Inativo</span>') +
          '<br><span class="muted">' + esc(s.description) + '</span></span><span class="num" style="text-align:right"><b>' + money(s.price) + '</b><br><span class="muted">' + U.duration(s.durationMinutes) + '</span></span></button></li>';
      }).join('') + '</ul>' : empty('lash', 'Cadastre o primeiro serviço para abrir o link.')) + '</section>' +
      '<form id="config-form" class="stack" novalidate><section class="card stack"><h2>Negócio</h2><div class="grid-2">' +
      field('businessName', 'Nome do negócio', input(c.businessName, 'required')) + field('ownerName', 'Seu nome', input(c.ownerName, 'required')) + '</div>' +
      field('whatsapp', 'WhatsApp', input(U.phoneMask(c.whatsapp), 'type="tel" data-mask="phone" placeholder="(11) 99999-9999"')) + field('address', 'Endereço', input(c.address, 'placeholder="Rua, número, bairro, cidade"')) + field('instagram', 'Instagram', input(c.instagram ? '@' + c.instagram : '', 'placeholder="@seuperfil" autocapitalize="none"'), 'Aparece no link das clientes.') +
      '<div class="field"><label for="cover-file">Foto de capa do link</label>' + (c.cover ? '<img src="' + esc(c.cover) + '" alt="Capa atual" style="width:100%;max-width:420px;border-radius:14px">' : '') + '<input type="file" id="cover-file" accept="image/*"></div></section>' +
      '<section class="card stack"><h2>Agenda</h2><div class="grid-2">' + field('workStart', 'Início da agenda', input(c.workStart, 'type="time" required')) + field('workEnd', 'Fim da agenda', input(c.workEnd, 'type="time" required')) +
      field('slotMinutes', 'Tamanho do slot', select(slotOptions(c.slotMinutes), c.slotMinutes)) + field('bookingWindowDays', 'Dias abertos no link', input(c.bookingWindowDays, 'type="number" min="1" max="180" inputmode="numeric"')) + '</div></section>' +
      '<section class="card stack"><div><h2>Horário de atendimento no link</h2><p class="muted">Você pode encaixar clientes fora destes horários pelo painel.</p></div><div class="hours" id="hours">' + hoursEditor() + '</div></section>' +
      '<section class="card stack"><h2>Mensagens</h2>' + field('confirmTemplate', 'Confirmação de horário', '<textarea rows="6">' + esc(c.confirmTemplate) + '</textarea>', 'Toque para inserir:') + paramChips('f-confirmTemplate', PARAMS) +
      field('voltaTemplate', 'Volta.IA', '<textarea rows="5">' + esc(c.voltaTemplate) + '</textarea>', 'Toque para inserir:') + paramChips('f-voltaTemplate', ['nome', 'dias', 'link']) + field('voltaDays', 'Sugerir retorno depois de quantos dias', input(c.voltaDays, 'type="number" min="1" max="365" inputmode="numeric"')) + '</section>' +
      '<p class="form-error" role="alert" hidden></p><div class="save-bar"><button class="btn primary" type="submit">Salvar configurações</button></div></form>' +
      (Store.mode === 'local'
        ? '<section class="card row wrap"><div class="grow"><h2>Dados deste navegador</h2><p class="muted">Apaga tudo e volta aos primeiros passos.</p></div><button class="btn ghost" data-act="erase">' + icon('trash') + 'Apagar dados</button></section>'
        : pushCard() + '<section class="card row wrap"><div class="grow"><h2>Conta</h2><p class="muted">Troque a senha de acesso ao painel.</p></div><button class="btn ghost" data-act="password">' + icon('lock') + 'Alterar senha</button></section>');
  };
  function thumb(s) { return s.photo ? '<img class="thumb" src="' + esc(s.photo) + '" alt="">' : '<span class="thumb">' + icon('lash') + '</span>'; }
  function slotOptions(current) {
    var o = [15, 20, 30, 45, 60];
    if (current && o.indexOf(current) < 0) o.push(current);
    return o.map(function (m) { return [m, m + ' minutos']; });
  }
  function hoursEditor() {
    return [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var name = U.dayName(S.addDays('2024-01-07', d)); // 07/01/2024 foi um domingo
      var list = state.hours.filter(function (w) { return w.weekday === d; });
      return '<div><label class="check"><input type="checkbox" data-act="toggleDay" data-day="' + d + '"' + (list.length ? ' checked' : '') + '>' + name.replace('-feira', '') + '</label><div class="ranges">' +
        (list.length ? list.map(function (w, n) {
          var i = state.hours.indexOf(w);
          return '<div class="row"><input class="input" type="time" data-hour="' + i + '" data-key="startTime" value="' + w.startTime + '" aria-label="' + name + ', faixa ' + (n + 1) + ', início"><span>às</span>' +
            '<input class="input" type="time" data-hour="' + i + '" data-key="endTime" value="' + w.endTime + '" aria-label="' + name + ', faixa ' + (n + 1) + ', fim">' +
            (n ? '<button type="button" class="icon-btn" data-act="removeRange" data-i="' + i + '" aria-label="Remover faixa">' + icon('x') + '</button>' : '') + '</div>';
        }).join('') + '<div class="row wrap" style="gap:4px 18px">' + (list.length === 1 ? '<button type="button" class="linkish" data-act="addBreak" data-day="' + d + '">Adicionar pausa</button>' : '') +
          '<button type="button" class="linkish" data-act="copyDay" data-day="' + d + '" aria-label="Copiar o horário de ' + name + ' para os outros dias abertos">Copiar para os outros dias</button></div>' : '<div class="row muted">Fechado</div>') + '</div></div>';
    }).join('');
  }
  function checkHours(hours, workStart, workEnd) {
    [0, 1, 2, 3, 4, 5, 6].forEach(function (d) {
      var name = U.dayName(S.addDays('2024-01-07', d));
      hours.filter(function (w) { return w.weekday === d; }).sort(function (a, b) { return a.startTime.localeCompare(b.startTime); }).forEach(function (w, i, all) {
        if (!w.startTime || !w.endTime || w.startTime >= w.endTime) U.fail('Em ' + name + ', o início precisa ser antes do fim.');
        if (w.startTime < workStart || w.endTime > workEnd) U.fail('Em ' + name + ', o atendimento sai dos limites da agenda (' + workStart + ' às ' + workEnd + ').');
        if (i && w.startTime < all[i - 1].endTime) U.fail('Em ' + name + ', as faixas se sobrepõem.');
      });
    });
  }

  // =================================================================
  // FORMULÁRIOS
  // =================================================================
  function phoneOrFail(value, required) {
    var p = Store.normalizePhone(value);
    if (!p && !required) return null;
    if (!Store.isValidPhone(p)) U.fail('Informe um telefone válido, com DDD.');
    return p;
  }
  /** Aceita "@perfil", "perfil" ou o link inteiro. Guarda só o nome. */
  function instagramOrFail(value) {
    var v = value.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '');
    if (!v) return null;
    if (!/^[A-Za-z0-9._]{1,30}$/.test(v)) U.fail('Confira o Instagram: use só o nome do perfil.');
    return v;
  }
  /** "14/05" -> "05-14" */
  function birthdayOrFail(value) {
    if (!value.trim()) return null;
    var m = value.trim().match(/^(\d{1,2})\/(\d{1,2})$/), day = m && Number(m[1]), month = m && Number(m[2]);
    if (!m || month < 1 || month > 12 || day < 1 || day > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]) U.fail('Informe o aniversário como dd/mm.');
    return String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
  }
  function positive(value, label, allowZero) {
    var n = Number(String(value).replace(',', '.'));
    if (value === '' || !isFinite(n) || n < 0 || (!allowZero && n === 0)) U.fail('Confira o campo ' + label + '.');
    return n;
  }
  function dur(value) {
    var n = Math.round(positive(value, 'duração'));
    if (n < 5 || n > 1440) U.fail('A duração precisa ter entre 5 minutos e 24 horas.');
    return n;
  }

  /** Preço cheio e desconto -> o que vai para o banco. price é o valor cobrado. */
  function netPrice(full, discount) {
    var f = positive(full, 'preço', true), d = positive(discount || 0, 'desconto', true);
    if (d > f) U.fail('O desconto não pode ser maior que o preço.');
    return { price: Math.round((f - d) * 100) / 100, discount: d };
  }
  /** Conclui o atendimento (ou corrige o pagamento de um já concluído). */
  function payForm(a) {
    var done = a.status === 'concluído';
    U.modal({
      title: done ? 'Editar pagamento' : 'Concluir atendimento', subtitle: a.clientName + ' · ' + serviceName(a), submit: done ? 'Salvar' : 'Concluir', className: 'small',
      body: '<div class="field"><span class="label">Forma de pagamento</span><div class="days">' + Object.keys(PAY).map(function (k) {
        return '<label><input type="radio" name="pay" value="' + k + '"' + (a.paymentMethod === k ? ' checked' : '') + '><span>' + PAY[k] + '</span></label>';
      }).join('') + '</div></div><div class="grid-2">' + field('price', 'Preço (R$)', input(a.price + (a.discount || 0), 'type="number" min="0" step="0.01" inputmode="decimal"')) +
        field('discount', 'Desconto (R$)', input(a.discount || 0, 'type="number" min="0" step="0.01" inputmode="decimal"')) + '</div><div class="total-bar" style="margin:0"><span>Valor cobrado</span><b class="num" id="net"></b></div>',
      onReady: function (d) {
        var f = d.querySelector('form').elements;
        function show() { d.querySelector('#net').textContent = money(Math.max(0, Number(f.price.value) - Number(f.discount.value))); }
        d.addEventListener('input', show); show();
      },
      onSubmit: async function (x) {
        if (!x.pay) U.fail('Escolha a forma de pagamento.');
        await Store.save('appointments', Object.assign({ id: a.id, status: 'concluído', paymentMethod: x.pay }, netPrice(x.price, x.discount)));
        render(); U.toast(done ? 'Pagamento atualizado.' : 'Concluído. Receita lançada.');
      }
    });
  }

  function switcher(current) {
    return segment('switchForm', current, [['agendamento', 'Agendamento'], ['bloqueio', 'Bloqueio']]);
  }
  function repeatFields(daily) {
    return '<div class="grid-2">' + field('every', 'Repetir', select([[0, 'Não repetir']].concat(daily ? [[1, 'Todos os dias']] : [], [[7, 'Toda semana'], [14, 'A cada 2 semanas'], [21, 'A cada 3 semanas'], [28, 'A cada 4 semanas']]), 0)) +
      '<div data-times hidden>' + field('times', 'Quantas vezes', input(4, 'type="number" min="2" max="26" inputmode="numeric"')) + '</div></div>';
  }
  function bindRepeat(d) {
    var every = d.querySelector('[name=every]');
    if (every) every.addEventListener('change', function () { d.querySelector('[data-times]').hidden = every.value === '0'; });
  }
  /**
   * Salva o mesmo compromisso em várias datas. Primeiro confere TODAS: se uma
   * tiver conflito, nada é gravado. O banco ainda confere cada uma ao salvar.
   */
  async function saveRepeated(x, date, startTime, minutes, save) {
    var every = Number(x.every || 0), times = every ? Math.round(positive(x.times, 'quantas vezes')) : 1, dates = [];
    if (times > 26) U.fail('Repita no máximo 26 vezes.');
    for (var i = 0; i < times; i++) dates.push(S.addDays(date, i * every));
    dates.forEach(function (d) {
      try { Store.checkConflict(d, startTime, minutes); } catch (e) { U.fail(times > 1 ? 'Em ' + U.dayMonth(d) + ': ' + e.message + ' Nada foi salvo.' : e.message); }
    });
    for (var n = 0; n < dates.length; n++) {
      try { await save(dates[n]); } catch (e) {
        if (!n) throw e;
        render();
        U.fail('Salvei ' + n + ' de ' + dates.length + '. Parou em ' + U.dayMonth(dates[n]) + ': ' + e.message);
      }
    }
    return times;
  }

  function apptForm(a, preset) {
    preset = preset || {};
    var services = db().services.filter(function (s) { return s.active || (a && s.id === a.serviceId); });
    if (!services.length) {
      U.toast('Cadastre um serviço antes de agendar.', 'error');
      location.hash = 'config';
      return;
    }
    var v = a || { clientName: preset.name || '', clientPhone: preset.phone || '', serviceId: '', date: preset.date || state.date, startTime: preset.time || '', durationMinutes: '', price: '', notes: '' };
    var listPrice = v.price === '' ? '' : v.price + (v.discount || 0);
    var chosen = !a && preset.service && byId('services', preset.service);
    if (chosen) { v.serviceId = chosen.id; v.durationMinutes = chosen.durationMinutes; listPrice = chosen.price; }
    U.modal({
      title: a ? 'Editar agendamento' : 'Novo agendamento', submit: 'Salvar',
      body: (a ? '' : switcher('agendamento')) + field('clientName', 'Cliente', input(v.clientName, 'list="clients-dl" autocomplete="off" required')) +
        '<datalist id="clients-dl">' + db().clients.map(function (c) { return '<option value="' + esc(c.name) + '">'; }).join('') + '</datalist>' +
        field('clientPhone', 'Telefone', input(U.phoneMask(v.clientPhone), 'type="tel" data-mask="phone" placeholder="(11) 99999-9999" autocomplete="off"')) +
        field('serviceId', 'Serviço', select([['', 'Escolha o serviço']].concat(services.map(function (s) { return [s.id, s.name + ' · ' + U.duration(s.durationMinutes)]; })), v.serviceId)) +
        '<div class="grid-2">' + field('durationMinutes', 'Duração (min)', input(v.durationMinutes, 'type="number" min="5" step="5" inputmode="numeric"')) + field('price', 'Preço (R$)', input(listPrice, 'type="number" min="0" step="0.01" inputmode="decimal"')) +
        field('date', 'Data', input(v.date, 'type="date"')) + field('startTime', 'Início', input(v.startTime, 'type="time"')) +
        field('discount', 'Desconto (R$)', input(v.discount || 0, 'type="number" min="0" step="0.01" inputmode="decimal"')) + '</div><p class="hint-box" id="conflict" role="status" hidden></p>' +
        (a ? '' : repeatFields(false)) + field('notes', 'Observações', '<textarea rows="2">' + esc(v.notes) + '</textarea>'),
      onReady: function (d) {
        bindRepeat(d);
        var f = d.querySelector('form').elements, box = d.querySelector('#conflict');
        // Aviso de conflito enquanto ela preenche (é só ajuda visual: a
        // conferência que vale acontece ao salvar, ver Store.checkConflict).
        function preview() {
          var min = Number(f.durationMinutes.value);
          box.hidden = !(f.date.value && f.startTime.value && min >= 5);
          if (box.hidden) return;
          try {
            Store.checkConflict(f.date.value, f.startTime.value, min, a && a.id);
            box.className = 'hint-box';
            box.textContent = 'Horário livre: das ' + f.startTime.value + ' às ' + S.toTime(S.toMin(f.startTime.value) + min) + '.';
          } catch (e) { box.className = 'hint-box bad'; box.textContent = e.message; }
        }
        f.serviceId.addEventListener('change', function () {
          var s = byId('services', f.serviceId.value);
          if (s) { f.durationMinutes.value = s.durationMinutes; f.price.value = s.price; }
          preview();
        });
        f.clientName.addEventListener('change', function () {
          var c = db().clients.find(function (x) { return x.name === f.clientName.value.trim(); });
          if (c && c.phone && !f.clientPhone.value) f.clientPhone.value = U.phoneMask(c.phone);
        });
        d.addEventListener('input', preview);
        preview();
      },
      onSubmit: async function (x) {
        if (!x.clientName.trim()) U.fail('Informe o nome da cliente.');
        if (!x.serviceId) U.fail('Escolha o serviço.');
        if (!x.date || !x.startTime) U.fail('Informe a data e o horário.');
        var data = {
          clientName: x.clientName.trim(), clientPhone: phoneOrFail(x.clientPhone), serviceId: x.serviceId, date: x.date, startTime: x.startTime,
          durationMinutes: dur(x.durationMinutes), notes: x.notes.trim()
        };
        Object.assign(data, netPrice(x.price, x.discount));
        if (S.toMin(data.startTime) + data.durationMinutes > 1440) U.fail('O atendimento não pode passar da meia-noite.');
        if (a) { data.id = a.id; data.status = a.status; } else { data.status = 'confirmado'; data.source = 'admin'; }
        var total = 1;
        if (a) await Store.saveAppointment(data);
        else total = await saveRepeated(x, data.date, data.startTime, data.durationMinutes, function (d) { return Store.saveAppointment(Object.assign({}, data, { date: d })); });
        if (preset.waitlistId) await Store.remove('waitlist', preset.waitlistId); // conseguiu vaga: sai da lista
        state.date = data.date;
        U.toast(a ? 'Agendamento atualizado.' : total > 1 ? total + ' agendamentos criados.' : 'Agendamento criado.');
        render();
      }
    });
  }

  function blockForm(time) {
    var start = time || db().settings.workStart;
    U.modal({
      title: 'Bloquear horário', submit: 'Bloquear',
      body: switcher('bloqueio') + field('date', 'Data', input(state.date, 'type="date"')) + '<div class="grid-2">' + field('startTime', 'Início', input(start, 'type="time"')) +
        field('endTime', 'Fim', input(S.toTime(Math.min(S.toMin(start) + 60, 1439)), 'type="time"')) + '</div>' + field('reason', 'Motivo', input('', 'placeholder="Médico"'), 'Só você vê o motivo.') + repeatFields(true),
      onReady: bindRepeat,
      onSubmit: async function (x) {
        if (!x.date || !x.startTime || !x.endTime) U.fail('Informe a data, o início e o fim.');
        if (x.startTime >= x.endTime) U.fail('O início precisa ser antes do fim.');
        var total = await saveRepeated(x, x.date, x.startTime, S.toMin(x.endTime) - S.toMin(x.startTime), function (d) {
          return Store.saveBlock({ date: d, startTime: x.startTime, endTime: x.endTime, reason: x.reason.trim() });
        });
        state.date = x.date;
        U.toast(total > 1 ? total + ' bloqueios criados.' : 'Horário bloqueado.');
        render();
      }
    });
  }

  function clientForm(c) {
    var v = c || { name: '', phone: '', notes: '', initialVisits: 0, initialSpent: 0, initialLastVisit: '' };
    var history = c ? db().appointments.filter(function (a) { return a.clientId === c.id; }).sort(function (a, b) { return byTime(b, a); }) : [];
    var d = U.modal({
      title: c ? c.name : 'Nova cliente', submit: 'Salvar',
      subtitle: c ? c.totalVisits + ' atendimentos · ' + money(c.totalSpent) + (c.lastVisit ? ' · última em ' + U.fullDate(c.lastVisit) : '') : '',
      body: field('name', 'Nome', input(v.name, 'required')) + field('phone', 'WhatsApp', input(U.phoneMask(v.phone), 'type="tel" data-mask="phone" placeholder="(11) 99999-9999"')) +
        field('birthday', 'Aniversário', input(v.birthday ? v.birthday.slice(3) + '/' + v.birthday.slice(0, 2) : '', 'placeholder="dd/mm" inputmode="numeric" maxlength="5" data-mask="day"')) +
        field('notes', 'Observações', '<textarea rows="3">' + esc(v.notes) + '</textarea>') +
        '<details' + (c ? '' : ' open') + '><summary class="label">Histórico de antes do sistema</summary><div class="grid-2" style="margin-top:12px">' +
        field('initialVisits', 'Atendimentos', input(v.initialVisits, 'type="number" min="0" inputmode="numeric"')) + field('initialSpent', 'Total gasto (R$)', input(v.initialSpent, 'type="number" min="0" step="0.01" inputmode="decimal"')) +
        field('initialLastVisit', 'Última visita', input(v.initialLastVisit || '', 'type="date"')) + '</div></details>' +
        (history.length ? '<div><h3 style="margin-bottom:8px">Agendamentos</h3><ul class="stack" style="gap:8px">' + history.slice(0, 10).map(function (a) { return apptCard(a, true); }).join('') + '</ul></div>' : '') +
        (c ? '<button type="button" class="linkish" data-act="deleteClient" data-id="' + c.id + '">Excluir cliente</button>' : ''),
      onSubmit: async function (x) {
        if (!x.name.trim()) U.fail('Informe o nome da cliente.');
        await Store.save('clients', {
          id: c ? c.id : undefined, name: x.name.trim(), phone: phoneOrFail(x.phone), notes: x.notes.trim(), birthday: birthdayOrFail(x.birthday),
          initialVisits: Math.round(positive(x.initialVisits || 0, 'atendimentos', true)), initialSpent: positive(x.initialSpent || 0, 'total gasto', true), initialLastVisit: x.initialLastVisit || null
        });
        U.toast(c ? 'Cliente atualizada.' : 'Cliente cadastrada.');
        render();
      }
    });
    d.dataset.kind = 'client';
  }

  /** Recorta no centro e reduz antes de guardar. Serviço: 240x240, ~15 KB. */
  function shrinkPhoto(file, w, h) {
    w = w || 240; h = h || 240;
    return new Promise(function (resolve, reject) {
      var img = new Image(), src = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(img.width / w, img.height / h), c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, (img.width - w * k) / 2, (img.height - h * k) / 2, w * k, h * k, 0, 0, w, h);
        URL.revokeObjectURL(src);
        resolve(c.toDataURL('image/jpeg', .8));
      };
      img.onerror = function () { URL.revokeObjectURL(src); reject(new Error('foto')); };
      img.src = src;
    });
  }
  function serviceForm(s) {
    var v = s || { name: '', price: '', durationMinutes: db().settings.defaultServiceDuration, description: '', active: true, photo: null }, photo = v.photo;
    U.modal({
      title: s ? 'Editar serviço' : 'Novo serviço', submit: 'Salvar',
      body: field('name', 'Nome', input(v.name, 'required')) + '<div class="grid-2">' + field('price', 'Preço (R$)', input(v.price, 'type="number" min="0" step="0.01" inputmode="decimal"')) +
        field('durationMinutes', 'Duração (min)', input(v.durationMinutes, 'type="number" min="5" step="5" inputmode="numeric"')) + '</div>' + field('description', 'Descrição', input(v.description)) +
        '<div class="row"><span id="photo-box">' + thumb(v) + '</span><div class="field grow"><label for="photo-file">Foto</label><input type="file" id="photo-file" accept="image/*"></div></div>' +
        '<label class="check"><input type="checkbox" name="active"' + (v.active ? ' checked' : '') + '>Aparece no link público</label>' +
        (s ? '<button type="button" class="linkish" data-act="deleteService" data-id="' + s.id + '">Excluir serviço</button>' : ''),
      onReady: function (d) {
        d.querySelector('#photo-file').addEventListener('change', async function () {
          if (!this.files[0]) return;
          try { photo = await shrinkPhoto(this.files[0]); d.querySelector('#photo-box').innerHTML = thumb({ photo: photo }); U.showError(d, ''); }
          catch (e) { U.showError(d, 'Não consegui abrir essa foto. Tente um arquivo JPG ou PNG.'); }
        });
      },
      onSubmit: async function (x) {
        if (!x.name.trim()) U.fail('Informe o nome do serviço.');
        await Store.save('services', { id: s ? s.id : undefined, name: x.name.trim(), price: positive(x.price, 'preço', true), durationMinutes: dur(x.durationMinutes), description: x.description.trim(), active: !!x.active, photo: photo });
        U.toast('Serviço salvo.');
        redrawConfig();
      }
    });
  }
  // Ao salvar um serviço, preserva o que ela já digitou nas configurações.
  function redrawConfig() {
    var form = document.getElementById('config-form'), old = form && state.dirty ? Object.fromEntries(new FormData(form)) : null;
    var dirty = state.dirty;
    render();
    form = document.getElementById('config-form');
    if (old && form) { Object.keys(old).forEach(function (k) { form.elements[k].value = old[k]; }); state.dirty = dirty; }
  }

  function redrawAny() { if (state.screen === 'config') redrawConfig(); else render(); }
  function closeModals() { document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); }); }

  // =================================================================
  // AÇÕES
  // =================================================================
  var actions = {
    menu: function () { document.body.classList.toggle('menu-open'); },
    pickDay: function (el) { state.date = el.dataset.date; render(); },
    goToday: function () { state.date = today(); render(); },
    calMove: function (el) {
      var dir = Number(el.dataset.dir);
      state.date = state.calMode === 'mes' ? monthStart(state.date, dir) : S.addDays(state.date, 7 * dir);
      if (state.calMode === 'mes' && state.date.slice(0, 7) === today().slice(0, 7)) state.date = today();
      render();
    },
    calMode: function () { state.calMode = state.calMode === 'mes' ? 'semana' : 'mes'; pref('cal', state.calMode); render(); },
    dayView: function (el) { state.dayView = el.dataset.view; pref('dia', state.dayView); render(); },

    newAppt: function (el) { apptForm(null, { time: el.dataset.time, date: state.screen === 'agenda' ? state.date : today() }); },
    editAppt: function (el) { var a = byId('appointments', el.dataset.id); closeModals(); apptForm(a); },
    openAppt: function (el) {
      var a = byId('appointments', el.dataset.id), id = ' data-id="' + a.id + '"', open = a.status === 'pendente' || a.status === 'confirmado';
      closeModals();
      U.modal({
        title: a.clientName, subtitle: serviceName(a) + ' · ' + U.fullDate(a.date) + ', ' + a.startTime + '–' + endTime(a) + ' · ' + money(a.price),
        body: '<div class="row wrap" style="gap:8px">' + tag(a.status) + viaLink(a) + (a.clientPhone ? '<span class="muted num">' + U.phoneMask(a.clientPhone) + '</span>' : '') + (a.paymentMethod && a.status === 'concluído' ? '<span class="tag">' + PAY[a.paymentMethod] + '</span>' : '') + (a.discount ? '<span class="tag">' + money(a.discount) + ' de desconto</span>' : '') + '</div>' + (a.notes ? '<p class="bubble">' + esc(a.notes) + '</p>' : '') +
          '<div class="menu-list">' +
          (a.status === 'pendente' ? '<button type="button" data-act="status" data-status="confirmado"' + id + '>' + icon('check') + 'Confirmar agendamento</button>' : '') +
          (open ? waButton(a, 'wa', a.confirmationSentAt ? 'Reenviar confirmação' : 'Enviar confirmação no WhatsApp') : '') +
          (open && a.date <= today() ? '<button type="button" data-act="conclude"' + id + '>' + icon('wallet') + 'Concluir e lançar receita</button>' : '') +
          (a.status === 'concluído' ? '<button type="button" data-act="status" data-status="confirmado"' + id + '>' + icon('undo') + 'Desfazer conclusão</button>' : '') +
          (a.status === 'cancelado' || a.status === 'faltou' ? '<button type="button" data-act="status" data-status="confirmado"' + id + '>' + icon('undo') + 'Reativar agendamento</button>' : '') +
          '<button type="button" data-act="editAppt"' + id + '>' + icon('edit') + 'Editar agendamento</button>' +
          (a.status === 'concluído' ? '<button type="button" data-act="conclude"' + id + '>' + icon('wallet') + 'Editar pagamento</button><button type="button" data-act="receipt"' + id + '>' + icon('receipt') + 'Gerar recibo</button>' : '') +
          (open && a.date <= today() ? '<button type="button" data-act="status" data-status="faltou"' + id + '>' + icon('ban') + 'Marcar falta</button>' : '') +
          (open ? '<button type="button" class="red" data-act="cancelAppt"' + id + '>' + icon('x') + 'Cancelar agendamento</button>' : '<button type="button" class="red" data-act="deleteAppt"' + id + '>' + icon('trash') + 'Excluir agendamento</button>') + '</div>'
      });
    },
    conclude: function (el) { var a = byId('appointments', el.dataset.id); closeModals(); payForm(a); },
    status: async function (el) {
      var st = el.dataset.status, was = byId('appointments', el.dataset.id).status;
      await Store.setStatus(el.dataset.id, st);
      closeModals();
      render();
      U.toast(st === 'faltou' ? 'Falta registrada. Horário liberado.' : was === 'concluído' ? 'Conclusão desfeita. Receita removida.' : 'Agendamento confirmado.');
    },
    // O link do WhatsApp abre sozinho; aqui só fica registrado que foi enviado.
    sent: async function (el) {
      await Store.save('appointments', { id: el.dataset.id, confirmationSentAt: new Date().toISOString() });
    },
    cancelAppt: async function (el) {
      var a = byId('appointments', el.dataset.id);
      if (!await U.confirm('Cancelar agendamento?', a.clientName + ', ' + U.dayMonth(a.date) + ' às ' + a.startTime + '. O horário volta a ficar livre.', 'Cancelar agendamento')) return;
      await Store.setStatus(a.id, 'cancelado');
      closeModals(); render(); 
      var waiting = db().waitlist.length;
      U.toast('Agendamento cancelado. ' + (waiting ? waiting + (waiting > 1 ? ' pessoas' : ' pessoa') + ' na lista de espera.' : 'Horário liberado.'));
    },
    deleteAppt: async function (el) {
      var a = byId('appointments', el.dataset.id);
      if (!await U.confirm('Excluir agendamento?', 'Some do histórico de ' + a.clientName + (a.status === 'concluído' ? ', e a receita de ' + money(a.price) + ' também é removida' : '') + '. Não dá para desfazer.', 'Excluir')) return;
      await Store.remove('appointments', a.id);
      closeModals(); render(); U.toast('Agendamento excluído.');
    },
    receipt: function (el) {
      var a = byId('appointments', el.dataset.id), c = db().settings;
      var lines = [['Cliente', a.clientName], ['Serviço', serviceName(a)], ['Data', U.fullDate(a.date) + ' às ' + a.startTime], ['Valor', money(a.price + (a.discount || 0))]];
      if (a.discount) lines.push(['Desconto', money(a.discount)], ['Total pago', money(a.price)]);
      if (a.paymentMethod) lines.push(['Pagamento', PAY[a.paymentMethod]]);
      var text = 'Recibo · ' + c.businessName + '\n' + lines.map(function (l) { return l[0] + ': ' + l[1]; }).join('\n');
      closeModals();
      U.modal({
        title: 'Recibo',
        body: '<div class="receipt"><div><h3>' + esc(c.businessName) + '</h3><p class="muted">' + esc(c.address) + '</p></div><dl>' + lines.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('') + '</dl><p class="muted">Recibo simples, sem valor fiscal.</p></div>' +
          '<a class="btn whats" target="_blank" rel="noopener" ' + (a.clientPhone ? 'href="' + esc(U.waLink(a.clientPhone, text)) + '"' : 'aria-disabled="true"') + '>' + icon('whatsapp') + 'Enviar no WhatsApp</a><button type="button" class="btn ghost" data-act="print">' + icon('receipt') + 'Imprimir ou salvar PDF</button>'
      });
    },
    print: function () { document.body.classList.add('printing'); window.print(); document.body.classList.remove('printing'); },

    newBlock: function () { blockForm(); },
    switchForm: function (el) {
      var f = el.closest('form').elements, time = f.startTime.value;
      if (f.date.value) state.date = f.date.value;
      closeModals();
      if (el.dataset.value === 'bloqueio') blockForm(time); else apptForm(null, { time: time });
    },
    bookFree: function (el) { apptForm(null, { date: el.dataset.date, time: el.dataset.time, service: state.free.service }); },
    copyFree: async function () { U.toast(await U.copy(freeText(freeDays())) ? 'Lista copiada.' : 'Não foi possível copiar.'); },
    report: function (el) { state.report = el.dataset.value; render(); },
    range: function (el) {
      var t = today(), v = el.dataset.value;
      state.from = v === 'mes' ? monthStart(t, 0) : v === 'passado' ? monthStart(t, -1) : v === 'ano' ? t.slice(0, 4) + '-01-01' : S.addDays(t, -89);
      state.to = v === 'passado' ? S.addDays(monthStart(t, 0), -1) : t;
      render();
    },
    csv: function () {
      var r = reportData();
      var text = [['Item', r.unit, 'Valor (R$)']].concat(r.rows).map(function (l) { return l.map(csvCell).join(';'); }).join('\r\n');
      download('relatorio-' + state.report + '-' + state.from + '-a-' + state.to + '.csv', new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }));
    },
    saveQr: function () {
      var code = qr(publicLink()), n = code.getModuleCount(), size = Math.floor(1000 / (n + 8)), c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = c.height = size * (n + 8); // 4 módulos de margem, exigidos pelos leitores
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#0A0A0A';
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (code.isDark(y, x)) g.fillRect((x + 4) * size, (y + 4) * size, size, size);
      c.toBlob(function (b) { download('qrcode-agendamento.png', b); });
    },
    voltaTab: function (el) { state.voltaTab = el.dataset.value; render(); },
    writeTo: function (el) { state.msg.client = el.dataset.id; location.hash = 'mensagem'; },
    useTemplate: function (el) { state.msg.text = db().settings[el.dataset.value]; state.msg.template = ''; render(); },
    useSaved: function (el) { state.msg.template = el.dataset.id; state.msg.text = byId('messageTemplates', el.dataset.id).body; render(); },
    saveTemplate: function () {
      if (!state.msg.text.trim()) return U.toast('Escreva a mensagem antes de salvar.', 'error');
      U.modal({
        title: 'Salvar modelo', submit: 'Salvar', className: 'small', body: field('title', 'Nome do modelo', input('', 'placeholder="Pós-atendimento" maxlength="40"')),
        onSubmit: async function (x) {
          if (!x.title.trim()) U.fail('Dê um nome ao modelo.');
          state.msg.template = (await Store.save('messageTemplates', { title: x.title.trim(), body: state.msg.text.trim() })).id;
          render(); U.toast('Modelo salvo.');
        }
      });
    },
    updateTemplate: async function () {
      if (!state.msg.text.trim()) return U.toast('A mensagem está vazia.', 'error');
      await Store.save('messageTemplates', { id: state.msg.template, body: state.msg.text.trim() }); U.toast('Modelo atualizado.');
    },
    deleteTemplate: async function () {
      var t = byId('messageTemplates', state.msg.template);
      if (!await U.confirm('Excluir modelo?', t.title + ' some da lista.', 'Excluir')) return;
      await Store.remove('messageTemplates', t.id); state.msg.template = ''; render(); U.toast('Modelo excluído.');
    },
    birthdayMsg: function (el) {
      state.msg = { client: el.dataset.id, template: '', text: 'Parabéns, {nome}! 🎉 Que seu dia seja lindo. Com carinho, ' + U.firstName(db().settings.ownerName) + '.' };
      location.hash = 'mensagem';
    },
    toggleLink: async function () {
      var open = db().settings.linkOpen;
      if (open && !await U.confirm('Fechar o link?', 'Ninguém consegue agendar pelo link até você abrir de novo.', 'Fechar link')) return;
      await Store.save('settings', { linkOpen: !open }); render(); U.toast(open ? 'Link fechado.' : 'Link aberto.');
    },
    newWait: function () { waitForm(); },
    editWait: function (el) { waitForm(byId('waitlist', el.dataset.id)); },
    deleteWait: async function (el) {
      var w = byId('waitlist', el.dataset.id);
      if (!await U.confirm('Remover da lista?', w.clientName + ' sai da lista de espera.', 'Remover')) return;
      await Store.remove('waitlist', w.id); render(); U.toast('Removida da lista.');
    },
    bookWait: function (el) {
      var w = byId('waitlist', el.dataset.id);
      apptForm(null, { name: w.clientName, phone: w.clientPhone, service: w.serviceId, date: el.dataset.date, time: el.dataset.time, waitlistId: w.id });
    },
    csvClients: function () {
      var rows = [['Nome', 'Telefone', 'Aniversário', 'Última visita', 'Atendimentos', 'Total gasto (R$)']].concat(db().clients.map(function (c) {
        return [c.name, U.phoneMask(c.phone), c.birthday ? c.birthday.slice(3) + '/' + c.birthday.slice(0, 2) : '', c.lastVisit ? U.fullDate(c.lastVisit) : '', c.totalVisits, c.totalSpent];
      }));
      download('clientes.csv', new Blob(['\ufeff' + rows.map(function (l) { return l.map(csvCell).join(';'); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    },
    insert: function (el) {
      var t = document.getElementById(el.dataset.for), at = t.selectionStart;
      t.setRangeText(el.dataset.value, at, t.selectionEnd, 'end');
      t.focus();
      t.dispatchEvent(new Event('input', { bubbles: true }));
    },
    copyDay: function (el) {
      var d = Number(el.dataset.day), model = state.hours.filter(function (w) { return w.weekday === d; }), open = {};
      state.hours.forEach(function (w) { open[w.weekday] = true; });
      state.hours = [];
      Object.keys(open).forEach(function (k) { model.forEach(function (w) { state.hours.push({ weekday: Number(k), startTime: w.startTime, endTime: w.endTime }); }); });
      drawHours(); U.toast('Horário copiado para os dias abertos. Falta salvar.');
    },
    unblock: async function (el) {
      var b = byId('blocks', el.dataset.id);
      if (!await U.confirm('Desbloquear horário?', (b.reason ? b.reason + ', ' : '') + b.startTime + ' às ' + b.endTime + '. As clientes poderão agendar nessa faixa.', 'Desbloquear')) return;
      await Store.remove('blocks', b.id); render(); U.toast('Horário desbloqueado.');
    },

    newClient: function () { clientForm(); },
    editClient: function (el) { clientForm(byId('clients', el.dataset.id)); },
    deleteClient: async function (el) {
      var c = byId('clients', el.dataset.id);
      if (!await U.confirm('Excluir cliente?', 'O cadastro de ' + c.name + ' some. Os agendamentos e as receitas continuam.', 'Excluir')) return;
      await Store.remove('clients', c.id); closeModals(); render(); U.toast('Cliente excluída.');
    },

    newExpense: function () {
      U.modal({
        title: 'Nova despesa', submit: 'Salvar',
        body: field('description', 'Descrição', input('', 'placeholder="Cola e fios"')) + '<div class="grid-2">' + field('value', 'Valor (R$)', input('', 'type="number" min="0" step="0.01" inputmode="decimal"')) + field('date', 'Data', input(today(), 'type="date"')) + '</div>' +
          field('category', 'Categoria', select([['produto', 'Produto'], ['aluguel', 'Aluguel'], ['outro', 'Outro']], 'produto')),
        onSubmit: async function (x) {
          if (!x.description.trim()) U.fail('Informe a descrição.');
          if (!x.date) U.fail('Informe a data.');
          await Store.save('transactions', { type: 'despesa', description: x.description.trim(), value: positive(x.value, 'valor'), date: x.date, category: x.category });
          render(); U.toast('Despesa lançada.');
        }
      });
    },
    deleteTx: async function (el) {
      var t = byId('transactions', el.dataset.id);
      if (!await U.confirm('Excluir lançamento?', t.description + ', ' + money(t.value) + '.', 'Excluir')) return;
      await Store.remove('transactions', t.id); render(); U.toast('Lançamento excluído.');
    },
    moreTx: function () { state.txLimit += 20; render(); },

    copyVolta: async function (el) { U.toast(await U.copy(voltaText(byId('clients', el.dataset.id))) ? 'Mensagem copiada.' : 'Não foi possível copiar.'); },
    reactivated: async function (el) {
      await Store.save('clients', { id: el.dataset.id, reactivatedAt: new Date().toISOString() });
      render(); U.toast('Marcada como reativada.');
    },
    copyLink: async function () { U.toast(await U.copy(publicLink()) ? 'Link copiado.' : 'Não foi possível copiar.'); },

    editService: function (el) { serviceForm(el.dataset.id && byId('services', el.dataset.id)); },
    deleteService: async function (el) {
      var s = byId('services', el.dataset.id);
      if (!await U.confirm('Excluir serviço?', s.name + ' some da lista e do link.', 'Excluir')) return;
      await Store.remove('services', s.id); closeModals(); redrawConfig(); U.toast('Serviço excluído.');
    },
    toggleDay: function (el) {
      var d = Number(el.dataset.day), c = db().settings;
      state.hours = state.hours.filter(function (w) { return w.weekday !== d; });
      if (el.checked) state.hours.push({ weekday: d, startTime: c.workStart, endTime: c.workEnd });
      drawHours();
    },
    addBreak: function (el) {
      var w = state.hours.find(function (x) { return x.weekday === Number(el.dataset.day); }), end = w.endTime;
      var lunch = w.startTime < '12:00' && end > '13:00';
      var mid = S.toTime(Math.floor((S.toMin(w.startTime) + S.toMin(end)) / 120) * 60);
      w.endTime = lunch ? '12:00' : mid;
      state.hours.push({ weekday: w.weekday, startTime: lunch ? '13:00' : S.toTime(Math.min(S.toMin(mid) + 60, 1380)), endTime: end });
      drawHours();
    },
    removeRange: function (el) {
      var gone = state.hours.splice(Number(el.dataset.i), 1)[0];
      var w = state.hours.find(function (x) { return x.weekday === gone.weekday; });
      if (gone.endTime > w.endTime) w.endTime = gone.endTime; // sem a pausa, volta a ser um período só
      drawHours();
    },
    erase: async function () {
      if (!await U.confirm('Apagar todos os dados?', 'Agenda, clientes e financeiro deste navegador somem. Não dá para desfazer.', 'Apagar tudo')) return;
      await Store.eraseLocal(); location.hash = 'painel'; start();
    },
    password: function () {
      U.modal({
        title: 'Alterar senha', submit: 'Alterar', body: field('pw', 'Nova senha', '<input type="password" autocomplete="new-password">', 'Pelo menos 8 caracteres.') + field('pw2', 'Repita a senha', '<input type="password" autocomplete="new-password">'),
        onSubmit: async function (x) {
          if (x.pw.length < 8) U.fail('Use pelo menos 8 caracteres.');
          if (x.pw !== x.pw2) U.fail('As senhas não são iguais.');
          await Store.changePassword(x.pw); U.toast('Senha alterada.');
        }
      });
    },
    pushOn: async function () {
      // O pedido de permissão precisa vir direto do toque.
      if (await Notification.requestPermission() !== 'granted') {
        push.state = Notification.permission === 'denied' ? 'denied' : 'off';
        U.toast('Sem a permissão, o celular não mostra os avisos.', 'error');
        return redrawAny();
      }
      try { await pushSubscribe(); } catch (e) {
        if (e.name === 'StoreError' || e.name === 'FormError') { U.toast(e.message, 'error'); return; }
        U.toast('Este aparelho não conseguiu ligar os avisos. Tente pelo Chrome.', 'error'); return;
      }
      pref('avisos', 'sim');
      redrawAny();
      await Store.testPush();
      U.toast('Avisos ligados. Um teste chega em instantes.');
    },
    pushTest: async function () { await Store.testPush(); U.toast('Teste enviado. Chega em instantes.'); },
    pushOff: async function () { await pushRemove(); pref('avisos', 'nao'); redrawAny(); U.toast('Avisos desligados neste aparelho.'); },
    // Ao sair, este aparelho para de receber avisos com nome de cliente.
    logout: async function () { try { await pushRemove(); } catch (e) { /* sem internet: sai mesmo assim */ } await Store.signOut(); }
  };
  function drawHours() { state.dirty = true; document.getElementById('hours').innerHTML = hoursEditor(); }

  document.addEventListener('click', async function (e) {
    if (e.target.closest('[data-nav]')) document.body.classList.remove('menu-open');
    var el = e.target.closest('[data-act]');
    if (!el || !actions[el.dataset.act]) return;
    if (el.dataset.busy) return; // evita clique duplo durante a gravação
    el.dataset.busy = '1';
    try { await actions[el.dataset.act](el); } catch (err) {
      U.toast(err.name === 'StoreError' ? err.message : 'Algo deu errado. Tente de novo.', 'error');
    } finally { delete el.dataset.busy; }
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'search') { state.search = el.value; document.getElementById('client-list').innerHTML = clientList(); }
    if (el.id === 'f-msgText') { state.msg.text = el.value; document.getElementById('msg-preview').innerHTML = messagePreview(); }
    if (el.dataset.hour) state.hours[el.dataset.hour][el.dataset.key] = el.value;
    if (el.closest('#config-form')) state.dirty = true;
  });
  document.addEventListener('change', async function (e) {
    if (e.target.id === 'cover-file' && e.target.files[0]) {
      try {
        await Store.save('settings', { cover: await shrinkPhoto(e.target.files[0], 1280, 710) });
        redrawConfig(); U.toast('Capa atualizada.');
      } catch (err) { U.toast(err.name === 'StoreError' ? err.message : 'Não consegui abrir essa foto. Tente um arquivo JPG ou PNG.', 'error'); }
      return;
    }
    if ((e.target.id === 'from' || e.target.id === 'to') && e.target.value) { 
      state[e.target.id] = e.target.value;
      var report = document.getElementById('report');
      if (report) report.innerHTML = reportView(); else document.getElementById('period').innerHTML = period();
    }
    if (e.target.id === 'f-msgClient') { state.msg.client = e.target.value; document.getElementById('msg-preview').innerHTML = messagePreview(); }
    if (e.target.id === 'f-freeService') state.free.service = e.target.value;
    else if (e.target.id === 'f-freeDays') state.free.days = Number(e.target.value);
    else if (e.target.id === 'freeTight') state.free.tight = e.target.checked;
    else return;
    document.getElementById('free-list').innerHTML = freeList();
  });
  document.addEventListener('submit', async function (e) {
    if (e.target.id !== 'config-form') return;
    e.preventDefault();
    var form = e.target, x = Object.fromEntries(new FormData(form)), btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    U.showError(form, '');
    try {
      if (!x.businessName.trim() || !x.ownerName.trim()) U.fail('Informe os nomes.');
      if (!x.workStart || !x.workEnd || x.workStart >= x.workEnd) U.fail('O início da agenda precisa ser antes do fim.');
      checkHours(state.hours, x.workStart, x.workEnd);
      var windowDays = positive(x.bookingWindowDays, 'dias abertos no link'), volta = positive(x.voltaDays, 'dias do Volta.IA');
      if (windowDays > 180) U.fail('O link pode ficar aberto por até 180 dias.');
      if (!x.confirmTemplate.trim() || !x.voltaTemplate.trim()) U.fail('As mensagens não podem ficar vazias.');
      await Store.save('settings', {
        businessName: x.businessName.trim(), ownerName: x.ownerName.trim(), whatsapp: phoneOrFail(x.whatsapp), address: x.address.trim(), instagram: instagramOrFail(x.instagram), workStart: x.workStart, workEnd: x.workEnd,
        slotMinutes: Number(x.slotMinutes), bookingWindowDays: Math.round(windowDays), voltaDays: Math.round(volta), confirmTemplate: x.confirmTemplate, voltaTemplate: x.voltaTemplate
      });
      await Store.saveHours(state.hours);
      state.dirty = false; state.hours = null;
      layout(); render(); U.toast('Configurações salvas.');
    } catch (err) {
      U.showError(form, err.name === 'StoreError' || err.name === 'FormError' ? err.message : 'Algo deu errado. Tente de novo.');
      btn.disabled = false;
    }
  });

  // =================================================================
  // ESTRUTURA, LOGIN E PRIMEIROS PASSOS
  // =================================================================
  function layout() {
    var c = db().settings;
    root.innerHTML = '<div class="shell"><aside class="sidebar" id="sidebar"><div class="brand">' + U.mark() + '<div><b>' + esc(c.businessName) + '</b><small>Lash Designer</small></div></div>' +
      '<nav class="nav" aria-label="Principal">' + SCREENS.map(function (s) { return !s ? '<hr>' : '<a href="#' + s[0] + '" data-nav="' + s[0] + '">' + icon(s[2]) + s[1] + '</a>'; }).join('') + '</nav>' +
      '<div class="me"><span class="avatar">' + esc(U.initials(c.ownerName)) + '</span><div><b>' + esc(c.ownerName) + '</b><small>' + (Store.mode === 'local' ? 'Demonstração' : 'Conectada') + '</small></div>' +
      (Store.mode === 'local' ? '' : '<button class="icon-btn" data-act="logout" aria-label="Sair">' + icon('logout') + '</button>') + '</div></aside><button class="scrim" data-act="menu" aria-label="Fechar menu"></button>' +
      '<div class="main"><header class="topbar"><button class="icon-btn menu" data-act="menu" aria-label="Abrir menu" aria-controls="sidebar">' + icon('menu') + '<span class="count" id="menu-count" hidden></span></button><h1 id="title" tabindex="-1"></h1><button class="btn primary" id="top-act"></button></header>' +
      '<main class="view" id="view"></main></div><button class="fab" id="fab"></button></div>';
  }

  function render() {
    var view = document.getElementById('view');
    if (!view) return;
    var s = screenOf(state.screen), pend = pendingCount(), volta = toReactivate().length;
    document.getElementById('title').textContent = s[1];
    document.title = s[1] + ' · ' + db().settings.businessName;
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var id = a.dataset.nav, n = id === 'agenda' ? pend : id === 'volta' ? volta : 0, old = a.querySelector('.count');
      if (id === state.screen) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      if (old) old.remove();
      if (n) a.insertAdjacentHTML('beforeend', '<span class="count">' + n + '</span>');
    });
    var mc = document.getElementById('menu-count');
    mc.hidden = !pend; mc.textContent = pend;
    var act = { clientes: ['newClient', 'Nova cliente'], espera: ['newWait', 'Adicionar pessoa'], financeiro: ['newExpense', 'Despesa'], config: ['editService', 'Novo serviço'] }[state.screen] || ['newAppt', 'Novo agendamento'];
    var none = ['link', 'config', 'livres', 'relatorios', 'mensagem'].indexOf(state.screen) >= 0;
    var top = document.getElementById('top-act'), fab = document.getElementById('fab');
    top.hidden = none;
    fab.hidden = none || state.screen === 'volta'; // no celular cobriria as mensagens
    top.dataset.act = fab.dataset.act = act[0];
    top.innerHTML = icon('plus') + act[1];
    fab.innerHTML = icon('plus'); fab.setAttribute('aria-label', act[1]);
    view.innerHTML = views[state.screen]();
  }

  function route() {
    var id = location.hash.slice(1);
    if (!screenOf(id)) id = 'painel';
    if (id !== state.screen) { state.hours = null; state.dirty = false; }
    state.screen = id;
    document.body.classList.remove('menu-open');
    render();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  /** Toque na notificação: abre a agenda no dia do agendamento. */
  function goToDay(day) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '')) return;
    state.date = day;
    if (location.hash === '#agenda') render(); else location.hash = 'agenda';
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (e) {
    onRemoteChange();
    goToDay(e.data && e.data.day);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.body.classList.remove('menu-open'); });

  // Mudança vinda de fora (link público ou outro aparelho).
  var syncTimer;
  function onRemoteChange() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async function () {
      if (!document.getElementById('view')) return;
      var known = {};
      db().appointments.forEach(function (a) { known[a.id] = true; });
      try { await Store.refresh(); } catch (e) { return; } // sem internet: tenta na próxima mudança
      if (!db().settings || !db().settings.onboarded) return start();
      var fresh = db().appointments.filter(function (a) { return !known[a.id] && a.source === 'link_publico'; });
      // Não redesenha por cima do que ela está digitando nem recarrega a prévia do link.
      var typing = document.activeElement && document.activeElement.closest('#view input, #view textarea, #view select');
      if (!typing && !state.dirty && state.screen !== 'link') render();
      if (fresh.length) U.toast('Novo agendamento pelo link: ' + fresh[0].clientName + ', ' + U.dayMonth(fresh[0].date) + ' às ' + fresh[0].startTime);
    }, 300);
  }

  function centerCard(html) { root.innerHTML = '<div class="center"><div class="card">' + html + '</div></div>'; }

  function login() {
    closeModals();
    centerCard('<img class="login-logo" src="assets/logo.svg" alt="Tati Angelis"><div><h1>Entrar no painel</h1><p class="muted">Acesso só da Tati.</p></div><form id="login" class="stack" novalidate>' +
      field('email', 'E-mail', '<input type="email" autocomplete="username" required>') + field('password', 'Senha', '<input type="password" autocomplete="current-password" required>') +
      '<p class="form-error" role="alert" hidden></p><button class="btn primary block" type="submit">Entrar</button></form>');
    var form = document.getElementById('login');
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = form.querySelector('button');
      btn.disabled = true; U.showError(form, '');
      try { await Store.signIn(form.elements.email.value.trim(), form.elements.password.value); await start(); }
      catch (err) { U.showError(form, err.message); btn.disabled = false; }
    });
  }

  var setup = null;
  var SUGGESTED = [['Extensão Clássica', 120], ['Volume Brasileiro', 120], ['Volume Russo', 150], ['Mega Volume', 180], ['Manutenção', 90], ['Remoção', 30], ['Lash Lifting', 60]];
  function onboarding() {
    if (!setup) {
      var c = db().settings;
      setup = { step: 1, businessName: c.businessName, whatsapp: U.phoneMask(c.whatsapp), address: c.address, workStart: c.workStart, workEnd: c.workEnd, slotMinutes: c.slotMinutes, days: [1, 2, 3, 4, 5, 6], services: [{ name: '', price: '', durationMinutes: 120 }] };
    }
    var s = setup, body;
    if (s.step === 1) {
      body = '<img class="login-logo" src="assets/logo.svg" alt="Tati Angelis"><div><h1>Vamos montar sua agenda</h1><p class="muted">Primeiro, o seu negócio.</p></div>' + field('businessName', 'Nome do negócio', input(s.businessName)) + field('whatsapp', 'WhatsApp', input(s.whatsapp, 'type="tel" data-mask="phone" placeholder="(11) 99999-9999"')) + field('address', 'Endereço do estúdio', input(s.address, 'placeholder="Rua, número, bairro"'));
    } else if (s.step === 2) {
      body = '<div><h1>Quando você atende?</h1><p class="muted">Pausas e horários por dia ficam em Serviços & Config.</p></div><div class="grid-2">' + field('workStart', 'Início', input(s.workStart, 'type="time"')) + field('workEnd', 'Fim', input(s.workEnd, 'type="time"')) + '</div>' +
        '<fieldset style="border:0;padding:0;margin:0" class="field"><legend class="label" style="padding:0 0 6px">Dias abertos no link</legend><div class="days">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<label><input type="checkbox" name="day" value="' + d + '"' + (s.days.indexOf(d) >= 0 ? ' checked' : '') + '><span>' + WEEK[d] + '</span></label>'; }).join('') + '</div></fieldset>' +
        field('slotMinutes', 'Tamanho do slot', select(slotOptions(s.slotMinutes), s.slotMinutes), 'De quanto em quanto tempo um horário pode começar.');
    } else {
      body = '<div><h1>Seus serviços</h1><p class="muted">Toque nas sugestões ou escreva os seus. O preço é você quem define.</p></div><div class="chips">' + SUGGESTED.map(function (g, i) {
        var used = s.services.some(function (v) { return v.name === g[0]; });
        return used ? '' : '<button type="button" class="chip" data-setup="suggest" data-i="' + i + '">' + g[0] + ' · ' + U.duration(g[1]) + '</button>';
      }).join('') + '</div><div class="stack">' + s.services.map(function (v, i) {
        return '<div class="svc-row">' + field('name' + i, 'Nome', input(v.name, 'placeholder="Extensão Clássica"')) + field('price' + i, 'Preço (R$)', input(v.price, 'type="number" min="0" step="0.01" inputmode="decimal"')) + field('min' + i, 'Minutos', input(v.durationMinutes, 'type="number" min="5" step="5" inputmode="numeric"')) +
          (i ? '<button type="button" class="icon-btn" data-setup="del" data-i="' + i + '" aria-label="Remover serviço">' + icon('trash') + '</button>' : '<span></span>') + '</div>';
      }).join('') + '</div><button type="button" class="linkish" data-setup="add">Adicionar outro serviço</button>';
    }
    centerCard('<div class="progress" role="img" aria-label="Etapa ' + s.step + ' de 3">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= s.step ? 'on' : '') + '"></i>'; }).join('') + '</div><form id="setup" class="stack" novalidate>' + body +
      '<p class="form-error" role="alert" hidden></p><div class="row">' + (s.step > 1 ? '<button type="button" class="btn ghost" data-setup="back">Voltar</button>' : '') + '<button class="btn primary grow" type="submit">' + (s.step < 3 ? 'Continuar' : 'Abrir meu painel') + '</button></div>' +
      (s.step === 1 && Store.mode === 'local' ? '<button type="button" class="btn ghost block" data-setup="sample">Explorar com dados de exemplo</button>' : '') + '</form>');

    var form = document.getElementById('setup');
    function read() {
      var x = new FormData(form);
      if (s.step === 1) ['businessName', 'whatsapp', 'address'].forEach(function (k) { s[k] = x.get(k).trim(); });
      if (s.step === 2) { s.workStart = x.get('workStart'); s.workEnd = x.get('workEnd'); s.slotMinutes = Number(x.get('slotMinutes')); s.days = x.getAll('day').map(Number); }
      if (s.step === 3) s.services = s.services.map(function (v, i) { return { name: x.get('name' + i).trim(), price: x.get('price' + i), durationMinutes: x.get('min' + i) }; });
    }
    form.addEventListener('click', async function (e) {
      var b = e.target.closest('[data-setup]');
      if (!b) return;
      if (b.dataset.setup === 'sample') { b.disabled = true; await Store.loadSample(); setup = null; return start(); }
      read();
      if (b.dataset.setup === 'add') s.services.push({ name: '', price: '', durationMinutes: 120 });
      if (b.dataset.setup === 'suggest') {
        var g = SUGGESTED[Number(b.dataset.i)];
        s.services = s.services.filter(function (v) { return v.name || v.price; }).concat({ name: g[0], price: '', durationMinutes: g[1] });
      }
      if (b.dataset.setup === 'del') s.services.splice(Number(b.dataset.i), 1);
      if (b.dataset.setup === 'back') s.step--;
      onboarding();
    });
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      read();
      var btn = form.querySelector('[type=submit]');
      btn.disabled = true;
      try {
        if (s.step === 1) { if (!s.businessName) U.fail('Informe o nome do negócio.'); phoneOrFail(s.whatsapp, true); }
        if (s.step === 2) { if (!s.workStart || !s.workEnd || s.workStart >= s.workEnd) U.fail('O início precisa ser antes do fim.'); if (!s.days.length) U.fail('Escolha pelo menos um dia.'); }
        if (s.step < 3) { s.step++; return onboarding(); }
        var list = s.services.map(function (v) {
          if (!v.name) U.fail('Informe o nome do serviço.');
          return { name: v.name, price: positive(v.price, 'preço', true), durationMinutes: dur(v.durationMinutes) };
        });
        await Store.save('settings', { businessName: s.businessName, whatsapp: phoneOrFail(s.whatsapp, true), address: s.address, workStart: s.workStart, workEnd: s.workEnd, slotMinutes: s.slotMinutes });
        await Store.saveHours(s.days.map(function (d) { return { weekday: d, startTime: s.workStart, endTime: s.workEnd }; }));
        for (var i = 0; i < list.length; i++) {
          // Se a internet cair no meio e ela tentar de novo, não duplica.
          var exists = db().services.some(function (x) { return x.name === list[i].name; });
          if (!exists) await Store.save('services', list[i]);
        }
        await Store.save('settings', { onboarded: true });
        setup = null;
        await start();
        U.toast('Tudo pronto. Bem-vinda!');
      } catch (err) {
        U.showError(form, err.name === 'StoreError' || err.name === 'FormError' ? err.message : 'Algo deu errado. Tente de novo.');
        btn.disabled = false;
      }
    });
  }

  var subscribed = false;
  async function start() {
    if (!await Store.isLogged()) return login();
    await Store.refresh();
    // Logou, mas o banco não mostra nada: o usuário não está em private.owners.
    if (!db().settings) {
      centerCard('<h1>Conta sem acesso</h1><p>Este login existe, mas não foi autorizado no banco. Rode o passo 3 do README (tabela <b>private.owners</b>) e entre de novo.</p><button class="btn primary block" data-act="logout">Sair</button>');
      return;
    }
    if (!subscribed) { subscribed = true; Store.subscribe(onRemoteChange); }
    if (!db().settings.onboarded) return onboarding();
    layout();
    var day = new URLSearchParams(location.search).get('dia');
    if (day) { history.replaceState(null, '', location.pathname + '#agenda'); goToDay(day); }
    route();
    pushCheck().then(function () { if (state.screen === 'painel' || state.screen === 'config') redrawAny(); });
  }

  (async function () {
    try {
      await Store.init({ admin: true });
      Store.onSignedOut(login);
      await start();
    } catch (e) {
      centerCard('<h1>Não foi possível abrir</h1><p>' + esc(e.name === 'StoreError' ? e.message : 'Ocorreu um erro inesperado.') + '</p><button class="btn primary block" id="retry">Tentar de novo</button>');
      document.getElementById('retry').addEventListener('click', function () { location.reload(); });
    }
  })();
})();
