/* =====================================================================
 * agendar.js: página pública, em quatro etapas.
 * Só recebe serviços e horários livres. Nunca vê a agenda nem outras
 * clientes: quem calcula a disponibilidade é o banco (ou schedule.js, no
 * modo demonstração).
 * ===================================================================== */
(function () {
  'use strict';

  var S = window.Schedule, U = window.UI, Store = window.Store;
  var esc = U.esc, icon = U.icon;
  var main = document.getElementById('main');
  var STEPS = ['Serviço', 'Data e hora', 'Seus dados', 'Confirmar'];
  var SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  var info = null, dates = [], times = null;
  var pick = { step: 1, service: null, date: '', time: '', name: '', phone: '', notes: '' };
  // Prévia dentro do painel, com banco real: mostra tudo, mas não grava.
  function isPreview() { return location.hash === '#previa' && Store.mode === 'supabase'; }

  function stepper() {
    document.getElementById('stepper').innerHTML = STEPS.map(function (s, i) {
      return '<li class="' + (i < pick.step ? 'on' : '') + '"' + (i + 1 === pick.step ? ' aria-current="step"' : '') + '><b>' + (i + 1 < pick.step ? icon('check') : i + 1) + '</b>' + s + '</li>';
    }).join('');
  }
  function backButton() { return '<button class="btn ghost" data-go="' + (pick.step - 1) + '">' + icon('left') + 'Voltar</button>'; }
  function loading() { main.innerHTML = '<div class="spin" role="status" aria-label="Carregando"></div>'; }
  function when() { return U.dayName(pick.date) + ', ' + U.dayMonth(pick.date); }
  function whatsLink(text) { return info && info.whatsapp ? U.waLink(info.whatsapp, text) : ''; }

  function show(step) {
    pick.step = step;
    stepper();
    [null, services, schedule, details, review][step]();
    window.scrollTo(0, 0);
  }

  // ---------- 1. serviço -----------------------------------------------
  function services() {
    if (!info.services.length) {
      var link = whatsLink('Oii! Quero agendar um horário.');
      main.innerHTML = '<div class="empty">' + icon('calendar') + '<p>A agenda online está fechada no momento.</p>' +
        (link ? '<a class="btn whats" target="_blank" rel="noopener" href="' + esc(link) + '">' + icon('whatsapp') + 'Falar no WhatsApp</a>' : '') + '</div>';
      return;
    }
    main.innerHTML = '<h2>Escolha o serviço</h2><div class="stack" style="gap:12px">' + info.services.map(function (s) {
      return '<button class="service" data-service="' + esc(s.id) + '" aria-pressed="' + (pick.service === s) + '">' +
        (s.photo ? '<img class="thumb" src="' + esc(s.photo) + '" alt="">' : '<span class="thumb">' + icon('lash') + '</span>') +
        '<span><span class="name">' + esc(s.name) + '</span><br><span class="muted">' + esc(s.description) + '</span></span>' +
        '<span class="price num"><b>' + U.money(s.price) + '</b><span class="muted">' + U.duration(s.durationMinutes) + '</span></span></button>';
    }).join('') + '</div>';
  }

  // ---------- 2. data e horário ----------------------------------------
  async function schedule() {
    loading();
    try {
      dates = await Store.public.dates(pick.service.id);
      // Já vem com o primeiro dia livre aberto: um toque a menos.
      if (dates.indexOf(pick.date) < 0) pick.date = dates[0] || '';
      times = pick.date ? await Store.public.slots(pick.date, pick.service.id) : [];
    } catch (e) { return problem(e, function () { show(2); }); }
    if (pick.step === 2) drawSchedule(true);
  }
  function drawSchedule(scroll) {
    if (!dates.length) {
      var link = whatsLink('Oii! Quero agendar ' + pick.service.name + ', mas não achei horário pelo link.');
      main.innerHTML = '<div class="empty">' + icon('calendar') + '<p>Não há horários disponíveis para esse serviço nos próximos dias.</p>' +
        (link ? '<a class="btn whats" target="_blank" rel="noopener" href="' + esc(link) + '">' + icon('whatsapp') + 'Falar no WhatsApp</a>' : '') + '</div>' + backButton();
      return;
    }
    var old = main.querySelector('.strip'), left = old ? old.scrollLeft : 0;
    var days = '', last = dates[dates.length - 1];
    for (var d = S.now().date; d <= last; d = S.addDays(d, 1)) {
      var free = dates.indexOf(d) >= 0;
      days += '<button class="date" data-date="' + d + '"' + (free ? '' : ' disabled') + ' aria-pressed="' + (d === pick.date) + '" aria-label="' + U.dayName(d) + ', ' + U.dayMonth(d) + (free ? '' : ', sem horários') + '"><span>' + SHORT[S.weekday(d)] + '</span><b>' + d.slice(8) + '</b><span>' + U.monthName(d).slice(0, 3) + '</span></button>';
    }
    main.innerHTML = '<div><h2>Escolha o dia</h2><p class="muted">' + esc(pick.service.name) + ' · ' + U.duration(pick.service.durationMinutes) + '</p></div><div class="strip">' + days + '</div>' +
      '<h2>Horários de ' + when() + '</h2>' + (times === null ? '<div class="spin" role="status" aria-label="Carregando horários"></div>'
        : times.length ? '<div class="times">' + times.map(function (t) { return '<button class="time" data-time="' + t + '" aria-pressed="' + (t === pick.time) + '">' + t + '</button>'; }).join('') + '</div>'
          : '<div class="empty">' + icon('clock') + '<p>Não há horários disponíveis neste dia para esse serviço. Escolha outra data.</p></div>') + '<div>' + backButton() + '</div>';
    var strip = main.querySelector('.strip');
    strip.scrollLeft = left;
    if (scroll) {
      var on = strip.querySelector('[aria-pressed=true]');
      if (on) strip.scrollLeft = on.offsetLeft - strip.offsetLeft - 20;
    }
  }
  async function pickDate(date) {
    pick.date = date; pick.time = ''; times = null;
    drawSchedule();
    try {
      var list = await Store.public.slots(date, pick.service.id);
      if (pick.date !== date || pick.step !== 2) return; // ela já tocou em outro dia
      times = list;
      drawSchedule();
    } catch (e) { problem(e, function () { show(2); }); }
  }

  // ---------- 3. dados -------------------------------------------------
  function details() {
    main.innerHTML = '<h2>Seus dados</h2><form id="details" class="stack" novalidate>' +
      '<div class="field"><label for="name">Nome completo</label><input id="name" autocomplete="name" maxlength="80" value="' + esc(pick.name) + '"></div>' +
      '<div class="field"><label for="phone">WhatsApp</label><input id="phone" type="tel" inputmode="tel" autocomplete="tel-national" data-mask="phone" placeholder="(11) 99999-9999" value="' + esc(pick.phone) + '"></div>' +
      '<div class="field"><label for="notes">Observações (opcional)</label><textarea id="notes" maxlength="500" placeholder="Alergia, preferência de curvatura...">' + esc(pick.notes) + '</textarea></div>' +
      '<p class="form-error" role="alert" hidden></p><div class="row">' + backButton().replace('<button', '<button type="button"') + '<button class="btn primary grow" type="submit">Continuar</button></div></form>';
    var form = document.getElementById('details');
    form.addEventListener('input', readDetails);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      readDetails();
      if (pick.name.length < 2) { U.showError(form, 'Informe seu nome.'); return form.elements.name.focus(); }
      if (!Store.isValidPhone(Store.normalizePhone(pick.phone))) { U.showError(form, 'Informe um WhatsApp válido, com DDD.'); return form.elements.phone.focus(); }
      show(4);
    });
    function readDetails() {
      pick.name = document.getElementById('name').value.trim().replace(/\s+/g, ' ');
      pick.phone = U.phoneMask(document.getElementById('phone').value);
      pick.notes = document.getElementById('notes').value.trim();
    }
  }

  // ---------- 4. confirmação -------------------------------------------
  function summary() {
    var rows = [['Serviço', pick.service.name], ['Data', when()], ['Horário', pick.time], ['Duração', U.duration(pick.service.durationMinutes)], ['Valor', U.money(pick.service.price)]];
    if (info.address) rows.push(['Endereço', info.address]);
    return '<dl class="summary">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  }
  function review() {
    main.innerHTML = '<h2>Confira seu agendamento</h2>' + summary() + '<p class="muted">' + esc(pick.name) + ' · ' + esc(pick.phone) + '</p>' +
      '<p class="form-error" role="alert" hidden></p><button class="btn primary block" id="book" style="min-height:54px;font-size:16px"' + (isPreview() ? ' disabled' : '') + '>' + (isPreview() ? 'Prévia: não grava' : 'Confirmar agendamento') + '</button><div>' + backButton() + '</div>';
  }

  /**
   * O horário é conferido de novo na hora de gravar, dentro do banco. Entre
   * escolher o horário e tocar em "Confirmar", outra pessoa pode ter pego a
   * vaga. Se isso acontecer, a cliente volta para a lista atualizada e não
   * perde o que digitou.
   */
  async function book(btn) {
    btn.disabled = true;
    btn.textContent = 'Enviando...';
    try {
      await Store.public.book({ serviceId: pick.service.id, date: pick.date, startTime: pick.time, name: pick.name, phone: Store.normalizePhone(pick.phone), notes: pick.notes });
      success();
    } catch (e) {
      if (e.code === 'conflict') { pick.time = ''; U.toast(e.message, 'error'); return show(2); }
      U.showError(main, e.name === 'StoreError' ? e.message : 'Algo deu errado. Tente de novo.');
      btn.disabled = false;
      btn.textContent = 'Confirmar agendamento';
    }
  }
  function success() {
    pick.step = 5; stepper();
    var link = whatsLink('Oii! Sou ' + pick.name + ' e acabei de agendar pelo link:\n' + pick.service.name + '\n' + U.dayMonth(pick.date) + ' às ' + pick.time + '\nPode confirmar para mim?');
    main.innerHTML = '<div class="done-mark">' + icon('check') + '</div><div style="text-align:center"><h2 style="font-size:24px" tabindex="-1" id="done">Agendamento enviado!</h2><p class="muted">Falta só a confirmação de ' + esc(info.businessName) + '.</p></div>' + summary() +
      '<div class="stack" style="gap:10px">' + (link ? '<a class="btn whats block" target="_blank" rel="noopener" style="min-height:54px" href="' + esc(link) + '">' + icon('whatsapp') + 'Confirmar pelo WhatsApp</a>' : '') +
      '<button class="btn ghost block" id="ics">' + icon('calendar') + 'Adicionar ao calendário</button><button class="btn ghost block" id="again">Fazer outro agendamento</button></div>';
    document.getElementById('done').focus();
    window.scrollTo(0, 0);
  }

  // ---------- arquivo .ics ---------------------------------------------
  function calendarFile() {
    // Horário de São Paulo é UTC-3 o ano todo.
    function utc(min) { return new Date(Date.parse(pick.date + 'T00:00:00-03:00') + min * 60000).toISOString().replace(/[-:]|\.\d{3}/g, ''); }
    function text(v) { return String(v).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'); }
    var start = S.toMin(pick.time);
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tati Angelis//Agenda//PT', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@tatiangelis', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''),
      'DTSTART:' + utc(start), 'DTEND:' + utc(start + pick.service.durationMinutes), 'SUMMARY:' + text(pick.service.name + ' com ' + info.businessName)];
    if (info.address) lines.push('LOCATION:' + text(info.address));
    lines.push('BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + text(pick.service.name), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'agendamento.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  function problem(e, retry) {
    main.innerHTML = '<div class="empty">' + icon('ban') + '<p>' + esc(e.name === 'StoreError' ? e.message : 'Algo deu errado.') + '</p><button class="btn primary" id="retry">Tentar de novo</button></div>';
    document.getElementById('retry').addEventListener('click', retry);
  }

  main.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.service) {
      var s = info.services.find(function (x) { return x.id === b.dataset.service; });
      if (s !== pick.service) { pick.date = ''; pick.time = ''; }
      pick.service = s; show(2);
    }
    else if (b.dataset.date) pickDate(b.dataset.date);
    else if (b.dataset.time) { pick.time = b.dataset.time; show(3); }
    else if (b.dataset.go) show(Number(b.dataset.go));
    else if (b.id === 'book') book(b);
    else if (b.id === 'ics') calendarFile();
    else if (b.id === 'again') { pick.service = null; pick.date = pick.time = pick.notes = ''; show(1); }
  });

  async function start() {
    document.getElementById('logo').innerHTML = U.mark();
    loading(); stepper();
    try {
      await Store.init();
      info = await Store.public.info();
    } catch (e) { return problem(e, start); }
    document.getElementById('business').textContent = info.businessName;
    document.title = 'Agende seu horário · ' + info.businessName;
    show(1);
  }
  start();
})();
