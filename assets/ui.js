/* =====================================================================
 * ui.js: peças usadas pelas duas páginas (ícones, textos, modal, avisos).
 * ===================================================================== */
(function () {
  'use strict';

  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4.2a4 4 0 0 1 0 7.6M18.5 14.6A7 7 0 0 1 22 21"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    settings: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    whatsapp: '<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 8.5c0 4 2.5 6.500 6.500 6.500l.5-2-2-1-1 1c-1-.5-1.500-1-2-2l1-1-1-2z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    receipt: '<path d="M5 3v18l2.500-1.500L10 21l2-1.500L14 21l2.500-1.500L19 21V3zM9 8h6M9 12h6"/>',
    undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.600 5.600 12.800 12.800"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.500-4.500"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    logout: '<path d="M9 21H4V3h5M16 17l5-5-5-5M21 12H9"/>',
    lash: '<path d="M3 11c3 4.500 6 6 9 6s6-1.500 9-6M5.500 14 3.500 17M9.300 16.500 8.300 20M14.700 16.500l1 3.500M18.500 14l2 3"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 4 6 5 9-1 3-5 4-5 9M17 3c0 5-4 6-5 9 1 3 5 4 5 9"/>',
    gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10.500 3 8 3a2.500 2.500 0 0 0 0 5zM12 8s1.500-5 4-5a2.500 2.500 0 0 1 0 5z"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'
  };
  function icon(name) {
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  /** Símbolo "ta" do logo. Usa a cor do texto em volta. */
  function mark() {
    return '<svg class="mark" viewBox="298 289 666 452" aria-hidden="true"><path fill-rule="evenodd" d="M722.5 739.5C771.8 736.8 809.1 722.5 837.6 695.6C840.2 693.1 842.5 691 842.7 691C842.9 691 843 699.9 843.1 710.9L843.2 730.8L902.8 730.8L962.2 730.8L962.4 603C962.5 474 962.4 465.5 960.7 454C950.8 387.6 895 350.6 795.5 344.3C772.2 342.8 733.5 343.4 711.6 345.5C632.4 353.3 579.5 388.7 552.7 452C545.5 469 537.9 493.6 534.3 511.5C533.6 514.9 532.7 519.3 532.2 521.2C531 527.1 529.9 533.4 530.1 534.3C530.2 534.8 532 532.2 534.2 528.2C550 500.5 571.9 479.4 604.4 460.9C625.6 448.9 654.1 438.5 683 432.3C713.5 425.8 755.5 423.2 777 426.5C778.8 426.8 781.7 427.3 783.5 427.6C816.1 432.7 835.7 449.1 839.5 474.3C840.1 478.6 840.2 493.3 839.6 493.7C839.3 493.8 835.9 492.7 832 491.1C817 485.1 804.4 482 781 478.5C744.9 473.2 695.1 476.4 655.8 486.5C612.4 497.7 574.4 519.2 553.7 544.5C528.7 574.9 522.5 609.9 535.6 646.5C555.3 701.3 614.8 735.6 697.2 739.5C709.1 740 712.8 740 722.5 739.5ZM504.2 735.5C525.8 734.2 547.4 731.4 564.8 727.7C568 727 570.9 726.3 571.1 726.1C571.3 725.9 568.3 723 564.4 719.7C544.1 702.5 529.3 678.2 524.2 653.9C523.3 649.5 522.9 649 520.6 649C516.4 648.9 500.7 646.1 492.5 643.9C448.8 632.3 424.5 603.1 420.5 557.5C420.1 553.3 420 534 420.1 498.8L420.2 446.2L423.5 446.1C457.3 445.1 480.3 442.4 498 437.4C521.6 430.8 538.4 420.2 550 404.5C552.6 401.1 554 398.8 556.9 393.5C561.5 384.8 566.8 364.9 564.9 362.6C564.5 362.1 551.2 362 492.8 362C453.5 362 421 362 420.6 362C420.1 362 420 354.6 420 326.5C420 293.2 419.9 291 419.1 290.6C418.6 290.4 391.5 290.2 358.8 290.2L299.2 290.2L299.1 430.5C299 583.7 298.9 578.4 301.8 599C315.9 697.6 382.9 742.7 504.2 735.5ZM725.8 655.5C688.5 652.8 664.6 638.9 658.1 616.2C651.5 593.1 663 571.2 689 557.4C723.4 539.1 786.3 537.6 822.2 554.2C828.1 557 838.7 564.6 840 567.1C840.9 568.7 840.3 603 839.4 606.2C837 614.2 834.4 619.2 830.4 624.3C813.7 645.2 768.8 658.5 725.8 655.5Z"/></svg>';
  }

  /** Escapa textos antes de colocar no HTML. Nomes vêm do link público:
   *  sem isto, alguém poderia "se chamar" um pedaço de código. */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(v) {
    var cents = Math.round(v * 100) % 100 !== 0;
    return (v < 0 ? '-' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', {
      minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0
    });
  }
  function duration(min) {
    if (min < 60) return min + ' min';
    return Math.floor(min / 60) + 'h' + (min % 60 ? String(min % 60).padStart(2, '0') : '');
  }

  var DAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  var MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  function dayMonth(date) { return date.slice(8, 10) + '/' + date.slice(5, 7); }
  function fullDate(date) { return dayMonth(date) + '/' + date.slice(0, 4); }
  function dayName(date) { return DAYS[window.Schedule.weekday(date)]; }
  function monthName(date) { return MONTHS[Number(date.slice(5, 7)) - 1]; }

  function initials(name) {
    var p = name.trim().split(/\s+/);
    return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
  }
  function firstName(name) { return name.trim().split(/\s+/)[0]; }

  /** 5511999990001 -> (11) 99999-0001 */
  function phoneMask(value) {
    var d = String(value || '').replace(/\D/g, '');
    if (d.length > 11 && d.slice(0, 2) === '55') d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length < 3) return d.length ? '(' + d : '';
    var cut = d.length > 10 ? 7 : 6;
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, cut) + (d.length > cut ? '-' + d.slice(cut) : '');
  }
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('[data-mask=phone]')) return;
    var atEnd = el.selectionStart === el.value.length;
    var masked = phoneMask(el.value);
    // Só reposiciona o texto quando se digita no fim, para não pular o cursor.
    if (atEnd) el.value = masked;
  });
  // Aniversário: coloca a barra depois do dia.
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('[data-mask=day]') || /delete/i.test(e.inputType || '')) return;
    var d = el.value.replace(/\D/g, '').slice(0, 4);
    if (el.value.indexOf('/') < 0 || d.length > 2) el.value = d.length >= 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  });
  document.addEventListener('focusout', function (e) {
    if (e.target.matches && e.target.matches('[data-mask=phone]')) e.target.value = phoneMask(e.target.value);
  });

  function waLink(phone, text) {
    return 'https://wa.me/' + (phone || '') + '?text=' + encodeURIComponent(text);
  }
  function fill(template, data) {
    return template.replace(/\{([^{}]+)\}/g, function (all, k) {
      var key = k.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return data[key] === undefined ? all : data[key];
    });
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      var t = document.createElement('textarea');
      t.value = text; t.className = 'sr-only';
      (document.querySelector('dialog[open]') || document.body).appendChild(t);
      t.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { /* sem permissão */ }
      t.remove();
      return ok;
    }
  }

  // ---------- aviso no rodapé ------------------------------------------
  var toastEl, toastTimer;
  function toast(message, kind) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('popover', 'manual'); // fica acima dos modais
      document.body.appendChild(toastEl);
    }
    toastEl.className = 'toast ' + (kind || 'ok');
    toastEl.innerHTML = icon(kind === 'error' ? 'ban' : 'check') + '<span>' + esc(message) + '</span>';
    if (toastEl.showPopover) {
      if (toastEl.matches(':popover-open')) toastEl.hidePopover();
      toastEl.showPopover();
    } else toastEl.style.display = 'flex';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (toastEl.hidePopover) toastEl.hidePopover(); else toastEl.style.display = 'none';
    }, kind === 'error' ? 6000 : 3200);
  }

  // ---------- modal genérico -------------------------------------------
  // Usa <dialog>, que já prende o foco e fecha com Esc. No celular vira uma
  // folha que sobe do rodapé.
  // opts: title, subtitle, body, submit (texto), onSubmit(dados, dialog), onReady(dialog)
  var modalCount = 0;
  function modal(opts) {
    var d = document.createElement('dialog'), id = 'modal-' + (++modalCount);
    d.className = 'modal ' + (opts.className || '');
    d.setAttribute('aria-labelledby', id);
    d.innerHTML = '<form method="dialog" novalidate><header><div><h2 id="' + id + '">' + esc(opts.title) + '</h2>' +
      (opts.subtitle ? '<p class="muted">' + esc(opts.subtitle) + '</p>' : '') +
      '</div><button type="button" class="icon-btn" data-close aria-label="Fechar">' + icon('x') + '</button></header>' +
      '<div class="modal-body">' + opts.body + '<p class="form-error" role="alert" hidden></p></div>' +
      (opts.submit ? '<footer><button type="button" class="btn ghost" data-close>' + esc(opts.cancel || 'Voltar') + '</button>' +
        '<button type="submit" class="btn ' + (opts.danger ? 'danger' : 'primary') + '">' + esc(opts.submit) + '</button></footer>' : '') + '</form>';
    document.body.appendChild(d);
    d.addEventListener('close', function () { d.remove(); if (opts.onClose) opts.onClose(); });
    d.addEventListener('click', function (e) {
      if (e.target === d && !opts.submit) d.close(); // clicar fora só fecha se não há formulário
      if (e.target.closest('[data-close]')) d.close();
    });
    var form = d.querySelector('form');
    form.addEventListener('input', function () { showError(d, ''); }); // corrigiu: o erro antigo some
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!opts.onSubmit) return;
      var btn = form.querySelector('[type=submit]');
      if (btn.disabled) return;
      btn.disabled = true;
      showError(d, '');
      try {
        await opts.onSubmit(Object.fromEntries(new FormData(form)), d);
        d.close();
      } catch (err) {
        if (err.name !== 'StoreError' && err.name !== 'FormError') err = { message: 'Algo deu errado. Tente de novo.' };
        showError(d, err.message);
        btn.disabled = false;
      }
    });
    d.showModal();
    if (opts.onReady) opts.onReady(d);
    return d;
  }
  function showError(root, message) {
    var p = root.querySelector('.form-error');
    p.hidden = !message; p.textContent = message;
    if (message) p.scrollIntoView({ block: 'nearest' });
  }
  function fail(message) { var e = new Error(message); e.name = 'FormError'; throw e; }

  /** Pergunta antes de ações destrutivas. Devolve true ou false. */
  function confirmBox(title, text, action) {
    return new Promise(function (resolve) {
      var yes = false;
      modal({
        title: title, body: '<p>' + esc(text) + '</p>', submit: action, danger: true, className: 'small',
        onSubmit: function () { yes = true; }, onClose: function () { resolve(yes); }
      });
    });
  }

  window.UI = {
    icon: icon, mark: mark, esc: esc, money: money, duration: duration, dayMonth: dayMonth, fullDate: fullDate,
    dayName: dayName, monthName: monthName, initials: initials, firstName: firstName, phoneMask: phoneMask,
    waLink: waLink, fill: fill, copy: copy, toast: toast, modal: modal, confirm: confirmBox, fail: fail,
    showError: showError
  };
})();
