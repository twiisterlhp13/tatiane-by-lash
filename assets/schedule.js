/* =====================================================================
 * schedule.js: a lógica da agenda. Só contas, sem tela e sem banco.
 *
 * COMO A AGENDA PENSA (para a Tati entender)
 *
 * 1. O dia é dividido em pedacinhos iguais chamados SLOTS. Com slot de
 *    30 min e expediente às 08:00, temos 08:00, 08:30, 09:00, 09:30...
 *
 * 2. Todo horário vira "minutos desde a meia-noite", porque é mais fácil
 *    fazer conta: 09:00 = 540, 10:30 = 630.
 *
 * 3. Um atendimento ocupa TODOS os slots que ele toca, mesmo que só um
 *    pedaço. A hora do fim NÃO conta: quem termina às 11:00 libera o
 *    slot das 11:00 para a próxima cliente.
 *
 *    Exemplos com slot de 60 min:
 *      09:00 + 2h    -> ocupa 09:00 e 10:00
 *      09:30 + 1h30  -> termina 11:00, ocupa 09:00 e 10:00 (11:00 livre)
 *      09:00 + 2h30  -> termina 11:30, ocupa 09:00, 10:00 e 11:00
 *
 * 4. Dois compromissos conflitam quando ocupam algum slot em comum.
 *
 * A função private.slot_span do banco (supabase/schema.sql) faz a mesma
 * conta. Se mudar a regra aqui, mude lá também.
 * ===================================================================== */
(function (root) {
  'use strict';

  // Só estes status ocupam a agenda. "cancelado" e "faltou" liberam o horário.
  var ACTIVE = ['pendente', 'confirmado', 'concluído'];
  var TIME_ZONE = 'America/Sao_Paulo';

  // ---------- horas e datas -------------------------------------------

  /** "09:30" (ou "09:30:00", como vem do banco) -> 570 */
  function toMin(time) {
    var p = String(time).split(':');
    return Number(p[0]) * 60 + Number(p[1]);
  }

  /** 570 -> "09:30" */
  function toTime(min) {
    return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
  }

  /** Data e hora de agora em São Paulo, seja qual for o fuso do aparelho. */
  function now() {
    var parts = {};
    new Intl.DateTimeFormat('en-CA', {
      timeZone: TIME_ZONE, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    return {
      date: parts.year + '-' + parts.month + '-' + parts.day,
      minutes: Number(parts.hour) * 60 + Number(parts.minute)
    };
  }

  // As datas são textos "AAAA-MM-DD". As contas usam UTC só para que
  // nenhum fuso ou horário de verão empurre o dia para frente ou para trás.
  function asUTC(date) {
    var p = date.split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  }
  function addDays(date, n) {
    var d = asUTC(date);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  /** 0 = domingo ... 6 = sábado */
  function weekday(date) { return asUTC(date).getUTCDay(); }
  /** Quantos dias de "from" até "to". */
  function daysBetween(from, to) { return Math.round((asUTC(to) - asUTC(from)) / 86400000); }

  // ---------- slots ---------------------------------------------------

  /**
   * Estica a faixa [start, end) até as bordas dos slots que ela toca.
   *   - o início desce para o começo do slot (Math.floor)
   *   - o fim sobe para o final do slot (Math.ceil)
   * Se o fim já cai exatamente na borda, ele fica onde está. É por isso
   * que terminar às 11:00 não ocupa o slot das 11:00.
   */
  function slotSpan(settings, start, end) {
    var base = toMin(settings.workStart);
    var size = settings.slotMinutes;
    return {
      start: base + Math.floor((start - base) / size) * size,
      end: base + Math.ceil((end - base) / size) * size
    };
  }

  /** Lista os slots tocados: ["09:00", "10:00"] */
  function touchedSlots(settings, startTime, duration) {
    var start = toMin(startTime);
    var span = slotSpan(settings, start, start + duration);
    var out = [];
    for (var m = span.start; m < span.end; m += settings.slotMinutes) out.push(toTime(m));
    return out;
  }

  /** Tudo o que ocupa um dia: agendamentos ativos e bloqueios. */
  function busyItems(db, date, ignoreId) {
    var items = [];
    db.appointments.forEach(function (a) {
      if (a.date !== date || a.id === ignoreId || ACTIVE.indexOf(a.status) < 0) return;
      var service = db.services.find(function (s) { return s.id === a.serviceId; });
      var start = toMin(a.startTime);
      items.push({
        kind: 'appointment', ref: a, start: start, end: start + a.durationMinutes,
        label: (service ? service.name : 'Atendimento') + ' de ' + a.clientName
      });
    });
    db.blocks.forEach(function (b) {
      if (b.date !== date || b.id === ignoreId) return;
      items.push({
        kind: 'block', ref: b, start: toMin(b.startTime), end: toMin(b.endTime),
        label: 'Bloqueio' + (b.reason ? ' (' + b.reason + ')' : '')
      });
    });
    items.forEach(function (i) { i.span = slotSpan(db.settings, i.start, i.end); });
    return items.sort(function (x, y) { return x.start - y.start; });
  }

  /**
   * Procura o primeiro compromisso que atrapalha a faixa [start, end).
   * Devolve null se está tudo livre.
   *
   * O teste "um começa antes de o outro terminar, e vice-versa" é o jeito
   * clássico de saber se duas faixas se cruzam. Ele é feito com as faixas
   * já esticadas até as bordas dos slots, então dividir um slot, mesmo sem
   * encostar no horário real, também é conflito.
   *
   * ignoreId: ao EDITAR um agendamento ele não pode conflitar com ele mesmo.
   */
  function findConflict(db, date, start, end, ignoreId) {
    var span = slotSpan(db.settings, start, end);
    return busyItems(db, date, ignoreId).find(function (item) {
      return span.start < item.span.end && item.span.start < span.end;
    }) || null;
  }

  /** Texto do conflito, igual ao que o banco devolve. */
  function conflictMessage(settings, conflict, start, end) {
    var text = 'Conflito em ' + toTime(conflict.start) + ' — ' + conflict.label;
    var realOverlap = start < conflict.end && conflict.start < end;
    // Sem sobreposição real, só o slot é dividido. Explica para não confundir.
    if (!realOverlap) {
      text += '. Os horários não se cruzam, mas dividem o mesmo intervalo de ' +
        settings.slotMinutes + ' min da agenda.';
    }
    return text;
  }

  /**
   * Horários de início em que o serviço INTEIRO cabe no dia (link público).
   * Para cada slot do expediente, pergunta:
   *   1. O serviço termina até o fim do expediente?
   *   2. Ele cabe inteiro em uma faixa de atendimento desse dia da semana?
   *      (é isto que respeita o almoço e os dias fechados)
   *   3. Esse horário ainda não passou?
   *   4. Todos os slots que ele ocuparia estão livres?
   * Um serviço de 2h às 15:00 com só 1h livre falha na pergunta 4, mas um
   * serviço de 1h no mesmo horário passa.
   */
  function getAvailableSlots(db, date, duration, at) {
    var cfg = db.settings;
    at = at || now();
    if (date < at.date || date > addDays(at.date, cfg.bookingWindowDays)) return [];
    var windows = db.workingHours.filter(function (w) { return w.weekday === weekday(date); });
    var out = [];
    for (var m = toMin(cfg.workStart); m <= toMin(cfg.workEnd) - duration; m += cfg.slotMinutes) {
      if (date === at.date && m <= at.minutes) continue;
      var fits = windows.some(function (w) {
        return toMin(w.startTime) <= m && toMin(w.endTime) >= m + duration;
      });
      if (fits && !findConflict(db, date, m, m + duration)) out.push(toTime(m));
    }
    return out;
  }

  /** Datas com pelo menos um horário para um serviço dessa duração. */
  function getAvailableDates(db, duration, at) {
    at = at || now();
    var out = [];
    for (var i = 0; i <= db.settings.bookingWindowDays; i++) {
      var day = addDays(at.date, i);
      if (getAvailableSlots(db, day, duration, at).length) out.push(day);
    }
    return out;
  }

  var api = {
    ACTIVE: ACTIVE, toMin: toMin, toTime: toTime, now: now, addDays: addDays,
    weekday: weekday, daysBetween: daysBetween, slotSpan: slotSpan,
    touchedSlots: touchedSlots, busyItems: busyItems, findConflict: findConflict,
    conflictMessage: conflictMessage, getAvailableSlots: getAvailableSlots,
    getAvailableDates: getAvailableDates
  };
  root.Schedule = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api; // testes em Node
})(typeof window !== 'undefined' ? window : globalThis);
