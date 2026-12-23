/* =====================================================================
 * store.js: única porta de entrada e saída de dados.
 *
 *   config.js preenchido -> Supabase (banco real, com login)
 *   config.js vazio      -> localStorage (demonstração neste navegador)
 *
 * As telas só conversam com o Store e não sabem qual dos dois está em uso.
 * No modo local, este arquivo imita as regras que no Supabase são do banco:
 * conflito, receita ao concluir e totais da cliente.
 * ===================================================================== */
(function () {
  'use strict';

  var S = window.Schedule;
  var KEY = 'tatangelis_db_v1';
  var TABLES = ['settings', 'workingHours', 'services', 'clients', 'appointments', 'blocks', 'transactions', 'waitlist', 'messageTemplates'];

  // Campos que as telas podem gravar. O resto (totais, datas) é calculado.
  var FIELDS = {
    settings: ['ownerName', 'businessName', 'whatsapp', 'address', 'workStart', 'workEnd', 'slotMinutes',
      'defaultServiceDuration', 'bookingWindowDays', 'confirmTemplate', 'voltaTemplate', 'voltaDays', 'onboarded', 'linkOpen', 'instagram', 'cover'],
    workingHours: ['weekday', 'startTime', 'endTime'],
    services: ['name', 'price', 'durationMinutes', 'description', 'photo', 'active'],
    clients: ['name', 'phone', 'notes', 'initialLastVisit', 'initialVisits', 'initialSpent', 'reactivatedAt', 'birthday'],
    appointments: ['clientId', 'clientName', 'clientPhone', 'serviceId', 'date', 'startTime', 'durationMinutes',
      'price', 'status', 'source', 'notes', 'confirmationSentAt', 'paymentMethod', 'discount'],
    blocks: ['date', 'startTime', 'endTime', 'reason'],
    transactions: ['type', 'description', 'value', 'date', 'category'],
    waitlist: ['clientName', 'clientPhone', 'serviceId', 'notes'],
    messageTemplates: ['title', 'body']
  };
  // Gravar numa tabela pode mexer em outras (triggers). Estas são relidas depois.
  var AFFECTS = {
    settings: ['settings'], workingHours: ['workingHours'], services: ['services', 'waitlist'],
    clients: ['clients', 'appointments'], appointments: ['appointments', 'clients', 'transactions'],
    blocks: ['blocks'], transactions: ['transactions'],
    waitlist: ['waitlist'], messageTemplates: ['messageTemplates']
  };
  var DEFAULTS = {
    services: { description: '', photo: null, active: true },
    clients: { phone: null, notes: '', initialLastVisit: null, initialVisits: 0, initialSpent: 0, reactivatedAt: null, birthday: null },
    appointments: { clientId: null, clientPhone: null, status: 'pendente', source: 'admin', notes: '', confirmationSentAt: null, paymentMethod: null, discount: 0 },
    blocks: { reason: '' }, transactions: { appointmentId: null, category: 'outro' }, workingHours: {},
    waitlist: { clientPhone: null, serviceId: null, notes: '' }, messageTemplates: {}
  };

  function StoreError(message, code) {
    this.name = 'StoreError'; this.message = message; this.code = code || '';
  }
  StoreError.prototype = Object.create(Error.prototype);

  function pick(table, obj) {
    var out = {};
    FIELDS[table].forEach(function (f) { if (obj[f] !== undefined) out[f] = obj[f]; });
    return out;
  }

  /** Só dígitos, com 55 na frente. Devolve null se vazio. */
  function normalizePhone(value) {
    var d = String(value || '').replace(/\D/g, '');
    if (!d) return null;
    return d.length === 10 || d.length === 11 ? '55' + d : d;
  }
  function isValidPhone(phone) { return /^55[1-9]\d{9,10}$/.test(phone || ''); }

  // =================================================================
  // MODO LOCAL
  // =================================================================
  function emptyDb() {
    return {
      settings: {
        ownerName: 'Tati Angelis', businessName: 'Tati Angelis', whatsapp: null, address: '',
        workStart: '08:00', workEnd: '20:00', slotMinutes: 30, defaultServiceDuration: 120, bookingWindowDays: 30,
        confirmTemplate: 'Oii {nome}! Passando para confirmar seu horário na Tati Angelis:\n📅 {data} às {hora}\n✨ {serviço}\nQualquer coisa me avisa! 💕',
        voltaTemplate: 'Oii {nome}! Faz um tempinho que você não passa por aqui... Senti sua falta! 💕 Separei uma condição especial de 15% OFF para sua próxima manutenção. Quer que eu já reserve um horário?',
        voltaDays: 45, onboarded: false, linkOpen: true, instagram: null, cover: null
      },
      workingHours: [0, 1, 2, 3, 4, 5, 6].map(function (d) {
        return { id: uid(), weekday: d, startTime: '08:00', endTime: '20:00' };
      }),
      services: [], clients: [], appointments: [], blocks: [], transactions: [], waitlist: [], messageTemplates: []
    };
  }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  var memory = null; // usado se o navegador bloquear o localStorage
  function readLocal() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        // Dados salvos por uma versão anterior ganham os campos novos.
        var saved = JSON.parse(raw), base = emptyDb();
        saved.settings = Object.assign(base.settings, saved.settings);
        return Object.assign(base, saved);
      }
    } catch (e) { /* bloqueado ou corrompido: segue com a memória */ }
    return memory ? JSON.parse(memory) : emptyDb();
  }
  function writeLocal(db) {
    var raw = JSON.stringify(db);
    memory = raw;
    try { localStorage.setItem(KEY, raw); } catch (e) {
      if (e && /quota/i.test(e.name)) {
        throw new StoreError('O espaço deste navegador acabou. Remova algumas fotos de serviços.');
      }
    }
  }

  /** Equivale ao trigger check_agenda do banco. */
  function assertFree(db, table, row, before) {
    var start = S.toMin(row.startTime), end;
    if (table === 'appointments') {
      if (S.ACTIVE.indexOf(row.status) < 0) return;
      if (before && S.ACTIVE.indexOf(before.status) >= 0 && before.date === row.date &&
        before.startTime === row.startTime && before.durationMinutes === row.durationMinutes) return;
      end = start + row.durationMinutes;
    } else { end = S.toMin(row.endTime); }
    var hit = S.findConflict(db, row.date, start, end, row.id);
    if (hit) throw new StoreError(S.conflictMessage(db.settings, hit, start, end), 'conflict');
  }

  /** Equivale ao trigger sync_completed: uma receita por atendimento concluído. */
  function syncIncome(db, before, after) {
    var was = !!before && before.status === 'concluído';
    var is = !!after && after.status === 'concluído';
    var id = (after || before).id;
    if (was && !is) {
      db.transactions = db.transactions.filter(function (t) { return !(t.appointmentId === id && t.type === 'receita'); });
      return;
    }
    if (!is) return;
    var service = db.services.find(function (s) { return s.id === after.serviceId; });
    var data = { description: service.name + ' — ' + after.clientName, value: after.price, date: after.date };
    var current = db.transactions.find(function (t) { return t.appointmentId === id && t.type === 'receita'; });
    if (current) Object.assign(current, data);
    else if (!was) {
      db.transactions.push(Object.assign({
        id: uid(), type: 'receita', appointmentId: id, category: 'atendimento', createdAt: new Date().toISOString()
      }, data));
    }
  }

  /** Equivale ao trigger calc_client_totals: histórico inicial + concluídos. */
  function recalcClients(db) {
    db.clients.forEach(function (c) {
      var done = db.appointments.filter(function (a) { return a.clientId === c.id && a.status === 'concluído'; });
      c.totalVisits = c.initialVisits + done.length;
      c.totalSpent = c.initialSpent + done.reduce(function (sum, a) { return sum + a.price; }, 0);
      c.lastVisit = done.map(function (a) { return a.date; }).concat(c.initialLastVisit || [])
        .sort().pop() || null;
    });
  }

  function assertPhoneFree(db, row) {
    if (row.phone && db.clients.some(function (c) { return c.id !== row.id && c.phone === row.phone; })) {
      throw new StoreError('Já existe uma cliente com esse telefone.', 'duplicate');
    }
  }

  // Sempre relê antes de gravar: outra aba pode ter mudado algo.
  function mutate(fn) {
    var db = readLocal();
    var result = fn(db);
    recalcClients(db);
    writeLocal(db);
    return result;
  }

  var local = {
    load: function (tables) {
      var db = readLocal(), out = {};
      tables.forEach(function (t) { out[t] = db[t]; });
      return Promise.resolve(out);
    },
    insert: async function (table, obj) {
      return mutate(function (db) {
        var row = Object.assign({ id: uid(), createdAt: new Date().toISOString() }, DEFAULTS[table], obj);
        if (table === 'appointments' || table === 'blocks') assertFree(db, table, row, null);
        if (table === 'clients') assertPhoneFree(db, row);
        db[table].push(row);
        if (table === 'appointments') syncIncome(db, null, row);
        return row;
      });
    },
    update: async function (table, id, patch) {
      return mutate(function (db) {
        if (table === 'settings') return Object.assign(db.settings, patch);
        var row = db[table].find(function (r) { return r.id === id; });
        if (!row) throw new StoreError('Esse registro não existe mais. Atualize a página.');
        var before = Object.assign({}, row);
        Object.assign(row, patch);
        if (table === 'appointments') { assertFree(db, table, row, before); syncIncome(db, before, row); }
        if (table === 'clients') assertPhoneFree(db, row);
        return row;
      });
    },
    remove: async function (table, id) {
      mutate(function (db) {
        if (table === 'services' && db.appointments.some(function (a) { return a.serviceId === id; })) {
          throw new StoreError('Este serviço já tem agendamentos. Desative-o em vez de excluir.', 'in_use');
        }
        db[table] = db[table].filter(function (r) { return r.id !== id; });
        if (table === 'services') db.waitlist.forEach(function (w) { if (w.serviceId === id) w.serviceId = null; });
        if (table === 'clients') db.appointments.forEach(function (a) { if (a.clientId === id) a.clientId = null; });
        if (table === 'appointments') db.transactions = db.transactions.filter(function (t) { return t.appointmentId !== id; });
      });
    },
    replaceHours: async function (list) {
      mutate(function (db) {
        db.workingHours = list.map(function (w) { return Object.assign({ id: uid() }, pick('workingHours', w)); });
      });
    },
    subscribe: function (cb) {
      window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) cb(); });
    }
  };

  // Versão local das quatro funções públicas do banco.
  var localPublic = {
    info: async function () {
      var db = readLocal();
      return {
        businessName: db.settings.businessName, whatsapp: db.settings.whatsapp, address: db.settings.address,
        linkOpen: db.settings.linkOpen, instagram: db.settings.instagram, cover: db.settings.cover,
        hours: db.workingHours.slice().sort(function (a, b) { return a.weekday - b.weekday || a.startTime.localeCompare(b.startTime); }),
        services: db.services.filter(function (s) { return s.active && db.settings.linkOpen; })
          .sort(function (a, b) { return a.name.localeCompare(b.name); })
      };
    },
    dates: async function (serviceId) {
      var db = readLocal();
      return db.settings.linkOpen ? S.getAvailableDates(db, findActive(db, serviceId).durationMinutes) : [];
    },
    slots: async function (date, serviceId) {
      var db = readLocal();
      return db.settings.linkOpen ? S.getAvailableSlots(db, date, findActive(db, serviceId).durationMinutes) : [];
    },
    book: async function (o) {
      return mutate(function (db) {
        var service = findActive(db, o.serviceId);
        // Confere de novo na hora de gravar: outra pessoa pode ter pego o
        // horário enquanto a cliente preenchia os dados.
        if (!db.settings.linkOpen || S.getAvailableSlots(db, o.date, service.durationMinutes).indexOf(o.startTime) < 0) {
          throw new StoreError('Esse horário não está mais disponível. Escolha outro.', 'conflict');
        }
        var phone = normalizePhone(o.phone);
        var client = db.clients.find(function (c) { return c.phone === phone; });
        if (!client) {
          client = Object.assign({ id: uid(), createdAt: new Date().toISOString() }, DEFAULTS.clients, { name: o.name, phone: phone });
          db.clients.push(client);
        }
        db.appointments.push(Object.assign({ id: uid(), createdAt: new Date().toISOString() }, DEFAULTS.appointments, {
          clientId: client.id, clientName: o.name, clientPhone: phone, serviceId: service.id, date: o.date,
          startTime: o.startTime, durationMinutes: service.durationMinutes, price: service.price,
          source: 'link_publico', notes: o.notes || ''
        }));
      });
    }
  };
  function findActive(db, id) {
    var s = db.services.find(function (x) { return x.id === id && x.active; });
    if (!s) throw new StoreError('Este serviço não está disponível.');
    return s;
  }

  // =================================================================
  // MODO SUPABASE
  // =================================================================
  var sb = null, url = '', key = '';

  function snake(name) { return name.replace(/[A-Z]/g, function (c) { return '_' + c.toLowerCase(); }); }
  function camel(name) { return name.replace(/_([a-z])/g, function (_, c) { return c.toUpperCase(); }); }
  function toRow(obj) {
    var out = {};
    Object.keys(obj).forEach(function (k) { out[snake(k)] = obj[k]; });
    return out;
  }
  function fromRow(row) {
    var out = {};
    Object.keys(row).forEach(function (k) {
      var isTime = /^(start_time|end_time|work_start|work_end)$/.test(k);
      out[camel(k)] = isTime ? row[k].slice(0, 5) : row[k]; // "09:00:00" -> "09:00"
    });
    return out;
  }

  /** Transforma qualquer erro do servidor em texto que a Tati entende. */
  function translate(error) {
    var code = String(error.code || ''), msg = error.message || '';
    if (code === 'PT409') return new StoreError(msg, 'conflict');
    // 23P01 = a trava do banco (exclusion constraint) barrou uma sobreposição.
    if (code === '23P01') return new StoreError('Outro agendamento acabou de ocupar esse horário.', 'conflict');
    if (/^PT4/.test(code)) return new StoreError(msg, code);
    if (code === '23505') return new StoreError('Já existe um registro com esses dados (telefone ou horário repetido).', 'duplicate');
    if (code === '23503') return new StoreError('Este serviço já tem agendamentos. Desative-o em vez de excluir.', 'in_use');
    if (code === '23514' || code === '22P02' || code === '23502') return new StoreError('Algum campo tem um valor inválido.');
    if (code === 'PGRST205' || code === 'PGRST204' || code === '42P01' || code === '42703') return new StoreError('O banco está desatualizado. Rode os arquivos que faltam da pasta supabase, na ordem dos números.', 'schema');
    if (code === 'PGRST116') return new StoreError('Esse registro não existe mais. Atualize a página.');
    if (code === '42501' || code === 'PGRST301' || code === 'PGRST303') return new StoreError('Sua sessão expirou. Entre de novo.', 'auth');
    if (code === 'invalid_credentials') return new StoreError('E-mail ou senha incorretos.', 'auth');
    if (code === 'weak_password') return new StoreError('Senha fraca. Use pelo menos 8 caracteres, com letras e números.');
    if (code === 'same_password') return new StoreError('A nova senha precisa ser diferente da atual.');
    if (/fetch|network|load failed/i.test(msg)) return new StoreError('Sem conexão. Verifique a internet e tente de novo.', 'network');
    return new StoreError('Não foi possível concluir. Tente de novo em instantes.' + (code ? ' (código ' + code + ')' : ''));
  }
  async function run(query) {
    var res;
    try { res = await query; } catch (e) { throw translate(e); }
    if (res.error) throw translate(res.error);
    return res.data;
  }

  // O Supabase devolve no máximo 1000 linhas por vez: busca página por página.
  async function fetchAll(table) {
    var rows = [], page;
    do {
      page = await run(sb.from(snake(table)).select('*').order('id').range(rows.length, rows.length + 999));
      rows = rows.concat(page);
    } while (page.length === 1000);
    return rows.map(fromRow);
  }

  var remote = {
    load: async function (tables) {
      var lists = await Promise.all(tables.map(fetchAll)), out = {};
      tables.forEach(function (t, i) { out[t] = t === 'settings' ? lists[i][0] || null : lists[i]; });
      return out;
    },
    insert: async function (table, obj) {
      return fromRow(await run(sb.from(snake(table)).insert(toRow(obj)).select().single()));
    },
    update: async function (table, id, patch) {
      return fromRow(await run(sb.from(snake(table)).update(toRow(patch)).eq('id', table === 'settings' ? true : id).select().single()));
    },
    remove: async function (table, id) { await run(sb.from(snake(table)).delete().eq('id', id)); },
    replaceHours: async function (list) {
      // Grava as faixas novas antes de apagar as antigas: se a internet cair
      // no meio, a agenda pública nunca fica sem horário nenhum.
      var keep = [];
      if (list.length) {
        keep = await run(sb.from('working_hours').upsert(
          list.map(function (w) { return toRow(pick('workingHours', w)); }),
          { onConflict: 'weekday,start_time' }).select('id'));
      }
      var q = sb.from('working_hours').delete();
      await run(keep.length
        ? q.not('id', 'in', '(' + keep.map(function (r) { return r.id; }).join(',') + ')')
        : q.gte('weekday', 0));
    },
    subscribe: function (cb) {
      sb.channel('agenda').on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, cb).subscribe();
      // Rede de segurança: ao voltar para a aba, relê tudo.
      document.addEventListener('visibilitychange', function () { if (!document.hidden) cb(); });
    }
  };

  // A página pública usa só quatro funções do banco, sem a biblioteca do
  // Supabase: carrega mais rápido no celular da cliente.
  async function rpc(name, args) {
    var res, body;
    try {
      res = await fetch(url + '/rest/v1/rpc/' + name, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + key },
        body: JSON.stringify(args || {})
      });
      body = await res.json();
    } catch (e) { throw new StoreError('Sem conexão. Verifique a internet e tente de novo.', 'network'); }
    if (!res.ok) throw translate(body);
    return body;
  }
  var remotePublic = {
    info: async function () {
      var r = await rpc('get_public_info');
      var info = fromRow(r);
      info.services = r.services.map(fromRow);
      info.hours = (r.hours || []).map(fromRow);
      return info;
    },
    dates: async function (serviceId) {
      return (await rpc('get_available_dates', { p_service_id: serviceId })).map(function (r) { return r.available_date; });
    },
    slots: async function (date, serviceId) {
      return (await rpc('get_available_slots', { p_date: date, p_service_id: serviceId }))
        .map(function (r) { return r.start_time.slice(0, 5); });
    },
    book: async function (o) {
      await rpc('create_public_appointment', {
        p_service_id: o.serviceId, p_date: o.date, p_start_time: o.startTime,
        p_name: o.name, p_phone: o.phone, p_notes: o.notes || ''
      });
    }
  };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.onload = resolve;
      s.onerror = function () { reject(new StoreError('Não foi possível carregar ' + src + '.')); };
      document.head.appendChild(s);
    });
  }

  /** Recusa chaves secretas: em config.js elas dariam acesso total a qualquer visitante. */
  function isSecretKey(k) {
    if (/^sb_secret_/.test(k)) return true;
    try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; }
    catch (e) { return false; }
  }

  // =================================================================
  // API USADA PELAS TELAS
  // =================================================================
  var backend = local;

  var Store = {
    mode: 'local',
    db: emptyDb(),
    public: localPublic,
    normalizePhone: normalizePhone,
    isValidPhone: isValidPhone,

    /** Decide o modo. O painel passa { admin: true } para ter login e tempo real. */
    init: async function (options) {
      var cfg = window.APP_CONFIG || {};
      url = String(cfg.SUPABASE_URL || '').trim().replace(/\/+(rest\/v1\/?)?$/, '');
      key = String(cfg.SUPABASE_ANON_KEY || '').trim();
      if (!url && !key) return;
      if (!url || !key) throw new StoreError('config.js incompleto: preencha SUPABASE_URL e SUPABASE_ANON_KEY.');
      if (isSecretKey(key)) throw new StoreError('config.js está com a chave SECRETA do Supabase. Troque pela chave pública (anon) e gere uma nova chave secreta.');
      Store.mode = 'supabase';
      Store.public = remotePublic;
      backend = remote;
      if (options && options.admin) {
        await loadScript('assets/vendor/supabase.js');
        sb = window.supabase.createClient(url, key);
      }
    },

    // ---- login (só existe no modo Supabase) ----
    isLogged: async function () {
      if (Store.mode === 'local') return true;
      return !!(await sb.auth.getSession()).data.session;
    },
    signIn: function (email, password) { return run(sb.auth.signInWithPassword({ email: email, password: password })); },
    signOut: function () { return run(sb.auth.signOut({ scope: 'local' })); },
    changePassword: function (password) { return run(sb.auth.updateUser({ password: password })); },
    onSignedOut: function (cb) {
      if (sb) sb.auth.onAuthStateChange(function (event) { if (event === 'SIGNED_OUT') cb(); });
    },

    // ---- leitura ----
    refresh: async function (tables) { Object.assign(Store.db, await backend.load(tables || TABLES)); },
    subscribe: function (cb) { backend.subscribe(cb); },

    // ---- escrita genérica ----
    save: async function (table, obj) {
      var data = pick(table, obj);
      var row = obj.id || table === 'settings'
        ? await backend.update(table, obj.id, data)
        : await backend.insert(table, data);
      await Store.refresh(AFFECTS[table]);
      return row;
    },
    remove: async function (table, id) {
      await backend.remove(table, id);
      await Store.refresh(AFFECTS[table]);
    },
    saveHours: async function (list) {
      await backend.replaceHours(list);
      await Store.refresh(['workingHours']);
    },

    // ---- agenda ----

    /**
     * VALIDAÇÃO DE CONFLITO ANTES DE SALVAR
     *
     * A checagem acontece duas vezes, de propósito:
     *
     *   1ª) AQUI, com os dados que já estão na tela. É rápida e serve para
     *       avisar na hora, com o nome de quem ocupa o horário.
     *   2ª) NO BANCO, quando a gravação chega lá. É a que vale. Se uma
     *       cliente agendou pelo link um segundo atrás, esta tela ainda não
     *       sabia, mas o banco sabe, e recusa.
     *
     * Por isso passar aqui não garante que vai salvar: quem chama precisa
     * mostrar o erro se o banco recusar.
     */
    checkConflict: function (date, startTime, duration, ignoreId) {
      var start = S.toMin(startTime);
      var hit = S.findConflict(Store.db, date, start, start + duration, ignoreId);
      if (hit) throw new StoreError(S.conflictMessage(Store.db.settings, hit, start, start + duration), 'conflict');
    },

    saveAppointment: async function (a) {
      var before = a.id && Store.db.appointments.find(function (x) { return x.id === a.id; });
      // Cancelado ou falta não ocupa horário, então não precisa conferir.
      if (S.ACTIVE.indexOf(a.status || 'pendente') >= 0) {
        Store.checkConflict(a.date, a.startTime, a.durationMinutes, a.id);
      }
      var sameClient = before && before.clientId && before.clientName === a.clientName && before.clientPhone === a.clientPhone;
      var row = await Store.save('appointments', a);
      // A cliente é criada só depois: se o horário fosse recusado, sobraria
      // um cadastro sem agendamento.
      if (!sameClient) {
        var clientId = await Store.findOrCreateClient(a.clientName, a.clientPhone);
        if (clientId !== row.clientId) row = await Store.save('appointments', { id: row.id, clientId: clientId });
      }
      return row;
    },

    findOrCreateClient: async function (name, phone) {
      var clients = Store.db.clients;
      var found = phone && clients.find(function (c) { return c.phone === phone; });
      if (!found) {
        found = clients.find(function (c) {
          return c.name.toLowerCase() === name.toLowerCase() && (!c.phone || !phone);
        });
        if (found && phone && !found.phone) await Store.save('clients', { id: found.id, phone: phone });
      }
      return found ? found.id : (await Store.save('clients', { name: name, phone: phone })).id;
    },

    setStatus: function (id, status) {
      var a = Store.db.appointments.find(function (x) { return x.id === id; });
      // Reativar um cancelado volta a ocupar o horário: confere de novo.
      if (a && S.ACTIVE.indexOf(a.status) < 0 && S.ACTIVE.indexOf(status) >= 0) {
        Store.checkConflict(a.date, a.startTime, a.durationMinutes, a.id);
      }
      return Store.save('appointments', { id: id, status: status });
    },

    saveBlock: async function (b) {
      Store.checkConflict(b.date, b.startTime, S.toMin(b.endTime) - S.toMin(b.startTime), b.id);
      return Store.save('blocks', b);
    },

    // ---- avisos no celular (só no modo Supabase) ----
    pushKey: function () { return run(sb.rpc('get_push_key')); },
    savePush: function (sub) {
      var j = sub.toJSON();
      return run(sb.from('push_subscriptions').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint' }));
    },
    removePush: function (endpoint) { return run(sb.from('push_subscriptions').delete().eq('endpoint', endpoint)); },
    testPush: function () { return run(sb.rpc('send_test_push')); },

    // ---- só no modo local ----
    loadSample: async function () {
      var db = window.Seed.build(emptyDb(), uid);
      db.appointments.forEach(function (a) { syncIncome(db, null, a); });
      recalcClients(db);
      writeLocal(db);
      await Store.refresh();
    },
    eraseLocal: async function () {
      memory = null;
      try { localStorage.removeItem(KEY); } catch (e) { /* sem armazenamento */ }
      await Store.refresh();
    }
  };

  window.Store = Store;
})();
