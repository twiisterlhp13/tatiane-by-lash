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
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500h.01"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    star: '<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 15 6 9M10 20a2.200 2.200 0 0 0 4 0"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'
  };
  function icon(name) {
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  /** Símbolo "ta" do logo. Usa a cor do texto em volta. */
  function mark() {
    return '<svg class="mark" viewBox="298 289 666 452" aria-hidden="true"><path fill-rule="evenodd" d="M722.5 739.5C771.8 736.8 809.1 722.5 837.6 695.6C840.2 693.1 842.5 691 842.7 691C842.9 691 843 699.9 843.1 710.9L843.2 730.8L902.8 730.8L962.2 730.8L962.4 603C962.5 474 962.4 465.5 960.7 454C950.8 387.6 895 350.6 795.5 344.3C772.2 342.8 733.5 343.4 711.6 345.5C632.4 353.3 579.5 388.7 552.7 452C545.5 469 537.9 493.6 534.3 511.5C533.6 514.9 532.7 519.3 532.2 521.2C531 527.1 529.9 533.4 530.1 534.3C530.2 534.8 532 532.2 534.2 528.2C550 500.5 571.9 479.4 604.4 460.9C625.6 448.9 654.1 438.5 683 432.3C713.5 425.8 755.5 423.2 777 426.5C778.8 426.8 781.7 427.3 783.5 427.6C816.1 432.7 835.7 449.1 839.5 474.3C840.1 478.6 840.2 493.3 839.6 493.7C839.3 493.8 835.9 492.7 832 491.1C817 485.1 804.4 482 781 478.5C744.9 473.2 695.1 476.4 655.8 486.5C612.4 497.7 574.4 519.2 553.7 544.5C528.7 574.9 522.5 609.9 535.6 646.5C555.3 701.3 614.8 735.6 697.2 739.5C709.1 740 712.8 740 722.5 739.5ZM504.2 735.5C525.8 734.2 547.4 731.4 564.8 727.7C568 727 570.9 726.3 571.1 726.1C571.3 725.9 568.3 723 564.4 719.7C544.1 702.5 529.3 678.2 524.2 653.9C523.3 649.5 522.9 649 520.6 649C516.4 648.9 500.7 646.1 492.5 643.9C448.8 632.3 424.5 603.1 420.5 557.5C420.1 553.3 420 534 420.1 498.8L420.2 446.2L423.5 446.1C457.3 445.1 480.3 442.4 498 437.4C521.6 430.8 538.4 420.2 550 404.5C552.6 401.1 554 398.8 556.9 393.5C561.5 384.8 566.8 364.9 564.9 362.6C564.5 362.1 551.2 362 492.8 362C453.5 362 421 362 420.6 362C420.1 362 420 354.6 420 326.5C420 293.2 419.9 291 419.1 290.6C418.6 290.4 391.5 290.2 358.8 290.2L299.2 290.2L299.1 430.5C299 583.7 298.9 578.4 301.8 599C315.9 697.6 382.9 742.7 504.2 735.5ZM725.8 655.5C688.5 652.8 664.6 638.9 658.1 616.2C651.5 593.1 663 571.2 689 557.4C723.4 539.1 786.3 537.6 822.2 554.2C828.1 557 838.7 564.6 840 567.1C840.9 568.7 840.3 603 839.4 606.2C837 614.2 834.4 619.2 830.4 624.3C813.7 645.2 768.8 658.5 725.8 655.5Z"/></svg>';
  }

  /** Nome "Tati Angelis" desenhado como no logo. */
  function wordmark() {
    return '<svg class="wordmark" viewBox="168 790 934 183" role="img" aria-label="Tati Angelis"><path fill-rule="evenodd" d="M798.9 970C817.2 967.7 832.4 955.4 837.9 938.2C840.2 931 840.2 930.5 840.2 880.8L840.2 833.8L829.2 833.6C815 833.4 816 833.1 816 838C816 842.6 816.1 842.6 813.1 840.1C796.2 826.1 770.1 828.6 754.1 845.7C737 864.1 737.1 895.5 754.5 913C763.7 922.3 773 926.1 786.8 926.2C797 926.3 803.7 924 811.9 917.9C813.6 916.6 815.2 915.5 815.3 915.5C815.9 915.5 815.4 927.1 814.7 929.7C812.2 939.3 806 945.3 796 947.8C787.2 950 775.1 946.1 770.2 939.5C767.9 936.5 768.1 936.6 763.2 938.7C761 939.6 756.7 941.3 753.5 942.5C746.1 945.2 746.2 945.2 747.7 948.3C755.9 964.4 775.8 972.9 798.9 970ZM318.4 931.2C324.6 929.6 332.7 925.2 336.2 921.5C338.3 919.3 338.5 919.5 338.5 924.4C338.5 926.9 338.7 929 339 929.3C339.7 930 362.5 929.7 363.1 929.1C363.3 928.9 363.4 907.3 363.4 881.2L363.2 833.8L351.3 833.6C337.6 833.5 338.7 833.1 338.5 838.4C338.5 840.5 338.4 842.3 338.3 842.4C338.2 842.5 336.5 841.3 334.4 839.8C319.1 828.2 298.6 828.2 281.3 839.7C253.1 858.4 254.1 907.2 283 925.1C293.5 931.6 307.6 934.1 318.4 931.2ZM907.8 931.3C917.5 929.2 925.8 924.7 932.3 917.9C935.7 914.4 939.6 908.7 939.4 907.6C939.3 907.2 934.7 905 929.1 902.7L919 898.4L915.4 902.1C909.9 907.6 904.2 910 896.6 910C886.2 910 876.5 902.7 873.5 892.7C872.3 888.7 869.4 889 908 889L942.5 889L942.8 887.7C943.6 884.7 942.6 871.4 941.3 866.2C933 834 896.9 820.9 868.3 839.8C849.3 852.2 842.3 879.1 851.7 903C860 924 884.4 936.3 907.8 931.3ZM1069.9 932C1089 928.9 1100.1 916.7 1099.4 899.4C1098.8 884.3 1090.8 877.5 1066.1 871.3C1053.2 868.1 1050.3 866.3 1049.6 861.5C1048.9 855.7 1053.1 852 1060.8 852C1068.2 852 1071.4 854 1075.8 861.3C1076.4 862.3 1078.1 861.9 1092.9 857.4C1099 855.5 1099 855.6 1096 849.6C1082.6 822.8 1033 825.8 1025.8 853.8C1023.3 863.4 1025.6 873.3 1031.6 879.8C1036.6 885.1 1041.3 887.1 1059.8 891.7C1069.5 894.2 1072.3 895.6 1074 899C1078.9 908.6 1063.6 915.4 1052.2 908.7C1050.1 907.5 1047.6 904.7 1045.9 901.5C1045.4 900.7 1044.6 900 1044.1 900C1041.9 900 1023.2 906.4 1023.1 907.2C1023 907.7 1023.9 910 1025 912.4C1031.9 926.8 1050.9 935.1 1069.9 932ZM429 930.2C435.3 929.3 435.4 929.3 435.2 925.6C435.1 924.1 434.9 919.5 434.7 915.4L434.4 908.1L427.1 908.2C418.8 908.3 417.1 907.8 414.1 904.3C411.1 900.8 411 900 411.1 876.2L411.2 854.8L423 854.5L434.8 854.2L434.8 844L434.8 833.8L422.9 833.6C413.9 833.5 411 833.3 411 832.9C411 832.5 410.9 826.7 410.9 820L410.8 807.8L398.2 807.8L385.8 807.8L385.5 820.5L385.2 833.2L377.1 833.4L369 833.5L369 844L369 854.5L377.1 854.6L385.2 854.8L385.5 879.2C385.8 902.7 385.9 903.9 387 908C391.6 925.2 407.3 933.5 429 930.2ZM468.4 929.2C468.9 929.1 469 919.3 468.9 881.4L468.8 833.8L456.5 833.6L444.2 833.5L443.8 846.6C443.4 863.2 443.4 908.4 443.8 920.4L444.1 929.5L447.2 929.6C450.7 929.8 467.4 929.5 468.4 929.2ZM539.6 929.1C539.9 928.7 546.8 910.4 548 906.8C548.3 905.6 548.8 904.5 549.1 904.1C549.6 903.5 598.4 903.7 599 904.4C599.2 904.6 600.3 907.3 601.4 910.5C602.5 913.7 604.1 918.2 605 920.5C605.9 922.8 606.9 925.8 607.3 927C607.8 928.2 608.3 929.4 608.6 929.6C609.2 929.9 635.6 929.5 636 929.2C636.1 929.1 635.8 927.9 635.3 926.6C634.8 925.3 633.5 921.9 632.5 919C630.5 913.5 626.3 902.4 622.9 893.5C621.8 890.6 620.5 887.1 620 885.8C618.8 882.4 616.6 876.6 611.5 863.1C610.7 861 609 856.3 607.6 852.8C606.2 849.2 603.5 842 601.5 836.8C599.6 831.5 596.8 824.4 595.5 821C594.2 817.6 592.1 812.2 591 809C589.8 805.8 588.7 803 588.4 802.6C587.6 801.7 560.9 801.7 560.1 802.6C559.8 803 557.8 807.8 555.7 813.3C547.8 834 546.3 837.9 543.9 844C542.5 847.4 540.5 853 539.3 856.2C538.1 859.5 535.7 865.9 534 870.2C532.3 874.6 528.9 883.8 526.4 890.5C523.9 897.2 520.7 906.1 519.1 910.2C513.5 925.5 512.5 928.3 512.5 928.9C512.5 929.9 538.5 930.1 539.6 929.1ZM667 903.5C667 874.9 667.3 871.5 670 865.6C676.3 852 696.2 850 704.9 862.1C708.8 867.6 708.7 866.7 709 899.7L709.2 929.2L712 929.6C713.6 929.8 719.2 929.8 724.5 929.6L734.2 929.2L734.2 898C734.2 860.9 733.9 857.8 728.5 848.7C716.6 829 687.4 824.9 670.3 840.5C667.1 843.5 667.1 843.5 666.9 837.8L666.8 833.8L654.4 833.6L642 833.5L642 881.4C642 912.7 642.2 929.5 642.5 929.6C642.8 929.7 648.4 929.7 655 929.6L667 929.5L667 903.5ZM1014.9 929.2C1015.4 929.1 1015.5 919.3 1015.4 881.4L1015.2 833.8L1003.3 833.6C995.3 833.5 991.1 833.7 990.8 834C990.1 834.7 989.9 927.8 990.6 929.1C991 930 991.8 930 1002.7 929.7C1009 929.6 1014.5 929.3 1014.9 929.2ZM238 926.9C238.1 925.4 238.1 902.2 238.2 875.2L238.2 826.2L258.8 826L279.2 825.8L279.4 815C279.5 809.1 279.4 803.7 279.3 803.1L279 802L224.9 802.1L170.8 802.2L170.8 814L170.8 825.8L191 826L211.2 826.2L211.4 877.2C211.4 905.3 211.6 928.5 211.7 928.9C211.9 929.4 215 929.5 225 929.5L238 929.5L238 926.9ZM975.8 862.2L975.8 795.2L963.4 795.1L951 795L951 862.2L951 929.5L963.4 929.4L975.8 929.2L975.8 862.2ZM304 908.4C292.5 904.3 285.8 894.6 285.8 881.8C285.7 865 296.3 853.5 312 853.5C334.3 853.5 346.7 878.8 333.9 898.1C327.7 907.4 314.3 912 304 908.4ZM785.4 903.5C758.2 897 761.4 855.8 789.2 853.7C807.3 852.3 820.5 869.2 815.3 886.7C811.6 898.6 797.8 906.4 785.4 903.5ZM557.7 880.3C557.4 879.6 565.4 856.6 570.7 842.5C571.9 839.3 573 836.3 573.2 835.8C573.9 833.8 574.9 835.8 578.9 846.8C582.6 857.2 583.9 860.9 589 875.4C590.3 879.3 590.5 880.2 589.9 880.5C588.7 881.4 558 881.1 557.7 880.3ZM873.6 871.2C872 870.5 875.3 863.3 878.9 859.6C891 847.2 914.9 853 917.8 869.1L918.1 871L899.1 871C888.7 871 878.8 871.1 877.2 871.2C875.6 871.4 874 871.4 873.6 871.2ZM463.1 821C478 813.5 473.3 792 456.7 792C442.9 792 435.8 808.4 445.5 818.1C449.8 822.4 457.7 823.7 463.1 821ZM1009 821.3C1017.9 817.6 1021.5 806.7 1016.3 799.1C1007.3 785.7 986.2 792.8 987.7 808.8C988.6 818.9 999.5 825.3 1009 821.3Z"/></svg>';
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
    icon: icon, mark: mark, wordmark: wordmark, esc: esc, money: money, duration: duration, dayMonth: dayMonth, fullDate: fullDate,
    dayName: dayName, monthName: monthName, initials: initials, firstName: firstName, phoneMask: phoneMask,
    waLink: waLink, fill: fill, copy: copy, toast: toast, modal: modal, confirm: confirmBox, fail: fail,
    showError: showError
  };
})();
