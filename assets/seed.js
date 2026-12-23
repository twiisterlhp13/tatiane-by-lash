/* =====================================================================
 * seed.js: dados de exemplo (nomes e telefones fictícios).
 * Só entram no modo local, pelo botão "Explorar com dados de exemplo".
 * As datas são calculadas a partir de hoje, para a demonstração nunca
 * ficar velha.
 * ===================================================================== */
(function () {
  'use strict';

  function build(db, uid) {
    var S = window.Schedule;
    var today = S.now().date;

    Object.assign(db.settings, {
      whatsapp: '5511999999999', address: 'Rua das Flores, 123, Jardim Paulista', onboarded: true, cover: 'assets/fotos/capa.jpg'
    });

    db.services = [
      ['Extensão Clássica', 150, 120, 'Fio a fio, efeito natural'],
      ['Volume Brasileiro', 170, 120, 'Fios em Y, volume leve'],
      ['Volume Russo', 220, 150, 'Leques finos, volume marcante'],
      ['Mega Volume', 260, 180, 'Máxima densidade'],
      ['Manutenção', 100, 90, 'Até 21 dias após a aplicação'],
      ['Remoção', 50, 30, 'Retirada segura dos fios']
    ].map(function (s) {
      return { id: uid(), name: s[0], price: s[1], durationMinutes: s[2], description: s[3], photo: null, active: true };
    });

    // nome, visitas antigas, gasto antigo, dias desde a última visita, serviço de costume
    var people = [
      ['Beatriz Souza', 6, 1140, 1, 4], ['Helena Prado', 3, 610, 9, 2], ['Gabriela Nunes', 8, 1490, 13, 1],
      ['Marina Lopes', 2, 300, 17, 0], ['Camila Rocha', 5, 820, 22, 4], ['Larissa Melo', 4, 700, 52, 0],
      ['Juliana Castro', 7, 1260, 78, 2], ['Patrícia Alves', 3, 450, 116, 1]
    ];
    db.clients = people.map(function (p, i) {
      return {
        id: uid(), name: p[0], phone: '551199999000' + (i + 1), notes: i === 1 ? 'Prefere curvatura D.' : '',
        initialLastVisit: null, initialVisits: p[1], initialSpent: p[2], reactivatedAt: null,
        // Uma faz aniversário hoje e outra daqui a poucos dias.
        birthday: i === 6 ? today.slice(5) : i === 3 ? S.addDays(today, 6).slice(5) : i === 0 ? '05-14' : null
      };
    });

    function add(clientIndex, serviceIndex, date, startTime, status, source) {
      var c = db.clients[clientIndex], s = db.services[serviceIndex];
      var start = S.toMin(startTime);
      if (S.findConflict(db, date, start, start + s.durationMinutes)) return;
      var done = status === 'concluído', n = db.appointments.length, off = done && n % 9 === 4 ? 20 : 0;
      db.appointments.push({
        id: uid(), clientId: c.id, clientName: c.name, clientPhone: c.phone, serviceId: s.id, date: date,
        startTime: startTime, durationMinutes: s.durationMinutes, price: s.price - off, discount: off, status: status,
        paymentMethod: done ? ['pix', 'pix', 'credito', 'dinheiro', 'debito'][n % 5] : null,
        source: source || 'admin', notes: '', confirmationSentAt: null, createdAt: new Date().toISOString()
      });
    }

    // Seis meses de atendimentos concluídos: cada cliente volta a cada ~3 semanas.
    var times = ['09:00', '13:00', '16:30'];
    people.forEach(function (p, i) {
      for (var ago = p[3], n = 0; ago < 180; ago += 19 + (i % 4) * 2, n++) {
        add(i, n % 3 === 2 ? (i % 4) : p[4], S.addDays(today, -ago), times[i % 3], 'concluído', n % 2 ? 'link_publico' : 'admin');
      }
    });

    // Hoje e próximos dias. O das 09:00 tem 2h30 e mostra o card alto na grade.
    db.blocks.push({ id: uid(), date: today, startTime: '12:00', endTime: '14:00', reason: 'Médico' });
    add(1, 2, today, '09:00', 'confirmado');
    add(3, 4, today, '14:30', 'pendente', 'link_publico');
    add(4, 0, today, '17:00', 'confirmado');
    add(2, 3, S.addDays(today, 1), '10:00', 'confirmado');
    add(4, 5, S.addDays(today, 3), '11:00', 'confirmado');
    add(0, 4, S.addDays(today, 20), '09:30', 'pendente', 'link_publico');

    db.waitlist = [
      { id: uid(), clientName: 'Renata Dias', clientPhone: '5511999990011', serviceId: db.services[2].id, notes: 'Prefere depois das 17h', createdAt: new Date().toISOString() },
      { id: uid(), clientName: 'Larissa Melo', clientPhone: '5511999990006', serviceId: db.services[4].id, notes: '', createdAt: new Date().toISOString() }
    ];
    db.messageTemplates = [{ id: uid(), title: 'Cuidados', body: 'Oii {nome}! Nas primeiras 24 horas, evite molhar os cílios e não use produtos oleosos.' }];

    // Despesas dos últimos seis meses.
    for (var m = 0; m < 6; m++) {
      var first = monthStart(today, -m);
      [['Aluguel do estúdio', 450, 5, 'aluguel'], ['Fios, cola e descartáveis', 90 + m * 10, 12, 'produto']].forEach(function (e) {
        var date = S.addDays(first, e[2] - 1);
        if (date <= today) {
          db.transactions.push({
            id: uid(), type: 'despesa', description: e[0], value: e[1], date: date, appointmentId: null,
            category: e[3], createdAt: new Date().toISOString()
          });
        }
      });
    }
    return db;
  }

  function monthStart(date, offset) {
    var y = Number(date.slice(0, 4)), m = Number(date.slice(5, 7)) - 1 + offset;
    return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
  }

  window.Seed = { build: build };
})();
