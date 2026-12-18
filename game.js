/* 00_util.js */
(function () {
  'use strict';
  var G = (typeof window !== 'undefined') ? window : globalThis;
  var MC = G.MC = G.MC || {};
  var U = MC.U = {};
  U.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  U.lerp = function (a, b, t) { return a + (b - a) * t; };
  U.inv = function (a, b, v) { return b === a ? 0 : (v - a) / (b - a); };
  U.sign = function (v) { return v < 0 ? -1 : 1; };
  U.ease = {
    linear: function (t) { return t; },
    outCubic: function (t) { t = 1 - t; return 1 - t * t * t; },
    inCubic: function (t) { return t * t * t; },
    inOutSine: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    outBack: function (t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: function (t) {
      if (t <= 0) return 0; if (t >= 1) return 1;
      return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
    },
    outQuad: function (t) { return 1 - (1 - t) * (1 - t); }
  };
  U.mulberry32 = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  U.hashStr = function (s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  };
  U.rand = function (rng, a, b) { return a + (b - a) * rng(); };
  U.pick = function (rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; };
  U.weighted = function (rng, entries) {
    var total = 0, i;
    for (i = 0; i < entries.length; i++) total += entries[i][1];
    var r = rng() * total;
    for (i = 0; i < entries.length; i++) { r -= entries[i][1]; if (r <= 0) return entries[i][0]; }
    return entries[entries.length - 1][0];
  };
  U.now = function () {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  };
  U.dateKey = function (d) {
    d = d || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  };
  U.dayNumber = function (key) {
    var p = key.split('-');
    return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
  };
  U.dayDiff = function (a, b) { return U.dayNumber(b) - U.dayNumber(a); };
  U.msToMidnight = function () {
    var n = new Date(), e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 0, 0);
    return Math.max(0, e.getTime() - n.getTime());
  };
  U.fmtClock = function (ms) {
    var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss;
  };
  U.fmt = function (n) {
    n = Math.round(n);
    var neg = n < 0; if (neg) n = -n;
    var s = String(n), out = '';
    for (var i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += '\u00A0';
      out += s[i];
    }
    return (neg ? '−' : '') + out;
  };
  U.plural = function (n, f) {
    n = Math.abs(Math.round(n));
    var a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return f[0];
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return f[1];
    return f[2];
  };
  U.deepClone = function (o) { return JSON.parse(JSON.stringify(o)); };
  U.isObj = function (o) { return o !== null && typeof o === 'object' && !Array.isArray(o); };
  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  U.hexToRgb = hexToRgb;
  U.rgba = function (hex, a) { var c = hexToRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  U.mix = function (a, b, t) {
    var x = hexToRgb(a), y = hexToRgb(b);
    var r = Math.round(x[0] + (y[0] - x[0]) * t), g = Math.round(x[1] + (y[1] - x[1]) * t), bl = Math.round(x[2] + (y[2] - x[2]) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  };
  U.shade = function (hex, amt) {
    return amt >= 0 ? U.mix(hex, '#ffffff', amt) : U.mix(hex, '#000000', -amt);
  };
  U.log = function () {
    if (G.console && MC.DEBUG) G.console.log.apply(G.console, arguments);
  };
  U.warn = function () { if (G.console) G.console.warn.apply(G.console, arguments); };
})();
/* 01_config.js */
(function () {
  'use strict';
  var MC = window.MC;
  MC.VERSION = '1.0.0';
  MC.SAVE_KEY = 'progress';          // ключ в sdk.storage / localStorage
  MC.SAVE_SCHEMA = 1;
  MC.CFG = {
    round: {
      classicSeconds: 60,
      lives: 3,
      maxLives: 5,
      comboWindow: 1.2,               // сек между удачными нажатиями, чтобы серия продолжалась
      comboTiers: [[0, 1], [5, 2], [10, 3], [20, 4]],
      countdown: 3,                   // 3-2-1 в начале раунда
      resumeCountdown: 2,             // 2-1 после паузы/рекламы
      survivalLifeEvery: 40,          // Выживание: +1 жизнь за каждые N попаданий подряд
      continueLives: 1                // «Вернуться с одной жизнью»
    },
    items: {
      mandarin: { kind: 'good', pts: 10, azart: 1.7,  label: 'Мандарин' },
      cane:     { kind: 'good', pts: 15, azart: 2.1,  label: 'Карамельная трость' },
      gift:     { kind: 'good', pts: 20, azart: 2.7,  label: 'Подарок' },
      golden:   { kind: 'good', pts: 50, azart: 14, label: 'Золотой мандарин' },
      snow:     { kind: 'good', pts: 5,  azart: 3,  label: 'Снежинка' },
      cracker:  { kind: 'bad',  label: 'Хлопушка' },
      rotten:   { kind: 'bad',  label: 'Испорченный мандарин' }
    },
    azartMax: 100,
    vortex: { duration: 5, mult: 2 },
    snowPickup: { duration: 3, factor: 0.5 },     // снежинка-предмет: замедление потока на 3 с
    boosters: {
      snow:   { label: 'Снежинка', desc: 'Замедляет объекты на 4 секунды', duration: 4, factor: 0.45, price: 40 },
      magnet: { label: 'Магнит',   desc: 'На 3 секунды притягивает полезные предметы', duration: 3, price: 60 },
      shield: { label: 'Щит',      desc: 'Один раз защищает от хлопушки или гнилого мандарина', price: 50 }
    },
    boosterOrder: ['snow', 'magnet', 'shield'],
    boosterCooldown: 0.35,           // защита от двойного тапа
    maxCarry: 3,
    difficulty: [
      { t: 0,   gap: 1.15, sizeMin: 1, sizeMax: 2, air: 2.70, hazard: 0.00, golden: 0.02, snow: 0.03 },
      { t: 6,   gap: 1.10, sizeMin: 1, sizeMax: 2, air: 2.62, hazard: 0.07, golden: 0.03, snow: 0.04 },
      { t: 20,  gap: 0.95, sizeMin: 1, sizeMax: 3, air: 2.45, hazard: 0.11, golden: 0.05, snow: 0.05 },
      { t: 40,  gap: 0.80, sizeMin: 2, sizeMax: 3, air: 2.15, hazard: 0.16, golden: 0.06, snow: 0.05 },
      { t: 60,  gap: 0.68, sizeMin: 2, sizeMax: 3, air: 1.92, hazard: 0.20, golden: 0.06, snow: 0.05 },
      { t: 100, gap: 0.58, sizeMin: 2, sizeMax: 4, air: 1.72, hazard: 0.24, golden: 0.06, snow: 0.05 },
      { t: 150, gap: 0.50, sizeMin: 2, sizeMax: 4, air: 1.58, hazard: 0.27, golden: 0.06, snow: 0.05 },
      { t: 240, gap: 0.42, sizeMin: 3, sizeMax: 4, air: 1.42, hazard: 0.30, golden: 0.06, snow: 0.05 }
    ],
    goodWeights: { mandarin: 56, cane: 20, gift: 14 },
    maxAlive: 11,                    // потолок количества предметов на экране
    maxHazardsAlive: 2,              // одновременно в воздухе
    hazardGap: 1.05,                 // минимальный интервал между опасными
    firstHazardAt: 6,                // раньше этого времени опасных нет
    rottenFrom: 16,                  // испорченные мандарины появляются позже хлопушек
    levelAssist: { perLevel: 0.5, max: 7, minRounds: 3 },  // «сдвиг» сложности вверх для опытных игроков
    reward: {
      base: 5, perScore: 250,        // дольки = 5 + floor(score / 250)
      record: 5,                     // бонус за новый рекорд (если рекорд уже был)
      flawless: 3,                   // бонус за раунд без единой ошибки
      survivalPerScore: 220, survivalPer30s: 2,
      dailyFirst: 30,                // за первое прохождение ежедневного вызова
      xpBase: 20, xpPerScore: 100, xpRecord: 15, dailyXp: 50
    },
    xp: { base: 60, perLevel: 20, cap: 400 },        // XP до следующего уровня
    maxLevel: 50,
    startSlices: 60,
    startBoosters: { snow: 2, magnet: 2, shield: 2 },
    unlock: { survivalLevel: 3, survivalRounds: 3 },   // Выживание открывается по любому из условий
    adPolicy: {
      freeRounds: 2,                 // первые N завершённых партий сессии — без fullscreen
      cooldownMs: 180000,            // наша собственная пауза (платформа требует ≥ 120 с)
      platformMinMs: 120000
    }
  };
  MC.comboMult = function (combo) {
    var t = MC.CFG.round.comboTiers, m = 1;
    for (var i = 0; i < t.length; i++) if (combo >= t[i][0]) m = t[i][1];
    return m;
  };
  MC.xpForLevel = function (lvl) {
    var x = MC.CFG.xp; return Math.min(x.cap, x.base + x.perLevel * (lvl - 1));
  };
  MC.MODES = {
    classic:  { id: 'classic',  name: 'Классика',  short: '60 секунд, 3 жизни', desc: 'Главный режим. Набери максимум за 60 секунд.', timed: true, lives: 3 },
    survival: { id: 'survival', name: 'Выживание', short: 'Без таймера, 3 жизни', desc: 'Партия без таймера. Поток всё быстрее, а жизни — ограничены. +1 жизнь за 40 попаданий подряд.', timed: false, lives: 3 },
    daily:    { id: 'daily',    name: 'Ежедневный вызов', short: 'Один забег в день', desc: 'Особый забег на сегодня: одинаковый порядок предметов для всех игроков в этот день.', timed: true, lives: 3 }
  };
  MC.DAILY_MODS = [
    { id: 'golden', name: 'Золотой дождь',      desc: 'Золотых мандаринов — втрое больше', golden: 3.0 },
    { id: 'gifts',  name: 'Праздник подарков',  desc: 'Подарки падают гораздо чаще', gifts: 3.0 },
    { id: 'blizzard', name: 'Метель',           desc: 'Поток быстрее, снежинок больше', air: 0.88, snow: 2.5 },
    { id: 'crackers', name: 'Хлопушечный день', desc: 'Опасных предметов больше — будь внимателен', hazard: 1.35 }
  ];
  MC.RARITY = {
    common: { name: 'Обычный',    color: '#9fb8e8' },
    rare:   { name: 'Редкий',     color: '#4fc8ff' },
    epic:   { name: 'Эпический',  color: '#c777ff' },
    legend: { name: 'Легендарный', color: '#ffc83d' }
  };
  MC.CATS = [
    { id: 'hat',   name: 'Шапки' },
    { id: 'scarf', name: 'Шарфы' },
    { id: 'trail', name: 'Следы' },
    { id: 'frame', name: 'Рамки' },
    { id: 'bg',    name: 'Фоны' },
    { id: 'decor', name: 'Поле' }
  ];
  MC.COSMETICS = [
    { id: 'hat_santa',  cat: 'hat', name: 'Красный колпак',    rar: 'common', price: 0,   desc: 'Классика новогодней ночи.' },
    { id: 'hat_elf',    cat: 'hat', name: 'Колпак эльфа',      rar: 'common', price: 120, desc: 'Зелёный колпак с бубенчиком.' },
    { id: 'hat_beanie', cat: 'hat', name: 'Полосатая шапочка', rar: 'common', price: 160, desc: 'Тёплая вязаная шапочка с помпоном.' },
    { id: 'hat_ushanka',cat: 'hat', name: 'Ушанка',            rar: 'common', price: 200, desc: 'Настоящая зимняя ушанка.' },
    { id: 'hat_antlers',cat: 'hat', name: 'Рога оленя',        rar: 'rare',   price: 400, desc: 'Праздничный олень на подмене.' },
    { id: 'hat_top',    cat: 'hat', name: 'Цилиндр с омелой',  rar: 'rare',   price: 520, desc: 'Элегантный цилиндр снеговика.' },
    { id: 'hat_star',   cat: 'hat', name: 'Звёздный колпак',   rar: 'epic',   price: 900, desc: 'Колпак, усыпанный звёздами.' },
    { id: 'hat_crown',  cat: 'hat', name: 'Снежная корона',    rar: 'legend', unlock: { type: 'level', value: 15 }, desc: 'Открывается на 15 уровне.' },
    { id: 'scarf_red',    cat: 'scarf', name: 'Алый шарф',        rar: 'common', price: 0,   desc: 'Вязаный шарф цвета мандаринового заката.' },
    { id: 'scarf_stripe', cat: 'scarf', name: 'Полосатый шарф',   rar: 'common', price: 100, desc: 'Зелёные и белые полосы.' },
    { id: 'scarf_blue',   cat: 'scarf', name: 'Синий с узором',   rar: 'common', price: 140, desc: 'Синий шарф со снежинками.' },
    { id: 'scarf_candy',  cat: 'scarf', name: 'Леденцовый шарф',  rar: 'rare',   price: 260, desc: 'Красно-белый, как карамельная трость.' },
    { id: 'scarf_bell',   cat: 'scarf', name: 'Бубенчики',        rar: 'rare',   price: 380, desc: 'Ожерелье с золотыми бубенчиками.' },
    { id: 'scarf_gold',   cat: 'scarf', name: 'Золотой бант',     rar: 'epic',   price: 800, desc: 'Сияющий бант для особых случаев.' },
    { id: 'trail_spark',   cat: 'trail', name: 'Золотые искры',    rar: 'common', price: 0,   desc: 'Тёплые золотистые искорки.', color: '#ffd45a' },
    { id: 'trail_snow',    cat: 'trail', name: 'Снежинки',         rar: 'common', price: 120, desc: 'Холодные снежные кристаллы.', color: '#cfeaff' },
    { id: 'trail_heart',   cat: 'trail', name: 'Леденцовые сердечки', rar: 'common', price: 200, desc: 'Розовые сердечки при попадании.', color: '#ff7ab0' },
    { id: 'trail_star',    cat: 'trail', name: 'Звездопад',        rar: 'rare',   price: 320, desc: 'Падающие звёздочки.', color: '#fff29a' },
    { id: 'trail_confetti',cat: 'trail', name: 'Конфетти',         rar: 'rare',   price: 450, desc: 'Разноцветные хлопья.', color: '#7be0ff' },
    { id: 'trail_fire',    cat: 'trail', name: 'Огоньки',          rar: 'epic',   unlock: { type: 'ach', value: 'combo50' }, desc: 'Награда за достижение «Неудержимый».', color: '#ff8a3d' },
    { id: 'frame_wood',  cat: 'frame', name: 'Деревянная',  rar: 'common', price: 0,   desc: 'Лакированное дерево.' },
    { id: 'frame_ginger',cat: 'frame', name: 'Пряничная',   rar: 'common', price: 150, desc: 'Сладкая глазурь на пряниках.' },
    { id: 'frame_ice',   cat: 'frame', name: 'Ледяная',     rar: 'rare',   price: 280, desc: 'Прозрачный голубой лёд.' },
    { id: 'frame_candy', cat: 'frame', name: 'Леденцовая',  rar: 'rare',   price: 420, desc: 'Полосатая карамельная рамка.' },
    { id: 'frame_gold',  cat: 'frame', name: 'Золотая',     rar: 'legend', unlock: { type: 'ach', value: 'score6000' }, desc: 'Награда за достижение «Мастер мандаринов».' },
    { id: 'bg_village',  cat: 'bg', name: 'Вечерняя деревня', rar: 'common', price: 0,   desc: 'Уютная заснеженная деревня.' },
    { id: 'bg_aurora',   cat: 'bg', name: 'Северное сияние',  rar: 'rare',   price: 300, desc: 'Небо переливается зелёными лентами.' },
    { id: 'bg_sunset',   cat: 'bg', name: 'Золотой закат',    rar: 'rare',   price: 350, desc: 'Тёплый закат над сугробами.' },
    { id: 'bg_blizzard', cat: 'bg', name: 'Метель',           rar: 'epic',   price: 450, desc: 'Бело-голубая вьюга.' },
    { id: 'bg_forest',   cat: 'bg', name: 'Волшебный лес',    rar: 'epic',   price: 600, desc: 'Светлячки среди заснеженных елей.' },
    { id: 'decor_none',   cat: 'decor', name: 'Без украшений',    rar: 'common', price: 0,   desc: 'Ничего лишнего.' },
    { id: 'decor_garland',cat: 'decor', name: 'Гирлянда',         rar: 'common', price: 220, desc: 'Мерцающая гирлянда сверху.' },
    { id: 'decor_candy',  cat: 'decor', name: 'Леденцовая кайма', rar: 'rare',   price: 340, desc: 'Карамельная полоса внизу поля.' },
    { id: 'decor_pine',   cat: 'decor', name: 'Еловые лапы',      rar: 'rare',   price: 500, desc: 'Заснеженные лапы в углах.' },
    { id: 'decor_dust',   cat: 'decor', name: 'Звёздная пыль',    rar: 'epic',   price: 650, desc: 'Парящие золотые искорки.' }
  ];
  MC.DEFAULT_EQUIP = { hat: 'hat_santa', scarf: 'scarf_red', trail: 'trail_spark', frame: 'frame_wood', bg: 'bg_village', decor: 'decor_none' };
  MC.cosById = {};
  MC.COSMETICS.forEach(function (c) { MC.cosById[c.id] = c; });
  MC.ACHIEVEMENTS = [
    { id: 'first',    name: 'Первая партия',     desc: 'Сыграй один раунд',                 icon: 'star',   reward: { slices: 20 }, goal: 1,     val: function (p) { return p.stats.rounds; } },
    { id: 'rounds10', name: 'Разогрев',          desc: 'Сыграй 10 раундов',                 icon: 'clock',  reward: { slices: 30 }, goal: 10,    val: function (p) { return p.stats.rounds; } },
    { id: 'rounds50', name: 'Заядлый игрок',     desc: 'Сыграй 50 раундов',                 icon: 'clock',  reward: { slices: 100, boost: { shield: 2 } }, goal: 50, val: function (p) { return p.stats.rounds; } },
    { id: 'record',   name: 'Первый рекорд',     desc: 'Побей свой личный рекорд в Классике', icon: 'crown', reward: { slices: 25 }, goal: 1,    val: function (p) { return p.stats.recordsBroken; } },
    { id: 'combo4',   name: 'Мастер серии',      desc: 'Достигни множителя ×4 (20 попаданий подряд)', icon: 'bolt', reward: { slices: 40 }, goal: 20, val: function (p) { return p.stats.maxCombo; } },
    { id: 'combo50',  name: 'Неудержимый',       desc: 'Собери серию из 50 попаданий подряд', icon: 'bolt',  reward: { slices: 80 }, goal: 50,    val: function (p) { return p.stats.maxCombo; } },
    { id: 'good1000', name: 'Мандариновый король', desc: 'Поймай 1000 полезных предметов',  icon: 'mandarin', reward: { slices: 80, boost: { magnet: 2 } }, goal: 1000, val: function (p) { return p.stats.goodTotal; } },
    { id: 'mand500',  name: 'Любитель цитрусов', desc: 'Поймай 500 мандаринов',             icon: 'mandarin', reward: { slices: 60 }, goal: 500, val: function (p) { return p.stats.mandarins; } },
    { id: 'cane100',  name: 'Сладкоежка',        desc: 'Поймай 100 карамельных тростей',    icon: 'cane',   reward: { slices: 50 }, goal: 100,   val: function (p) { return p.stats.canes; } },
    { id: 'gold10',   name: 'Золотоискатель',    desc: 'Поймай 10 золотых мандаринов',      icon: 'golden', reward: { slices: 60 }, goal: 10,    val: function (p) { return p.stats.golden; } },
    { id: 'score3000',name: 'Три тысячи!',       desc: 'Набери 3000 очков в Классике',       icon: 'trophy', reward: { slices: 50 }, goal: 3000,  val: function (p) { return p.best.classic; } },
    { id: 'score6000',name: 'Мастер мандаринов', desc: 'Набери 6000 очков в Классике',       icon: 'trophy', reward: { slices: 120 }, goal: 6000, val: function (p) { return p.best.classic; } },
    { id: 'survive90',name: 'Стойкий',           desc: 'Продержись 90 секунд в Выживании',  icon: 'heart',  reward: { slices: 60 }, goal: 90,    val: function (p) { return Math.floor(p.best.survivalTime); } },
    { id: 'daily1',   name: 'Вызов принят',      desc: 'Пройди ежедневный вызов',           icon: 'calendar', reward: { slices: 40 }, goal: 1,   val: function (p) { return p.stats.dailyDays; } },
    { id: 'daily7',   name: 'Постоянство',       desc: 'Пройди ежедневный вызов в 7 разных дней', icon: 'calendar', reward: { slices: 120 }, goal: 7, val: function (p) { return p.stats.dailyDays; } },
    { id: 'flawless', name: 'Чистая игра',       desc: 'Пройди Классику без ошибок и набери 1500+', icon: 'check', reward: { slices: 50 }, goal: 1, val: function (p) { return p.stats.flawless; } },
    { id: 'vortex',   name: 'Вихрь!',            desc: 'Запусти «Мандариновый вихрь»',      icon: 'snow',   reward: { slices: 30 }, goal: 1,     val: function (p) { return p.stats.vortex; } },
    { id: 'tactic',   name: 'Тактик',            desc: 'Используй все три бустера',         icon: 'shield', reward: { slices: 40 }, goal: 3,     val: function (p) { var b = p.stats.boostUsed, n = 0; if (b.snow > 0) n++; if (b.magnet > 0) n++; if (b.shield > 0) n++; return n; } },
    { id: 'saved',    name: 'Щит спас!',         desc: 'Заблокируй щитом опасный предмет',  icon: 'shield', reward: { slices: 25 }, goal: 1,     val: function (p) { return p.stats.shieldBlocks; } },
    { id: 'level10',  name: 'Опытный',           desc: 'Достигни 10 уровня',                icon: 'star',   reward: { slices: 70 }, goal: 10,    val: function (p) { return p.level; } },
    { id: 'owned12',  name: 'Модник',            desc: 'Собери 12 предметов коллекции',      icon: 'hat',    reward: { slices: 60 }, goal: 12,    val: function (p) { return p.owned.length; } },
    { id: 'owned24',  name: 'Коллекционер',      desc: 'Собери 24 предмета коллекции',       icon: 'hat',    reward: { slices: 150 }, goal: 24,   val: function (p) { return p.owned.length; } }
  ];
  MC.achById = {};
  MC.ACHIEVEMENTS.forEach(function (a) { MC.achById[a.id] = a; });
  MC.MISSION_TEMPLATES = [
    { id: 'mandarins', icon: 'mandarin', text: 'Собери {n} {w}',                  pl: ['мандарин', 'мандарина', 'мандаринов'], goals: [50, 90, 150], ev: 'mandarins' },
    { id: 'score',     icon: 'star',     text: 'Набери {n} {w} за один раунд',    pl: ['очко', 'очка', 'очков'], goals: [1500, 3000, 4500], ev: 'maxScore', max: true },
    { id: 'rounds',    icon: 'clock',    text: 'Заверши {n} {w}',                 pl: ['раунд', 'раунда', 'раундов'], goals: [2, 3, 5], ev: 'rounds' },
    { id: 'gifts',     icon: 'gift',     text: 'Поймай {n} {w}',                  pl: ['подарок', 'подарка', 'подарков'], goals: [8, 15, 25], ev: 'gifts' },
    { id: 'canes',     icon: 'cane',     text: 'Поймай {n} {w}',                  pl: ['карамельную трость', 'карамельные трости', 'карамельных тростей'], goals: [8, 16, 26], ev: 'canes' },
    { id: 'combo',     icon: 'bolt',     text: 'Собери серию из {n} подряд',      pl: null, goals: [10, 20, 30], ev: 'maxCombo', max: true },
    { id: 'tiers',     icon: 'bolt',     text: 'Достигни множителя ×2: {n} {w}',  pl: ['раз', 'раза', 'раз'], goals: [3, 5, 8], ev: 'tierUps' },
    { id: 'boosters',  icon: 'snow',     text: 'Используй бустеры: {n} {w}',      pl: ['раз', 'раза', 'раз'], goals: [2, 3, 4], ev: 'boosters' },
    { id: 'golden',    icon: 'golden',   text: 'Поймай {n} {w}',                  pl: ['золотой мандарин', 'золотых мандарина', 'золотых мандаринов'], goals: [1, 2, 4], ev: 'golden' },
    { id: 'vortex',    icon: 'snow',     text: 'Запусти «Вихрь»: {n} {w}',        pl: ['раз', 'раза', 'раз'], goals: [1, 2, 3], ev: 'vortex' },
    { id: 'clean',     icon: 'check',    text: 'Заверши раунд без ошибок',        pl: null, goals: [1, 1, 1], ev: 'clean' },
    { id: 'snowflakes',icon: 'snow',     text: 'Поймай {n} {w}',                  pl: ['снежинку', 'снежинки', 'снежинок'], goals: [2, 4, 6], ev: 'snow' }
  ];
  MC.MISSION_REWARDS = [
    { slices: 20, xp: 20 },
    { slices: 35, xp: 30 },
    { slices: 55, xp: 45 }
  ];
  MC.MISSION_ALL_BONUS = { slices: 25, boost: { snow: 1, shield: 1 } };
  MC.LOGIN_REWARDS = [
    { slices: 15 },
    { boost: { snow: 1 } },
    { slices: 30 },
    { boost: { magnet: 1 } },
    { slices: 50 },
    { boost: { shield: 1 } },
    { slices: 100, boost: { snow: 1, magnet: 1, shield: 1 } }
  ];
  MC.SHOP_BOOSTERS = [
    { id: 'snow_1',   boost: 'snow',   qty: 1, price: 40 },
    { id: 'snow_3',   boost: 'snow',   qty: 3, price: 108 },
    { id: 'magnet_1', boost: 'magnet', qty: 1, price: 60 },
    { id: 'magnet_3', boost: 'magnet', qty: 3, price: 162 },
    { id: 'shield_1', boost: 'shield', qty: 1, price: 50 },
    { id: 'shield_3', boost: 'shield', qty: 3, price: 135 }
  ];
  MC.levelReward = function (lvl) {
    var r = { slices: Math.min(60, 10 + 2 * lvl) };
    if (lvl % 5 === 0) r.boost = { snow: 1, magnet: 1, shield: 1 };
    return r;
  };
  MC.HINTS = {
    cracker: 'Осторожно: хлопушка!',
    rotten: 'Осторожно: гнилой мандарин!'
  };
})();
/* 02_platform.js */
(function () {
  'use strict';
  var MC = window.MC;
  function Emitter() { this._h = {}; }
  Emitter.prototype.on = function (e, f) { (this._h[e] = this._h[e] || []).push(f); };
  Emitter.prototype.off = function (e, f) { var a = this._h[e]; if (!a) return; var i = a.indexOf(f); if (i >= 0) a.splice(i, 1); };
  Emitter.prototype.emit = function (e, a, b) {
    var arr = (this._h[e] || []).slice();
    for (var i = 0; i < arr.length; i++) { try { arr[i](a, b); } catch (err) { MC.U.warn('[emit]', e, err); } }
  };
  function isLocalDev() {
    try {
      var loc = window.location, h = loc.hostname || '';
      var top = true;
      try { top = (window.self === window.top); } catch (e) { top = false; }
      var local = loc.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || h === '[::1]' ||
        /\.local$/.test(h) || /^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(h);
      return local && top;
    } catch (e) { return false; }
  }
  function PlatformAdapter() {
    Emitter.call(this);
    this.sdk = null;
    this.mode = 'local';            // 'pikabu' | 'local'
    this._inited = false;
    this._ready = false;
    this.adBusy = false;
    this.lastAdAt = 0;              // время последнего показа любой рекламы (мс, U.now)
    this.lastFullscreenAt = 0;
    this.initError = null;
    this._lsOk = null;
  }
  PlatformAdapter.prototype = Object.create(Emitter.prototype);
  PlatformAdapter.prototype.constructor = PlatformAdapter;
  PlatformAdapter.prototype.initialize = function (opts) {
    var self = this;
    if (this._initPromise) return this._initPromise;
    opts = opts || {};
    var timeoutMs = opts.timeoutMs || 7000;
    var qs = '';
    try { qs = window.location.search || ''; } catch (e) {}
    var forceLocal = /[?&]local=1/.test(qs);
    var forceSdk = /[?&]sdk=1/.test(qs);
    this._initPromise = new Promise(function (resolve) {
      if (forceLocal || (isLocalDev() && !forceSdk)) {
        self.mode = 'local'; self._inited = true;
        MC.U.log('[platform] локальный режим (SDK не используется)');
        resolve(self.mode); return;
      }
      var settled = false;
      function finish(mode, err) {
        if (settled) return; settled = true;
        self.mode = mode; self._inited = true; self.initError = err || null;
        resolve(mode);
      }
      var timer = setTimeout(function () {
        MC.U.warn('[platform] SDK не ответил за ' + timeoutMs + ' мс — локальный режим');
        finish('local', 'timeout');
      }, timeoutMs);
      function tryInit() {
        if (settled) return;
        if (!window.PkbSDK || typeof window.PkbSDK.init !== 'function') {
          if (window.MC_SDK_FAILED) { clearTimeout(timer); finish('local', 'script-failed'); }
          return;
        }
        Promise.resolve().then(function () { return window.PkbSDK.init(); }).then(function (sdk) {
          if (settled) return;           // опоздали — остаёмся в локальном режиме
          clearTimeout(timer);
          self.sdk = sdk;
          self._bindSdkEvents();
          finish('pikabu');
        }).catch(function (err) {
          if (settled) return;
          clearTimeout(timer);
          MC.U.warn('[platform] ошибка PkbSDK.init:', err);
          finish('local', String(err && err.message || err));
        });
      }
      if (window.PkbSDK) tryInit();
      else {
        window.MC_onSdk = tryInit;
        if (window.MC_SDK_LOADED || window.MC_SDK_FAILED) tryInit();
      }
    });
    return this._initPromise;
  };
  PlatformAdapter.prototype._bindSdkEvents = function () {
    var self = this, sdk = this.sdk;
    try {
      sdk.on('storageSaveError', function (reason) { self.emit('storageError', reason); });
      sdk.on('userAuthorized', function (player) { self.emit('authorized', player); });
    } catch (e) { MC.U.warn('[platform] не удалось подписаться на события', e); }
  };
  PlatformAdapter.prototype.gameReady = function () {
    if (this._ready) return; this._ready = true;
    if (this.sdk) { try { this.sdk.gameStarted(); } catch (e) { MC.U.warn('[platform] gameStarted', e); } }
  };
  PlatformAdapter.prototype._ls = function () {
    if (this._lsOk === false) return null;
    try {
      var k = '__mc_test__'; window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k);
      this._lsOk = true; return window.localStorage;
    } catch (e) { this._lsOk = false; return null; }
  };
  PlatformAdapter.prototype.storageGet = function (key) {
    if (this.sdk) {
      try { var v = this.sdk.storage.get(key); return (v === undefined) ? null : v; }
      catch (e) { MC.U.warn('[platform] storage.get', e); return null; }
    }
    var ls = this._ls(); if (!ls) return null;
    try { var s = ls.getItem('mc_' + key); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  };
  PlatformAdapter.prototype.storageSet = function (key, value) {
    if (this.sdk) {
      try { this.sdk.storage.set(key, value); return true; }
      catch (e) { MC.U.warn('[platform] storage.set', e); return false; }
    }
    var ls = this._ls(); if (!ls) return false;
    try { ls.setItem('mc_' + key, JSON.stringify(value)); return true; } catch (e) { return false; }
  };
  PlatformAdapter.prototype.storageFlush = function () {
    var self = this;
    if (this.sdk) {
      return Promise.resolve().then(function () { return self.sdk.storage.flush(); }).then(function (r) {
        if (r && r.success === true) return { success: true };
        return { success: false, reason: (r && r.reason) || 'UNKNOWN' };
      }).catch(function (e) { return { success: false, reason: 'NETWORK_ERROR', error: String(e && e.message || e) }; });
    }
    return Promise.resolve(this._ls() ? { success: true } : { success: false, reason: 'UNKNOWN' });
  };
  PlatformAdapter.prototype.storageSize = function () {
    try {
      var all = this.sdk ? this.sdk.storage.getAll() : { progress: this.storageGet(MC.SAVE_KEY) };
      var s = JSON.stringify(all);
      return (typeof TextEncoder !== 'undefined') ? new TextEncoder().encode(s).byteLength : s.length * 2;
    } catch (e) { return 0; }
  };
  PlatformAdapter.prototype.shadowSet = function (value) {
    var ls = this._ls(); if (!ls) return;
    try { ls.setItem('mc_shadow_' + this.playerId(), JSON.stringify(value)); } catch (e) {}
  };
  PlatformAdapter.prototype.shadowGet = function () {
    var ls = this._ls(); if (!ls) return null;
    try { var s = ls.getItem('mc_shadow_' + this.playerId()); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  };
  PlatformAdapter.prototype.playerId = function () {
    try { if (this.sdk && this.sdk.player && this.sdk.player.id) return String(this.sdk.player.id); } catch (e) {}
    return 'local';
  };
  PlatformAdapter.prototype.getPlayerInfo = function () {
    var p = null;
    try { p = this.sdk && this.sdk.player; } catch (e) {}
    if (!p) return { available: false, isAuthorized: false, name: '', id: 'local' };
    return { available: true, isAuthorized: !!p.isAuthorized, name: p.name || '', id: p.id || '' };
  };
  PlatformAdapter.prototype.canAuth = function () {
    return !!(this.sdk && this.sdk.auth && typeof this.sdk.auth.openAuthDialog === 'function');
  };
  PlatformAdapter.prototype.openAuth = function () {
    var self = this;
    if (!this.canAuth()) return Promise.resolve(false);
    this.emit('overlayStart', 'auth');
    return Promise.resolve().then(function () { return self.sdk.auth.openAuthDialog(); })
      .catch(function (e) { MC.U.warn('[platform] openAuthDialog', e); })
      .then(function () { self.emit('overlayEnd', 'auth'); return !!(self.sdk.player && self.sdk.player.isAuthorized); });
  };
  PlatformAdapter.prototype._adApi = function (kind) {
    try { return (this.sdk && this.sdk.ads && this.sdk.ads[kind]) || null; } catch (e) { return null; }
  };
  PlatformAdapter.prototype.adSupported = function (kind) {
    var api = this._adApi(kind); return !!(api && api.isSupported === true);
  };
  PlatformAdapter.prototype.adCanShow = function (kind) {
    var api = this._adApi(kind);
    if (!api || api.isSupported !== true || this.adBusy) return Promise.resolve(false);
    return Promise.resolve().then(function () { return api.canShow(); }).then(function (v) { return v === true; })
      .catch(function () { return false; });
  };
  PlatformAdapter.prototype._showAd = function (kind) {
    var self = this;
    var api = this._adApi(kind);
    if (!api || api.isSupported !== true) return Promise.resolve({ status: 'unavailable', reason: 'NOT_SUPPORTED' });
    if (this.adBusy) return Promise.resolve({ status: 'unavailable', reason: 'IN_PROGRESS' });
    this.adBusy = true;
    return this.adCanShowRaw(api).then(function (can) {
      if (!can) { self.adBusy = false; return { status: 'unavailable', reason: 'CANNOT_SHOW' }; }
      self.emit('adstart', kind);       // игра и звук ставятся на паузу
      return Promise.resolve().then(function () { return api.show(); }).then(function (res) {
        var out;
        if (res && res.rendered === true) {
          self.lastAdAt = MC.U.now();
          if (kind === 'fullscreen') self.lastFullscreenAt = self.lastAdAt;
          out = (kind === 'rewarded') ? { status: res.reward === true ? 'rewarded' : 'closed' } : { status: 'shown' };
        } else {
          out = { status: 'unavailable', reason: (res && res.reason) || 'UNKNOWN' };
        }
        return out;
      }).catch(function (e) {
        MC.U.warn('[platform] ad.show', e);
        return { status: 'error', reason: String(e && e.message || e) };
      }).then(function (out) {
        self.adBusy = false;
        self.emit('adend', kind, out);  // возобновление — всегда, даже при ошибке
        return out;
      });
    }).catch(function (e) {
      self.adBusy = false;
      return { status: 'error', reason: String(e && e.message || e) };
    });
  };
  PlatformAdapter.prototype.adCanShowRaw = function (api) {
    return Promise.resolve().then(function () { return api.canShow(); }).then(function (v) { return v === true; }).catch(function () { return false; });
  };
  PlatformAdapter.prototype.showRewardedAd = function () { return this._showAd('rewarded'); };
  PlatformAdapter.prototype.showFullscreenAd = function () { return this._showAd('fullscreen'); };
  PlatformAdapter.prototype.fullscreenAllowed = function (sessionRounds) {
    var p = MC.CFG.adPolicy;
    if (!this.adSupported('fullscreen') || this.adBusy) return false;
    if (sessionRounds <= p.freeRounds) return false;
    var now = MC.U.now();
    if (this.lastAdAt && now - this.lastAdAt < p.cooldownMs) return false;
    return true;
  };
  MC.PlatformAdapter = PlatformAdapter;
  MC.Emitter = Emitter;
})();
/* 03_store.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U;
  var Store = MC.Store = {
    profile: null,
    platform: null,
    conflict: false,          // REVISION_CONFLICT — дальнейшие сохранения невозможны до перезагрузки
    quota: false,
    lastSaveOk: null,         // время последнего подтверждённого сохранения (Date.now)
    status: 'idle',           // idle | pending | ok | retry | conflict | error
    lastReason: null,
    _flushTimer: null,
    _flushing: false,
    _flushQueued: false,
    _lastFlushAt: 0,
    _retries: 0,
    onConflict: null,         // callback UI
    onToast: null
  };
  var MIN_FLUSH_GAP = 3200;   // лимит платформы: 100 запросов / 5 мин → держим интервал ≥ 3 с
  function defaults() {
    var now = Date.now();
    var boosters = U.deepClone(MC.CFG.startBoosters);
    return {
      v: MC.SAVE_SCHEMA,
      createdAt: now, updatedAt: now,
      slices: MC.CFG.startSlices,
      xp: 0, level: 1,
      best: { classic: 0, survival: 0, daily: 0, survivalTime: 0 },
      owned: ['hat_santa', 'scarf_red', 'trail_spark', 'frame_wood', 'bg_village', 'decor_none'],
      equip: U.deepClone(MC.DEFAULT_EQUIP),
      boosters: boosters,
      carry: { snow: 1, magnet: 1, shield: 1 },
      ach: [],
      daily: { key: '', missions: [], bonusClaimed: false },
      login: { lastClaim: '', day: 0, total: 0 },
      challenge: { key: '', best: 0, done: false },
      settings: { music: true, sfx: true, vibrate: true, mode: 'classic' },
      flags: { tutorial: false, hintCracker: 0, hintRotten: 0, survivalSeen: false },
      stats: {
        rounds: 0, classicRounds: 0, survivalRounds: 0, dailyRounds: 0,
        mandarins: 0, canes: 0, gifts: 0, golden: 0, snow: 0, goodTotal: 0,
        totalScore: 0, maxCombo: 0, vortex: 0, shieldBlocks: 0, errors: 0,
        boostUsed: { snow: 0, magnet: 0, shield: 0 },
        recordsBroken: 0, flawless: 0, dailyDays: 0, playSeconds: 0
      }
    };
  }
  Store.defaults = defaults;
  function num(v, d, lo, hi) {
    v = +v; if (!isFinite(v)) return d;
    if (lo !== undefined && v < lo) v = lo;
    if (hi !== undefined && v > hi) v = hi;
    return v;
  }
  function int(v, d, lo, hi) { return Math.floor(num(v, d, lo, hi)); }
  function str(v, d) { return (typeof v === 'string') ? v : d; }
  Store.sanitize = function (raw) {
    var d = defaults();
    if (!U.isObj(raw)) return d;
    var p = d, i;
    p.createdAt = num(raw.createdAt, d.createdAt, 0);
    p.updatedAt = num(raw.updatedAt, d.updatedAt, 0);
    p.slices = int(raw.slices, d.slices, 0, 99999999);
    p.level = int(raw.level, 1, 1, MC.CFG.maxLevel);
    p.xp = int(raw.xp, 0, 0, 100000);
    if (p.level >= MC.CFG.maxLevel) p.xp = 0;
    if (U.isObj(raw.best)) {
      p.best.classic = int(raw.best.classic, 0, 0, 99999999);
      p.best.survival = int(raw.best.survival, 0, 0, 99999999);
      p.best.daily = int(raw.best.daily, 0, 0, 99999999);
      p.best.survivalTime = num(raw.best.survivalTime, 0, 0, 1e6);
    }
    var known = {}; MC.COSMETICS.forEach(function (c) { known[c.id] = c; });
    if (Array.isArray(raw.owned)) {
      var seen = {};
      raw.owned.forEach(function (id) { if (known[id] && !seen[id]) { seen[id] = 1; if (p.owned.indexOf(id) < 0) p.owned.push(id); } });
    }
    if (U.isObj(raw.equip)) {
      MC.CATS.forEach(function (c) {
        var id = raw.equip[c.id];
        if (known[id] && known[id].cat === c.id && p.owned.indexOf(id) >= 0) p.equip[c.id] = id;
      });
    }
    if (U.isObj(raw.boosters)) MC.CFG.boosterOrder.forEach(function (k) { p.boosters[k] = int(raw.boosters[k], p.boosters[k], 0, 999); });
    if (U.isObj(raw.carry)) MC.CFG.boosterOrder.forEach(function (k) { p.carry[k] = int(raw.carry[k], 0, 0, MC.CFG.maxCarry); });
    if (Array.isArray(raw.ach)) raw.ach.forEach(function (id) { if (MC.achById[id] && p.ach.indexOf(id) < 0) p.ach.push(id); });
    if (U.isObj(raw.daily)) {
      p.daily.key = str(raw.daily.key, '');
      p.daily.bonusClaimed = !!raw.daily.bonusClaimed;
      if (Array.isArray(raw.daily.missions)) {
        raw.daily.missions.slice(0, 3).forEach(function (m) {
          if (!U.isObj(m)) return;
          var tpl = null; for (i = 0; i < MC.MISSION_TEMPLATES.length; i++) if (MC.MISSION_TEMPLATES[i].id === m.id) tpl = MC.MISSION_TEMPLATES[i];
          if (!tpl) return;
          p.daily.missions.push({ id: m.id, tier: int(m.tier, 0, 0, 2), goal: int(m.goal, tpl.goals[0], 1, 1e7), prog: int(m.prog, 0, 0, 1e7), claimed: !!m.claimed });
        });
      }
    }
    if (U.isObj(raw.login)) {
      p.login.lastClaim = str(raw.login.lastClaim, '');
      p.login.day = int(raw.login.day, 0, 0, 6);
      p.login.total = int(raw.login.total, 0, 0, 100000);
    }
    if (U.isObj(raw.challenge)) {
      p.challenge.key = str(raw.challenge.key, '');
      p.challenge.best = int(raw.challenge.best, 0, 0, 99999999);
      p.challenge.done = !!raw.challenge.done;
    }
    if (U.isObj(raw.settings)) {
      p.settings.music = raw.settings.music !== false;
      p.settings.sfx = raw.settings.sfx !== false;
      p.settings.vibrate = raw.settings.vibrate !== false;
      p.settings.mode = (raw.settings.mode === 'survival' || raw.settings.mode === 'daily') ? raw.settings.mode : 'classic';
    }
    if (U.isObj(raw.flags)) {
      p.flags.tutorial = !!raw.flags.tutorial;
      p.flags.hintCracker = int(raw.flags.hintCracker, 0, 0, 99);
      p.flags.hintRotten = int(raw.flags.hintRotten, 0, 0, 99);
      p.flags.survivalSeen = !!raw.flags.survivalSeen;
    }
    if (U.isObj(raw.stats)) {
      Object.keys(p.stats).forEach(function (k) {
        if (k === 'boostUsed') {
          if (U.isObj(raw.stats.boostUsed)) ['snow', 'magnet', 'shield'].forEach(function (b) { p.stats.boostUsed[b] = int(raw.stats.boostUsed[b], 0, 0, 1e7); });
        } else p.stats[k] = num(raw.stats[k], 0, 0, 1e12);
      });
    }
    return p;
  };
  Store.init = function (platform) {
    Store.platform = platform;
    var raw = null;
    try { raw = platform.storageGet(MC.SAVE_KEY); } catch (e) { raw = null; }
    if (!raw && platform.mode === 'pikabu') {
      var sh = platform.shadowGet();
      if (sh) { raw = sh; U.warn('[store] облако пусто — взята локальная резервная копия'); }
    }
    Store.profile = Store.sanitize(raw);
    Store.profile.v = MC.SAVE_SCHEMA;
    platform.on('storageError', Store._onSaveError);
    return Store.profile;
  };
  Store.touch = function () {
    var p = Store.profile; if (!p || Store.conflict) return false;
    p.updatedAt = Date.now();
    var ok = Store.platform.storageSet(MC.SAVE_KEY, p);
    if (Store.platform.mode === 'pikabu') Store.platform.shadowSet(p);
    Store.status = ok ? 'pending' : 'error';
    return ok;
  };
  Store.save = function (flush) {
    var ok = Store.touch();
    if (!flush || Store.conflict) return Promise.resolve(ok);
    return Store.flush();
  };
  Store.flush = function () {
    if (Store.conflict) return Promise.resolve(false);
    var now = U.now();
    if (Store._flushing) { Store._flushQueued = true; return Promise.resolve(true); }
    var wait = Store._lastFlushAt ? MIN_FLUSH_GAP - (now - Store._lastFlushAt) : 0;
    if (wait > 0) {
      if (!Store._flushTimer) Store._flushTimer = setTimeout(function () { Store._flushTimer = null; Store.flush(); }, wait + 20);
      return Promise.resolve(true);
    }
    Store._flushing = true; Store._lastFlushAt = now;
    return Store.platform.storageFlush().then(function (r) {
      Store._flushing = false;
      if (r.success) {
        Store.status = 'ok'; Store.lastSaveOk = Date.now(); Store._retries = 0; Store.lastReason = null;
        if (Store._flushQueued) { Store._flushQueued = false; Store.flush(); }
        return true;
      }
      Store._handleFail(r.reason);
      return false;
    });
  };
  Store._handleFail = function (reason) {
    Store.lastReason = reason;
    if (reason === 'REVISION_CONFLICT') { Store._conflict(); return; }
    if (reason === 'QUOTA_EXCEEDED') { Store.quota = true; Store.status = 'error'; if (Store.onToast) Store.onToast('Хранилище переполнено — прогресс может не сохраниться в облаке'); return; }
    Store.status = 'retry';
    if (Store._retries < 4) {
      var delay = [6000, 15000, 40000, 90000][Store._retries++];
      if (!Store._flushTimer) Store._flushTimer = setTimeout(function () { Store._flushTimer = null; Store.flush(); }, delay);
    } else { Store.status = 'error'; }
  };
  Store._onSaveError = function (reason) {
    if (reason === 'REVISION_CONFLICT') Store._conflict();
    else Store._handleFail(reason);
  };
  Store._conflict = function () {
    if (Store.conflict) return;
    Store.conflict = true; Store.status = 'conflict';
    if (Store._flushTimer) { clearTimeout(Store._flushTimer); Store._flushTimer = null; }
    if (Store.onConflict) Store.onConflict();
  };
  Store.statusText = function () {
    if (Store.platform && Store.platform.mode !== 'pikabu') return 'Локальное сохранение (вне Пикабу)';
    switch (Store.status) {
      case 'ok': return 'Облако Пикабу: сохранено';
      case 'pending': return 'Облако Пикабу: отправка…';
      case 'retry': return 'Нет связи — повторим позже';
      case 'conflict': return 'Конфликт сохранений — перезагрузите игру';
      case 'error': return 'Ошибка сохранения';
      default: return 'Облако Пикабу: подключено';
    }
  };
  Store.reset = function () {
    Store.profile = defaults();
    Store.conflict = false;
    Store.touch();
    return Store.flush();
  };
})();
/* 04_meta.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, CFG = MC.CFG;
  var Meta = MC.Meta = {
    sessionRounds: 0,         // завершённых раундов в этой сессии (для политики рекламы)
    onEvent: null             // (name, data) → UI-уведомления
  };
  function P() { return MC.Store.profile; }
  function emit(n, d) { if (Meta.onEvent) { try { Meta.onEvent(n, d); } catch (e) { U.warn(e); } } }
  Meta.today = function () {
    var p = P(), key = U.dateKey();
    var last = '';
    [p.daily.key, p.login.lastClaim, p.challenge.key].forEach(function (k) { if (k && k > last) last = k; });
    return (last && key < last) ? last : key;
  };
  Meta.addSlices = function (n) { var p = P(); p.slices = Math.max(0, Math.min(99999999, p.slices + Math.round(n))); };
  Meta.grant = function (r) {
    var p = P();
    if (!r) return;
    if (r.slices) Meta.addSlices(r.slices);
    if (r.boost) Object.keys(r.boost).forEach(function (k) { p.boosters[k] = Math.min(999, (p.boosters[k] || 0) + r.boost[k]); });
  };
  Meta.rewardText = function (r) {
    var parts = [];
    if (r.slices) parts.push('+' + U.fmt(r.slices) + ' ' + U.plural(r.slices, ['долька', 'дольки', 'долек']));
    if (r.boost) Object.keys(r.boost).forEach(function (k) { parts.push('+' + r.boost[k] + ' ' + MC.CFG.boosters[k].label); });
    return parts.join(', ');
  };
  Meta.addXp = function (amount) {
    var p = P(), ups = [];
    if (p.level >= CFG.maxLevel) return ups;
    p.xp += Math.max(0, Math.round(amount));
    while (p.level < CFG.maxLevel && p.xp >= MC.xpForLevel(p.level)) {
      p.xp -= MC.xpForLevel(p.level);
      p.level++;
      var rw = MC.levelReward(p.level);
      Meta.grant(rw);
      ups.push({ level: p.level, reward: rw });
    }
    if (p.level >= CFG.maxLevel) p.xp = 0;
    return ups;
  };
  Meta.survivalUnlocked = function () {
    var p = P(), u = CFG.unlock;
    return p.level >= u.survivalLevel || p.stats.rounds >= u.survivalRounds;
  };
  Meta.modeUnlocked = function (id) { return id !== 'survival' || Meta.survivalUnlocked(); };
  Meta.survivalHint = function () {
    var p = P(), u = CFG.unlock;
    var left = Math.max(0, u.survivalRounds - p.stats.rounds);
    return 'Откроется на ' + u.survivalLevel + ' уровне или после ' + u.survivalRounds + ' партий (осталось партий: ' + left + ')';
  };
  function missionText(tpl, n) {
    var t = tpl.text.replace('{n}', U.fmt(n));
    if (tpl.pl) t = t.replace('{w}', U.plural(n, tpl.pl));
    return t;
  }
  Meta.missionText = function (m) {
    var tpl = null; MC.MISSION_TEMPLATES.forEach(function (t) { if (t.id === m.id) tpl = t; });
    return tpl ? missionText(tpl, m.goal) : m.id;
  };
  Meta.missionIcon = function (m) {
    var icon = 'star'; MC.MISSION_TEMPLATES.forEach(function (t) { if (t.id === m.id) icon = t.icon; });
    return icon;
  };
  Meta.generateMissions = function (key) {
    var rng = U.mulberry32(U.hashStr(key + '|missions'));
    var pool = MC.MISSION_TEMPLATES.slice(), out = [];
    for (var tier = 0; tier < 3; tier++) {
      var idx = Math.floor(rng() * pool.length), tpl = pool.splice(idx, 1)[0];
      out.push({ id: tpl.id, tier: tier, goal: tpl.goals[tier], prog: 0, claimed: false });
    }
    return out;
  };
  Meta.ensureDaily = function () {
    var p = P(), key = Meta.today();
    if (p.daily.key === key && p.daily.missions.length === 3) return false;
    p.daily.key = key;
    p.daily.missions = Meta.generateMissions(key);
    p.daily.bonusClaimed = false;
    return true;
  };
  Meta.missionDone = function (m) { return m.prog >= m.goal; };
  Meta.claimableMissions = function () {
    var p = P(), n = 0;
    p.daily.missions.forEach(function (m) { if (Meta.missionDone(m) && !m.claimed) n++; });
    if (Meta.dailyBonusReady()) n++;
    if (Meta.loginAvailable()) n++;
    return n;
  };
  Meta.claimMission = function (i) {
    var p = P(), m = p.daily.missions[i];
    if (!m || m.claimed || !Meta.missionDone(m)) return null;
    m.claimed = true;                       // флаг ставим до выдачи — повторно награда не выдаётся
    var rw = MC.MISSION_REWARDS[m.tier];
    Meta.grant({ slices: rw.slices });
    var ups = Meta.addXp(rw.xp);
    var res = { reward: rw, levelUps: ups, newAch: Meta.checkAchievements() };
    MC.Store.save(true);
    return res;
  };
  Meta.dailyBonusReady = function () {
    var p = P();
    return !p.daily.bonusClaimed && p.daily.missions.length === 3 && p.daily.missions.every(function (m) { return m.claimed; });
  };
  Meta.claimDailyBonus = function () {
    var p = P();
    if (!Meta.dailyBonusReady()) return null;
    p.daily.bonusClaimed = true;
    Meta.grant(MC.MISSION_ALL_BONUS);
    MC.Store.save(true);
    return MC.MISSION_ALL_BONUS;
  };
  Meta.loginAvailable = function () { var p = P(); return p.login.lastClaim !== Meta.today(); };
  Meta.claimLogin = function () {
    var p = P();
    if (!Meta.loginAvailable()) return null;
    var day = p.login.day, rw = MC.LOGIN_REWARDS[day];
    p.login.lastClaim = Meta.today();
    p.login.day = (day + 1) % MC.LOGIN_REWARDS.length;
    p.login.total++;
    Meta.grant(rw);
    MC.Store.save(true);
    return { day: day, reward: rw };
  };
  Meta.challengeInfo = function () {
    var p = P(), key = Meta.today();
    var dn = U.dayNumber(key);
    var mod = MC.DAILY_MODS[dn % MC.DAILY_MODS.length];
    if (p.challenge.key !== key) { p.challenge.key = key; p.challenge.best = 0; p.challenge.done = false; }
    return { key: key, seed: U.hashStr('mandarin-chaos|' + key), mod: mod, done: p.challenge.done, best: p.challenge.best };
  };
  Meta.achProgress = function (a) { var v = a.val(P()); return [Math.min(v, a.goal), a.goal]; };
  Meta.checkAchievements = function () {
    var p = P(), fresh = [], changed = true, guard = 0;
    while (changed && guard++ < 5) {
      changed = false;
      MC.ACHIEVEMENTS.forEach(function (a) {
        if (p.ach.indexOf(a.id) >= 0) return;
        if (a.val(p) >= a.goal) {
          p.ach.push(a.id);                   // сначала фиксируем — награда выдаётся один раз
          Meta.grant(a.reward);
          fresh.push(a); changed = true;
        }
      });
      if (Meta.checkUnlocks().length) changed = true;   // новые предметы могут влиять на «Модник»/«Коллекционер»
    }
    fresh.forEach(function (a) { emit('achievement', a); });
    return fresh;
  };
  Meta.checkUnlocks = function () {
    var p = P(), got = [];
    MC.COSMETICS.forEach(function (c) {
      if (!c.unlock || p.owned.indexOf(c.id) >= 0) return;
      var ok = (c.unlock.type === 'level') ? p.level >= c.unlock.value : (c.unlock.type === 'ach' ? p.ach.indexOf(c.unlock.value) >= 0 : false);
      if (ok) { p.owned.push(c.id); got.push(c); emit('unlock', c); }
    });
    return got;
  };
  Meta.owns = function (id) { return P().owned.indexOf(id) >= 0; };
  Meta.canBuy = function (c) { return c.price > 0 && !Meta.owns(c.id) && P().slices >= c.price; };
  Meta.buyCosmetic = function (id) {
    var p = P(), c = MC.cosById[id];
    if (!c || !(c.price > 0)) return { ok: false, reason: 'invalid' };
    if (Meta.owns(id)) return { ok: false, reason: 'owned' };
    if (p.slices < c.price) return { ok: false, reason: 'funds', lack: c.price - p.slices };
    p.slices -= c.price;
    p.owned.push(id);
    p.equip[c.cat] = id;
    var newAch = Meta.checkAchievements();
    MC.Store.save(true);
    return { ok: true, item: c, newAch: newAch };
  };
  Meta.buyBooster = function (id) {
    var p = P(), it = null;
    MC.SHOP_BOOSTERS.forEach(function (b) { if (b.id === id) it = b; });
    if (!it) return { ok: false, reason: 'invalid' };
    if (p.boosters[it.boost] >= 999) return { ok: false, reason: 'max' };
    if (p.slices < it.price) return { ok: false, reason: 'funds', lack: it.price - p.slices };
    p.slices -= it.price;
    p.boosters[it.boost] += it.qty;
    MC.Store.save(true);
    return { ok: true, item: it };
  };
  Meta.equip = function (id) {
    var p = P(), c = MC.cosById[id];
    if (!c || !Meta.owns(id)) return false;
    p.equip[c.cat] = id;
    MC.Store.save(false);
    return true;
  };
  Meta.setCarry = function (k, n) {
    var p = P();
    p.carry[k] = U.clamp(n, 0, Math.min(CFG.maxCarry, p.boosters[k]));
  };
  Meta.carryNow = function () {
    var p = P(), out = {};
    CFG.boosterOrder.forEach(function (k) { out[k] = Math.min(p.carry[k], p.boosters[k], CFG.maxCarry); });
    return out;
  };
  Meta.settleRound = function (round) {
    var p = P(), s = round.summary();
    if (round.settled) return round.settleResult;
    round.settled = true;
    Meta.ensureDaily();
    var st = p.stats, mode = round.mode;
    var wasSurvival = Meta.survivalUnlocked();
    var out = {
      mode: mode, score: s.score, time: s.time, counts: s.counts, maxCombo: s.maxCombo, errors: s.errors,
      reason: s.reason, newRecord: false, prevBest: 0, lines: [], slices: 0, xp: 0,
      levelUps: [], missions: [], newAch: [], newCosmetics: [], unlockedModes: [], dailyFirst: false, levelBefore: p.level, xpBefore: p.xp,
      flawless: false
    };
    st.rounds++; st.totalScore += s.score; st.errors += s.errors;
    st.playSeconds += s.time;
    if (mode === 'classic') st.classicRounds++; else if (mode === 'survival') st.survivalRounds++; else st.dailyRounds++;
    st.mandarins += s.counts.mandarin + s.counts.golden;
    st.canes += s.counts.cane; st.gifts += s.counts.gift; st.golden += s.counts.golden; st.snow += s.counts.snow;
    st.goodTotal += s.goodTotal;
    st.maxCombo = Math.max(st.maxCombo, s.maxCombo);
    st.vortex += s.vortexCount; st.shieldBlocks += s.shieldBlocks;
    ['snow', 'magnet', 'shield'].forEach(function (k) { st.boostUsed[k] += s.boostUsed[k]; });
    var finishedNaturally = s.reason === 'time';
    if (mode === 'classic') {
      out.prevBest = p.best.classic;
      if (s.score > p.best.classic) { out.newRecord = s.score > 0; if (p.best.classic > 0) st.recordsBroken++; p.best.classic = s.score; }
    } else if (mode === 'survival') {
      out.prevBest = p.best.survival;
      if (s.score > p.best.survival) { out.newRecord = s.score > 0; p.best.survival = s.score; }
      if (s.time > p.best.survivalTime) p.best.survivalTime = s.time;
    } else {
      var ch = Meta.challengeInfo();
      out.prevBest = p.challenge.best;
      if (s.score > p.challenge.best) { out.newRecord = s.score > 0 && p.challenge.best > 0; p.challenge.best = s.score; }
      if (s.score > p.best.daily) p.best.daily = s.score;
      if (!p.challenge.done && finishedNaturally) {
        p.challenge.done = true; out.dailyFirst = true; st.dailyDays++;
      }
    }
    out.flawless = (mode !== 'survival') && finishedNaturally && s.errors === 0;
    if (out.flawless && mode === 'classic' && s.score >= 1500) st.flawless++;
    var R = CFG.reward, slices = 0;
    function line(label, v) { if (v > 0) { out.lines.push({ label: label, v: v }); slices += v; } }
    if (mode === 'survival') {
      line('За раунд', R.base);
      line('За очки (' + U.fmt(s.score) + ' ÷ ' + R.survivalPerScore + ')', Math.floor(s.score / R.survivalPerScore));
      line('За время (каждые 30 с)', Math.floor(s.time / 30) * R.survivalPer30s);
    } else {
      line('За раунд', R.base);
      line('За очки (' + U.fmt(s.score) + ' ÷ ' + R.perScore + ')', Math.floor(s.score / R.perScore));
    }
    if (out.newRecord && out.prevBest > 0) line('Новый рекорд', R.record);
    if (out.flawless) line('Без ошибок', R.flawless);
    if (out.dailyFirst) line('Ежедневный вызов', R.dailyFirst);
    out.slices = slices; Meta.addSlices(slices);
    var xp = R.xpBase + Math.floor(s.score / R.xpPerScore);
    if (out.newRecord && out.prevBest > 0) xp += R.xpRecord;
    if (out.dailyFirst) xp += R.dailyXp;
    out.xp = xp;
    out.levelUps = Meta.addXp(xp);
    out.levelAfter = p.level; out.xpAfter = p.xp;
    var ev = {
      mandarins: s.counts.mandarin + s.counts.golden, maxScore: s.score, rounds: 1, gifts: s.counts.gift, canes: s.counts.cane,
      maxCombo: s.maxCombo, tierUps: s.tierUps, boosters: s.boostUsed.snow + s.boostUsed.magnet + s.boostUsed.shield,
      golden: s.counts.golden, vortex: s.vortexCount, clean: (finishedNaturally && s.errors === 0 && mode !== 'survival') ? 1 : 0, snow: s.counts.snow
    };
    p.daily.missions.forEach(function (m, idx) {
      if (m.claimed) return;
      var tpl = null; MC.MISSION_TEMPLATES.forEach(function (t) { if (t.id === m.id) tpl = t; });
      if (!tpl) return;
      var before = m.prog, v = ev[tpl.ev] || 0;
      if (tpl.max) m.prog = Math.min(m.goal, Math.max(m.prog, v)); else m.prog = Math.min(m.goal, m.prog + v);
      if (m.prog !== before) out.missions.push({ idx: idx, text: Meta.missionText(m), before: before, after: m.prog, goal: m.goal, done: m.prog >= m.goal, icon: Meta.missionIcon(m) });
    });
    var ownedBefore = p.owned.slice();
    out.newAch = Meta.checkAchievements();
    out.newCosmetics = p.owned.filter(function (id) { return ownedBefore.indexOf(id) < 0; }).map(function (id) { return MC.cosById[id]; });
    if (!wasSurvival && Meta.survivalUnlocked()) out.unlockedModes.push('survival');
    if (finishedNaturally || s.reason === 'lives') Meta.sessionRounds++;
    MC.Store.save(true);
    round.settleResult = out;
    return out;
  };
  Meta.hintNeeded = function (type) {
    var p = P(); var f = (type === 'cracker') ? p.flags.hintCracker : p.flags.hintRotten;
    return f < 2;
  };
  Meta.hintShown = function (type) {
    var p = P(); if (type === 'cracker') p.flags.hintCracker++; else p.flags.hintRotten++;
  };
})();
/* 05_audio.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U;
  var A = MC.Audio = {
    ctx: null, unlocked: false, musicOn: true, sfxOn: true,
    holds: {},                   // причины приостановки: hidden | ad | platform  (suspend) ; pause (приглушить)
    _musicMode: null, _timer: null, _step: 0, _nextT: 0, _intensity: 0, _lastPlay: {}, _noise: null
  };
  var AC = window.AudioContext || window.webkitAudioContext;
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  A.unlock = function () {
    if (!AC) return;
    if (!A.ctx) {
      try {
        var ctx = A.ctx = new AC();
        var comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14; comp.knee.value = 20; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
        comp.connect(ctx.destination);
        A.sfxBus = ctx.createGain(); A.sfxBus.gain.value = A.sfxOn ? 0.85 : 0; A.sfxBus.connect(comp);
        A.musicBus = ctx.createGain(); A.musicBus.gain.value = A.musicOn ? 0.5 : 0; A.musicBus.connect(comp);
        var len = ctx.sampleRate, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        A._noise = buf;
        var s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
      } catch (e) { U.warn('[audio] не удалось создать AudioContext', e); A.ctx = null; return; }
    }
    A.unlocked = true;
    A._apply();
    if (A._musicMode && !A._timer) A._startTimer();
  };
  A.tryResume = function () { if (A.ctx && A.unlocked && !A._suspended()) { try { if (A.ctx.state !== 'running') A.ctx.resume(); } catch (e) {} } };
  A._suspended = function () { return !!(A.holds.hidden || A.holds.ad || A.holds.platform); };
  A._apply = function () {
    if (!A.ctx) return;
    try {
      if (A._suspended()) { if (A.ctx.state === 'running') A.ctx.suspend(); }
      else if (A.ctx.state !== 'running') A.ctx.resume();
      var t = A.ctx.currentTime;
      A.sfxBus.gain.setTargetAtTime(A.sfxOn ? 0.85 : 0, t, 0.03);
      var duck = A.holds.pause ? 0.28 : 1;
      A.musicBus.gain.setTargetAtTime(A.musicOn ? 0.5 * duck : 0, t, 0.08);
    } catch (e) { U.warn('[audio] apply', e); }
  };
  A.hold = function (reason, on) { if (on) A.holds[reason] = true; else delete A.holds[reason]; A._apply(); };
  A.setMusic = function (on) { A.musicOn = !!on; A._apply(); };
  A.setSfx = function (on) { A.sfxOn = !!on; A._apply(); };
  function env(g, t, a, d, vol, sustain) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * (sustain || 0.0001)), t + a + d);
  }
  function tone(type, f0, f1, t, dur, vol, bus, attack) {
    var c = A.ctx; if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, attack || 0.005, dur, vol, 0.0001);
    o.connect(g); g.connect(bus || A.sfxBus);
    o.start(t); o.stop(t + dur + (attack || 0.005) + 0.05);
  }
  function noise(t, dur, vol, ftype, f0, f1, q, bus) {
    var c = A.ctx; if (!c || !A._noise) return;
    var s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    s.buffer = A._noise; s.loop = true;
    f.type = ftype || 'lowpass'; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    f.Q.value = q || 0.8;
    env(g, t, 0.004, dur, vol, 0.0001);
    s.connect(f); f.connect(g); g.connect(bus || A.sfxBus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  function bell(m, t, vol, dur, bus) {
    var f = mtof(m);
    tone('sine', f, 0, t, dur || 0.5, vol, bus);
    tone('sine', f * 2.01, 0, t, (dur || 0.5) * 0.5, vol * 0.35, bus);
    tone('triangle', f * 3.99, 0, t, (dur || 0.5) * 0.25, vol * 0.12, bus);
  }
  var SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  A.sfx = function (name, o) {
    if (!A.ctx || !A.unlocked || !A.sfxOn || A._suspended() || A.holds.pause && name !== 'click') return;
    var c = A.ctx, t = c.currentTime + 0.005; o = o || {};
    var now = U.now(), gap = (name === 'hit' || name === 'hitCane') ? 22 : 40;
    if (A._lastPlay[name] && now - A._lastPlay[name] < gap) return;
    A._lastPlay[name] = now;
    try { SFX[name] && SFX[name](t, o); } catch (e) { U.warn('[sfx]', name, e); }
  };
  var SFX = {
    click: function (t) { tone('triangle', 900, 620, t, 0.05, 0.22); },
    back: function (t) { tone('triangle', 620, 420, t, 0.07, 0.22); },
    hit: function (t, o) {
      var s = U.clamp(o.step || 0, 0, 10), m = 72 + SCALE[s];
      tone('sine', mtof(m), mtof(m + 12), t, 0.16, 0.5);
      tone('triangle', mtof(m + 12), 0, t, 0.1, 0.18);
      noise(t, 0.04, 0.12, 'highpass', 4000, 2000, 0.8);
    },
    hitCane: function (t, o) {
      var s = U.clamp(o.step || 0, 0, 10), m = 76 + SCALE[s];
      tone('triangle', mtof(m), mtof(m + 7), t, 0.14, 0.45);
      tone('sine', mtof(m + 12), 0, t + 0.04, 0.14, 0.2);
    },
    hitGift: function (t, o) {
      var s = U.clamp(o.step || 0, 0, 10), m = 64 + SCALE[s];
      bell(m, t, 0.34, 0.35); bell(m + 7, t + 0.07, 0.3, 0.4);
    },
    hitGolden: function (t) {
      [72, 76, 79, 84, 88].forEach(function (m, i) { bell(m, t + i * 0.055, 0.3, 0.5); });
      noise(t, 0.3, 0.1, 'highpass', 6000, 9000, 1);
    },
    hitSnow: function (t) {
      [88, 91, 95, 100].forEach(function (m, i) { tone('sine', mtof(m), 0, t + i * 0.05, 0.25, 0.22); });
    },
    combo: function (t, o) {
      var b = 64 + (o.tier || 1) * 3;
      [0, 4, 7, 12].forEach(function (d, i) { tone('triangle', mtof(b + d), 0, t + i * 0.06, 0.2, 0.34); });
      tone('sine', mtof(b + 24), 0, t + 0.2, 0.3, 0.15);
    },
    hazard: function (t) {
      tone('sine', 180, 40, t, 0.35, 0.9);
      tone('sawtooth', 130, 50, t, 0.25, 0.28);
      noise(t, 0.28, 0.5, 'lowpass', 1800, 160, 0.7);
    },
    shield: function (t) {
      tone('sine', mtof(88), 0, t, 0.5, 0.35); tone('sine', mtof(95), 0, t + 0.06, 0.5, 0.25);
      noise(t, 0.2, 0.2, 'bandpass', 2000, 5000, 2);
    },
    boosterSnow: function (t) {
      [96, 93, 89, 84, 81].forEach(function (m, i) { tone('sine', mtof(m), 0, t + i * 0.05, 0.3, 0.26); });
      noise(t, 0.4, 0.14, 'highpass', 5000, 2500, 0.8);
    },
    boosterMagnet: function (t) {
      tone('sawtooth', 160, 640, t, 0.5, 0.2); tone('sine', 320, 1280, t, 0.5, 0.2);
      noise(t, 0.4, 0.1, 'bandpass', 600, 2400, 2);
    },
    boosterShield: function (t) {
      [67, 74, 79, 86].forEach(function (m, i) { bell(m, t + i * 0.07, 0.3, 0.5); });
    },
    vortex: function (t) {
      tone('sawtooth', 120, 900, t, 0.7, 0.22);
      noise(t, 0.7, 0.28, 'bandpass', 400, 4500, 1.5);
      [60, 64, 67, 72, 76].forEach(function (m, i) { bell(m, t + 0.45 + i * 0.045, 0.34, 0.8); });
    },
    vortexEnd: function (t) { [84, 79, 74, 67].forEach(function (m, i) { tone('sine', mtof(m), 0, t + i * 0.07, 0.25, 0.22); }); },
    life: function (t) { [72, 79, 84, 91].forEach(function (m, i) { bell(m, t + i * 0.06, 0.28, 0.5); }); },
    countdown: function (t) { tone('triangle', 440, 0, t, 0.18, 0.45); },
    go: function (t) { tone('triangle', 880, 0, t, 0.35, 0.5); tone('sine', 1320, 0, t, 0.35, 0.25); },
    end: function (t) { [67, 64, 60].forEach(function (m, i) { tone('triangle', mtof(m), 0, t + i * 0.16, 0.35, 0.4); }); },
    endWin: function (t) { [60, 64, 67, 72].forEach(function (m, i) { bell(m, t + i * 0.11, 0.38, 0.8); }); },
    record: function (t) {
      [60, 64, 67, 72, 76, 79, 84].forEach(function (m, i) { bell(m, t + i * 0.09, 0.36, 0.9); });
      noise(t + 0.4, 0.6, 0.14, 'highpass', 5000, 8000, 1);
    },
    level: function (t) { [67, 72, 76, 79, 84].forEach(function (m, i) { bell(m, t + i * 0.08, 0.34, 0.8); }); },
    unlock: function (t) { [79, 84, 88].forEach(function (m, i) { bell(m, t + i * 0.09, 0.32, 0.8); }); },
    buy: function (t) { tone('square', 1318, 0, t, 0.08, 0.16); tone('square', 1760, 0, t + 0.08, 0.2, 0.16); bell(91, t + 0.08, 0.2, 0.6); },
    deny: function (t) { tone('square', 200, 150, t, 0.1, 0.16); tone('square', 160, 120, t + 0.1, 0.14, 0.16); },
    claim: function (t) { [72, 76, 79].forEach(function (m, i) { bell(m, t + i * 0.07, 0.3, 0.6); }); },
    whoosh: function (t) { noise(t, 0.25, 0.14, 'bandpass', 500, 3000, 1.2); }
  };
  var CHORDS = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62],
                [48, 60, 64, 67], [40, 55, 59, 64], [41, 57, 60, 65], [43, 55, 59, 62]];
  var X = 0;
  var MELODY = [
    [76, X, 79, X, 76, 74, 72, X], [69, X, 72, X, 76, X, 74, 72], [77, X, 76, 74, 72, X, 69, X], [71, X, 74, X, 79, X, 74, X],
    [76, 79, 84, X, 79, 76, X, 72], [71, X, 76, X, 79, 76, 74, X], [77, X, 81, X, 77, 76, 74, 72], [74, X, 71, X, 67, X, X, X]
  ];
  var ARP = [0, 2, 1, 3, 2, 1, 3, 2];
  A.musicStart = function (mode) {
    A._musicMode = mode || 'menu';
    if (!A._timer && A.unlocked) A._startTimer();
  };
  A.musicStop = function () {
    A._musicMode = null;
    if (A._timer) { clearInterval(A._timer); A._timer = null; }
  };
  A.setMusicMode = function (mode) { A._musicMode = mode; };
  A.setIntensity = function (v) { A._intensity = v; };
  A._startTimer = function () {
    if (!A.ctx) return;
    A._nextT = A.ctx.currentTime + 0.08; A._step = 0;
    A._timer = setInterval(A._tick, 90);
  };
  A._tick = function () {
    var c = A.ctx; if (!c || !A._musicMode) return;
    if (c.state !== 'running') return;
    if (A._nextT < c.currentTime) A._nextT = c.currentTime + 0.05;   // вернулись из паузы — не «догоняем»
    var guard = 0;
    while (A._nextT < c.currentTime + 0.25 && guard++ < 12) {
      A._scheduleStep(A._step, A._nextT);
      var bpm = (A._musicMode === 'vortex') ? 136 : (A._musicMode === 'game' ? 116 : 100);
      A._nextT += 60 / bpm / 2;
      A._step = (A._step + 1) % 64;
    }
  };
  A._scheduleStep = function (step, t) {
    var bar = Math.floor(step / 8), pos = step % 8, mode = A._musicMode, bus = A.musicBus;
    var ch = CHORDS[bar], menu = mode === 'menu', hot = mode === 'vortex';
    var n = MELODY[bar][pos];
    if (n) {
      tone('triangle', mtof(n), 0, t, 0.42, menu ? 0.2 : 0.17, bus, 0.004);
      tone('sine', mtof(n + 12), 0, t, 0.25, 0.06, bus, 0.004);
      if (hot) tone('sine', mtof(n + 19), 0, t + 0.01, 0.2, 0.05, bus);
    }
    if (pos % 1 === 0) {
      var ai = ARP[pos], an = ch[1 + (ai % 3)] + 12;
      tone('sine', mtof(an), 0, t, 0.3, menu ? 0.07 : 0.055, bus, 0.006);
    }
    if (pos === 0 || pos === 4) tone('triangle', mtof(ch[0] - 12 + (pos === 4 ? 7 : 0)), 0, t, 0.5, 0.26, bus, 0.01);
    if (pos === 2 || pos === 6) { if (!menu) tone('sine', mtof(ch[0]), 0, t, 0.2, 0.1, bus); }
    if (!menu) {
      if (pos % 2 === 1) noise(t, 0.05, hot ? 0.07 : 0.045, 'highpass', 7000, 6000, 1, bus);
      if (pos === 0 || pos === 4) tone('sine', 110, 50, t, 0.14, hot ? 0.35 : 0.22, bus);
      if (pos === 0 && (bar === 0 || bar === 4)) {
        [0, 1, 2].forEach(function (i) { tone('sine', mtof(96 + i * 2), 0, t + i * 0.04, 0.15, 0.04, bus); });
      }
    }
    if (hot && pos % 2 === 0) tone('sine', mtof(ch[2] + 24), 0, t, 0.12, 0.05, bus);
  };
  A.vibrate = function (ms) {
    try { if (MC.Store.profile && MC.Store.profile.settings.vibrate && navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  };
})();
/* 06_art_items.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U;
  var Art = MC.Art = { cache: {}, count: 0, ITEM_MARGIN: 1.45 };
  function mkCanvas(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  Art.mkCanvas = mkCanvas;
  Art.make = function (key, px, margin, draw) {
    px = Math.max(16, Math.ceil(px / 8) * 8);
    var ck = key + '@' + px, hit = Art.cache[ck];
    if (hit) return hit;
    if (Art.count > 420) { Art.cache = {}; Art.count = 0; }
    var c = mkCanvas(px, px), g = c.getContext('2d');
    var k = px / (2 * margin);
    g.translate(px / 2, px / 2); g.scale(k, k);
    g.lineJoin = 'round'; g.lineCap = 'round';
    try { draw(g, k); } catch (e) { U.warn('[art] ошибка рисования', key, e); }
    var spr = { c: c, m: margin, px: px };
    Art.cache[ck] = spr; Art.count++;
    return spr;
  };
  Art.clearCache = function () { Art.cache = {}; Art.count = 0; };
  Art.blit = function (ctx, spr, x, y, R, rot, alpha, sx, sy) {
    var s = R * spr.m;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (sx !== undefined) ctx.scale(sx, sy === undefined ? sx : sy);
    if (alpha !== undefined && alpha !== 1) ctx.globalAlpha *= alpha;
    ctx.drawImage(spr.c, -s, -s, 2 * s, 2 * s);
    ctx.restore();
  };
  function lg(g, x0, y0, x1, y1, stops) {
    var gr = g.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i += 2) gr.addColorStop(stops[i], stops[i + 1]);
    return gr;
  }
  function rg(g, x0, y0, r0, x1, y1, r1, stops) {
    var gr = g.createRadialGradient(x0, y0, r0, x1, y1, r1);
    for (var i = 0; i < stops.length; i += 2) gr.addColorStop(stops[i], stops[i + 1]);
    return gr;
  }
  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  Art.rr = rr; Art.lg = lg; Art.rg = rg;
  function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }
  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
  function shadowOn(g, k, a, blur, dy) { g.shadowColor = 'rgba(20,5,45,' + (a === undefined ? 0.5 : a) + ')'; g.shadowBlur = (blur === undefined ? 0.16 : blur) * k; g.shadowOffsetX = 0; g.shadowOffsetY = (dy === undefined ? 0.05 : dy) * k; }
  function shadowOff(g) { g.shadowColor = 'rgba(0,0,0,0)'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; }
  function star4(g, x, y, r, a) {
    g.save(); g.translate(x, y); g.globalAlpha *= (a === undefined ? 1 : a);
    g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * 0.12, -r * 0.12, r, 0); g.quadraticCurveTo(r * 0.12, r * 0.12, 0, r);
    g.quadraticCurveTo(-r * 0.12, r * 0.12, -r, 0); g.quadraticCurveTo(-r * 0.12, -r * 0.12, 0, -r); g.closePath();
    g.fill(); g.restore();
  }
  function starPoly(g, x, y, ro, ri, n, rot) {
    g.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var r = (i % 2 === 0) ? ro : ri, a = rot + Math.PI * i / n - Math.PI / 2;
      var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
  }
  Art.star4 = star4; Art.starPoly = starPoly;
  function leaf(g, x, y, s, rot, c1, c2, vein) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.beginPath();
    g.moveTo(0, 0); g.bezierCurveTo(0.12, -0.33, 0.52, -0.38, 0.78, -0.12);
    g.bezierCurveTo(0.52, 0.1, 0.2, 0.12, 0, 0); g.closePath();
    g.fillStyle = lg(g, 0, -0.3, 0.7, 0.1, [0, c1, 1, c2]); g.fill();
    g.lineWidth = 0.04; g.strokeStyle = 'rgba(20,70,25,0.65)'; g.stroke();
    g.beginPath(); g.moveTo(0.04, -0.01); g.quadraticCurveTo(0.35, -0.13, 0.66, -0.12);
    g.lineWidth = 0.028; g.strokeStyle = vein || 'rgba(255,255,255,0.38)'; g.stroke();
    g.restore();
  }
  function pores(g, rng, n, color, hl) {
    g.save();
    ell(g, 0, 0.05, 0.93, 0.86); g.clip();
    for (var i = 0; i < n; i++) {
      var a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 0.9;
      var x = Math.cos(a) * r * 0.98, y = 0.05 + Math.sin(a) * r * 0.9, s = 0.016 + rng() * 0.022;
      g.fillStyle = color; circ(g, x, y, s); g.fill();
      if (hl) { g.fillStyle = hl; circ(g, x - s * 0.5, y - s * 0.6, s * 0.5); g.fill(); }
    }
    g.restore();
  }
  function drawMandarin(g, k, o) {
    o = o || {};
    var pal = o.pal || ['#ffe08a', '#ffb02e', '#f2740f', '#c24408'];
    var rng = U.mulberry32(o.seed || 7);
    if (o.glow) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = rg(g, 0, 0, 0.5, 0, 0, 1.45, [0, o.glow[0], 0.45, o.glow[1], 1, 'rgba(255,200,0,0)']);
      circ(g, 0, 0, 1.45); g.fill(); g.restore();
    }
    shadowOn(g, k, 0.5, 0.15, 0.05);
    ell(g, 0, 0.05, 0.94, 0.87);
    g.fillStyle = rg(g, -0.3, -0.34, 0.05, 0, 0.05, 1.12, [0, pal[0], 0.28, pal[1], 0.68, pal[2], 1, pal[3]]);
    g.fill();
    shadowOff(g);
    pores(g, rng, 46, o.poreColor || 'rgba(150,55,0,0.2)', o.poreHl || 'rgba(255,240,170,0.28)');
    g.save(); ell(g, 0, 0.05, 0.94, 0.87); g.clip();
    g.fillStyle = rg(g, -0.1, -0.2, 0.5, 0.05, 0.1, 1.15, [0, 'rgba(0,0,0,0)', 1, o.edgeShade || 'rgba(110,30,0,0.38)']); g.fillRect(-1.2, -1.2, 2.4, 2.4);
    g.strokeStyle = o.rim || 'rgba(255,210,110,0.5)'; g.lineWidth = 0.07;
    g.beginPath(); g.arc(0.02, 0.0, 0.82, 0.15 * Math.PI, 0.68 * Math.PI); g.stroke();
    g.restore();
    ell(g, 0, 0.05, 0.94, 0.87); g.lineWidth = 0.035; g.strokeStyle = o.outline || 'rgba(160,55,0,0.8)'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)'; ell(g, -0.4, -0.36, 0.28, 0.15, -0.65); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)'; circ(g, -0.13, -0.58, 0.05); g.fill();
    g.fillStyle = 'rgba(120,50,0,0.55)'; ell(g, 0.0, -0.78, 0.17, 0.07); g.fill();
    var cal = o.calyx || '#3d9e2b';
    g.fillStyle = cal;
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + (i - 2) * 0.62;
      g.save(); g.translate(0, -0.79); g.rotate(a + Math.PI / 2); ell(g, 0, -0.1, 0.045, 0.1); g.fill(); g.restore();
    }
    g.fillStyle = '#7a4a1c'; rr(g, -0.035, -0.97, 0.07, 0.2, 0.03); g.fill();
    if (o.leaf !== false) leaf(g, 0.03, -0.9, 0.95, -0.4, o.leaf1 || '#a6ee52', o.leaf2 || '#2f9e36');
  }
  function drawGolden(g, k) {
    drawMandarin(g, k, {
      pal: ['#fffbd0', '#ffe35a', '#ffb800', '#c97a00'], poreColor: 'rgba(190,110,0,0.18)', poreHl: 'rgba(255,255,255,0.4)',
      glow: ['rgba(255,235,120,0.75)', 'rgba(255,190,40,0.28)'], outline: 'rgba(190,100,0,0.85)', rim: 'rgba(255,245,170,0.7)', edgeShade: 'rgba(160,70,0,0.3)',
      leaf1: '#d6ff6a', leaf2: '#52b83a', seed: 11
    });
    g.fillStyle = '#fff';
    star4(g, 0.55, -0.35, 0.2, 0.95); star4(g, -0.62, 0.25, 0.13, 0.85); star4(g, 0.25, 0.55, 0.1, 0.8);
  }
  function drawRotten(g, k) {
    var rng = U.mulberry32(23);
    shadowOn(g, k, 0.55, 0.15, 0.05);
    ell(g, 0, 0.07, 0.93, 0.85);
    g.fillStyle = rg(g, -0.3, -0.3, 0.05, 0, 0.05, 1.1, [0, '#c4b756', 0.3, '#8a8a34', 0.7, '#55622a', 1, '#2d3718']);
    g.fill(); shadowOff(g);
    g.save(); ell(g, 0, 0.07, 0.93, 0.85); g.clip();
    var blots = [[-0.45, 0.35, 0.34, 0.24], [0.5, -0.1, 0.27, 0.34], [0.12, 0.62, 0.3, 0.2], [-0.2, -0.3, 0.2, 0.15]];
    blots.forEach(function (b) { g.fillStyle = 'rgba(58,34,14,0.55)'; ell(g, b[0], b[1], b[2], b[3], rng() * 3); g.fill(); g.fillStyle = 'rgba(30,18,8,0.4)'; ell(g, b[0] + 0.03, b[1] + 0.03, b[2] * 0.55, b[3] * 0.55); g.fill(); });
    var moldSpots = [[0.55, 0.38, 0.2], [-0.62, -0.05, 0.16], [0.05, -0.55, 0.13]];
    moldSpots.forEach(function (m) {
      for (var i = 0; i < 9; i++) {
        var a = rng() * 6.28, r = rng() * m[2];
        g.fillStyle = (i % 2) ? 'rgba(170,240,205,0.85)' : 'rgba(80,190,150,0.8)';
        circ(g, m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r, 0.035 + rng() * 0.045); g.fill();
      }
    });
    g.strokeStyle = 'rgba(25,30,10,0.35)'; g.lineWidth = 0.025;
    for (var j = 0; j < 4; j++) { g.beginPath(); var yy = -0.4 + j * 0.3; g.moveTo(-0.8, yy); g.quadraticCurveTo(0, yy + 0.12, 0.8, yy - 0.02); g.stroke(); }
    g.fillStyle = rg(g, -0.1, -0.2, 0.5, 0.05, 0.1, 1.15, [0, 'rgba(0,0,0,0)', 1, 'rgba(10,15,0,0.5)']); g.fillRect(-1.2, -1.2, 2.4, 2.4);
    g.restore();
    ell(g, 0, 0.07, 0.93, 0.85); g.lineWidth = 0.04; g.strokeStyle = 'rgba(30,45,10,0.9)'; g.stroke();
    g.fillStyle = 'rgba(255,255,230,0.3)'; ell(g, -0.42, -0.36, 0.22, 0.11, -0.65); g.fill();
    g.fillStyle = '#f4f0d0';
    ell(g, -0.28, 0.0, 0.17, 0.2); g.fill(); ell(g, 0.28, 0.02, 0.15, 0.17); g.fill();
    g.lineWidth = 0.03; g.strokeStyle = '#2a2a12'; ell(g, -0.28, 0.0, 0.17, 0.2); g.stroke(); ell(g, 0.28, 0.02, 0.15, 0.17); g.stroke();
    g.fillStyle = '#1d1d0a'; circ(g, -0.24, 0.04, 0.065); g.fill(); circ(g, 0.31, 0.0, 0.055); g.fill();
    g.lineWidth = 0.05; g.strokeStyle = '#1d1d0a';
    g.beginPath(); g.moveTo(-0.42, -0.26); g.lineTo(-0.12, -0.16); g.stroke();   // брови (хмурые)
    g.beginPath(); g.moveTo(0.42, -0.24); g.lineTo(0.14, -0.15); g.stroke();
    g.beginPath(); g.moveTo(-0.3, 0.42); g.quadraticCurveTo(-0.15, 0.3, 0, 0.42); g.quadraticCurveTo(0.15, 0.54, 0.3, 0.38); g.stroke();
    g.fillStyle = '#d96a9a'; ell(g, 0.1, 0.5, 0.07, 0.1); g.fill();               // высунутый язык
    g.fillStyle = '#5b3f1a'; rr(g, -0.035, -0.97, 0.07, 0.2, 0.03); g.fill();
    leaf(g, 0.03, -0.9, 0.85, -0.2, '#8a7a2c', '#4a3d17', 'rgba(255,255,255,0.15)');
    g.strokeStyle = 'rgba(150,230,90,0.8)'; g.lineWidth = 0.05;
    [[-0.55, -1.0], [0.55, -1.05]].forEach(function (p) {
      g.beginPath(); g.moveTo(p[0], p[1] + 0.25); g.bezierCurveTo(p[0] - 0.14, p[1] + 0.12, p[0] + 0.14, p[1], p[0], p[1] - 0.12); g.stroke();
    });
  }
  function caneDraw(g, k, ph) {
    var pts = [], N = 70, i;
    function P(x, y) { pts.push([x, y]); }
    var cx = -0.04, cy = -0.22, R = 0.36;
    pts.length = 0;
    for (i = 0; i <= 26; i++) P(cx + R, 0.88 + (cy - 0.88) * i / 26);
    for (i = 1; i <= 26; i++) { var a = -Math.PI * i / 26; P(cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
    for (i = 1; i <= 8; i++) P(cx - R, cy + 0.22 * i / 8);
    var n = pts.length, W = 0.37;
    var nor = [];
    for (i = 0; i < n; i++) {
      var a0 = pts[Math.max(0, i - 1)], a1 = pts[Math.min(n - 1, i + 1)];
      var dx = a1[0] - a0[0], dy = a1[1] - a0[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
      nor.push([-dy / l, dx / l]);
    }
    function path() { g.beginPath(); for (var j = 0; j < n; j++) { if (j === 0) g.moveTo(pts[j][0], pts[j][1]); else g.lineTo(pts[j][0], pts[j][1]); } }
    shadowOn(g, k, 0.5, 0.15, 0.05);
    path(); g.lineWidth = W + 0.08; g.strokeStyle = 'rgba(125,10,30,0.95)'; g.stroke();
    shadowOff(g);
    path(); g.lineWidth = W; g.strokeStyle = '#fff7f2'; g.stroke();
    g.fillStyle = '#e8283c';
    var seg = 4, slant = 3;
    for (i = 0; i < n - slant - seg; i += seg * 2) {
      var s0 = i, s1 = i + seg;
      g.beginPath();
      var a = pts[s0], an = nor[s0], b = pts[s1], bn = nor[s1], c = pts[Math.min(n - 1, s1 + slant)], cn = nor[Math.min(n - 1, s1 + slant)], d = pts[Math.min(n - 1, s0 + slant)], dn = nor[Math.min(n - 1, s0 + slant)];
      var h = W / 2;
      g.moveTo(a[0] + an[0] * h, a[1] + an[1] * h); g.lineTo(b[0] + bn[0] * h, b[1] + bn[1] * h);
      g.lineTo(c[0] - cn[0] * h, c[1] - cn[1] * h); g.lineTo(d[0] - dn[0] * h, d[1] - dn[1] * h); g.closePath(); g.fill();
    }
    path(); g.lineWidth = W * 0.8; g.strokeStyle = 'rgba(120,0,30,0.18)'; g.stroke();
    g.save(); g.translate(-0.06, -0.06);
    path(); g.lineWidth = W * 0.22; g.strokeStyle = 'rgba(255,255,255,0.65)'; g.stroke(); g.restore();
    g.fillStyle = '#2bb35a'; ell(g, cx - 0.1, cy + 0.0, 0.2, 0.1, -0.5); g.fill(); ell(g, cx + 0.12, cy + 0.02, 0.2, 0.1, 0.5); g.fill();
    g.fillStyle = '#e8283c'; circ(g, cx + 0.01, cy + 0.02, 0.075); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)'; circ(g, cx - 0.01, cy, 0.025); g.fill();
  }
  var GIFT_COLORS = [['#ff5d6b', '#d4182d', '#8a0c1c', '#ffd23c', '#e0a400'], ['#52d98a', '#1fa457', '#0d6a36', '#ff5d6b', '#d4182d'], ['#6aa8ff', '#2f6fe0', '#1a3f94', '#ffe27a', '#e0a400']];
  function drawGift(g, k, v) {
    var C = GIFT_COLORS[v % 3];
    shadowOn(g, k, 0.5, 0.15, 0.05);
    rr(g, -0.78, -0.22, 1.56, 1.06, 0.1); g.fillStyle = C[2]; g.fill();
    shadowOff(g);
    rr(g, -0.78, -0.22, 1.56, 1.06, 0.1); g.fillStyle = lg(g, -0.78, 0, 0.78, 0, [0, C[0], 0.5, C[1], 1, C[2]]); g.fill();
    g.lineWidth = 0.035; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.stroke();
    g.fillStyle = lg(g, -0.16, 0, 0.16, 0, [0, C[3], 0.5, '#fff6c0', 1, C[4]]); g.fillRect(-0.16, -0.22, 0.32, 1.06);
    rr(g, -0.88, -0.58, 1.76, 0.42, 0.09); g.fillStyle = lg(g, -0.88, 0, 0.88, 0, [0, C[0], 0.5, C[1], 1, C[2]]); g.fill();
    g.lineWidth = 0.035; g.strokeStyle = 'rgba(0,0,0,0.4)'; g.stroke();
    g.fillStyle = lg(g, -0.16, 0, 0.16, 0, [0, C[3], 0.5, '#fff6c0', 1, C[4]]); g.fillRect(-0.16, -0.58, 0.32, 0.42);
    g.fillStyle = 'rgba(255,255,255,0.3)'; rr(g, -0.8, -0.54, 1.6, 0.1, 0.05); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(-0.78, -0.16, 1.56, 0.06);
    g.save(); g.translate(0, -0.62);
    [-1, 1].forEach(function (s) {
      g.save(); g.scale(s, 1); g.rotate(-0.35);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(0.1, -0.5, 0.62, -0.62, 0.62, -0.22); g.bezierCurveTo(0.62, 0.08, 0.25, 0.08, 0, 0); g.closePath();
      g.fillStyle = lg(g, 0, -0.5, 0.6, 0.1, [0, '#fff3b0', 0.5, C[3], 1, C[4]]); g.fill();
      g.lineWidth = 0.035; g.strokeStyle = 'rgba(110,70,0,0.7)'; g.stroke();
      g.beginPath(); g.moveTo(0.1, -0.1); g.bezierCurveTo(0.2, -0.3, 0.42, -0.36, 0.5, -0.2); g.lineWidth = 0.03; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.stroke();
      g.restore();
    });
    g.fillStyle = lg(g, -0.12, -0.12, 0.12, 0.12, [0, '#fff3b0', 1, C[4]]); circ(g, 0, 0, 0.14); g.fill();
    g.lineWidth = 0.03; g.strokeStyle = 'rgba(110,70,0,0.7)'; g.stroke();
    g.restore();
    g.fillStyle = 'rgba(255,255,255,0.9)'; star4(g, 0.6, 0.35, 0.12, 0.9); star4(g, -0.55, 0.55, 0.08, 0.7);
  }
  function drawSnow(g, k) {
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = rg(g, 0, 0, 0.2, 0, 0, 1.4, [0, 'rgba(120,210,255,0.65)', 0.5, 'rgba(60,150,255,0.25)', 1, 'rgba(40,120,255,0)']); circ(g, 0, 0, 1.4); g.fill();
    g.restore();
    function arms(w, color) {
      g.lineWidth = w; g.strokeStyle = color;
      for (var i = 0; i < 6; i++) {
        g.save(); g.rotate(i * Math.PI / 3);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -0.9); g.stroke();
        [0.38, 0.62].forEach(function (p, j) {
          var L = j === 0 ? 0.32 : 0.24;
          g.beginPath(); g.moveTo(0, -p); g.lineTo(L * 0.8, -p - L * 0.8); g.moveTo(0, -p); g.lineTo(-L * 0.8, -p - L * 0.8); g.stroke();
        });
        g.restore();
      }
    }
    shadowOn(g, k, 0.5, 0.12, 0.04);
    arms(0.2, 'rgba(60,140,230,0.9)'); shadowOff(g);
    arms(0.13, '#d8f4ff');
    arms(0.05, '#ffffff');
    g.fillStyle = rg(g, 0, 0, 0.02, 0, 0, 0.22, [0, '#ffffff', 1, '#8fd8ff']); starPoly(g, 0, 0, 0.2, 0.16, 6, 0); g.fill();
    g.lineWidth = 0.03; g.strokeStyle = '#4aa8f0'; g.stroke();
    g.fillStyle = '#fff'; star4(g, 0.5, -0.5, 0.14, 0.9);
  }
  function drawCracker(g, k) {
    shadowOn(g, k, 0.6, 0.15, 0.05);
    circ(g, 0, 0.16, 0.8);
    g.fillStyle = rg(g, -0.3, -0.18, 0.05, 0, 0.16, 0.95, [0, '#7f7a9c', 0.3, '#3b3556', 0.75, '#1b1730', 1, '#0d0a18']); g.fill();
    shadowOff(g);
    circ(g, 0, 0.16, 0.8); g.lineWidth = 0.05; g.strokeStyle = '#a9a3d6'; g.stroke();
    g.lineWidth = 0.025; g.strokeStyle = '#1a1530'; circ(g, 0, 0.16, 0.8); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.4)'; ell(g, -0.36, -0.2, 0.26, 0.14, -0.7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)'; circ(g, -0.12, -0.36, 0.045); g.fill();
    g.fillStyle = rg(g, -0.05, 0.05, 0.02, 0, 0.2, 0.42, [0, '#ff8a7a', 0.5, '#f0262c', 1, '#a30c16']); circ(g, 0.02, 0.22, 0.4); g.fill();
    g.lineWidth = 0.06; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; rr(g, -0.04, 0.0, 0.12, 0.3, 0.05); g.fill(); circ(g, 0.02, 0.42, 0.07); g.fill();
    shadowOn(g, k, 0.45, 0.08, 0.03);
    rr(g, -0.24, -0.78, 0.48, 0.3, 0.07);
    g.fillStyle = lg(g, -0.24, 0, 0.24, 0, [0, '#ffe9a0', 0.5, '#e8b030', 1, '#a56a00']); g.fill(); shadowOff(g);
    g.lineWidth = 0.03; g.strokeStyle = '#6b4300'; g.stroke();
    g.lineWidth = 0.09; g.strokeStyle = '#8b5a2b';
    g.beginPath(); g.moveTo(0, -0.78); g.bezierCurveTo(0.02, -1.0, 0.36, -0.96, 0.3, -1.22); g.stroke();
    g.lineWidth = 0.055; g.strokeStyle = '#e9c98a'; g.beginPath(); g.moveTo(0, -0.78); g.bezierCurveTo(0.02, -1.0, 0.36, -0.96, 0.3, -1.22); g.stroke();
    g.fillStyle = '#ffd24a'; star4(g, 0.3, -1.26, 0.2, 1); g.fillStyle = '#fff'; circ(g, 0.3, -1.26, 0.06); g.fill();
  }
  Art.CRACKER_TIP = [0.3, -1.26];
  var ITEM_DRAW = {
    mandarin: function (g, k) { drawMandarin(g, k, { seed: 7 }); },
    golden: drawGolden,
    rotten: drawRotten,
    cane: function (g, k) { g.translate(0.02, -0.1); g.scale(1.2, 1.2); caneDraw(g, k * 1.2); },
    gift0: function (g, k) { drawGift(g, k, 0); },
    gift1: function (g, k) { drawGift(g, k, 1); },
    gift2: function (g, k) { drawGift(g, k, 2); },
    snow: drawSnow,
    cracker: drawCracker
  };
  Art.itemKeys = Object.keys(ITEM_DRAW);
  Art.item = function (key, R, scale) {
    var px = R * 2 * Art.ITEM_MARGIN * (scale || 1);
    return Art.make('item:' + key, px, Art.ITEM_MARGIN, ITEM_DRAW[key]);
  };
  var ICON = {};
  function outlineStroke(g, w, c) { g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
  ICON.star = function (g) {
    shadowOn(g, 1, 0, 0, 0);
    starPoly(g, 0, 0.04, 0.95, 0.46, 5, 0); g.fillStyle = lg(g, 0, -0.9, 0, 0.9, [0, '#fff6a8', 0.5, '#ffd23c', 1, '#f29a00']); g.fill();
    outlineStroke(g, 0.1, '#b86a00');
    g.fillStyle = 'rgba(255,255,255,0.7)'; ell(g, -0.2, -0.3, 0.14, 0.07, -0.6); g.fill();
  };
  ICON.heart = function (g, k, o) {
    var full = !(o && o.empty);
    g.beginPath(); g.moveTo(0, 0.85); g.bezierCurveTo(-1.1, 0.1, -0.85, -0.85, 0, -0.35); g.bezierCurveTo(0.85, -0.85, 1.1, 0.1, 0, 0.85); g.closePath();
    g.fillStyle = full ? lg(g, 0, -0.8, 0, 0.9, [0, '#ff9aa6', 0.45, '#f0283e', 1, '#b00e26']) : 'rgba(30,20,60,0.55)'; g.fill();
    outlineStroke(g, 0.1, full ? '#7d0a1c' : 'rgba(255,255,255,0.35)');
    if (full) { g.fillStyle = 'rgba(255,255,255,0.7)'; ell(g, -0.45, -0.3, 0.2, 0.1, -0.7); g.fill(); }
  };
  ICON.clock = function (g) {
    g.fillStyle = '#c75a00'; rr(g, -0.12, -1.0, 0.24, 0.2, 0.05); g.fill();
    circ(g, 0, 0.1, 0.82); g.fillStyle = lg(g, 0, -0.7, 0, 0.9, [0, '#ffc860', 1, '#ee7d12']); g.fill(); outlineStroke(g, 0.07, '#9a4600');
    circ(g, 0, 0.1, 0.6); g.fillStyle = '#fffaf0'; g.fill();
    g.lineWidth = 0.1; g.strokeStyle = '#3b2a57'; g.beginPath(); g.moveTo(0, 0.1); g.lineTo(0, -0.32); g.moveTo(0, 0.1); g.lineTo(0.28, 0.24); g.stroke();
  };
  ICON.pause = function (g) {
    g.fillStyle = '#fff'; rr(g, -0.52, -0.62, 0.38, 1.24, 0.1); g.fill(); rr(g, 0.14, -0.62, 0.38, 1.24, 0.1); g.fill();
  };
  ICON.play = function (g) {
    g.beginPath(); g.moveTo(-0.4, -0.7); g.lineTo(0.72, 0); g.lineTo(-0.4, 0.7); g.closePath();
    g.fillStyle = '#fff'; g.fill(); g.lineWidth = 0.18; g.strokeStyle = '#fff'; g.stroke();
  };
  ICON.home = function (g) {
    g.beginPath(); g.moveTo(-0.85, 0.0); g.lineTo(0, -0.8); g.lineTo(0.85, 0.0); g.lineTo(0.62, 0.0); g.lineTo(0.62, 0.8); g.lineTo(0.18, 0.8); g.lineTo(0.18, 0.28); g.lineTo(-0.18, 0.28); g.lineTo(-0.18, 0.8); g.lineTo(-0.62, 0.8); g.lineTo(-0.62, 0.0); g.closePath();
    g.fillStyle = '#fff'; g.fill(); outlineStroke(g, 0.08, '#fff');
  };
  ICON.restart = function (g) {
    g.lineWidth = 0.2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 0.58, -2.4, 1.9); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-0.98, -0.34); g.lineTo(-0.34, -0.9); g.lineTo(-0.2, -0.1); g.closePath(); g.fill();
  };
  ICON.back = function (g) {
    g.lineWidth = 0.26; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(0.4, -0.7); g.lineTo(-0.4, 0); g.lineTo(0.4, 0.7); g.stroke();
  };
  ICON.close = function (g) {
    g.lineWidth = 0.26; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-0.55, -0.55); g.lineTo(0.55, 0.55); g.moveTo(0.55, -0.55); g.lineTo(-0.55, 0.55); g.stroke();
  };
  ICON.check = function (g) {
    g.lineWidth = 0.28; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-0.6, 0.05); g.lineTo(-0.15, 0.5); g.lineTo(0.65, -0.5); g.stroke();
  };
  ICON.plus = function (g) { g.lineWidth = 0.26; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-0.6, 0); g.lineTo(0.6, 0); g.moveTo(0, -0.6); g.lineTo(0, 0.6); g.stroke(); };
  ICON.minus = function (g) { g.lineWidth = 0.26; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-0.6, 0); g.lineTo(0.6, 0); g.stroke(); };
  ICON.gear = function (g) {
    g.beginPath();
    for (var i = 0; i < 16; i++) {
      var a = i * Math.PI / 8, r = (i % 2 === 0) ? 0.95 : 0.72;
      var a2 = a + Math.PI / 16;
      g.lineTo(Math.cos(a - 0.12) * r, Math.sin(a - 0.12) * r); g.lineTo(Math.cos(a + 0.12) * r, Math.sin(a + 0.12) * r);
    }
    g.closePath(); g.fillStyle = '#fff'; g.fill(); outlineStroke(g, 0.06, '#fff');
    g.globalCompositeOperation = 'destination-out'; circ(g, 0, 0, 0.32); g.fill(); g.globalCompositeOperation = 'source-over';
  };
  ICON.trophy = function (g) {
    g.beginPath(); g.moveTo(-0.55, -0.7); g.lineTo(0.55, -0.7); g.quadraticCurveTo(0.55, 0.25, 0, 0.35); g.quadraticCurveTo(-0.55, 0.25, -0.55, -0.7); g.closePath();
    g.fillStyle = lg(g, -0.5, 0, 0.5, 0, [0, '#fff0a0', 0.5, '#ffc928', 1, '#d98a00']); g.fill(); outlineStroke(g, 0.07, '#9a5d00');
    g.lineWidth = 0.12; g.strokeStyle = '#f0a800'; g.beginPath(); g.arc(-0.58, -0.4, 0.26, Math.PI * 0.5, Math.PI * 1.55); g.stroke(); g.beginPath(); g.arc(0.58, -0.4, 0.26, -Math.PI * 0.55, Math.PI * 0.5); g.stroke();
    g.fillStyle = '#d98a00'; rr(g, -0.1, 0.3, 0.2, 0.3, 0.03); g.fill(); rr(g, -0.42, 0.58, 0.84, 0.26, 0.07); g.fillStyle = lg(g, 0, 0.5, 0, 0.9, [0, '#ffd24a', 1, '#c27a00']); g.fill(); outlineStroke(g, 0.05, '#8a5200');
    g.fillStyle = 'rgba(255,255,255,0.6)'; ell(g, -0.28, -0.35, 0.08, 0.22, 0.1); g.fill();
  };
  ICON.crown = function (g) {
    g.beginPath(); g.moveTo(-0.85, 0.5); g.lineTo(-0.9, -0.5); g.lineTo(-0.4, -0.05); g.lineTo(0, -0.75); g.lineTo(0.4, -0.05); g.lineTo(0.9, -0.5); g.lineTo(0.85, 0.5); g.closePath();
    g.fillStyle = lg(g, 0, -0.8, 0, 0.6, [0, '#fff0a0', 0.5, '#ffc928', 1, '#d98a00']); g.fill(); outlineStroke(g, 0.08, '#9a5d00');
    g.fillStyle = '#e8283c'; circ(g, 0, 0.12, 0.12); g.fill(); g.fillStyle = '#3aa0ff'; circ(g, -0.5, 0.16, 0.09); g.fill(); circ(g, 0.5, 0.16, 0.09); g.fill();
  };
  ICON.calendar = function (g) {
    rr(g, -0.85, -0.7, 1.7, 1.6, 0.18); g.fillStyle = '#fff8ee'; g.fill(); outlineStroke(g, 0.08, '#b0482d');
    rr(g, -0.85, -0.7, 1.7, 0.5, 0.18); g.fillStyle = lg(g, 0, -0.7, 0, -0.2, [0, '#ff6a5a', 1, '#d02a2a']); g.fill();
    g.fillStyle = '#7a3a1c'; rr(g, -0.5, -0.88, 0.16, 0.34, 0.06); g.fill(); rr(g, 0.34, -0.88, 0.16, 0.34, 0.06); g.fill();
    g.fillStyle = '#c9794a';
    for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) { rr(g, -0.62 + c * 0.34, 0.0 + r * 0.36, 0.22, 0.22, 0.05); g.fill(); }
    g.fillStyle = '#ff7a2a'; rr(g, 0.4, 0.36, 0.22, 0.22, 0.05); g.fill();
  };
  ICON.bag = function (g) {
    g.lineWidth = 0.1; g.strokeStyle = '#8a4a1a'; g.beginPath(); g.arc(0, -0.35, 0.36, Math.PI, 0); g.stroke();
    g.beginPath(); g.moveTo(-0.75, -0.3); g.lineTo(0.75, -0.3); g.lineTo(0.9, 0.85); g.lineTo(-0.9, 0.85); g.closePath();
    g.fillStyle = lg(g, 0, -0.3, 0, 0.85, [0, '#ffb650', 1, '#ea6a12']); g.fill(); outlineStroke(g, 0.08, '#8a3a05');
    g.fillStyle = '#fff6b0'; starPoly(g, 0, 0.32, 0.3, 0.14, 5, 0); g.fill();
  };
  ICON.hat = function (g) {
    g.beginPath(); g.moveTo(-0.75, 0.45); g.quadraticCurveTo(-0.5, -0.7, 0.2, -0.75); g.quadraticCurveTo(0.65, -0.65, 0.7, 0.05); g.lineTo(0.75, 0.45); g.closePath();
    g.fillStyle = lg(g, 0, -0.7, 0, 0.5, [0, '#ff5a5a', 1, '#c8182a']); g.fill(); outlineStroke(g, 0.07, '#7a0c18');
    rr(g, -0.9, 0.3, 1.8, 0.4, 0.2); g.fillStyle = '#fff'; g.fill(); outlineStroke(g, 0.05, '#cfd8ee');
    g.fillStyle = '#fff'; circ(g, 0.62, -0.55, 0.22); g.fill(); outlineStroke(g, 0.05, '#cfd8ee');
  };
  ICON.medal = function (g) {
    g.fillStyle = '#e8283c'; g.beginPath(); g.moveTo(-0.5, -0.9); g.lineTo(-0.1, -0.1); g.lineTo(-0.5, 0.0); g.closePath(); g.fill();
    g.fillStyle = '#2a7ae0'; g.beginPath(); g.moveTo(0.5, -0.9); g.lineTo(0.1, -0.1); g.lineTo(0.5, 0.0); g.closePath(); g.fill();
    circ(g, 0, 0.28, 0.56); g.fillStyle = lg(g, 0, -0.3, 0, 0.8, [0, '#fff0a0', 0.5, '#ffc928', 1, '#d98a00']); g.fill(); outlineStroke(g, 0.07, '#9a5d00');
    g.fillStyle = '#fff'; starPoly(g, 0, 0.28, 0.32, 0.14, 5, 0); g.fill();
  };
  ICON.flag = function (g) {
    g.lineWidth = 0.12; g.strokeStyle = '#7a4a1a'; g.beginPath(); g.moveTo(-0.55, 0.9); g.lineTo(-0.55, -0.85); g.stroke();
    g.beginPath(); g.moveTo(-0.5, -0.8); g.quadraticCurveTo(0, -0.5, 0.35, -0.8); g.quadraticCurveTo(0.7, -1.0, 0.85, -0.7); g.lineTo(0.85, 0.05); g.quadraticCurveTo(0.6, 0.3, 0.3, 0.1); g.quadraticCurveTo(-0.1, -0.2, -0.5, 0.1); g.closePath();
    g.fillStyle = lg(g, 0, -0.8, 0, 0.2, [0, '#ff7a6a', 1, '#d02a3a']); g.fill(); outlineStroke(g, 0.06, '#7a0c18');
  };
  ICON.lock = function (g) {
    g.lineWidth = 0.16; g.strokeStyle = '#d7dbef'; g.beginPath(); g.arc(0, -0.15, 0.4, Math.PI, 0); g.lineTo(0.4, 0.1); g.moveTo(-0.4, -0.15); g.lineTo(-0.4, 0.1); g.stroke();
    rr(g, -0.62, 0.0, 1.24, 0.9, 0.16); g.fillStyle = lg(g, 0, 0, 0, 0.9, [0, '#cfd6f5', 1, '#8a93c4']); g.fill(); outlineStroke(g, 0.06, '#4c5488');
    g.fillStyle = '#4c5488'; circ(g, 0, 0.38, 0.11); g.fill(); rr(g, -0.045, 0.4, 0.09, 0.22, 0.03); g.fill();
  };
  ICON.sound = function (g, k, o) {
    var on = !(o && o.off);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-0.85, -0.3); g.lineTo(-0.45, -0.3); g.lineTo(0.05, -0.75); g.lineTo(0.05, 0.75); g.lineTo(-0.45, 0.3); g.lineTo(-0.85, 0.3); g.closePath(); g.fill();
    g.lineWidth = 0.12; g.strokeStyle = '#fff';
    if (on) { g.beginPath(); g.arc(0.05, 0, 0.45, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(0.05, 0, 0.8, -0.8, 0.8); g.stroke(); }
    else { g.strokeStyle = '#ff6b6b'; g.lineWidth = 0.16; g.beginPath(); g.moveTo(0.3, -0.4); g.lineTo(0.9, 0.4); g.moveTo(0.9, -0.4); g.lineTo(0.3, 0.4); g.stroke(); }
  };
  ICON.music = function (g, k, o) {
    var on = !(o && o.off);
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-0.35, 0.55, 0.3, 0.22, -0.3, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(0.5, 0.35, 0.3, 0.22, -0.3, 0, 6.3); g.fill();
    g.lineWidth = 0.13; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-0.1, 0.5); g.lineTo(-0.1, -0.7); g.lineTo(0.75, -0.9); g.lineTo(0.75, 0.3); g.stroke();
    if (!on) { g.strokeStyle = '#ff6b6b'; g.lineWidth = 0.16; g.beginPath(); g.moveTo(-0.9, 0.9); g.lineTo(0.9, -0.9); g.stroke(); }
  };
  ICON.bolt = function (g) {
    g.beginPath(); g.moveTo(0.2, -0.95); g.lineTo(-0.6, 0.15); g.lineTo(-0.08, 0.15); g.lineTo(-0.25, 0.95); g.lineTo(0.62, -0.2); g.lineTo(0.1, -0.2); g.closePath();
    g.fillStyle = lg(g, 0, -0.9, 0, 0.9, [0, '#fff6a8', 0.5, '#ffd23c', 1, '#f29a00']); g.fill(); outlineStroke(g, 0.07, '#b86a00');
  };
  ICON.shield = function (g) {
    g.beginPath(); g.moveTo(0, -0.95); g.quadraticCurveTo(0.5, -0.7, 0.85, -0.7); g.quadraticCurveTo(0.9, 0.35, 0, 0.98); g.quadraticCurveTo(-0.9, 0.35, -0.85, -0.7); g.quadraticCurveTo(-0.5, -0.7, 0, -0.95); g.closePath();
    g.fillStyle = lg(g, 0, -0.9, 0, 0.9, [0, '#8fd0ff', 0.5, '#3f8cf0', 1, '#1c4fb8']); g.fill(); outlineStroke(g, 0.08, '#12307a');
    g.fillStyle = '#fff'; starPoly(g, 0, 0.0, 0.38, 0.17, 5, 0); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(-0.7, -0.55); g.quadraticCurveTo(-0.3, -0.6, -0.1, -0.85); g.lineTo(-0.1, 0.2); g.quadraticCurveTo(-0.55, 0.0, -0.7, -0.55); g.fill();
  };
  ICON.magnet = function (g) {
    g.lineWidth = 0.42; g.lineCap = 'butt'; g.strokeStyle = '#e8283c';
    g.beginPath(); g.arc(0, -0.05, 0.5, Math.PI, 0); g.lineTo(0.5, 0.45); g.moveTo(-0.5, -0.05); g.lineTo(-0.5, 0.45); g.stroke();
    g.lineCap = 'round';
    g.fillStyle = '#e8eefc'; g.fillRect(-0.71, 0.45, 0.42, 0.42); g.fillRect(0.29, 0.45, 0.42, 0.42);
    g.lineWidth = 0.05; g.strokeStyle = '#4a5a8c'; g.strokeRect(-0.71, 0.45, 0.42, 0.42); g.strokeRect(0.29, 0.45, 0.42, 0.42);
    g.lineWidth = 0.06; g.strokeStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(0, -0.05, 0.62, Math.PI * 1.1, Math.PI * 1.7); g.stroke();
  };
  ICON.slice = function (g, k) {
    var cy = -0.45, R0 = 1.0;
    shadowOn(g, k, 0.35, 0.08, 0.03);
    g.beginPath(); g.moveTo(-R0, cy); g.lineTo(R0, cy); g.arc(0, cy, R0, 0, Math.PI, false); g.closePath();
    g.fillStyle = lg(g, 0, cy, 0, cy + R0, [0, '#ff9a2a', 1, '#d9560a']); g.fill(); shadowOff(g);
    g.beginPath(); g.moveTo(-0.8, cy + 0.04); g.lineTo(0.8, cy + 0.04); g.arc(0, cy + 0.04, 0.8, 0, Math.PI, false); g.closePath();
    g.fillStyle = lg(g, 0, cy, 0, cy + 0.85, [0, '#ffe08a', 0.5, '#ffbb3a', 1, '#ff9420']); g.fill();
    g.save(); g.clip();
    g.strokeStyle = 'rgba(255,248,215,0.9)'; g.lineWidth = 0.07;
    for (var i = 1; i <= 3; i++) { var a = Math.PI * i / 4; g.beginPath(); g.moveTo(0, cy + 0.04); g.lineTo(Math.cos(a) * 0.9, cy + 0.04 + Math.sin(a) * 0.9); g.stroke(); }
    g.strokeStyle = 'rgba(255,248,215,0.7)'; g.beginPath(); g.moveTo(-0.8, cy + 0.04); g.lineTo(0.8, cy + 0.04); g.stroke();
    g.restore();
    g.beginPath(); g.moveTo(-R0, cy); g.lineTo(R0, cy); g.arc(0, cy, R0, 0, Math.PI, false); g.closePath(); outlineStroke(g, 0.07, '#9a3a05');
    g.fillStyle = 'rgba(255,255,255,0.6)'; ell(g, -0.45, cy + 0.42, 0.2, 0.07, 0.6); g.fill();
    g.fillStyle = '#4cc04a'; g.beginPath(); g.ellipse(0.5, cy - 0.12, 0.3, 0.12, -0.5, 0, 6.3); g.fill(); outlineStroke(g, 0.04, '#1f7a2a');
  };
  ICON.info = function (g) {
    circ(g, 0, 0, 0.9); g.fillStyle = '#4aa8ff'; g.fill(); outlineStroke(g, 0.08, '#fff');
    g.fillStyle = '#fff'; circ(g, 0, -0.42, 0.1); g.fill(); rr(g, -0.09, -0.2, 0.18, 0.65, 0.06); g.fill();
  };
  ICON.user = function (g) {
    g.fillStyle = '#fff'; circ(g, 0, -0.3, 0.4); g.fill(); g.beginPath(); g.ellipse(0, 0.75, 0.75, 0.5, 0, Math.PI, 0); g.fill();
  };
  ICON.gift = function (g, k) { drawGift(g, k, 0); };
  ICON.mandarin = function (g, k) { drawMandarin(g, k, { seed: 7 }); };
  ICON.golden = function (g, k) { drawGolden(g, k); };
  ICON.cane = function (g, k) { g.translate(0.02, -0.1); g.scale(1.2, 1.2); caneDraw(g, k * 1.2); };
  ICON.snow = function (g, k) { drawSnow(g, k); };
  ICON.snowplain = ICON.snow;
  Art.ICON = ICON;
  var ITEM_ICONS = { gift: 1, mandarin: 1, golden: 1, cane: 1, snow: 1 };
  Art.icon = function (name, px, opts) {
    var key = 'icon:' + name + (opts ? JSON.stringify(opts) : '');
    var margin = ITEM_ICONS[name] ? 1.4 : 1.12;
    return Art.make(key, px, margin, function (g, k) { (ICON[name] || ICON.star)(g, k, opts); });
  };
  Art.drawIcon = function (ctx, name, x, y, s, opts, alpha) {
    var margin = ITEM_ICONS[name] ? 1.4 : 1.12;
    var spr = Art.icon(name, s * margin * (Art.scale || 1), opts);
    Art.blit(ctx, spr, x, y, s / 2, 0, alpha);
  };
})();
/* 07_art_mascot.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, Art = MC.Art;
  var lg = Art.lg, rg = Art.rg, rr = Art.rr, star4 = Art.star4, starPoly = Art.starPoly;
  function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }
  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
  function stroke(g, w, c) { g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
  function pompom(g, x, y, r, c1, c2) {
    circ(g, x, y, r); g.fillStyle = rg(g, x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r * 1.1, [0, '#ffffff', 1, c2 || '#cfd8ee']); g.fill();
    stroke(g, 0.03, 'rgba(110,120,160,0.6)');
  }
  var HATS = {
    hat_santa: function (g) {
      g.beginPath(); g.moveTo(-0.68, -0.5); g.bezierCurveTo(-0.7, -1.1, -0.1, -1.45, 0.4, -1.18); g.bezierCurveTo(0.62, -1.08, 0.74, -0.98, 0.8, -0.86);
      g.bezierCurveTo(0.7, -0.8, 0.68, -0.62, 0.68, -0.5); g.closePath();
      g.fillStyle = lg(g, -0.5, -1.3, 0.6, -0.5, [0, '#ff6a6a', 0.55, '#e0283a', 1, '#a8101f']); g.fill(); stroke(g, 0.05, '#6c0a14');
      g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.moveTo(-0.5, -0.7); g.bezierCurveTo(-0.5, -1.0, -0.2, -1.2, 0.05, -1.22); g.bezierCurveTo(-0.2, -1.05, -0.35, -0.9, -0.38, -0.7); g.fill();
      pompom(g, 0.82, -0.82, 0.19);
      ell(g, 0, -0.5, 0.78, 0.17); g.fillStyle = lg(g, 0, -0.7, 0, -0.3, [0, '#ffffff', 1, '#dfe6f7']); g.fill(); stroke(g, 0.04, 'rgba(110,120,160,0.7)');
    },
    hat_elf: function (g) {
      g.beginPath(); g.moveTo(-0.66, -0.5); g.bezierCurveTo(-0.55, -0.95, -0.2, -1.35, 0.2, -1.48); g.bezierCurveTo(0.35, -1.35, 0.5, -1.05, 0.66, -0.5); g.closePath();
      g.fillStyle = lg(g, -0.6, -1.2, 0.6, -0.5, [0, '#58d870', 0.6, '#1fa850', 1, '#0d6b32']); g.fill(); stroke(g, 0.05, '#08502a');
      g.beginPath(); g.moveTo(-0.7, -0.5);
      for (var i = 0; i <= 7; i++) g.lineTo(-0.7 + i * 0.2, i % 2 ? -0.5 : -0.68);
      g.lineTo(0.7, -0.4); g.lineTo(-0.7, -0.4); g.closePath(); g.fillStyle = '#e8283c'; g.fill(); stroke(g, 0.035, '#7a0c18');
      ell(g, 0, -0.44, 0.74, 0.12); g.fillStyle = '#fff'; g.fill(); stroke(g, 0.035, 'rgba(110,120,160,0.7)');
      circ(g, 0.2, -1.5, 0.13); g.fillStyle = lg(g, 0, -1.65, 0, -1.35, [0, '#fff0a0', 1, '#d98a00']); g.fill(); stroke(g, 0.03, '#8a5200');
      g.fillStyle = '#ffd23c'; star4(g, -0.2, -0.95, 0.1, 0.9);
    },
    hat_beanie: function (g) {
      g.beginPath(); g.moveTo(-0.68, -0.48); g.bezierCurveTo(-0.72, -1.2, 0.72, -1.2, 0.68, -0.48); g.closePath();
      g.fillStyle = '#4aa8ff'; g.fill();
      g.save(); g.clip();
      var cols = ['#4aa8ff', '#ffffff', '#ff5a7a', '#ffffff'];
      for (var i = -3; i < 4; i++) { g.fillStyle = cols[(i + 3) % 4]; g.beginPath(); g.moveTo(i * 0.2 - 0.3, -1.3); g.quadraticCurveTo(i * 0.28, -0.9, i * 0.2 + 0.0, -0.4); g.lineTo(i * 0.2 + 0.2, -0.4); g.quadraticCurveTo(i * 0.28 + 0.2, -0.9, i * 0.2 - 0.1, -1.3); g.fill(); }
      g.fillStyle = rg(g, -0.2, -1.0, 0.1, 0, -0.8, 0.9, [0, 'rgba(255,255,255,0.25)', 1, 'rgba(0,0,60,0.25)']); g.fillRect(-1, -1.5, 2, 1.2);
      g.restore();
      g.beginPath(); g.moveTo(-0.68, -0.48); g.bezierCurveTo(-0.72, -1.2, 0.72, -1.2, 0.68, -0.48); stroke(g, 0.05, '#1a4a8a');
      rr(g, -0.76, -0.62, 1.52, 0.3, 0.12); g.fillStyle = lg(g, 0, -0.62, 0, -0.32, [0, '#ffffff', 1, '#c9d6f2']); g.fill(); stroke(g, 0.04, '#6a7fb0');
      g.strokeStyle = 'rgba(100,120,170,0.5)'; g.lineWidth = 0.025; for (var j = -6; j <= 6; j++) { g.beginPath(); g.moveTo(j * 0.12, -0.6); g.lineTo(j * 0.12, -0.34); g.stroke(); }
      pompom(g, 0, -1.16, 0.2);
    },
    hat_ushanka: function (g) {
      [-1, 1].forEach(function (s) {
        g.save(); g.scale(s, 1);
        g.beginPath(); g.moveTo(0.5, -0.5); g.bezierCurveTo(0.9, -0.5, 0.95, 0.0, 0.8, 0.28); g.bezierCurveTo(0.65, 0.4, 0.5, 0.25, 0.5, 0.0); g.closePath();
        g.fillStyle = lg(g, 0.5, -0.5, 0.9, 0.3, [0, '#9a7a5a', 1, '#6a4a30']); g.fill(); stroke(g, 0.04, '#3e2a18'); g.restore();
      });
      g.beginPath(); g.moveTo(-0.72, -0.45); g.bezierCurveTo(-0.8, -1.1, 0.8, -1.1, 0.72, -0.45); g.closePath();
      g.fillStyle = lg(g, -0.5, -1.0, 0.5, -0.4, [0, '#b99b78', 1, '#7a5a3a']); g.fill(); stroke(g, 0.05, '#3e2a18');
      rr(g, -0.78, -0.66, 1.56, 0.3, 0.14); g.fillStyle = lg(g, 0, -0.66, 0, -0.36, [0, '#e9dcc6', 1, '#b79e7c']); g.fill(); stroke(g, 0.04, '#6a4a30');
      g.strokeStyle = 'rgba(90,60,30,0.4)'; g.lineWidth = 0.03; for (var i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 0.12, -0.64); g.lineTo(i * 0.12 + 0.03, -0.4); g.stroke(); }
      g.fillStyle = '#ffd23c'; starPoly(g, 0, -0.86, 0.17, 0.08, 5, 0); g.fill(); stroke(g, 0.025, '#8a5200');
    },
    hat_antlers: function (g) {
      [-1, 1].forEach(function (s) {
        g.save(); g.scale(s, 1);
        g.strokeStyle = '#6a4222'; g.lineWidth = 0.15; g.lineCap = 'round';
        g.beginPath(); g.moveTo(0.3, -0.55); g.bezierCurveTo(0.45, -0.9, 0.75, -1.05, 0.85, -1.4); g.stroke();
        g.lineWidth = 0.1; g.beginPath(); g.moveTo(0.52, -0.85); g.lineTo(0.28, -1.15); g.stroke();
        g.beginPath(); g.moveTo(0.7, -1.05); g.lineTo(1.05, -1.1); g.stroke();
        g.beginPath(); g.moveTo(0.8, -1.28); g.lineTo(0.62, -1.55); g.stroke();
        g.strokeStyle = '#a0683a'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(0.28, -0.6); g.bezierCurveTo(0.42, -0.9, 0.7, -1.0, 0.8, -1.35); g.stroke();
        g.fillStyle = '#e8283c'; circ(g, 0.34, -0.6, 0.09); g.fill(); g.fillStyle = '#2bb35a'; ell(g, 0.2, -0.56, 0.1, 0.05, 0.3); g.fill();
        g.restore();
      });
      rr(g, -0.62, -0.62, 1.24, 0.12, 0.06); g.fillStyle = '#c8182a'; g.fill(); stroke(g, 0.03, '#6c0a14');
    },
    hat_top: function (g) {
      rr(g, -0.4, -1.4, 0.8, 0.82, 0.07); g.fillStyle = lg(g, -0.4, 0, 0.4, 0, [0, '#4a4660', 0.4, '#232034', 1, '#0f0d1a']); g.fill(); stroke(g, 0.04, '#07050f');
      ell(g, 0, -1.4, 0.4, 0.1); g.fillStyle = '#2f2b45'; g.fill(); stroke(g, 0.035, '#07050f');
      rr(g, -0.4, -0.88, 0.8, 0.2, 0.03); g.fillStyle = '#c8182a'; g.fill();
      ell(g, 0, -0.58, 0.72, 0.14); g.fillStyle = lg(g, 0, -0.7, 0, -0.45, [0, '#3a3652', 1, '#0f0d1a']); g.fill(); stroke(g, 0.04, '#07050f');
      g.fillStyle = '#2bb35a'; ell(g, 0.28, -0.78, 0.15, 0.07, -0.5); g.fill(); ell(g, 0.12, -0.74, 0.14, 0.065, 0.3); g.fill();
      g.fillStyle = '#e8283c'; circ(g, 0.22, -0.74, 0.055); g.fill(); circ(g, 0.31, -0.7, 0.05); g.fill(); circ(g, 0.17, -0.68, 0.045); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.25)'; rr(g, -0.32, -1.3, 0.08, 0.38, 0.04); g.fill();
    },
    hat_star: function (g) {
      g.beginPath(); g.moveTo(-0.7, -0.5); g.bezierCurveTo(-0.5, -1.0, -0.1, -1.35, 0.05, -1.75); g.bezierCurveTo(0.3, -1.55, 0.65, -1.1, 0.7, -0.5); g.closePath();
      g.fillStyle = lg(g, -0.5, -1.6, 0.6, -0.5, [0, '#8a6bff', 0.55, '#4a3ab8', 1, '#241a74']); g.fill(); stroke(g, 0.05, '#150e4a');
      ell(g, 0, -0.5, 0.84, 0.16); g.fillStyle = lg(g, 0, -0.66, 0, -0.34, [0, '#6a52e0', 1, '#241a74']); g.fill(); stroke(g, 0.05, '#150e4a');
      g.fillStyle = '#ffe27a'; starPoly(g, -0.12, -1.0, 0.13, 0.06, 5, 0); g.fill(); starPoly(g, 0.22, -0.78, 0.09, 0.04, 5, 0.3); g.fill(); starPoly(g, 0.06, -1.3, 0.08, 0.035, 5, 0.1); g.fill();
      g.beginPath(); g.arc(-0.3, -0.72, 0.1, -1.2, 1.2); g.arc(-0.26, -0.72, 0.075, 1.2, -1.2, true); g.fill();
      g.fillStyle = '#fff'; star4(g, 0.15, -1.78, 0.12, 1);
    },
    hat_crown: function (g) {
      g.beginPath(); g.moveTo(-0.68, -0.45); g.lineTo(-0.72, -1.05); g.lineTo(-0.36, -0.82); g.lineTo(-0.16, -1.25); g.lineTo(0.05, -0.85); g.lineTo(0.28, -1.25); g.lineTo(0.38, -0.82); g.lineTo(0.72, -1.05); g.lineTo(0.68, -0.45); g.closePath();
      g.fillStyle = lg(g, 0, -1.3, 0, -0.45, [0, '#f4fbff', 0.5, '#a9d6ff', 1, '#5a9ae0']); g.fill(); stroke(g, 0.05, '#2f5ea8');
      rr(g, -0.7, -0.62, 1.4, 0.2, 0.08); g.fillStyle = lg(g, 0, -0.62, 0, -0.42, [0, '#ffffff', 1, '#8fc0f0']); g.fill(); stroke(g, 0.04, '#2f5ea8');
      g.fillStyle = '#e8283c'; circ(g, 0, -0.52, 0.065); g.fill(); g.fillStyle = '#4aa8ff'; circ(g, -0.36, -0.52, 0.05); g.fill(); circ(g, 0.36, -0.52, 0.05); g.fill();
      g.fillStyle = '#fff'; [[-0.16, -1.28], [0.28, -1.28], [-0.72, -1.08], [0.72, -1.08]].forEach(function (p) { circ(g, p[0], p[1], 0.06); g.fill(); });
      g.fillStyle = '#fff'; star4(g, 0.5, -1.0, 0.14, 0.9);
    }
  };
  function scarfBase(g, c1, c2, outline) {
    g.beginPath(); g.moveTo(-0.62, 0.52); g.bezierCurveTo(-0.5, 0.9, 0.5, 0.9, 0.62, 0.52); g.lineTo(0.66, 0.74); g.bezierCurveTo(0.5, 1.12, -0.5, 1.12, -0.66, 0.74); g.closePath();
    g.fillStyle = lg(g, 0, 0.5, 0, 1.1, [0, c1, 1, c2]); g.fill(); stroke(g, 0.045, outline);
  }
  function scarfTail(g, c1, c2, outline, fringe) {
    g.save(); g.translate(0.34, 0.9); g.rotate(-0.12);
    rr(g, 0, 0, 0.3, 0.52, 0.05); g.fillStyle = lg(g, 0, 0, 0.3, 0.5, [0, c1, 1, c2]); g.fill(); stroke(g, 0.04, outline);
    g.strokeStyle = fringe || c2; g.lineWidth = 0.045; for (var i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0.04 + i * 0.055, 0.5); g.lineTo(0.04 + i * 0.055, 0.62); g.stroke(); }
    g.restore();
  }
  function knit(g) {
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 0.03;
    for (var i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 0.12, 0.62); g.lineTo(i * 0.12 + 0.06, 0.82); g.stroke(); }
  }
  var SCARVES = {
    scarf_red: function (g) { scarfTail(g, '#f0384a', '#b0142a', '#6c0a14'); scarfBase(g, '#ff5a64', '#c8182a', '#6c0a14'); knit(g); },
    scarf_stripe: function (g) {
      scarfTail(g, '#3cc46a', '#1c8a46', '#0d5a2a');
      scarfBase(g, '#43d472', '#1c8a46', '#0d5a2a');
      g.save(); g.beginPath(); g.moveTo(-0.62, 0.52); g.bezierCurveTo(-0.5, 0.9, 0.5, 0.9, 0.62, 0.52); g.lineTo(0.66, 0.74); g.bezierCurveTo(0.5, 1.12, -0.5, 1.12, -0.66, 0.74); g.closePath(); g.clip();
      g.fillStyle = '#fff'; for (var i = -4; i <= 4; i++) { g.save(); g.translate(i * 0.3, 0.8); g.rotate(0.35); g.fillRect(-0.06, -0.5, 0.12, 1.0); g.restore(); }
      g.restore(); knit(g);
    },
    scarf_blue: function (g) {
      scarfTail(g, '#4a90f0', '#1f4fb0', '#12307a'); scarfBase(g, '#5aa4ff', '#2459c8', '#12307a');
      g.fillStyle = '#fff'; [[-0.4, 0.74], [-0.1, 0.84], [0.2, 0.78], [0.45, 0.7]].forEach(function (p) { starPoly(g, p[0], p[1], 0.075, 0.03, 6, 0); g.fill(); });
      knit(g);
    },
    scarf_candy: function (g) {
      scarfTail(g, '#fff', '#e0e4f0', '#b0142a');
      g.save(); g.translate(0.34, 0.9); g.rotate(-0.12); g.beginPath(); g.rect(0, 0, 0.3, 0.52); g.clip(); g.fillStyle = '#e8283c';
      for (var t = -1; t < 4; t++) { g.beginPath(); g.moveTo(0, t * 0.2); g.lineTo(0.3, t * 0.2 - 0.12); g.lineTo(0.3, t * 0.2 + 0.02); g.lineTo(0, t * 0.2 + 0.14); g.fill(); }
      g.restore();
      scarfBase(g, '#ffffff', '#e0e4f0', '#b0142a');
      g.save(); g.beginPath(); g.moveTo(-0.62, 0.52); g.bezierCurveTo(-0.5, 0.9, 0.5, 0.9, 0.62, 0.52); g.lineTo(0.66, 0.74); g.bezierCurveTo(0.5, 1.12, -0.5, 1.12, -0.66, 0.74); g.closePath(); g.clip();
      g.fillStyle = '#e8283c'; for (var i = -5; i <= 5; i++) { g.save(); g.translate(i * 0.22, 0.8); g.rotate(0.5); g.fillRect(-0.06, -0.5, 0.11, 1.0); g.restore(); }
      g.restore();
    },
    scarf_bell: function (g) {
      g.beginPath(); g.moveTo(-0.6, 0.55); g.bezierCurveTo(-0.5, 0.88, 0.5, 0.88, 0.6, 0.55); g.lineWidth = 0.1; g.strokeStyle = '#c8182a'; g.stroke();
      g.lineWidth = 0.03; g.strokeStyle = '#7a0c18'; g.stroke();
      [[-0.32, 0.8], [0.0, 0.88], [0.32, 0.8]].forEach(function (p) {
        circ(g, p[0], p[1] + 0.08, 0.13); g.fillStyle = rg(g, p[0] - 0.04, p[1] + 0.02, 0.01, p[0], p[1] + 0.08, 0.15, [0, '#fff6b0', 0.5, '#ffc928', 1, '#b87a00']); g.fill(); stroke(g, 0.03, '#7a4a00');
        g.fillStyle = '#7a4a00'; g.fillRect(p[0] - 0.07, p[1] + 0.1, 0.14, 0.025); circ(g, p[0], p[1] + 0.17, 0.02); g.fill();
      });
      g.fillStyle = '#2bb35a'; ell(g, -0.1, 0.62, 0.1, 0.045, -0.4); g.fill(); ell(g, 0.1, 0.62, 0.1, 0.045, 0.4); g.fill();
      g.fillStyle = '#e8283c'; circ(g, 0, 0.64, 0.045); g.fill();
    },
    scarf_gold: function (g) {
      [-1, 1].forEach(function (s) {
        g.save(); g.scale(s, 1);
        g.beginPath(); g.moveTo(0.04, 0.78); g.lineTo(0.62, 0.55); g.lineTo(0.66, 1.05); g.closePath();
        g.fillStyle = lg(g, 0, 0.6, 0.6, 1.0, [0, '#fff3a0', 0.5, '#ffc928', 1, '#c27a00']); g.fill(); stroke(g, 0.045, '#8a5200'); g.restore();
      });
      rr(g, -0.12, 0.66, 0.24, 0.26, 0.07); g.fillStyle = lg(g, 0, 0.66, 0, 0.92, [0, '#fff3a0', 1, '#d98a00']); g.fill(); stroke(g, 0.04, '#8a5200');
      g.fillStyle = '#fff'; star4(g, -0.4, 0.82, 0.09, 0.9);
    }
  };
  var FUR = ['#fffaf0', '#ffeed6', '#f6d8b0'];
  var TAN = '#c98a56';
  function drawEars(g) {
    [-1, 1].forEach(function (s) {
      g.save(); g.scale(s, 1);
      g.beginPath(); g.moveTo(0.28, -0.5); g.quadraticCurveTo(0.42, -1.05, 0.62, -0.98); g.quadraticCurveTo(0.84, -0.9, 0.74, -0.2); g.closePath();
      g.fillStyle = s < 0 ? TAN : FUR[1]; g.fill(); stroke(g, 0.04, '#8a5a38');
      g.beginPath(); g.moveTo(0.4, -0.5); g.quadraticCurveTo(0.5, -0.88, 0.62, -0.85); g.quadraticCurveTo(0.72, -0.8, 0.68, -0.4); g.closePath();
      g.fillStyle = '#ffb3c4'; g.fill(); g.restore();
    });
  }
  function drawFace(g, expr, t) {
    g.fillStyle = 'rgba(255,120,150,0.38)'; ell(g, -0.48, 0.2, 0.14, 0.09); g.fill(); ell(g, 0.48, 0.2, 0.14, 0.09); g.fill();
    g.strokeStyle = TAN; g.lineWidth = 0.06; g.lineCap = 'round';
    [[-0.12, -0.52, -0.1, -0.34], [0, -0.55, 0, -0.34], [0.12, -0.52, 0.1, -0.34]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    g.fillStyle = 'rgba(201,138,86,0.55)'; ell(g, -0.6, 0.0, 0.1, 0.05, 0.4); g.fill(); ell(g, 0.6, -0.04, 0.1, 0.05, -0.4); g.fill();
    var eyeY = 0.02;
    function eyeOpen(x, big) {
      var ry = big ? 0.2 : 0.18;
      ell(g, x, eyeY, 0.14, ry); g.fillStyle = rg(g, x, eyeY - 0.05, 0.02, x, eyeY, 0.2, [0, '#6a3a24', 0.5, '#3a2018', 1, '#1a0d08']); g.fill();
      g.fillStyle = '#fff'; circ(g, x - 0.04, eyeY - 0.07, 0.06); g.fill(); circ(g, x + 0.05, eyeY + 0.06, 0.028); g.fill();
    }
    function eyeClosed(x, happy) {
      g.strokeStyle = '#3a2018'; g.lineWidth = 0.065; g.beginPath();
      if (happy) { g.arc(x, eyeY + 0.08, 0.13, Math.PI * 1.1, Math.PI * 1.9); } else { g.arc(x, eyeY - 0.02, 0.13, Math.PI * 0.1, Math.PI * 0.9); }
      g.stroke();
    }
    if (expr === 'cheer') { eyeClosed(-0.28, true); eyeClosed(0.28, true); }
    else if (expr === 'wink') { eyeOpen(-0.28); eyeClosed(0.28, true); }
    else if (expr === 'sad') {
      eyeOpen(-0.28, true); eyeOpen(0.28, true);
      g.strokeStyle = '#3a2018'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(-0.45, -0.22); g.lineTo(-0.15, -0.3); g.moveTo(0.45, -0.22); g.lineTo(0.15, -0.3); g.stroke();
      g.fillStyle = 'rgba(120,200,255,0.9)'; ell(g, -0.4, 0.26, 0.04, 0.07); g.fill(); ell(g, 0.42, 0.3, 0.04, 0.07); g.fill();
    } else { eyeOpen(-0.28); eyeOpen(0.28); }
    g.beginPath(); g.moveTo(-0.07, 0.17); g.quadraticCurveTo(0, 0.13, 0.07, 0.17); g.quadraticCurveTo(0.05, 0.25, 0, 0.27); g.quadraticCurveTo(-0.05, 0.25, -0.07, 0.17);
    g.fillStyle = '#ff7a9c'; g.fill(); stroke(g, 0.02, '#c8406a');
    if (expr === 'cheer') {
      g.beginPath(); g.moveTo(-0.2, 0.3); g.quadraticCurveTo(0, 0.28, 0.2, 0.3); g.quadraticCurveTo(0.16, 0.62, 0, 0.6); g.quadraticCurveTo(-0.16, 0.62, -0.2, 0.3); g.closePath();
      g.fillStyle = '#7a1a2c'; g.fill(); stroke(g, 0.03, '#3a0a14');
      g.save(); g.clip(); g.fillStyle = '#ff7a8c'; ell(g, 0, 0.58, 0.12, 0.1); g.fill(); g.fillStyle = '#fff'; g.fillRect(-0.17, 0.27, 0.34, 0.06); g.restore();
    } else if (expr === 'sad') {
      g.strokeStyle = '#6a3a24'; g.lineWidth = 0.045; g.beginPath(); g.moveTo(0, 0.27); g.lineTo(0, 0.32); g.stroke();
      g.beginPath(); g.moveTo(-0.16, 0.46); g.quadraticCurveTo(-0.08, 0.34, 0, 0.36); g.quadraticCurveTo(0.08, 0.34, 0.16, 0.46); g.stroke();
    } else if (expr === 'happy' || expr === 'wink') {
      g.strokeStyle = '#6a3a24'; g.lineWidth = 0.045; g.beginPath(); g.moveTo(0, 0.27); g.lineTo(0, 0.33); g.stroke();
      g.beginPath(); g.moveTo(-0.17, 0.34); g.quadraticCurveTo(-0.08, 0.5, 0, 0.35); g.quadraticCurveTo(0.08, 0.5, 0.17, 0.34); g.stroke();
    } else {
      g.strokeStyle = '#6a3a24'; g.lineWidth = 0.045; g.beginPath(); g.moveTo(0, 0.27); g.lineTo(0, 0.33); g.stroke();
      g.beginPath(); g.moveTo(-0.12, 0.38); g.quadraticCurveTo(-0.05, 0.45, 0, 0.36); g.quadraticCurveTo(0.05, 0.45, 0.12, 0.38); g.stroke();
    }
    g.strokeStyle = 'rgba(120,90,70,0.55)'; g.lineWidth = 0.022;
    [-1, 1].forEach(function (s) { [[0.52, 0.22, 0.98, 0.14], [0.52, 0.3, 1.0, 0.32], [0.5, 0.38, 0.92, 0.5]].forEach(function (w) { g.beginPath(); g.moveTo(s * w[0], w[1]); g.lineTo(s * w[2], w[3]); g.stroke(); }); });
  }
  function drawMascot(g, k, expr, hat, scarf) {
    g.beginPath(); g.ellipse(0, 1.0, 0.74, 0.55, 0, 0, Math.PI * 2);
    g.fillStyle = lg(g, -0.5, 0.5, 0.6, 1.5, [0, FUR[0], 1, FUR[2]]); g.fill(); stroke(g, 0.045, '#8a5a38');
    [-1, 1].forEach(function (s) { ell(g, s * 0.42, 1.28, 0.18, 0.13); g.fillStyle = FUR[0]; g.fill(); stroke(g, 0.035, '#8a5a38'); g.strokeStyle = 'rgba(138,90,56,0.6)'; g.lineWidth = 0.02; g.beginPath(); g.moveTo(s * 0.42 - 0.04, 1.3); g.lineTo(s * 0.42 - 0.04, 1.37); g.moveTo(s * 0.42 + 0.04, 1.3); g.lineTo(s * 0.42 + 0.04, 1.37); g.stroke(); });
    (SCARVES[scarf] || SCARVES.scarf_red)(g);
    drawEars(g);
    g.save(); g.shadowColor = 'rgba(20,5,45,0.35)'; g.shadowBlur = 0.1 * k; g.shadowOffsetY = 0.03 * k;
    g.beginPath(); g.ellipse(0, 0.05, 0.8, 0.7, 0, 0, Math.PI * 2); g.fillStyle = rg(g, -0.25, -0.3, 0.05, 0, 0.1, 1.0, [0, '#ffffff', 0.55, FUR[1], 1, FUR[2]]); g.fill(); g.restore();
    g.beginPath(); g.ellipse(0, 0.05, 0.8, 0.7, 0, 0, Math.PI * 2); stroke(g, 0.05, '#8a5a38');
    drawFace(g, expr);
    (HATS[hat] || HATS.hat_santa)(g);
  }
  Art.MASCOT_MARGIN = 1.85;
  Art.mascot = function (expr, hat, scarf, px) {
    return Art.make('mascot:' + expr + ':' + hat + ':' + scarf, px, Art.MASCOT_MARGIN, function (g, k) { g.translate(0, 0.14); drawMascot(g, k, expr, hat, scarf); });
  };
  Art.hasHat = function (id) { return !!HATS[id]; };
  Art.hatIcon = function (id, px) { return Art.make('hati:' + id, px, 1.5, function (g) { g.translate(0, 0.8); g.scale(1.0, 1.0); (HATS[id] || HATS.hat_santa)(g); }); };
  Art.scarfIcon = function (id, px) { return Art.make('scarfi:' + id, px, 1.4, function (g) { g.translate(0, -0.78); g.scale(1.25, 1.25); (SCARVES[id] || SCARVES.scarf_red)(g); }); };
})();
/* 08_scene.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, Art = MC.Art;
  var Scene = MC.Scene = { cache: {} };
  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
  function lg(g, x0, y0, x1, y1, stops) { return Art.lg(g, x0, y0, x1, y1, stops); }
  function rg(g, x0, y0, r0, x1, y1, r1, stops) { return Art.rg(g, x0, y0, r0, x1, y1, r1, stops); }
  function pine(g, x, base, h, w, c1, c2, snow) {
    var tiers = 4;
    for (var i = 0; i < tiers; i++) {
      var t = i / tiers, y1 = base - h * (t * 0.78), tw = w * (1 - t * 0.62), th = h * 0.34;
      g.beginPath(); g.moveTo(x, y1 - th); g.lineTo(x + tw / 2, y1); g.lineTo(x - tw / 2, y1); g.closePath();
      g.fillStyle = lg(g, x - tw / 2, y1 - th, x + tw / 2, y1, [0, c1, 1, c2]); g.fill();
      if (snow) {
        g.fillStyle = snow; g.beginPath(); g.moveTo(x, y1 - th); g.lineTo(x + tw * 0.28, y1 - th * 0.45); g.quadraticCurveTo(x + tw * 0.1, y1 - th * 0.55, x, y1 - th * 0.42);
        g.quadraticCurveTo(x - tw * 0.1, y1 - th * 0.55, x - tw * 0.28, y1 - th * 0.45); g.closePath(); g.fill();
      }
    }
    g.fillStyle = '#4a3020'; g.fillRect(x - w * 0.05, base, w * 0.1, h * 0.08);
  }
  function house(g, x, base, w, h, wall, roof, snow, win, rng) {
    g.fillStyle = lg(g, x, base - h, x + w, base, [0, wall[0], 1, wall[1]]); g.fillRect(x, base - h, w, h);
    var rh = h * 0.55;
    g.beginPath(); g.moveTo(x - w * 0.08, base - h + 2); g.lineTo(x + w / 2, base - h - rh); g.lineTo(x + w * 1.08, base - h + 2); g.closePath();
    g.fillStyle = lg(g, x, base - h - rh, x + w, base - h, [0, roof[0], 1, roof[1]]); g.fill();
    g.fillStyle = snow; g.beginPath(); g.moveTo(x - w * 0.1, base - h + 4); g.lineTo(x + w / 2, base - h - rh - 3); g.lineTo(x + w * 1.1, base - h + 4);
    g.lineTo(x + w * 1.0, base - h + 9); for (var i = 0; i < 6; i++) { g.quadraticCurveTo(x + w * (1.0 - i / 6 - 0.08), base - h + 14, x + w * (1.0 - (i + 1) / 6), base - h + 9); }
    g.closePath(); g.fill();
    var cols = Math.max(1, Math.round(w / (h * 0.5))), rows = Math.max(1, Math.round(h / (w * 0.5)));
    if (win) {
      var ww = w / (cols * 2 + 1), wh = h / (rows * 2 + 1);
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var wx = x + ww * (1 + c * 2), wy = base - h + wh * (1 + r * 2), on = rng() > 0.12;
        if (on) {
          g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg(g, wx + ww / 2, wy + wh / 2, 1, wx + ww / 2, wy + wh / 2, ww * 1.6, [0, 'rgba(255,190,80,0.45)', 1, 'rgba(255,150,40,0)']); g.fillRect(wx - ww, wy - wh, ww * 3, wh * 3); g.restore();
          g.fillStyle = lg(g, wx, wy, wx, wy + wh, [0, '#fff2b0', 1, '#ffb347']);
        } else g.fillStyle = 'rgba(40,40,100,0.8)';
        g.fillRect(wx, wy, ww, wh);
        g.strokeStyle = 'rgba(70,40,30,0.8)'; g.lineWidth = Math.max(1, ww * 0.08); g.strokeRect(wx, wy, ww, wh);
        g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.stroke();
      }
    }
    g.fillStyle = wall[1]; g.fillRect(x + w * 0.7, base - h - rh * 0.75, w * 0.1, rh * 0.5);
    g.fillStyle = snow; g.fillRect(x + w * 0.68, base - h - rh * 0.78, w * 0.14, 4);
  }
  function lights(g, x0, y0, x1, y1, n, sag, rng) {
    var cols = ['#ff5a5a', '#ffd23c', '#5ad8ff', '#7bff8a', '#ff9aef'];
    g.strokeStyle = 'rgba(20,20,30,0.7)'; g.lineWidth = 1.2; g.beginPath();
    for (var i = 0; i <= n; i++) { var t = i / n, x = U.lerp(x0, x1, t), y = U.lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
    for (i = 0; i <= n; i++) {
      var t2 = i / n, bx = U.lerp(x0, x1, t2), by = U.lerp(y0, y1, t2) + Math.sin(t2 * Math.PI) * sag, c = cols[i % cols.length];
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg(g, bx, by, 0, bx, by, 7, [0, c, 1, 'rgba(0,0,0,0)']); g.fillRect(bx - 8, by - 8, 16, 16); g.restore();
      g.fillStyle = c; circ(g, bx, by, 2.2); g.fill();
    }
  }
  function xmasTree(g, x, base, h, w) {
    pine(g, x, base, h, w, '#1f9a52', '#0a5a2a', 'rgba(240,246,255,0.95)');
    var rng = U.mulberry32(5), cols = ['#ff4a4a', '#ffd23c', '#4aa8ff', '#ff8ad8', '#fff'];
    for (var i = 0; i < 26; i++) {
      var t = Math.pow(rng(), 0.8), y = base - h * (0.08 + t * 0.78), half = w * (1 - t * 0.7) * 0.4 * (0.4 + rng() * 0.6), px = x + (rng() * 2 - 1) * half;
      var c = cols[i % cols.length];
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg(g, px, y, 0, px, y, w * 0.06, [0, c, 1, 'rgba(0,0,0,0)']); g.fillRect(px - w * 0.06, y - w * 0.06, w * 0.12, w * 0.12); g.restore();
      g.fillStyle = c; circ(g, px, y, w * 0.018); g.fill();
    }
    var sy = base - h * 0.98;
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg(g, x, sy, 0, x, sy, w * 0.25, [0, 'rgba(255,230,120,0.9)', 1, 'rgba(255,200,0,0)']); g.fillRect(x - w * 0.25, sy - w * 0.25, w * 0.5, w * 0.5); g.restore();
    g.fillStyle = '#ffe27a'; Art.starPoly(g, x, sy, w * 0.1, w * 0.045, 5, 0); g.fill();
  }
  function snowman(g, x, base, s) {
    g.fillStyle = lg(g, x - s, base - s * 2, x + s, base, [0, '#ffffff', 1, '#c9d2f2']);
    circ(g, x, base - s * 0.55, s * 0.62); g.fill(); circ(g, x, base - s * 1.45, s * 0.45); g.fill(); circ(g, x, base - s * 2.1, s * 0.32); g.fill();
    g.fillStyle = '#2a2a3a'; circ(g, x - s * 0.1, base - s * 2.15, s * 0.03); g.fill(); circ(g, x + s * 0.1, base - s * 2.15, s * 0.03); g.fill();
    g.fillStyle = '#ff8a1f'; g.beginPath(); g.moveTo(x, base - s * 2.08); g.lineTo(x + s * 0.34, base - s * 2.0); g.lineTo(x, base - s * 1.98); g.fill();
    g.fillStyle = '#e8283c'; g.fillRect(x - s * 0.36, base - s * 1.82, s * 0.72, s * 0.14);
    g.fillStyle = '#2a2a3a'; g.fillRect(x - s * 0.26, base - s * 2.55, s * 0.52, s * 0.22); g.fillRect(x - s * 0.36, base - s * 2.36, s * 0.72, s * 0.06);
    g.fillStyle = '#2a2a3a'; [0.9, 1.3].forEach(function (d) { circ(g, x, base - s * d, s * 0.04); g.fill(); });
  }
  function giftBox(g, x, base, w, h, c1, c2) {
    g.fillStyle = c1; g.fillRect(x, base - h, w, h); g.fillStyle = c2; g.fillRect(x + w * 0.42, base - h, w * 0.16, h); g.fillRect(x, base - h * 0.55, w, h * 0.14);
    g.fillStyle = c2; g.beginPath(); g.ellipse(x + w / 2 - w * 0.12, base - h - h * 0.12, w * 0.16, h * 0.14, -0.5, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(x + w / 2 + w * 0.12, base - h - h * 0.12, w * 0.16, h * 0.14, 0.5, 0, 6.3); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x, base - h, w * 0.1, h);
  }
  function lamp(g, x, base, h) {
    g.fillStyle = '#2a2440'; g.fillRect(x - 2, base - h, 4, h); g.fillRect(x - 6, base - 4, 12, 4);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg(g, x, base - h, 0, x, base - h, h * 0.55, [0, 'rgba(255,200,100,0.7)', 0.4, 'rgba(255,170,60,0.22)', 1, 'rgba(255,150,40,0)']); g.fillRect(x - h * 0.6, base - h * 1.6, h * 1.2, h * 1.2); g.restore();
    g.fillStyle = '#fff2b0'; Art.rr(g, x - 6, base - h - 10, 12, 16, 3); g.fill(); g.fillStyle = '#2a2440'; g.fillRect(x - 8, base - h - 13, 16, 4);
  }
  function hills(g, W, y0, amp, col1, col2, seed, snowCol) {
    var rng = U.mulberry32(seed), p1 = rng() * 6, p2 = rng() * 6;
    g.beginPath(); g.moveTo(0, y0 + 2000);
    for (var x = 0; x <= W; x += 10) g.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x / W * 5 + p1)) - amp * 0.4 * Math.sin(x / W * 11 + p2));
    g.lineTo(W, y0 + 2000); g.closePath();
    g.fillStyle = lg(g, 0, y0 - amp * 1.5, 0, y0 + amp, [0, col1, 1, col2]); g.fill();
  }
  function glowBlob(g, x, y, r, c0, c1) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg(g, x, y, 0, x, y, r, [0, c0, 1, c1 || 'rgba(0,0,0,0)']); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  var THEMES = {
    bg_village: {
      sky: [0, '#0a1050', 0.4, '#1c2a94', 0.72, '#4a3cae', 0.92, '#9564c6'], stars: 150, moon: true, snow: 1,
      hills: [['#7266c8', '#5a4cb0'], ['#9a90e0', '#7e72cc']], horizon: 0.64, ground: ['#f2f5ff', '#b9c0f0'], village: true, tree: true, snowman: true
    },
    bg_aurora: {
      sky: [0, '#04112e', 0.45, '#0b2c5a', 0.8, '#14506e', 1, '#2a7a86'], stars: 220, aurora: true, snow: 0.7,
      hills: [['#2f6a8c', '#1f4a70'], ['#5a9ab8', '#3a7a9c']], horizon: 0.66, ground: ['#e8f7ff', '#a8d4ec'], pines: true
    },
    bg_sunset: {
      sky: [0, '#2a1a6a', 0.35, '#7a3a98', 0.65, '#e86a7a', 0.88, '#ffb060', 1, '#ffd88a'], stars: 40, sun: true, snow: 0.8,
      hills: [['#8a4a9a', '#5a2a78'], ['#c0709a', '#9a4a88']], horizon: 0.66, ground: ['#fff2e6', '#e8b8c8'], village: true, vdark: true, snowman: true
    },
    bg_blizzard: {
      sky: [0, '#46567f', 0.5, '#7a8cb4', 1, '#c4d2ea'], stars: 0, fog: true, snow: 2.6,
      hills: [['#a0b0d0', '#8898c0'], ['#c4d0e8', '#aab8d8']], horizon: 0.68, ground: ['#ffffff', '#d0dcf4'], pines: true, pinesLight: true
    },
    bg_forest: {
      sky: [0, '#04141c', 0.5, '#0a2e38', 1, '#1a5a56'], stars: 140, moon: true, snow: 0.9, fireflies: true,
      hills: [['#14484a', '#0c3438'], ['#1f6460', '#124c4a']], horizon: 0.66, ground: ['#e2f7f2', '#9ad0c6'], pines: true, bigPines: true
    }
  };
  Scene.theme = function (id) { return THEMES[id] || THEMES.bg_village; };
  function renderTheme(id, W, H) {
    var T = Scene.theme(id), cv = Art.mkCanvas(Math.max(2, Math.round(W)), Math.max(2, Math.round(H))), g = cv.getContext('2d');
    var s = Math.min(W, H), rng = U.mulberry32(U.hashStr(id)), hz = H * T.horizon, i;
    g.fillStyle = lg(g, 0, 0, 0, H, T.sky); g.fillRect(0, 0, W, H);
    for (i = 0; i < T.stars; i++) {
      var sx = rng() * W, sy = rng() * hz * 0.9, sr = 0.4 + rng() * 1.3;
      g.fillStyle = 'rgba(255,255,' + (230 + Math.floor(rng() * 25)) + ',' + (0.35 + rng() * 0.6) + ')'; circ(g, sx, sy, sr); g.fill();
    }
    if (T.moon) {
      var mx = W * 0.2, my = H * 0.14, mr = s * 0.055;
      glowBlob(g, mx, my, mr * 5, 'rgba(210,225,255,0.45)', 'rgba(150,180,255,0)');
      g.fillStyle = lg(g, mx - mr, my - mr, mx + mr, my + mr, [0, '#ffffff', 1, '#cdd8f8']); circ(g, mx, my, mr); g.fill();
      g.fillStyle = 'rgba(150,165,210,0.35)'; circ(g, mx - mr * 0.3, my - mr * 0.2, mr * 0.22); g.fill(); circ(g, mx + mr * 0.35, my + mr * 0.3, mr * 0.16); g.fill();
    }
    if (T.sun) {
      var sx0 = W * 0.5, sy0 = hz - s * 0.02, sr0 = s * 0.2;
      glowBlob(g, sx0, sy0, sr0 * 3, 'rgba(255,220,130,0.8)', 'rgba(255,120,60,0)');
      g.fillStyle = lg(g, 0, sy0 - sr0, 0, sy0 + sr0, [0, '#fff6c0', 1, '#ffb040']); circ(g, sx0, sy0, sr0); g.fill();
    }
    if (T.aurora) {
      g.save(); g.globalCompositeOperation = 'lighter';
      var cols = [['rgba(60,255,160,0.0)', 'rgba(60,255,160,0.55)', 'rgba(60,200,255,0.0)'], ['rgba(160,90,255,0.0)', 'rgba(150,100,255,0.4)', 'rgba(60,120,255,0.0)'], ['rgba(80,255,200,0.0)', 'rgba(80,255,220,0.35)', 'rgba(60,160,255,0.0)']];
      for (var b = 0; b < 3; b++) {
        var by = H * (0.12 + b * 0.1), amp = s * 0.1, ph = b * 1.7;
        for (var x = 0; x < W; x += 6) {
          var yy = by + Math.sin(x / W * 5 + ph) * amp + Math.sin(x / W * 13 + ph) * amp * 0.25, hh = s * (0.34 + 0.1 * Math.sin(x / W * 7 + ph));
          g.fillStyle = lg(g, 0, yy - hh * 0.2, 0, yy + hh, [0, cols[b][0], 0.3, cols[b][1], 1, cols[b][2]]); g.fillRect(x, yy - hh * 0.2, 7, hh * 1.2);
        }
      }
      g.restore();
    }
    glowBlob(g, W * 0.5, hz, Math.max(W, H) * 0.55, T.sun ? 'rgba(255,170,90,0.35)' : 'rgba(160,120,230,0.28)', 'rgba(0,0,0,0)');
    hills(g, W, hz, s * 0.09, T.hills[0][0], T.hills[0][1], 3, null);
    if (T.village) {
      var vr = U.mulberry32(77), vx = 0;
      while (vx < W) {
        var hw = s * (0.05 + vr() * 0.05), hh = hw * (0.8 + vr() * 0.5);
        var base = hz + s * 0.02;
        house(g, vx, base, hw, hh, T.vdark ? ['#4a2a6a', '#34204e'] : ['#3b3490', '#2b2670'], T.vdark ? ['#5a2a5a', '#3a1a48'] : ['#4a3aa0', '#2f2680'], 'rgba(235,240,255,0.9)', true, vr);
        vx += hw * (1.15 + vr() * 0.5);
      }
    }
    if (T.pines) {
      var pr = U.mulberry32(91), px = -20;
      while (px < W + 20) {
        var ph2 = s * (T.bigPines ? 0.34 : 0.2) * (0.6 + pr() * 0.7), pw = ph2 * 0.52;
        pine(g, px, hz + s * 0.04, ph2, pw, T.pinesLight ? '#6a8aa0' : '#1c6a50', T.pinesLight ? '#4a6a88' : '#0e3a34', 'rgba(235,245,255,0.95)');
        px += pw * (0.5 + pr() * 0.5);
      }
    }
    hills(g, W, hz + s * 0.05, s * 0.07, T.hills[1][0], T.hills[1][1], 9, null);
    if (T.fog) {
      for (i = 0; i < 6; i++) { var fy = hz * (0.35 + i * 0.12); g.fillStyle = lg(g, 0, fy - 60, 0, fy + 60, [0, 'rgba(255,255,255,0)', 0.5, 'rgba(255,255,255,0.28)', 1, 'rgba(255,255,255,0)']); g.fillRect(0, fy - 60, W, 120); }
    }
    var base2 = H * 0.86, big = s * 0.36;
    if (T.village) {
      var wr = U.mulberry32(5);
      house(g, -big * 0.25, base2, big * 0.7, big * 0.62, ['#7a4a6a', '#4e2c52'], ['#b24a4a', '#6c2a3e'], '#f4f7ff', true, wr);
      house(g, W - big * 0.55, base2, big * 0.62, big * 0.78, ['#6a4a7a', '#42305c'], ['#4a7ab2', '#2a4a7c'], '#f4f7ff', true, wr);
      lights(g, -big * 0.25, base2 - big * 0.62 + 4, big * 0.45, base2 - big * 0.62 + 4, 12, 7, wr);
      if (T.tree) xmasTree(g, W - big * 1.05, base2 + s * 0.01, big * 1.3, big * 0.7);
      lamp(g, W * 0.12 + big * 0.5, base2 + s * 0.01, s * 0.2);
    }
    if (T.bigPines) {
      var br = U.mulberry32(21);
      for (i = 0; i < 4; i++) { var bx = (i < 2 ? -s * 0.05 + i * s * 0.17 : W + s * 0.05 - (i - 2) * s * 0.17); pine(g, bx, base2 + s * 0.04, s * (0.5 + br() * 0.15), s * 0.28, '#18705a', '#0a3a34', 'rgba(235,245,255,0.95)'); }
    } else if (T.pines && !T.village) {
      var cr = U.mulberry32(33);
      for (i = 0; i < 4; i++) { var cx = (i < 2 ? s * 0.02 + i * s * 0.16 : W - s * 0.02 - (i - 2) * s * 0.16); pine(g, cx, base2 + s * 0.04, s * (0.38 + cr() * 0.1), s * 0.2, T.pinesLight ? '#7b9ab4' : '#1d7a56', T.pinesLight ? '#5a7a98' : '#0c4034', 'rgba(240,248,255,0.95)'); }
    }
    var gy = H * 0.84;
    g.beginPath(); g.moveTo(0, H); g.lineTo(0, gy + s * 0.01);
    for (var gx = 0; gx <= W; gx += 12) g.lineTo(gx, gy - Math.sin(gx / W * 6 + 1) * s * 0.012 - Math.sin(gx / W * 15) * s * 0.006);
    g.lineTo(W + 2, gy - Math.sin(6 + 1) * s * 0.012); g.lineTo(W + 2, H); g.closePath(); g.fillStyle = lg(g, 0, gy - 20, 0, H, [0, T.ground[0], 1, T.ground[1]]); g.fill();
    var sr2 = U.mulberry32(8);
    for (i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + sr2() * 0.6) + ')'; circ(g, sr2() * W, gy + sr2() * (H - gy), 0.6 + sr2() * 1.2); g.fill(); }
    if (T.snowman) snowman(g, W * 0.1 + s * 0.02, H * 0.94, s * 0.07);
    if (T.village || T.snowman) { giftBox(g, W * 0.1 + s * 0.14, H * 0.965, s * 0.1, s * 0.07, '#e63946', '#ffd23c'); giftBox(g, W - s * 0.34, H * 0.975, s * 0.08, s * 0.06, '#2fb55a', '#e63946'); }
    var vg = rg(g, W / 2, H * 0.45, Math.min(W, H) * 0.2, W / 2, H * 0.45, Math.max(W, H) * 0.75, [0, 'rgba(6,8,50,0.18)', 1, 'rgba(6,8,50,0.0)']);
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return cv;
  }
  Scene.get = function (id, W, H) {
    W = Math.round(W / 4) * 4; H = Math.round(H / 4) * 4;
    var key = id + '@' + W + 'x' + H;
    if (Scene.cache[key]) return Scene.cache[key];
    var keys = Object.keys(Scene.cache);
    if (keys.length > 8) delete Scene.cache[keys[0]];
    var c = renderTheme(id, W, H);
    Scene.cache[key] = c;
    return c;
  };
  function SnowField() { this.flakes = []; this.w = 0; this.h = 0; this.density = 1; this.t = 0; this.fireflies = false; this.stars = []; }
  SnowField.prototype.setup = function (w, h, density, fireflies) {
    this.w = w; this.h = h; this.density = density; this.fireflies = !!fireflies;
    var n = Math.min(220, Math.round(w * h / 11000 * density));
    this.flakes.length = 0;
    var rng = Math.random;
    for (var i = 0; i < n; i++) this.flakes.push(this._flake(rng, true));
    this.stars.length = 0;
    var sr = U.mulberry32(99);
    for (i = 0; i < 26; i++) this.stars.push({ x: sr() * w, y: sr() * h * 0.5, r: 2 + sr() * 3.5, p: sr() * 6.28, sp: 0.8 + sr() * 1.6 });
    this.flies = [];
    if (fireflies) for (i = 0; i < 26; i++) this.flies.push({ x: rng() * w, y: h * (0.45 + rng() * 0.45), p: rng() * 6.28, s: 8 + rng() * 14 });
  };
  SnowField.prototype._flake = function (rng, anywhere) {
    return { x: rng() * this.w, y: anywhere ? rng() * this.h : -10, r: 1 + rng() * 2.6, vy: 22 + rng() * 38, vx: (rng() - 0.5) * 18, ph: rng() * 6.28, a: 0.45 + rng() * 0.5 };
  };
  SnowField.prototype.update = function (dt) {
    this.t += dt;
    for (var i = 0; i < this.flakes.length; i++) {
      var f = this.flakes[i];
      f.y += f.vy * dt * (0.6 + this.density * 0.4); f.x += (f.vx + Math.sin(this.t * 0.9 + f.ph) * 14) * dt;
      if (f.y > this.h + 8 || f.x < -20 || f.x > this.w + 20) { f.y = -8; f.x = Math.random() * this.w; }
    }
    if (this.flies) this.flies.forEach(function (f) { f.p += dt * 0.7; });
  };
  SnowField.prototype.draw = function (g, alphaMul) {
    g.save();
    g.fillStyle = '#fff';
    for (var j = 0; j < this.stars.length; j++) {
      var st = this.stars[j], a = 0.25 + 0.75 * Math.max(0, Math.sin(this.t * st.sp + st.p));
      if (a > 0.3) { g.globalAlpha = a * 0.8 * (alphaMul || 1); Art.star4(g, st.x, st.y, st.r, 1); }
    }
    g.fillStyle = '#fff';
    for (var i = 0; i < this.flakes.length; i++) {
      var f = this.flakes[i]; g.globalAlpha = f.a * (alphaMul || 1);
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.2832); g.fill();
    }
    if (this.flies) {
      g.globalCompositeOperation = 'lighter';
      for (var k = 0; k < this.flies.length; k++) {
        var fl = this.flies[k], fx = fl.x + Math.sin(fl.p) * fl.s, fy = fl.y + Math.cos(fl.p * 1.3) * fl.s * 0.6, fa = 0.3 + 0.7 * Math.max(0, Math.sin(fl.p * 2.1));
        g.globalAlpha = fa * (alphaMul || 1);
        g.drawImage(flyGlow(), fx - 12, fy - 12);
      }
    }
    g.restore();
  };
  function flyGlow() {
    if (Scene._flyGlow) return Scene._flyGlow;
    var c = Art.mkCanvas(24, 24), x = c.getContext('2d');
    x.fillStyle = rg(x, 12, 12, 0, 12, 12, 12, [0, 'rgba(230,255,120,1)', 0.3, 'rgba(160,255,90,0.5)', 1, 'rgba(100,255,60,0)']);
    x.fillRect(0, 0, 24, 24);
    return (Scene._flyGlow = c);
  }
  Scene.SnowField = SnowField;
  var BULB_COLS = ['#ff5a5a', '#ffd23c', '#4ac8ff', '#7bff8a', '#ff9aef'];
  function bulbSprites() {
    if (Scene._bulbs) return Scene._bulbs;
    Scene._bulbs = BULB_COLS.map(function (c) {
      var cv = Art.mkCanvas(40, 40), g = cv.getContext('2d');
      g.fillStyle = rg(g, 20, 20, 0, 20, 20, 20, [0, c, 0.25, U.rgba(c, 0.5), 1, U.rgba(c, 0)]); g.fillRect(0, 0, 40, 40);
      g.fillStyle = rg(g, 18, 18, 1, 20, 20, 7, [0, '#ffffff', 0.4, c, 1, U.shade(c, -0.3)]); circ(g, 20, 20, 5.5); g.fill();
      return cv;
    });
    return Scene._bulbs;
  }
  Scene.drawDecor = function (g, id, f, t, scale) {
    if (!id || id === 'decor_none') return;
    if (id === 'decor_garland') {
      var n = Math.max(8, Math.round(f.w / 44)), sprites = bulbSprites(), y0 = f.y + 4;
      g.save(); g.strokeStyle = 'rgba(15,40,30,0.85)'; g.lineWidth = 2.2; g.beginPath();
      for (var i = 0; i <= n * 4; i++) { var tt = i / (n * 4), seg = (tt * n) % 1, x = f.x + f.w * tt, y = y0 + Math.sin(seg * Math.PI) * 14; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
      for (i = 0; i <= n; i++) {
        var bx = f.x + f.w * (i / n), by = y0 + 1, on = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7);
        g.globalAlpha = 0.55 + 0.45 * on; g.drawImage(bulbSprites()[i % 5], bx - 15, by - 8, 30, 30);
      }
      g.restore();
    } else if (id === 'decor_candy') {
      var y1 = f.y + f.h - 12, h = 14;
      g.save();
      g.fillStyle = '#fff'; Art.rr(g, f.x, y1, f.w, h, 7); g.fill();
      g.clip(); g.fillStyle = '#e8283c';
      for (var x2 = f.x - 40; x2 < f.x + f.w + 40; x2 += 28) { g.beginPath(); g.moveTo(x2, y1 + h); g.lineTo(x2 + 14, y1 + h); g.lineTo(x2 + 28, y1); g.lineTo(x2 + 14, y1); g.closePath(); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(f.x, y1 + 2, f.w, 3);
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(f.x, y1 + h - 3, f.w, 3);
      g.restore();
    } else if (id === 'decor_pine') {
      [-1, 1].forEach(function (s) {
        var cx = s < 0 ? f.x : f.x + f.w, cy = f.y;
        g.save(); g.translate(cx, cy); g.scale(-s, 1);
        for (var b = 0; b < 5; b++) {
          g.save(); g.rotate(0.15 + b * 0.22); var len = 90 + b * 8;
          g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke();
          for (var k = 0; k < 14; k++) { var px = 8 + k * (len / 15); g.strokeStyle = k % 2 ? '#1f8a48' : '#2aa85a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(px, 0); g.lineTo(px + 8, -13 - (k % 3) * 2); g.moveTo(px, 0); g.lineTo(px + 8, 13 + (k % 3) * 2); g.stroke(); }
          g.fillStyle = 'rgba(245,250,255,0.95)'; for (k = 0; k < 4; k++) { g.beginPath(); g.ellipse(14 + k * 20, -3, 9, 3.6, 0, 0, 6.3); g.fill(); }
          g.restore();
        }
        g.fillStyle = '#e8283c'; [[30, 24], [58, 52], [24, 60]].forEach(function (p) { circ(g, p[0], p[1], 4.5); g.fill(); });
        g.restore();
      });
    } else if (id === 'decor_dust') {
      g.save(); g.fillStyle = '#ffe27a';
      for (var d = 0; d < 26; d++) {
        var ph = d * 2.399, px2 = f.x + ((Math.sin(ph) * 0.5 + 0.5) * f.w + t * (6 + (d % 5) * 3)) % f.w, py2 = f.y + ((Math.cos(ph * 1.3) * 0.5 + 0.5) * f.h + t * (10 + (d % 4) * 4)) % f.h;
        g.globalAlpha = 0.25 + 0.5 * Math.max(0, Math.sin(t * 2 + d)); Art.star4(g, px2, py2, 3 + (d % 3), 1);
      }
      g.restore();
    }
  };
})();
/* 09_round.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, CFG = MC.CFG, Art = MC.Art;
  function diffAt(te) {
    var d = CFG.difficulty, i;
    if (te <= d[0].t) return d[0];
    for (i = 1; i < d.length; i++) {
      if (te <= d[i].t) {
        var a = d[i - 1], b = d[i], k = (te - a.t) / (b.t - a.t), o = { t: te };
        ['gap', 'sizeMin', 'sizeMax', 'air', 'hazard', 'golden', 'snow'].forEach(function (key) { o[key] = a[key] + (b[key] - a[key]) * k; });
        return o;
      }
    }
    return d[d.length - 1];
  }
  MC.diffAt = diffAt;
  var MAX_PARTS = 300;
  function Round(opts) {
    this.mode = opts.mode || 'classic';
    this.modeCfg = MC.MODES[this.mode];
    this.hooks = opts.hooks || {};
    this.field = opts.field; this.R = opts.R;
    this.timed = this.modeCfg.timed;
    this.duration = CFG.round.classicSeconds;
    this.lives = this.modeCfg.lives; this.maxLives = CFG.round.maxLives;
    this.carry = { snow: 0, magnet: 0, shield: 0 };
    var c = opts.carry || {}; CFG.boosterOrder.forEach(function (k) { this.carry[k] = c[k] | 0; }, this);
    this.consume = opts.consume || function () { return true; };
    this.trail = opts.trail || 'trail_spark';
    this.dailyMod = opts.dailyMod || null;
    this.assist = opts.assist || 0;
    this.seed = (opts.seed !== undefined && opts.seed !== null) ? opts.seed : ((Math.random() * 4294967296) >>> 0);
    this.rng = U.mulberry32(this.seed);                 // ТОЛЬКО для спавна (детерминируется seed'ом дня)
    this.hintFor = opts.hintFor || function () { return false; };
    this.state = 'ready'; this.readyT = CFG.round.countdown; this._lastCount = 4;
    this.t = 0; this.st = 0; this.paused = false;
    this.score = 0; this.combo = 0; this.comboT = 0; this.maxCombo = 0; this.mult = 1;
    this.azart = 0; this.vortexT = 0; this.vortexCount = 0;
    this.slowT = 0; this.slowFactor = 1; this.timeScale = 1; this.magnetT = 0; this.shield = false;
    this.boostCd = 0; this.boostActive = { snow: 0, magnet: 0, shield: 0 };
    this.invuln = 0; this.hazardGrace = 0;
    this.counts = { mandarin: 0, cane: 0, gift: 0, golden: 0, snow: 0 };
    this.goodTotal = 0; this.errors = 0; this.shieldBlocks = 0; this.tierUps = 0; this.taps = 0; this.missTaps = 0;
    this.boostUsed = { snow: 0, magnet: 0, shield: 0 };
    this.objs = []; this.parts = []; this.freeParts = []; this.floats = []; this.rings = [];
    this.nid = 1; this.queue = []; this.nextWave = 0.7; this.lastHazardT = -99; this.spawnLog = [];
    this.hintShownIn = {};
    this.mood = { name: 'calm', t: 0 }; this.shake = 0; this.flash = 0; this.flashColor = '255,60,60';
    this.banner = null; this.comboPop = 0; this.endReason = null; this.continued = false; this.settled = false;
    this.lifeFlash = 0; this.tapMarks = [];
  }
  MC.Round = Round;
  var P = Round.prototype;
  P.emit = function (name, data) { if (this.hooks.emit) { try { this.hooks.emit(name, data); } catch (e) { U.warn('[round.emit]', name, e); } } };
  P.relayout = function (nf, nR) {
    var of = this.field, kx = nf.w / of.w, ky = nf.h / of.h, kr = nR / this.R, i;
    for (i = 0; i < this.objs.length; i++) {
      var o = this.objs[i];
      o.x = nf.x + (o.x - of.x) * kx; o.y = nf.y + (o.y - of.y) * ky;
      o.vx *= kx; o.vy *= ky; o.g *= ky; o.r *= kr;
    }
    this.field = nf; this.R = nR;
  };
  P.beginReady = function (sec) { this.state = 'ready'; this.readyT = sec; this._lastCount = Math.ceil(sec) + 1; };
  P.isPlaying = function () { return this.state === 'play' && !this.paused; };
  P.end = function (reason) {
    if (this.state === 'ended') return;
    this.state = 'ended'; this.endReason = reason;
    this.objs.length = 0; this.queue.length = 0;
    this.emit('end', reason);
  };
  P.continueRun = function () {
    if (this.state !== 'ended' || this.endReason !== 'lives') return false;
    this.lives = CFG.round.continueLives; this.continued = true; this.endReason = null;
    this.combo = 0; this.comboT = 0; this.mult = 1; this.objs.length = 0; this.queue.length = 0;
    this.nextWave = this.st + 0.6; this.invuln = 1.5;
    this.beginReady(CFG.round.resumeCountdown);
    return true;
  };
  P.update = function (dtIn) {
    if (this.paused || this.state === 'ended') return;
    var dt = Math.min(dtIn, 0.05);
    this.tm = (this.tm || 0) + dt;
    if (this.state === 'ready') {
      this.readyT -= dt;
      var n = Math.ceil(this.readyT);
      if (n < this._lastCount && n >= 1) { this._lastCount = n; this.emit('count', n); }
      if (this.readyT <= 0) { this.state = 'play'; this.emit('go'); }
      this._fx(dt);
      return;
    }
    this.t += dt;
    this._boosters(dt);
    var target = 1;
    if (this.slowT > 0) target = this.slowFactor;
    this.timeScale += (target - this.timeScale) * Math.min(1, dt * 8);
    var sdt = dt * this.timeScale;
    this.st += sdt;                                   // «время потока»: при замедлении волны тоже редеют
    this._spawner(dt);
    this._objects(sdt, dt);
    this._comboTimer(dt);
    this._vortex(dt);
    this._fx(dt);
    if (this.invuln > 0) this.invuln -= dt;
    if (this.hazardGrace > 0) this.hazardGrace -= dt;
    if (this.boostCd > 0) this.boostCd -= dt;
    if (this.timed) {
      var left = this.duration - this.t;
      if (left <= 10 && Math.ceil(left) !== this._lastTick) { this._lastTick = Math.ceil(left); if (left > 0) this.emit('tick', this._lastTick); }
      if (left <= 0) { this.end('time'); }
    }
  };
  P.timeLeft = function () { return this.timed ? Math.max(0, this.duration - this.t) : 0; };
  P.mult_ = function () { return MC.comboMult(this.combo); };
  P._comboTimer = function (dt) {
    if (this.combo <= 0) return;
    var any = false; for (var i = 0; i < this.objs.length; i++) { var o = this.objs[i]; if (!o.dead && o.kind === 'good' && o.y < this.field.y + this.field.h) { any = true; break; } }
    if (any) this.comboT -= dt;
    if (this.comboT <= 0) this._breakCombo('timeout');
  };
  P._breakCombo = function (why) {
    if (this.combo >= 5 && why === 'timeout') this.emit('comboBreak', this.combo);
    this.combo = 0; this.comboT = 0; this.mult = 1;
  };
  P._vortex = function (dt) {
    if (this.vortexT > 0) {
      this.vortexT -= dt;
      this.azart = Math.max(0, CFG.azartMax * (this.vortexT / CFG.vortex.duration));
      if (this.vortexT <= 0) { this.vortexT = 0; this.azart = 0; this.emit('vortexEnd'); }
    }
  };
  P._addAzart = function (v) {
    if (this.vortexT > 0) return;
    this.azart += v;
    if (this.azart >= CFG.azartMax) {
      this.azart = CFG.azartMax; this.vortexT = CFG.vortex.duration; this.vortexCount++;
      this.emit('vortex'); this.banner = { text: 'МАНДАРИНОВЫЙ ВИХРЬ!', t: 1.6, color: '#ffd23c' };
      this._ring(this.field.x + this.field.w / 2, this.field.y + this.field.h * 0.5, this.field.w * 0.7, '255,200,60');
    }
  };
  P._boosters = function (dt) {
    var b = this.boostActive;
    if (this.slowT > 0) { this.slowT -= dt; if (this.slowT <= 0) { this.slowT = 0; this.slowFactor = 1; } }
    if (b.snow > 0) b.snow -= dt;
    if (this.magnetT > 0) { this.magnetT -= dt; if (this.magnetT < 0) this.magnetT = 0; }
    if (b.magnet > 0) b.magnet -= dt;
  };
  P.useBooster = function (kind) {
    if (this.state !== 'play' || this.paused) return false;
    if (!this.carry[kind] || this.carry[kind] <= 0) return false;
    if (this.boostCd > 0) return false;
    if ((kind === 'snow' && this.boostActive.snow > 0) || (kind === 'magnet' && this.magnetT > 0) || (kind === 'shield' && this.shield)) return false;
    if (!this.consume(kind)) return false;                 // списание из профиля
    this.carry[kind]--; this.boostCd = CFG.boosterCooldown; this.boostUsed[kind]++;
    var f = this.field, cx = f.x + f.w / 2;
    if (kind === 'snow') {
      var bc = CFG.boosters.snow; this.slowT = Math.max(this.slowT, bc.duration); this.slowFactor = Math.min(this.slowFactor, bc.factor); this.boostActive.snow = bc.duration;
      this._ring(cx, f.y + f.h * 0.5, f.w * 0.6, '140,210,255');
      this._burst(cx, f.y + f.h * 0.5, '#bfe8ff', 26, 320, 'snow');
    } else if (kind === 'magnet') {
      this.magnetT = CFG.boosters.magnet.duration; this.boostActive.magnet = this.magnetT;
      this._ring(cx, f.y + f.h * 0.78, f.w * 0.5, '255,120,120');
    } else {
      this.shield = true; this.boostActive.shield = 1;
      this._ring(cx, f.y + f.h * 0.7, f.w * 0.5, '110,180,255');
    }
    this.emit('booster', kind);
    return true;
  };
  P._countAlivePredicted = function () {
    var n = 0, air = this._curAir || 2.5, hz = 0;
    for (var i = this.spawnLog.length - 1; i >= 0; i--) { var s = this.spawnLog[i]; if (this.st - s.t > air) break; n++; if (s.bad) hz++; }
    return { n: n, hz: hz };
  };
  P._pickType = function (d, forceBad) {
    var rng = this.rng, m = this.dailyMod || {};
    if (forceBad) return (this.t >= CFG.rottenFrom && rng() < 0.5) ? 'rotten' : 'cracker';
    var r = rng();
    var pg = d.golden * (m.golden || 1), ps = d.snow * (m.snow || 1);
    if (r < pg) return 'golden';
    if (r < pg + ps) return 'snow';
    var w = CFG.goodWeights;
    return U.weighted(rng, [['mandarin', w.mandarin], ['cane', w.cane], ['gift', w.gift * (m.gifts || 1)]]);
  };
  P._spawner = function (dt) {
    var te = this.t + this.assist, d = diffAt(te), m = this.dailyMod || {}, i;
    d = Object.assign({}, d);
    if (m.air) d.air *= m.air;
    this._curAir = d.air;
    for (i = this.queue.length - 1; i >= 0; i--) { if (this.st >= this.queue[i].at) { var q = this.queue.splice(i, 1)[0]; this._spawnObj(q.type, d); } }
    if (this.st < this.nextWave) return;
    var rng = this.rng, pred = this._countAlivePredicted();
    var size = Math.round(d.sizeMin + rng() * (d.sizeMax - d.sizeMin));
    if (pred.n + size > CFG.maxAlive) size = Math.max(0, CFG.maxAlive - pred.n);
    var types = [];
    for (i = 0; i < size; i++) types.push(this._pickType(d, false));
    var canBad = this.t >= CFG.firstHazardAt && pred.hz < CFG.maxHazardsAlive && (this.st - this.lastHazardT) >= CFG.hazardGap && types.length >= 1;
    var hz = d.hazard * (m.hazard || 1);
    if (canBad && rng() < hz * Math.max(1, d.sizeMax * 0.55)) {
      var bt = this._pickType(d, true);
      var needHint = (bt === 'cracker' || bt === 'rotten') && !this.hintShownIn[bt] && this.hintFor(bt);
      this.lastHazardT = this.st;
      if (needHint) {
        this.hintShownIn[bt] = true;
        this.banner = { text: MC.HINTS[bt], t: 1.8, color: '#ff8a7a', hazard: bt };
        this.emit('hint', bt);
        this.queue.push({ at: this.st + 1.5, type: bt });
      } else types.push(bt);
    } else rng();                                     // фиксируем число обращений к rng → стабильная последовательность
    for (i = 0; i < types.length; i++) this._spawnObj(types[i], d);
    this.nextWave = this.st + d.gap * (0.85 + rng() * 0.3);
  };
  P._spawnObj = function (type, d) {
    var f = this.field, rng = this.rng, R = this.R, cfgI = CFG.items[type];
    var airT = d.air * (0.9 + rng() * 0.2);          // полное время полёта
    var tA = airT * (0.46 + rng() * 0.08);           // время до вершины
    var entry = rng(), side = entry < 0.78 ? 'b' : (entry < 0.89 ? 'l' : 'r');
    var best = null, bestScore = -1, c, ax, ay, x0, y0, tries = 6;
    for (c = 0; c < tries; c++) {
      var rx = rng(), ry = rng();
      if (side === 'b') { ax = f.x + f.w * (0.1 + 0.8 * rx); ay = f.y + f.h * (0.2 + 0.4 * ry); }
      else if (side === 'l') { ax = f.x + f.w * (0.25 + 0.4 * rx); ay = f.y + f.h * (0.22 + 0.36 * ry); }
      else { ax = f.x + f.w * (0.35 + 0.4 * rx); ay = f.y + f.h * (0.22 + 0.36 * ry); }
      var sc = 1e9, tApex = this.st + tA;
      for (var j = this.spawnLog.length - 1; j >= 0; j--) {
        var s = this.spawnLog[j]; if (this.st - s.t > 3) break;
        if (Math.abs(s.apexT - tApex) < 1.1) { var dd = Math.hypot((s.ax - ax) / f.w * 1.4, (s.ay - ay) / f.h); if (dd < sc) sc = dd; }
      }
      if (sc > bestScore) { bestScore = sc; best = { ax: ax, ay: ay }; }
    }
    ax = best.ax; ay = best.ay;
    var jit = (rng() - 0.5) * f.w * 0.1;
    if (side === 'b') { x0 = U.clamp(ax + jit * 2, f.x + R, f.x + f.w - R); y0 = f.y + f.h + R * 1.2; }
    else if (side === 'l') { x0 = f.x - R * 1.2; y0 = f.y + f.h * (0.5 + rng() * 0.3); }
    else { x0 = f.x + f.w + R * 1.2; y0 = f.y + f.h * (0.5 + rng() * 0.3); }
    if (y0 - ay < f.h * 0.14) ay = y0 - f.h * 0.14;
    var g = 2 * (y0 - ay) / (tA * tA), vx = (ax - x0) / tA, vy = -g * tA;
    var size = (type === 'golden') ? 1.1 : (type === 'snow' ? 1.0 : 0.94 + rng() * 0.2);
    var o = {
      id: this.nid++, type: type, kind: cfgI.kind, x: x0, y: y0, vx: vx, vy: vy, g: g, r: R * size,
      rot: rng() * 6.28, vr: (rng() < 0.5 ? -1 : 1) * (0.5 + rng() * 1.6) * (type === 'snow' ? 0.8 : 1), age: 0,
      variant: (type === 'gift') ? Math.floor(rng() * 3) : 0, ph: rng() * 6.28, dead: false, fade: 0, magnet: false, side: side
    };
    if (type === 'cracker') o.vr *= 0.5;
    this.objs.push(o);
    this.spawnLog.push({ t: this.st, ax: ax, ay: ay, apexT: this.st + tA, bad: cfgI.kind === 'bad' });
    if (this.spawnLog.length > 60) this.spawnLog.splice(0, 20);
  };
  P._objects = function (sdt, dt) {
    var f = this.field, i, o, mp = null;
    if (this.magnetT > 0) mp = { x: f.x + f.w / 2, y: f.y + f.h * 0.8 };
    for (i = this.objs.length - 1; i >= 0; i--) {
      o = this.objs[i];
      if (o.dead) { o.fade += dt * 5; if (o.fade >= 1) this.objs.splice(i, 1); continue; }
      o.age += sdt;
      if (mp && o.kind === 'good') {
        var dx = mp.x - o.x, dy = mp.y - o.y, dist = Math.hypot(dx, dy) || 1, pull = 2600 * (f.h / 700);
        o.vx += dx / dist * pull * dt; o.vy += dy / dist * pull * dt;
        var sp = Math.hypot(o.vx, o.vy), maxSp = 1500 * (f.h / 700); if (sp > maxSp) { o.vx *= maxSp / sp; o.vy *= maxSp / sp; }
        o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt * 3;
        o.magnet = true;
        if (dist < o.r * 0.9) { this._collect(o, true); continue; }
      } else {
        o.vy += o.g * sdt; o.x += o.vx * sdt; o.y += o.vy * sdt; o.rot += o.vr * sdt;
      }
      if (o.y > f.y + f.h + o.r * 1.6 && o.vy > 0) { this.objs.splice(i, 1); continue; }
      if (o.age > 0.3 && ((o.x < f.x - o.r * 2.6 && o.vx < 0) || (o.x > f.x + f.w + o.r * 2.6 && o.vx > 0))) { this.objs.splice(i, 1); continue; }
      if (o.y < f.y - o.r * 3) { this.objs.splice(i, 1); continue; }
    }
  };
  function hitRadius(o) { return o.kind === 'good' ? o.r * 1.2 : o.r * 0.95; }
  P.tap = function (x, y) {
    if (this.state !== 'play' || this.paused) return null;
    this.taps++;
    var best = null, bd = 1e9, i, o;
    for (i = 0; i < this.objs.length; i++) {
      o = this.objs[i]; if (o.dead) continue;
      var hr = hitRadius(o), d = Math.hypot(x - o.x, y - o.y);
      if (d <= hr && d / hr < bd) { bd = d / hr; best = o; }
    }
    this._trailAt(x, y, !!best);
    if (!best) { this.missTaps++; return { hit: false }; }
    if (best.kind === 'good') return { hit: true, obj: best, res: this._collect(best, false) };
    return { hit: true, obj: best, res: this._hazard(best) };
  };
  P._collect = function (o, viaMagnet) {
    o.dead = true; o.fade = 0;
    var cfgI = CFG.items[o.type];
    this.combo++; this.comboT = CFG.round.comboWindow;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    var mult = MC.comboMult(this.combo), prevMult = this.mult;
    if (mult > prevMult) {
      if (mult === 2) this.tierUps++;
      this.banner = { text: 'Комбо ×' + mult + '!', t: 1.0, color: '#ffd23c', combo: true };
      this.comboPop = 1; this.emit('tier', mult);
    }
    this.mult = mult;
    var pts = cfgI.pts * mult * (this.vortexT > 0 ? CFG.vortex.mult : 1);
    this.score += pts;
    if (this.counts[o.type] !== undefined) this.counts[o.type]++;
    this.goodTotal++;
    this._addAzart(cfgI.azart);
    if (o.type === 'snow') { this.slowT = Math.max(this.slowT, CFG.snowPickup.duration); this.slowFactor = Math.min(this.slowFactor, CFG.snowPickup.factor); this.emit('snowPickup'); }
    if (this.mode === 'survival' && this.combo > 0 && this.combo % CFG.round.survivalLifeEvery === 0 && this.lives < this.maxLives) {
      this.lives++; this.lifeFlash = 1; this.emit('life'); this.banner = { text: '+1 жизнь!', t: 1.2, color: '#7bff8a' };
    }
    var col = { mandarin: '#ffb02e', cane: '#ff5a6a', gift: '#ffd23c', golden: '#fff08a', snow: '#9fe0ff' }[o.type];
    this._burst(o.x, o.y, col, o.type === 'golden' ? 22 : 12, 260, o.type === 'snow' ? 'snow' : 'spark');
    if (o.type === 'golden') { this._ring(o.x, o.y, o.r * 3.2, '255,225,90'); this._burst(o.x, o.y, '#ffffff', 8, 200, 'star'); }
    this._float(o.x, o.y - o.r * 0.6, '+' + pts, this.vortexT > 0 ? '#ffe27a' : (mult >= 3 ? '#ff9a4a' : '#ffffff'), mult);
    this.mood = { name: 'cheer', t: 0.5 };
    this.emit('hit', { type: o.type, pts: pts, mult: mult, combo: this.combo, magnet: !!viaMagnet, obj: o });
    return { pts: pts, mult: mult };
  };
  P._hazard = function (o) {
    o.dead = true; o.fade = 0;
    if (this.invuln > 0 || this.hazardGrace > 0) {
      this._burst(o.x, o.y, '#aaaaaa', 8, 160, 'spark');
      return { blocked: true, grace: true };
    }
    if (this.shield) {
      this.shield = false; this.boostActive.shield = 0; this.shieldBlocks++;
      this._ring(o.x, o.y, o.r * 3, '110,180,255'); this._burst(o.x, o.y, '#9fd0ff', 18, 280, 'star');
      this._float(o.x, o.y - o.r * 0.6, 'ЩИТ!', '#8fd0ff', 2);
      this.emit('shield', o);
      return { blocked: true };
    }
    this.lives--; this.errors++; this.hazardGrace = 0.45;
    this.combo = 0; this.comboT = 0; this.mult = 1;
    this.shake = 1; this.flash = 1; this.flashColor = o.type === 'rotten' ? '120,200,60' : '255,60,60';
    this._burst(o.x, o.y, o.type === 'rotten' ? '#8fbf3a' : '#ff5a3a', 24, 340, 'spark');
    this._burst(o.x, o.y, '#333', 10, 200, 'spark');
    this._ring(o.x, o.y, o.r * 3.6, o.type === 'rotten' ? '140,220,80' : '255,90,60');
    this._float(o.x, o.y - o.r * 0.6, '−1', '#ff6a6a', 2);
    this.mood = { name: 'sad', t: 1.0 };
    this.emit('hazard', o);
    if (this.lives <= 0) this.end('lives');
    return { life: true };
  };
  P._part = function () {
    var p = this.freeParts.pop();
    if (!p) { if (this.parts.length >= MAX_PARTS) return null; p = {}; }
    this.parts.push(p); return p;
  };
  P._burst = function (x, y, color, n, speed, shape) {
    for (var i = 0; i < n; i++) {
      var p = this._part(); if (!p) return;
      var a = Math.random() * 6.2832, sp = speed * (0.25 + Math.random() * 0.75);
      p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp - speed * 0.2; p.life = 0; p.max = 0.45 + Math.random() * 0.5;
      p.size = (shape === 'star' ? 6 : 3) + Math.random() * 4; p.color = color; p.shape = shape || 'spark'; p.g = 520; p.rot = Math.random() * 6.28; p.vr = (Math.random() - 0.5) * 8; p.drag = 1.6;
    }
  };
  P._trailAt = function (x, y, hit) {
    var id = this.trail, n = hit ? 7 : 4, i, cols;
    var shape = 'spark', color = '#ffd45a', g = 380;
    if (id === 'trail_snow') { shape = 'snow'; color = '#dff3ff'; g = 120; }
    else if (id === 'trail_heart') { shape = 'heart'; color = '#ff7ab0'; g = -60; }
    else if (id === 'trail_star') { shape = 'star'; color = '#fff29a'; g = 360; }
    else if (id === 'trail_confetti') { shape = 'conf'; g = 520; }
    else if (id === 'trail_fire') { shape = 'flame'; color = '#ff8a3d'; g = -260; }
    cols = ['#ff5a6a', '#ffd23c', '#5ad8ff', '#7bff8a', '#ff9aef'];
    for (i = 0; i < n; i++) {
      var p = this._part(); if (!p) return;
      var a = Math.random() * 6.2832, sp = 60 + Math.random() * (hit ? 190 : 110);
      p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp - 40; p.life = 0; p.max = 0.4 + Math.random() * 0.4;
      p.size = 3 + Math.random() * 3.5; p.color = (shape === 'conf') ? cols[i % 5] : color; p.shape = shape; p.g = g; p.rot = Math.random() * 6.28; p.vr = (Math.random() - 0.5) * 9; p.drag = 1.8;
    }
    this.tapMarks.push({ x: x, y: y, t: 0 }); if (this.tapMarks.length > 8) this.tapMarks.shift();
  };
  P._ring = function (x, y, r, rgb) { this.rings.push({ x: x, y: y, r: r, t: 0, rgb: rgb }); if (this.rings.length > 12) this.rings.shift(); };
  P._float = function (x, y, text, color, scale) { this.floats.push({ x: x, y: y, text: text, color: color, t: 0, scale: scale || 1 }); if (this.floats.length > 24) this.floats.shift(); };
  P._fx = function (dt) {
    var i, p;
    for (i = this.parts.length - 1; i >= 0; i--) {
      p = this.parts[i]; p.life += dt;
      if (p.life >= p.max) { this.parts.splice(i, 1); this.freeParts.push(p); continue; }
      var k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
    for (i = this.floats.length - 1; i >= 0; i--) { var fl = this.floats[i]; fl.t += dt; fl.y -= 55 * dt; if (fl.t > 0.85) this.floats.splice(i, 1); }
    for (i = this.rings.length - 1; i >= 0; i--) { var r = this.rings[i]; r.t += dt * 2.2; if (r.t >= 1) this.rings.splice(i, 1); }
    for (i = this.tapMarks.length - 1; i >= 0; i--) { this.tapMarks[i].t += dt; if (this.tapMarks[i].t > 0.25) this.tapMarks.splice(i, 1); }
    if (this.banner) { this.banner.t -= dt; if (this.banner.t <= 0) this.banner = null; }
    if (this.mood.t > 0) this.mood.t -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 3.2);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.6);
    if (this.comboPop > 0) this.comboPop = Math.max(0, this.comboPop - dt * 3.5);
    if (this.lifeFlash > 0) this.lifeFlash = Math.max(0, this.lifeFlash - dt * 1.6);
  };
  P.edgeAlpha = function (o) {
    var f = this.field, a = 1, m = o.r * 1.6;
    if (o.x < f.x + m) a = Math.min(a, (o.x - (f.x - o.r * 1.6)) / (m + o.r * 1.6));
    else if (o.x > f.x + f.w - m) a = Math.min(a, ((f.x + f.w + o.r * 1.6) - o.x) / (m + o.r * 1.6));
    return U.clamp(a, 0, 1);
  };
  P.draw = function (g, time, scale) {
    var f = this.field, i, o, sh = this.shake > 0 ? this.shake * this.shake : 0;
    g.save();
    if (sh > 0) g.translate((Math.random() - 0.5) * 10 * sh, (Math.random() - 0.5) * 8 * sh);
    if (this.vortexT > 0) {
      var va = Math.min(1, (CFG.vortex.duration - this.vortexT) * 3, this.vortexT * 2);
      g.save(); g.globalAlpha = 0.5 * va; g.globalCompositeOperation = 'lighter';
      var vg = g.createRadialGradient(f.x + f.w / 2, f.y + f.h * 0.55, 10, f.x + f.w / 2, f.y + f.h * 0.55, Math.max(f.w, f.h) * 0.7);
      vg.addColorStop(0, 'rgba(255,190,60,0.35)'); vg.addColorStop(1, 'rgba(255,120,0,0)'); g.fillStyle = vg; g.fillRect(f.x - 40, f.y, f.w + 80, f.h); g.restore();
    }
    for (i = 0; i < this.objs.length; i++) {
      o = this.objs[i];
      var a = this.edgeAlpha(o) * Math.min(1, o.age / 0.18 + 0.15);
      if (o.dead) a *= Math.max(0, 1 - o.fade);
      if (a <= 0.01) continue;
      var pop = o.dead ? (1 + o.fade * 0.6) : Math.min(1, 0.45 + o.age * 5), pulse = 1;
      if (o.type === 'golden') pulse = 1 + Math.sin(time * 6 + o.ph) * 0.05;
      if (o.kind === 'bad' && !o.dead) {
        var pa = 0.35 + 0.25 * Math.sin(time * 7 + o.ph), isRot = o.type === 'rotten';
        var aur = Art.make('aura:' + (isRot ? 'g' : 'r'), o.r * 3.8 * (scale || 1), 1, function (gg) {
          var col = isRot ? '120,230,60' : '255,60,50', gr = gg.createRadialGradient(0, 0, 0.3, 0, 0, 1);
          gr.addColorStop(0, 'rgba(' + col + ',0.55)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); gg.fillStyle = gr; gg.beginPath(); gg.arc(0, 0, 1, 0, 6.2832); gg.fill();
        });
        g.save(); g.globalCompositeOperation = 'lighter'; Art.blit(g, aur, o.x, o.y, o.r * 1.9, 0, pa * a); g.restore();
      }
      var key = o.type === 'gift' ? 'gift' + o.variant : o.type;
      var spr = Art.item(key, o.r, scale);
      var wob = (o.kind === 'bad' && !o.dead) ? Math.sin(time * 14 + o.ph) * 0.07 : 0;
      Art.blit(g, spr, o.x, o.y, o.r, o.rot + wob, a, pop * pulse);
      if (o.type === 'cracker' && !o.dead) {
        var tp = Art.CRACKER_TIP, ca = Math.cos(o.rot + wob), sa = Math.sin(o.rot + wob);
        var tx = o.x + (tp[0] * ca - tp[1] * sa) * o.r * pop, ty = o.y + (tp[0] * sa + tp[1] * ca) * o.r * pop;
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (0.6 + 0.4 * Math.sin(time * 40 + o.ph));
        g.fillStyle = '#ffb040'; Art.star4(g, tx, ty, o.r * (0.32 + 0.1 * Math.sin(time * 33)), 1); g.restore();
      }
      if (o.type === 'rotten' && !o.dead) {
        g.save(); g.globalAlpha = a * 0.55; g.fillStyle = '#9be04a';
        for (var z = 0; z < 2; z++) { var zt = (time * 0.9 + z * 0.5 + o.ph) % 1; g.globalAlpha = a * 0.55 * (1 - zt); g.beginPath(); g.arc(o.x + Math.sin(zt * 7 + z) * o.r * 0.4 - o.r * 0.1 + z * o.r * 0.3, o.y - o.r * (0.9 + zt * 0.9), o.r * (0.1 + zt * 0.14), 0, 6.2832); g.fill(); }
        g.restore();
      }
      if (o.type === 'golden' && !o.dead && (Math.sin(time * 9 + o.ph) > 0.7)) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#fff6b0'; Art.star4(g, o.x + o.r * 0.5, o.y - o.r * 0.4, o.r * 0.28, 0.9); g.restore(); }
    }
    if (this.magnetT > 0) {
      var mx = f.x + f.w / 2, my = f.y + f.h * 0.8, mp = this.magnetT / CFG.boosters.magnet.duration;
      g.save(); g.globalAlpha = 0.5;
      g.strokeStyle = 'rgba(255,140,140,0.8)'; g.lineWidth = 3; g.setLineDash([8, 10]); g.lineDashOffset = -time * 40;
      g.beginPath(); g.arc(mx, my, this.R * (1.4 + 0.2 * Math.sin(time * 8)), 0, 6.2832); g.stroke(); g.setLineDash([]);
      g.restore();
      Art.drawIcon(g, 'magnet', mx, my, this.R * 1.5, null, 0.95);
    }
    for (i = 0; i < this.rings.length; i++) {
      var r = this.rings[i], e = U.ease.outCubic(r.t);
      g.save(); g.strokeStyle = 'rgba(' + r.rgb + ',' + (0.8 * (1 - r.t)) + ')'; g.lineWidth = 5 * (1 - r.t) + 1; g.beginPath(); g.arc(r.x, r.y, r.r * e, 0, 6.2832); g.stroke(); g.restore();
    }
    for (i = 0; i < this.parts.length; i++) {
      var p = this.parts[i], k = 1 - p.life / p.max;
      g.save(); g.globalAlpha = Math.max(0, Math.min(1, k * 1.4)); g.translate(p.x, p.y); g.rotate(p.rot);
      var s = p.size * (0.5 + 0.5 * k);
      if (p.shape === 'spark') { g.globalCompositeOperation = 'lighter'; g.fillStyle = p.color; g.beginPath(); g.arc(0, 0, s, 0, 6.2832); g.fill(); }
      else if (p.shape === 'star') { g.fillStyle = p.color; Art.star4(g, 0, 0, s * 1.5, 1); }
      else if (p.shape === 'snow') { g.fillStyle = p.color; Art.star4(g, 0, 0, s * 1.2, 1); }
      else if (p.shape === 'heart') { g.fillStyle = p.color; g.beginPath(); g.moveTo(0, s); g.bezierCurveTo(-s * 1.6, -s * 0.2, -s * 0.8, -s * 1.4, 0, -s * 0.4); g.bezierCurveTo(s * 0.8, -s * 1.4, s * 1.6, -s * 0.2, 0, s); g.fill(); }
      else if (p.shape === 'conf') { g.fillStyle = p.color; g.fillRect(-s, -s * 0.5, s * 2, s); }
      else if (p.shape === 'flame') { g.globalCompositeOperation = 'lighter'; g.fillStyle = k > 0.5 ? '#ffcf5a' : '#ff6a2a'; g.beginPath(); g.arc(0, 0, s * 1.2, 0, 6.2832); g.fill(); }
      g.restore();
    }
    for (i = 0; i < this.floats.length; i++) {
      var fl = this.floats[i], fk = fl.t / 0.85, fa = 1 - Math.pow(fk, 3), sz = (18 + Math.min(fl.scale, 4) * 3.5) * (1 + 0.35 * Math.max(0, 1 - fk * 5));
      g.save(); g.globalAlpha = fa; g.font = '900 ' + sz + 'px ' + MC.FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(40,10,60,0.85)'; g.strokeText(fl.text, fl.x, fl.y); g.fillStyle = fl.color; g.fillText(fl.text, fl.x, fl.y); g.restore();
    }
    g.restore();
  };
  P.summary = function () {
    return {
      score: Math.round(this.score), time: this.t, counts: this.counts, goodTotal: this.goodTotal, maxCombo: this.maxCombo, errors: this.errors,
      shieldBlocks: this.shieldBlocks, tierUps: this.tierUps, vortexCount: this.vortexCount, boostUsed: this.boostUsed,
      reason: this.endReason === 'time' ? 'time' : (this.endReason || 'quit'), mode: this.mode, continued: this.continued
    };
  };
})();
/* 10_ui.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, Art = MC.Art;
  MC.FONT = '"Nunito", "Trebuchet MS", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  var UI = MC.UI = {
    g: null, W: 0, H: 0, s: 1, dpr: 1, time: 0,
    hits: [], layer: 0, pressed: null, dragging: null, toasts: [], clip: null, scrollCur: null,
    scrolls: {}, lastDown: null, enabled: true, onSound: null
  };
  UI.font = function (w, size) { return (w || 800) + ' ' + Math.round(size * 10) / 10 + 'px ' + MC.FONT; };
  UI.begin = function (g, W, H, s, time) {
    UI.g = g; UI.W = W; UI.H = H; UI.s = s; UI.time = time;
    UI.prevHits = UI.hits; UI.hits = []; UI.layer = 0; UI.clip = null; UI.scrollCur = null;
  };
  UI.text = function (str, x, y, o) {
    o = o || {}; var g = UI.g, size = o.size || 16, w = o.weight || 800;
    str = String(str);
    g.save();
    g.font = UI.font(w, size);
    if (o.maxW) { var mw = g.measureText(str).width; if (mw > o.maxW) { size = size * o.maxW / mw; g.font = UI.font(w, size); } }
    g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'middle';
    if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
    g.lineJoin = 'round';
    if (o.shadow) { g.fillStyle = o.shadow; g.fillText(str, x, y + (o.shadowDy !== undefined ? o.shadowDy : size * 0.08)); }
    if (o.stroke) { g.lineWidth = o.strokeW || Math.max(2, size * 0.16); g.strokeStyle = o.stroke; g.strokeText(str, x, y); }
    g.fillStyle = o.color || '#fff'; g.fillText(str, x, y);
    var wd = g.measureText(str).width;
    g.restore();
    return wd;
  };
  UI.measure = function (str, size, weight) { var g = UI.g; g.save(); g.font = UI.font(weight || 800, size); var w = g.measureText(String(str)).width; g.restore(); return w; };
  UI.wrap = function (str, size, weight, maxW) {
    var g = UI.g; g.save(); g.font = UI.font(weight || 700, size);
    var words = String(str).split(' '), lines = [], cur = '';
    words.forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    });
    if (cur) lines.push(cur);
    g.restore(); return lines;
  };
  UI.paragraph = function (str, x, y, maxW, o) {
    o = o || {}; var size = o.size || 14, lh = o.lh || size * 1.25, lines = UI.wrap(str, size, o.weight || 700, maxW);
    for (var i = 0; i < lines.length; i++) UI.text(lines[i], x, y + i * lh, o);
    return lines.length * lh;
  };
  function rr(g, x, y, w, h, r) { Art.rr(g, x, y, w, h, Math.min(r, w / 2, h / 2)); }
  UI.rr = rr;
  var PANELS = {
    wood: { top: '#b9743a', bot: '#7d441b', edge: '#4a2610', inner: 'rgba(255,215,160,0.45)', grain: true },
    cream: { top: '#fff4dc', bot: '#f2d6a2', edge: '#b9803f', inner: 'rgba(255,255,255,0.8)' },
    dark: { top: 'rgba(48,40,128,0.93)', bot: 'rgba(24,18,84,0.95)', edge: 'rgba(160,150,255,0.45)', inner: 'rgba(255,255,255,0.12)' },
    ice: { top: '#f0fbff', bot: '#a8d8f6', edge: '#4f9ed6', inner: 'rgba(255,255,255,0.85)' },
    ginger: { top: '#d49560', bot: '#a6642f', edge: '#6a3a14', inner: 'rgba(255,230,190,0.4)', icing: true },
    candy: { top: '#fff7f2', bot: '#ffe0dc', edge: '#e8283c', inner: 'rgba(255,255,255,0.9)', candy: true },
    gold: { top: '#fff2a8', bot: '#e5a21e', edge: '#8a5a00', inner: 'rgba(255,255,230,0.8)', shine: true },
    night: { top: 'rgba(20,16,70,0.75)', bot: 'rgba(12,8,50,0.8)', edge: 'rgba(255,255,255,0.2)', inner: 'rgba(255,255,255,0.08)' }
  };
  UI.frameStyle = function (id) { return { frame_wood: 'wood', frame_ginger: 'ginger', frame_ice: 'ice', frame_candy: 'candy', frame_gold: 'gold' }[id] || 'wood'; };
  UI._panelRaw = function (x, y, w, h, style, o) {
    o = o || {}; var g = UI.g, P = PANELS[style] || PANELS.wood, r = o.r !== undefined ? o.r : Math.min(h * 0.28, 22 * UI.s);
    g.save();
    if (o.shadow !== false) { g.shadowColor = 'rgba(8,4,40,0.45)'; g.shadowBlur = 14 * UI.s; g.shadowOffsetY = 4 * UI.s; }
    rr(g, x, y, w, h, r); g.fillStyle = P.bot; g.fill();
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
    var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, P.top); gr.addColorStop(1, P.bot);
    rr(g, x, y, w, h, r); g.fillStyle = gr; g.fill();
    if (P.grain) {
      g.save(); rr(g, x, y, w, h, r); g.clip(); g.strokeStyle = 'rgba(60,25,5,0.14)'; g.lineWidth = 1;
      for (var i = 0; i < h; i += 7) { g.beginPath(); g.moveTo(x, y + i + Math.sin(i) * 2); g.bezierCurveTo(x + w * 0.3, y + i - 3, x + w * 0.7, y + i + 4, x + w, y + i); g.stroke(); }
      g.restore();
    }
    rr(g, x + 2, y + 2, w - 4, h - 4, Math.max(2, r - 2)); g.lineWidth = Math.max(1.5, 2 * UI.s); g.strokeStyle = P.inner; g.stroke();
    rr(g, x, y, w, h, r);
    if (P.candy) {
      g.lineWidth = 6 * UI.s; g.strokeStyle = '#fff'; g.stroke(); g.setLineDash([12 * UI.s, 12 * UI.s]); g.strokeStyle = '#e8283c'; g.stroke(); g.setLineDash([]);
    } else { g.lineWidth = Math.max(2, 3 * UI.s); g.strokeStyle = P.edge; g.stroke(); }
    if (P.icing) {
      g.fillStyle = 'rgba(255,255,255,0.92)';
      for (var k = x + r; k < x + w - r; k += 16 * UI.s) { g.beginPath(); g.arc(k, y + 3 * UI.s, 3.4 * UI.s, 0, 6.2832); g.fill(); g.beginPath(); g.arc(k + 8 * UI.s, y + h - 3 * UI.s, 3.4 * UI.s, 0, 6.2832); g.fill(); }
    }
    if (P.shine) {
      g.save(); rr(g, x, y, w, h, r); g.clip(); var sh = g.createLinearGradient(x, y, x + w, y + h); sh.addColorStop(0.3, 'rgba(255,255,255,0)'); sh.addColorStop(0.45, 'rgba(255,255,255,0.45)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(x, y, w, h); g.restore();
    }
    if (o.snow) UI.snowCap(x + r * 0.4, y - 2 * UI.s, w - r * 0.8, 9 * UI.s);
    g.restore();
  };
  UI._pc = {}; UI._pcN = 0;
  function cacheGet(key, w, h, margin, draw) {
    var e = UI._pc[key]; if (e) return e;
    var rs = (MC.App && MC.App.rs) || 1;
    if (UI._pcN > 240) { UI._pc = {}; UI._pcN = 0; }
    var cw = Math.ceil(w + margin * 2), ch = Math.ceil(h + margin * 2);
    var cv = Art.mkCanvas(Math.max(2, Math.ceil(cw * rs)), Math.max(2, Math.ceil(ch * rs))), cg = cv.getContext('2d');
    cg.scale(rs, rs);
    var saved = UI.g; UI.g = cg;
    try { draw(margin, margin); } finally { UI.g = saved; }
    e = UI._pc[key] = { c: cv, m: margin, w: cw, h: ch }; UI._pcN++;
    return e;
  }
  UI.panel = function (x, y, w, h, style, o) {
    o = o || {};
    var s = UI.s, rs = (MC.App && MC.App.rs) || 1;
    var key = 'P|' + style + '|' + Math.round(w) + '|' + Math.round(h) + '|' + (o.r !== undefined ? Math.round(o.r * 10) : 'd') + '|' + (o.snow ? 1 : 0) + '|' + (o.shadow === false ? 0 : 1) + '|' + Math.round(s * 100) + '|' + rs;
    var e = cacheGet(key, w, h, Math.ceil(26 * s), function (mx, my) { UI._panelRaw(mx, my, w, h, style, o); });
    UI.g.drawImage(e.c, x - e.m, y - e.m, e.w, e.h);
  };
  UI.snowCap = function (x, y, w, h) {
    var g = UI.g, n = Math.max(3, Math.round(w / (22 * UI.s))), step = w / n;
    g.save(); g.fillStyle = '#fff'; g.strokeStyle = 'rgba(150,170,220,0.7)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, y + h * 0.4);
    for (var i = 0; i < n; i++) { g.quadraticCurveTo(x + step * (i + 0.5), y - h * (0.6 + 0.4 * ((i * 7) % 3) / 2), x + step * (i + 1), y + h * 0.4); }
    g.lineTo(x + w, y + h * 0.9); for (i = n - 1; i >= 0; i--) g.quadraticCurveTo(x + step * (i + 0.5), y + h * 1.4, x + step * i, y + h * 0.9);
    g.closePath(); g.fill(); g.stroke(); g.restore();
  };
  var BTN = {
    orange: ['#ffc24a', '#ff8a1f', '#c2570a', '#8a3a05'],
    green: ['#82ee74', '#33b84e', '#1a7a2f', '#0f5220'],
    blue: ['#74ccff', '#2f8ae8', '#1a52ac', '#102f78'],
    red: ['#ff8a82', '#e0283a', '#98101f', '#5e0812'],
    purple: ['#c4a0ff', '#7c4fe0', '#4a2a9a', '#2c1668'],
    wood: ['#cf9358', '#8f5a2c', '#5e3716', '#3a2008'],
    white: ['#ffffff', '#d5e2ff', '#8aa0d0', '#5a6fa0'],
    gray: ['#c9cde6', '#8d93b8', '#5c6290', '#3a3e62']
  };
  UI.BTN = BTN;
  UI.hit = function (id, x, y, w, h, fn, o) {
    UI.hits.push({ id: id, x: x, y: y, w: w, h: h, fn: fn, layer: UI.layer, clip: UI.clip, scroll: UI.scrollCur, o: o || {} });
  };
  UI.isPressed = function (id) { return UI.pressed && UI.pressed.id === id && UI.pressed.inside; };
  UI.button = function (id, x, y, w, h, o) {
    o = o || {}; var g = UI.g, C = BTN[o.color || 'orange'], s = UI.s, dis = !!o.disabled;
    var pr = UI.isPressed(id) && !dis, lift = h * 0.1, dy = pr ? lift * 0.7 : 0;
    var sc = 1; if (o.pulse && !pr && !dis) sc = 1 + Math.sin(UI.time * 4) * 0.03;
    g.save();
    g.translate(x + w / 2, y + h / 2); g.scale(sc, sc); g.translate(-(x + w / 2), -(y + h / 2));
    if (dis) g.globalAlpha *= 0.55;
    var col = dis ? BTN.gray : C;
    var bkey = 'B|' + (o.color || 'orange') + '|' + (dis ? 1 : 0) + '|' + (pr ? 1 : 0) + '|' + Math.round(w) + '|' + Math.round(h) + '|' + Math.round(s * 100) + '|' + ((MC.App && MC.App.rs) || 1);
    var be = cacheGet(bkey, w, h, Math.ceil(18 * s), function (mx, my) {
      var cg = UI.g, r = Math.min(h * 0.32, 20 * s), x0 = mx, y0 = my, fy = y0 + dy, fh = h - lift;
      cg.shadowColor = 'rgba(8,4,40,0.4)'; cg.shadowBlur = 10 * s; cg.shadowOffsetY = 3 * s;
      rr(cg, x0, y0 + lift, w, h - lift * 0.0, r); cg.fillStyle = dis ? BTN.gray[2] : C[2]; cg.fill();
      cg.shadowColor = 'transparent'; cg.shadowBlur = 0; cg.shadowOffsetY = 0;
      var gr = cg.createLinearGradient(0, fy, 0, fy + fh); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
      rr(cg, x0, fy, w, fh, r); cg.fillStyle = gr; cg.fill();
      cg.lineWidth = Math.max(2, 2.5 * s); cg.strokeStyle = col[3]; cg.stroke();
      cg.save(); rr(cg, x0 + 2, fy + 2, w - 4, fh - 4, r - 1); cg.clip();
      var gl = cg.createLinearGradient(0, fy, 0, fy + fh * 0.55); gl.addColorStop(0, 'rgba(255,255,255,0.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gl; cg.fillRect(x0, fy, w, fh * 0.55);
      cg.restore();
    });
    g.drawImage(be.c, x - be.m, y - be.m, be.w, be.h);
    var fy = y + dy, fh = h - lift;
    var tc = (o.color === 'white') ? '#3a4a80' : '#fff', tstroke = (o.color === 'white') ? null : col[3];
    var cx = x + w / 2, cy = fy + fh / 2, size = o.size || Math.min(fh * 0.4, 22 * s);
    if (o.icon && o.iconOnly) {
      Art.drawIcon(g, o.icon, cx, cy, Math.min(fh, w) * 0.62, o.iconOpts);
    } else {
      var iconS = o.icon ? fh * 0.5 : 0, gap = o.icon ? 8 * s : 0;
      var tw = o.label ? Math.min(UI.measure(o.label, size, 900), w - iconS - gap - 20 * s) : 0;
      var total = iconS + gap + tw, sx = cx - total / 2;
      if (o.icon) Art.drawIcon(g, o.icon, sx + iconS / 2, cy, iconS, o.iconOpts);
      if (o.label) {
        UI.text(o.label, sx + iconS + gap + tw / 2, cy + (o.sub ? -size * 0.35 : 0), { size: size, weight: 900, color: tc, stroke: tstroke, maxW: w - iconS - gap - 20 * s });
        if (o.sub) UI.text(o.sub, sx + iconS + gap + tw / 2, cy + size * 0.65, { size: size * 0.55, weight: 800, color: 'rgba(255,255,255,0.92)', maxW: w - 20 * s });
      }
    }
    g.restore();
    if (o.badge !== undefined && o.badge !== null && o.badge !== '' && o.badge !== 0) {
      var bs = Math.min(22 * s, h * 0.5); g.save(); g.beginPath(); g.arc(x + w - bs * 0.3, y + bs * 0.3, bs * 0.62, 0, 6.2832); g.fillStyle = '#e8283c'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.restore();
      UI.text(String(o.badge), x + w - bs * 0.3, y + bs * 0.32, { size: bs * 0.75, weight: 900, color: '#fff' });
    }
    if (!dis && o.onClick) UI.hit(id, x, y, w, h, o.onClick, { silent: o.silent, sound: o.sound, down: o.down });
    else if (dis && o.onDisabled) UI.hit(id, x, y, w, h, o.onDisabled, { silent: true });
  };
  UI.progress = function (x, y, w, h, v, o) {
    o = o || {}; var g = UI.g; v = U.clamp(v, 0, 1); var r = h / 2;
    g.save();
    rr(g, x, y, w, h, r); g.fillStyle = o.bg || 'rgba(10,6,50,0.55)'; g.fill();
    if (v > 0.001) {
      g.save(); rr(g, x, y, w, h, r); g.clip();
      var gr = g.createLinearGradient(0, y, 0, y + h); var c = o.colors || ['#ffd86a', '#ff8a1f']; gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]);
      rr(g, x, y, Math.max(h, w * v), h, r); g.fillStyle = gr; g.fill();
      g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x, y + 1, w * v, h * 0.35);
      if (o.glow) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,160,' + (0.2 + 0.2 * Math.sin(UI.time * 8)) + ')'; g.fillRect(x, y, w * v, h); }
      g.restore();
    }
    rr(g, x, y, w, h, r); g.lineWidth = Math.max(1.5, h * 0.12); g.strokeStyle = o.edge || 'rgba(255,255,255,0.55)'; g.stroke();
    g.restore();
  };
  UI.chip = function (x, y, h, icon, text, o) {
    o = o || {}; var g = UI.g, s = UI.s, size = h * 0.52, tw = UI.measure(text, size, 900), pad = h * 0.3, w = h + tw + pad * 1.2;
    UI.panel(x, y, w, h, o.style || 'night', { r: h / 2, shadow: false });
    Art.drawIcon(g, icon, x + h * 0.55, y + h / 2, h * 0.78, o.iconOpts);
    UI.text(text, x + h + pad * 0.4 + tw / 2, y + h / 2 + 1, { size: size, weight: 900, color: o.color || '#fff' });
    return w;
  };
  UI.heart = function (x, y, size, full, pulse) {
    var s = size * (pulse ? 1 + 0.14 * pulse : 1);
    Art.drawIcon(UI.g, 'heart', x, y, s, full ? null : { empty: true });
  };
  UI.checkbox = function (id, x, y, w, h, label, on, fn) {
    var g = UI.g, s = UI.s;
    UI.panel(x, y, w, h, 'dark', { r: h * 0.3, shadow: false });
    UI.text(label, x + 16 * s, y + h / 2, { size: Math.min(h * 0.38, 18 * s), weight: 800, align: 'left', maxW: w - 100 * s });
    var tw = 56 * s, th = 30 * s, tx = x + w - tw - 14 * s, ty = y + (h - th) / 2;
    rr(g, tx, ty, tw, th, th / 2); g.fillStyle = on ? '#3cc460' : '#5a5f8a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = on ? '#1c7a3a' : '#33376a'; g.stroke();
    g.beginPath(); g.arc(tx + (on ? tw - th / 2 : th / 2), ty + th / 2, th * 0.38, 0, 6.2832); g.fillStyle = '#fff'; g.fill();
    UI.hit(id, x, y, w, h, fn);
  };
  UI.scrollBegin = function (id, x, y, w, h, contentH) {
    var sc = UI.scrolls[id] || (UI.scrolls[id] = { off: 0, vel: 0, id: id });
    sc.x = x; sc.y = y; sc.w = w; sc.h = h; sc.contentH = contentH; sc.max = Math.max(0, contentH - h);
    sc.off = U.clamp(sc.off, 0, sc.max);
    var g = UI.g; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    UI.clip = { x: x, y: y, w: w, h: h }; UI.scrollCur = sc;
    sc.seen = UI.time;
    UI.hit('scroll:' + id, x, y, w, h, null, { scrollArea: sc });
    return sc;
  };
  UI.scrollEnd = function (sc) {
    var g = UI.g; g.restore(); UI.clip = null; UI.scrollCur = null;
    if (sc.max > 0) {
      var bh = Math.max(24, sc.h * sc.h / sc.contentH), by = sc.y + (sc.h - bh) * (sc.off / sc.max);
      g.save(); g.globalAlpha = 0.5; rr(g, sc.x + sc.w - 5, by, 4, bh, 2); g.fillStyle = '#fff'; g.fill(); g.restore();
    }
  };
  function inRect(h, x, y) {
    if (x < h.x || x > h.x + h.w || y < h.y || y > h.y + h.h) return false;
    if (h.clip) { var c = h.clip; if (x < c.x || x > c.x + c.w || y < c.y || y > c.y + c.h) return false; }
    return true;
  }
  UI.topHit = function (x, y, skipScroll) {
    var hits = UI.prevHits || [], maxL = -1, i;
    for (i = 0; i < hits.length; i++) if (hits[i].layer > maxL) maxL = hits[i].layer;
    for (i = hits.length - 1; i >= 0; i--) { var h = hits[i]; if (h.layer !== maxL) continue; if (inRect(h, x, y)) { if (skipScroll && !h.fn) continue; return h; } }
    return null;
  };
  UI.pointerDown = function (x, y) {
    var h = UI.topHit(x, y);
    UI.lastDown = { x: x, y: y };
    UI.pressed = null; UI.dragging = null;
    if (!h) return false;
    if (h.o.down && h.fn) {                     // действие по нажатию (бустеры, пауза в раунде) — без ожидания отпускания
      if (!h.o.silent && UI.onSound) UI.onSound(h.o.sound || 'click');
      h.fn(x, y); return true;
    }
    var sc = h.o.scrollArea || h.scroll;
    UI.pressed = { id: h.id, hit: h, inside: !!h.fn, sx: x, sy: y, moved: false, scroll: sc };
    if (sc) { sc.vel = 0; sc.dragY = y; sc.startOff = sc.off; sc.lastY = y; sc.lastT = U.now(); }
    return true;
  };
  UI.pointerMove = function (x, y) {
    var p = UI.pressed; if (!p) return;
    if (p.scroll && (p.moved || Math.abs(y - p.sy) > 9 * UI.s)) {
      p.moved = true; p.inside = false;
      var sc = p.scroll, now = U.now();
      sc.off = U.clamp(sc.startOff - (y - sc.dragY), 0, sc.max);
      var dt = Math.max(1, now - sc.lastT); sc.vel = (sc.vel * 0.6) + ((sc.lastY - y) / dt * 1000) * 0.4; sc.lastY = y; sc.lastT = now;
      return;
    }
    if (p.hit.fn) p.inside = inRect(p.hit, x, y);
  };
  UI.pointerUp = function (x, y) {
    var p = UI.pressed; UI.pressed = null;
    if (!p) return;
    if (p.moved) return;
    if (p.hit.fn && inRect(p.hit, x, y) && UI.enabled) {
      if (!p.hit.o.silent && UI.onSound) UI.onSound(p.hit.o.sound || 'click');
      p.hit.fn(x, y);
    }
  };
  UI.pointerCancel = function () { UI.pressed = null; };
  UI.wheel = function (x, y, dy) {
    var hits = UI.prevHits || [];
    for (var i = hits.length - 1; i >= 0; i--) { var h = hits[i]; var sc = h.o.scrollArea; if (sc && inRect(h, x, y)) { sc.off = U.clamp(sc.off + dy, 0, sc.max); sc.vel = 0; return true; } }
    return false;
  };
  UI.update = function (dt) {
    for (var k in UI.scrolls) {
      var sc = UI.scrolls[k];
      if (UI.pressed && UI.pressed.scroll === sc && UI.pressed.moved) continue;
      if (Math.abs(sc.vel) > 8) { sc.off = U.clamp(sc.off + sc.vel * dt, 0, sc.max); sc.vel *= Math.pow(0.002, dt); if (sc.off <= 0 || sc.off >= sc.max) sc.vel = 0; } else sc.vel = 0;
    }
    for (var i = UI.toasts.length - 1; i >= 0; i--) { var t = UI.toasts[i]; t.t += dt; if (t.t > t.dur) UI.toasts.splice(i, 1); }
  };
  UI.toast = function (text, o) {
    o = o || {};
    if (UI.toasts.length && UI.toasts[UI.toasts.length - 1].text === text) { UI.toasts[UI.toasts.length - 1].t = 0; return; }
    UI.toasts.push({ text: text, t: 0, dur: o.dur || 2.2, color: o.color || 'dark', icon: o.icon });
    if (UI.toasts.length > 3) UI.toasts.shift();
  };
  UI.drawToasts = function (bottomY) {
    var g = UI.g, s = UI.s, y = bottomY;
    for (var i = UI.toasts.length - 1; i >= 0; i--) {
      var t = UI.toasts[i], a = Math.min(1, t.t * 6, (t.dur - t.t) * 4), size = 16 * s, tw = Math.min(UI.W - 24, UI.measure(t.text, size, 800) + 56 * s), h = 38 * s;
      var x = (UI.W - tw) / 2, yy = y - (1 - U.ease.outCubic(Math.min(1, t.t * 5))) * 14 * s;
      g.save(); g.globalAlpha = a;
      UI.panel(x, yy - h, tw, h, t.color === 'good' ? 'gold' : 'dark', { r: h / 2 });
      if (t.icon) { Art.drawIcon(g, t.icon, x + h * 0.55, yy - h / 2, h * 0.65); UI.text(t.text, x + h + (tw - h) / 2, yy - h / 2 + 1, { size: size, weight: 800, color: t.color === 'good' ? '#5a3a00' : '#fff', maxW: tw - h - 16 * s }); }
      else UI.text(t.text, x + tw / 2, yy - h / 2 + 1, { size: size, weight: 800, color: t.color === 'good' ? '#5a3a00' : '#fff', maxW: tw - 20 * s });
      g.restore();
      y -= h + 8 * s;
    }
  };
})();
/* 11_app.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, UI = MC.UI, Art = MC.Art, Scene = MC.Scene, Store = MC.Store, Meta = MC.Meta, Audio = MC.Audio;
  var App = MC.App = {
    canvas: null, g: null, W: 800, H: 600, rs: 1, s: 1, L: null, time: 0, last: 0, running: false,
    screens: {}, cur: null, curName: '', trans: null, modals: [], platform: null,
    snow: new Scene.SnowField(), snowKey: '', hidden: false, adActive: false, errCount: 0, frames: 0,
    session: { start: Date.now() }, headless: false
  };
  App.register = function (name, scr) { App.screens[name] = scr; scr.name = name; };
  App.measure = function () {
    var W = 800, H = 600, dpr = 1;
    try {
      var vv = window.visualViewport;
      W = Math.round(window.innerWidth || (vv && vv.width) || 800); H = Math.round(window.innerHeight || (vv && vv.height) || 600);
      dpr = window.devicePixelRatio || 1;
    } catch (e) {}
    return { W: Math.max(240, W), H: Math.max(240, H), dpr: dpr };
  };
  App.setSize = function (W, H, dpr) {
    var rs = Math.max(1, Math.min(dpr || 1, 2, Math.sqrt(3.4e6 / (W * H))));
    App.W = W; App.H = H; App.rs = rs; Art.scale = rs;
    var portrait = H >= W * 0.95;
    App.s = U.clamp(Math.min(W / 400, H / 720), 0.62, 1.7);
    var safe = { t: 0, r: 0, b: 0, l: 0 };
    try {
      var cs = window.getComputedStyle(document.body);
      safe = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
    } catch (e) {}
    App.L = { W: W, H: H, s: App.s, portrait: portrait, safe: safe, rs: rs };
    if (App.canvas) {
      App.canvas.width = Math.round(W * rs); App.canvas.height = Math.round(H * rs);
      if (App.canvas.style) { App.canvas.style.width = W + 'px'; App.canvas.style.height = H + 'px'; }
    }
    App.bgKey = '';
    if (App.cur && App.cur.resize) App.cur.resize(App.L);
  };
  App.resize = function () { var m = App.measure(); if (m.W !== App.W || m.H !== App.H || m.dpr !== App.dpr) { App.dpr = m.dpr; App.setSize(m.W, m.H, m.dpr); } };
  App.go = function (name, params, instant) {
    if (App.trans && App.trans.pending) return;
    var scr = App.screens[name]; if (!scr) { U.warn('нет экрана', name); return; }
    if (instant || !App.cur) { App._switch(name, params); return; }
    App.trans = { t: 0, phase: 'out', name: name, params: params, pending: true };
  };
  App._switch = function (name, params) {
    var prev = App.cur;
    if (prev && prev.exit) { try { prev.exit(); } catch (e) { U.warn(e); } }
    App.cur = App.screens[name]; App.curName = name;
    UI.pressed = null; UI.prevHits = [];
    if (App.cur.enter) App.cur.enter(params || {}, App.L);
    if (App.cur.resize) App.cur.resize(App.L);
  };
  App.openModal = function (m) { m.t = 0; App.modals.push(m); UI.pressed = null; return m; };
  App.closeModal = function (m) { var i = App.modals.indexOf(m); if (i >= 0) App.modals.splice(i, 1); UI.pressed = null; };
  App.closeAllModals = function () { App.modals.length = 0; };
  App.hasModal = function () { return App.modals.length > 0; };
  App.bgId = function () { var p = Store.profile; return (p && p.equip && p.equip.bg) || 'bg_village'; };
  App.drawBackground = function (g) {
    var id = App.bgId(), W = App.W, H = App.H, rs = App.rs;
    var bg = Scene.get(id, W * rs, H * rs);
    g.drawImage(bg, 0, 0, W, H);
    var key = id + '|' + W + 'x' + H;
    if (App.snowKey !== key) { App.snowKey = key; var th = Scene.theme(id); App.snow.setup(W, H, th.snow, th.fireflies); }
    App.snow.draw(g, App.snowAlpha === undefined ? 1 : App.snowAlpha);
  };
  App.pointerPos = function (ev) {
    var r = App.canvas.getBoundingClientRect ? App.canvas.getBoundingClientRect() : { left: 0, top: 0, width: App.W, height: App.H };
    return { x: (ev.clientX - r.left) * (App.W / (r.width || App.W)), y: (ev.clientY - r.top) * (App.H / (r.height || App.H)) };
  };
  App.onDown = function (ev) {
    Audio.unlock(); Audio.tryResume();
    if (App.adActive || (App.trans && App.trans.pending)) return;
    var p = App.pointerPos(ev), consumed = UI.pointerDown(p.x, p.y);
    if (!consumed && !App.hasModal() && App.cur && App.cur.onTap) App.cur.onTap(p.x, p.y, ev.pointerId);
  };
  App.onMove = function (ev) { if (App.adActive) return; var p = App.pointerPos(ev); UI.pointerMove(p.x, p.y); };
  App.onUp = function (ev) { var p = App.pointerPos(ev); if (!App.adActive) UI.pointerUp(p.x, p.y); };
  App.onCancel = function () { UI.pointerCancel(); };
  App.onWheel = function (ev) { var p = App.pointerPos(ev); if (UI.wheel(p.x, p.y, ev.deltaY)) ev.preventDefault(); };
  App.onKey = function (ev) {
    if (ev.key === 'Escape') { App.back(); }
    else if (App.cur && App.cur.onKey && !App.hasModal()) App.cur.onKey(ev.key);
    Audio.unlock();
  };
  App.back = function () {
    if (App.adActive) return;
    if (App.modals.length) { var m = App.modals[App.modals.length - 1]; if (m.onBack) m.onBack(); else App.closeModal(m); return; }
    if (App.cur && App.cur.back) App.cur.back();
  };
  App.setHidden = function (h, why) {
    if (App.hidden === h) return;
    App.hidden = h;
    Audio.hold('hidden', h);
    if (h) {
      if (App.cur && App.cur.onHide) App.cur.onHide(why || 'hidden');
      Store.save(true);            // best effort: сохраняем при уходе из вкладки
    } else {
      App.last = U.now();          // не «догоняем» пропущенное время
      Audio.tryResume();
      if (App.cur && App.cur.onShow) App.cur.onShow();
      App.checkDayRollover();
    }
  };
  App.onPlatformAd = function (start) {
    App.adActive = start;
    Audio.hold('ad', start);
    UI.pressed = null;
    if (start) { if (App.cur && App.cur.onHide) App.cur.onHide('ad'); }
    else { App.last = U.now(); Audio.tryResume(); }
  };
  App.checkDayRollover = function () {
    if (!Store.profile) return;
    var changed = Meta.ensureDaily();
    if (changed) { Store.save(false); UI.toast('Новые ежедневные задания!', { icon: 'calendar' }); }
  };
  App.frame = function (ts) {
    if (!App.running) return;
    window.requestAnimationFrame(App.frame);
    var now = ts || U.now();
    var dt = (now - App.last) / 1000; App.last = now;
    if (dt <= 0) return;
    if (dt > 0.1) dt = 0.1;                          // после возврата из фона время не «перескакивает»
    if (App.hidden) return;
    App.step(dt);
  };
  App.step = function (dt) {
    try {
      App.update(dt); App.render();
      App.errCount = 0;
    } catch (e) {
      App.errCount++;
      if (MC.TEST_THROW) throw e;
      U.warn('[frame] ошибка', e && e.stack || e);
      if (App.errCount > 8 && App.curName !== 'menu') { App.errCount = 0; App.closeAllModals(); try { App.go('menu', {}, true); } catch (e2) {} }
    }
    App.frames++;
  };
  App.update = function (dt) {
    App.time += dt;
    App.snow.update(dt);
    UI.update(dt);
    if (App.trans) {
      var tr = App.trans; tr.t += dt / 0.16;
      if (tr.phase === 'out' && tr.t >= 1) { App._switch(tr.name, tr.params); tr.phase = 'in'; tr.t = 0; tr.pending = false; }
      else if (tr.phase === 'in' && tr.t >= 1) App.trans = null;
    }
    if (App.cur && App.cur.update && !(App.trans && App.trans.phase === 'out' && App.trans.t > 0.9)) App.cur.update(dt);
    for (var i = 0; i < App.modals.length; i++) { var m = App.modals[i]; m.t += dt; if (m.update) m.update(dt); }
    App.dayTimer = (App.dayTimer || 0) + dt;
    if (App.dayTimer > 30) { App.dayTimer = 0; App.checkDayRollover(); }
  };
  App.render = function () {
    var g = App.g, W = App.W, H = App.H, rs = App.rs;
    g.setTransform(rs, 0, 0, rs, 0, 0);
    UI.begin(g, W, H, App.s, App.time);
    UI.enabled = !(App.trans && App.trans.pending);
    if (App.cur && App.cur.render) {
      if (!App.cur.ownBackground) App.drawBackground(g);
      App.cur.render(g, App.L);
    } else { g.fillStyle = '#12104a'; g.fillRect(0, 0, W, H); }
    for (var i = 0; i < App.modals.length; i++) { UI.layer = 10 + i * 5; App.modals[i].render(g, App.L, UI.layer); }
    UI.layer = 80;
    UI.drawToasts(H - 20 * App.s - App.L.safe.b);
    if (App.trans) {
      var a = App.trans.phase === 'out' ? U.clamp(App.trans.t, 0, 1) : 1 - U.clamp(App.trans.t, 0, 1);
      g.fillStyle = 'rgba(10,8,50,' + (a * 0.85) + ')'; g.fillRect(0, 0, W, H);
    }
  };
  App.attach = function (canvas) {
    App.canvas = canvas; App.g = canvas.getContext('2d', { alpha: false });
    var opt = { passive: false };
    canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); if (e.pointerType === 'mouse' && e.button !== 0) return; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} App.onDown(e); }, opt);
    canvas.addEventListener('pointermove', function (e) { App.onMove(e); }, opt);
    canvas.addEventListener('pointerup', function (e) { App.onUp(e); }, opt);
    canvas.addEventListener('pointercancel', function (e) { App.onCancel(e); }, opt);
    canvas.addEventListener('wheel', App.onWheel, opt);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('keydown', App.onKey);
    window.addEventListener('resize', function () { App.resize(); });
    window.addEventListener('orientationchange', function () { setTimeout(App.resize, 120); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { App.resize(); });
    document.addEventListener('visibilitychange', function () { App.setHidden(document.hidden, 'visibility'); });
    window.addEventListener('pagehide', function () { App.setHidden(true, 'pagehide'); });
    window.addEventListener('pageshow', function () { App.setHidden(!!document.hidden, 'pageshow'); });
    window.addEventListener('blur', function () { if (App.cur && App.cur.onHide && !App.adActive) App.cur.onHide('blur'); Audio.hold('hidden', true); });
    window.addEventListener('focus', function () { if (!document.hidden) { Audio.hold('hidden', false); App.last = U.now(); Audio.tryResume(); } });
    window.addEventListener('error', function (e) { U.warn('[window.error]', e && e.message); });
    window.addEventListener('unhandledrejection', function (e) { U.warn('[unhandledrejection]', e && e.reason); });
    var m = App.measure(); App.dpr = m.dpr; App.setSize(m.W, m.H, m.dpr);
  };
  App.start = function () {
    App.running = true; App.last = U.now();
    window.requestAnimationFrame(App.frame);
  };
  UI.onSound = function (name) { Audio.sfx(name === 'click' ? 'click' : name); };
})();
/* 12_common.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, UI = MC.UI, Art = MC.Art, Store = MC.Store, Meta = MC.Meta, Audio = MC.Audio, App = MC.App;
  var C = MC.Common = {};
  C.col = function (L, maxW, pad) {
    pad = pad === undefined ? 12 * L.s : pad;
    var w = Math.min(L.W - pad * 2 - L.safe.l - L.safe.r, maxW * Math.max(1, L.s * 0.9));
    return { x: L.safe.l + (L.W - L.safe.l - L.safe.r - w) / 2, w: w };
  };
  C.eq = function () { return Store.profile.equip; };
  C.mascot = function (g, cx, cy, u, expr, o) {
    o = o || {}; var eq = C.eq(), hat = o.hat || eq.hat, scarf = o.scarf || eq.scarf;
    var spr = Art.mascot(expr || 'happy', hat, scarf, u * 2 * Art.MASCOT_MARGIN * App.rs);
    var sx = o.sx || 1, sy = o.sy || 1;
    Art.blit(g, spr, cx, cy, u, o.rot || 0, o.alpha, sx, sy);
  };
  C.logo = function (g, cx, y, w, o) {
    o = o || {}; var s = UI.s, t = UI.time;
    var size1 = Math.min(w / 7.0, 60 * s * (o.k || 1)), size2 = size1 * 1.35;
    g.save();
    var wob = Math.sin(t * 1.6) * 0.012;
    g.translate(cx, y + size1 * 0.7); g.rotate(-0.045 + wob);
    function line(txt, yy, size, c1, c2, stroke, sw) {
      g.font = UI.font(900, size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      var mw = g.measureText(txt).width; if (mw > w) { size *= w / mw; g.font = UI.font(900, size); }
      g.shadowColor = 'rgba(10,5,50,0.55)'; g.shadowBlur = 10 * s; g.shadowOffsetY = 5 * s;
      g.lineWidth = size * sw; g.strokeStyle = stroke; g.strokeText(txt, 0, yy);
      g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
      var gr = g.createLinearGradient(0, yy - size * 0.5, 0, yy + size * 0.5); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
      g.fillStyle = gr; g.fillText(txt, 0, yy);
      g.save(); g.globalAlpha = 0.45; g.fillStyle = '#fff'; g.beginPath(); g.rect(-w, yy - size * 0.5, w * 2, size * 0.22); g.clip(); g.fillText(txt, 0, yy); g.restore();
    }
    line('Мандариновый', 0, size1, '#ffe27a', '#ff8a1f', '#7a3205', 0.22);
    line('ХАОС', size1 * 0.95, size2, '#ffffff', '#9fd8ff', '#1f4aa0', 0.2);
    g.restore();
    return size1 * 0.7 + size1 * 0.95 + size2 * 0.7;
  };
  C.levelBadge = function (x, y, h) {
    var g = UI.g, p = Store.profile, s = UI.s, r = h / 2;
    var need = MC.xpForLevel(p.level), v = p.level >= MC.CFG.maxLevel ? 1 : p.xp / need;
    var bw = h * 2.3;
    UI.panel(x + r, y + h * 0.18, bw, h * 0.64, 'night', { r: h * 0.32, shadow: false });
    UI.progress(x + r + h * 0.55, y + h * 0.5 - h * 0.1, bw - h * 0.75, h * 0.2, v, { colors: ['#9bf08a', '#2fb34a'] });
    UI.text(p.level >= MC.CFG.maxLevel ? 'Макс.' : p.xp + '/' + need, x + r + h * 0.55 + (bw - h * 0.75) / 2, y + h * 0.5 + h * 0.19, { size: h * 0.2, weight: 800, color: 'rgba(255,255,255,0.85)' });
    g.save(); g.beginPath(); g.arc(x + r, y + r, r, 0, 6.2832); g.fillStyle = '#7c4fe0'; g.fill(); g.lineWidth = 3 * s; g.strokeStyle = '#fff'; g.stroke(); g.restore();
    Art.drawIcon(g, 'star', x + r, y + r, h * 0.95, null, 0.4);
    UI.text(String(p.level), x + r, y + r + 1, { size: h * 0.46, weight: 900, color: '#fff', stroke: '#3a1a80' });
    return h + bw;
  };
  C.header = function (L, title, o) {
    o = o || {}; var s = UI.s, g = UI.g, top = L.safe.t + 8 * s, h = 48 * s, x0 = L.safe.l + 10 * s;
    UI.button('hdr_back', x0, top, h, h, { color: 'blue', icon: 'back', iconOnly: true, onClick: o.onBack || function () { App.back(); }, sound: 'back' });
    var tw = Math.min(L.W - 2 * (h + 24 * s) - L.safe.l - L.safe.r - 110 * s, 360 * s), cx = L.W / 2;
    var rh = h * 0.92, rx = cx - tw / 2 - 14 * s, rw = tw + 28 * s;
    g.save(); g.shadowColor = 'rgba(8,4,40,0.45)'; g.shadowBlur = 10 * s; g.shadowOffsetY = 3 * s;
    UI.rr(g, rx, top + (h - rh) / 2, rw, rh, 12 * s); var gr = g.createLinearGradient(0, top, 0, top + h); gr.addColorStop(0, '#ff6a5a'); gr.addColorStop(1, '#c8182a'); g.fillStyle = gr; g.fill();
    g.shadowColor = 'transparent'; g.lineWidth = 3 * s; g.strokeStyle = '#6c0a14'; g.stroke(); g.restore();
    UI.snowCap(rx + 8 * s, top + (h - rh) / 2 - 4 * s, rw - 16 * s, 9 * s);
    UI.text(title, cx, top + h / 2 + 1, { size: 24 * s, weight: 900, color: '#fff', stroke: '#6c0a14', maxW: tw });
    if (!o.noBalance) C.balance(L.W - L.safe.r - 10 * s, top + (h - h * 0.78) / 2, h * 0.78);
    return { y: top + h + 10 * s, h: L.H - (top + h + 10 * s) - L.safe.b };
  };
  C.balance = function (rx, y, h) {
    var s = Store.profile.slices, txt = U.fmt(s), size = h * 0.52, tw = UI.measure(txt, size, 900), w = h + tw + h * 0.35;
    UI.chip(rx - w, y, h, 'slice', txt);
    return w;
  };
  C.rarityBadge = function (x, y, w, h, rar) {
    var r = MC.RARITY[rar] || MC.RARITY.common, g = UI.g;
    UI.rr(g, x, y, w, h, h / 2); g.fillStyle = 'rgba(10,6,50,0.55)'; g.fill(); g.lineWidth = 2; g.strokeStyle = r.color; g.stroke();
    UI.text(r.name, x + w / 2, y + h / 2 + 0.5, { size: h * 0.62, weight: 800, color: r.color, maxW: w - 8 });
  };
  C.backdrop = function (L, alpha) {
    UI.g.fillStyle = 'rgba(8,6,40,' + (alpha === undefined ? 0.66 : alpha) + ')'; UI.g.fillRect(0, 0, L.W, L.H);
    UI.hit('backdrop', 0, 0, L.W, L.H, null);
  };
  C.confirm = function (o) {
    var m = {
      render: function (g, L) {
        var s = UI.s; C.backdrop(L);
        var pw = Math.min(L.W - 28 * s, 400 * s), lines = UI.wrap(o.text || '', 16 * s, 700, pw - 48 * s), ph = 150 * s + lines.length * 21 * s, e = U.ease.outBack(Math.min(1, m.t * 5));
        var px = (L.W - pw) / 2, py = (L.H - ph) / 2;
        g.save(); g.translate(L.W / 2, L.H / 2); g.scale(e, e); g.translate(-L.W / 2, -L.H / 2);
        UI.panel(px, py, pw, ph, 'cream', { snow: true });
        UI.text(o.title || '', L.W / 2, py + 36 * s, { size: 24 * s, weight: 900, color: '#7a3a10', maxW: pw - 40 * s });
        for (var i = 0; i < lines.length; i++) UI.text(lines[i], L.W / 2, py + 72 * s + i * 21 * s, { size: 16 * s, weight: 700, color: '#6a4a2a' });
        var bh = 48 * s, by = py + ph - bh - 16 * s, two = !!o.cancelLabel, bw = two ? (pw - 56 * s) / 2 : pw - 48 * s;
        if (two) UI.button('cf_no', px + 20 * s, by, bw, bh, { color: o.cancelColor || 'gray', label: o.cancelLabel, size: 18 * s, onClick: function () { App.closeModal(m); if (o.onCancel) o.onCancel(); }, sound: 'back' });
        UI.button('cf_yes', two ? px + 36 * s + bw : px + 24 * s, by, bw, bh, { color: o.okColor || 'orange', label: o.okLabel || 'ОК', size: 18 * s, onClick: function () { App.closeModal(m); if (o.onOk) o.onOk(); } });
        g.restore();
      },
      onBack: function () { App.closeModal(m); if (o.onCancel) o.onCancel(); }
    };
    return App.openModal(m);
  };
})();
/* 13_screens_main.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, UI = MC.UI, Art = MC.Art, Store = MC.Store, Meta = MC.Meta, Audio = MC.Audio, App = MC.App, C = MC.Common, CFG = MC.CFG;
  var Loading = {
    ownBackground: true, progress: 0, msg: 'Загрузка…', fail: null,
    enter: function () { },
    update: function () { },
    render: function (g, L) {
      var s = UI.s;
      var bg = MC.Scene.get('bg_village', L.W * L.rs, L.H * L.rs); g.drawImage(bg, 0, 0, L.W, L.H);
      var h = C.logo(g, L.W / 2, L.H * 0.16, Math.min(L.W - 30, 440 * s));
      var u = Math.min(L.W * 0.2, L.H * 0.12);
      C.mascot(g, L.W / 2, L.H * 0.16 + h + u * 1.9, u, 'happy', { sy: 1 + Math.sin(UI.time * 3) * 0.02 });
      var bw = Math.min(L.W - 60, 320 * s), bx = (L.W - bw) / 2, by = L.H * 0.80;
      UI.progress(bx, by, bw, 16 * s, Loading.progress, { colors: ['#ffd86a', '#ff8a1f'] });
      UI.text(Loading.fail || Loading.msg, L.W / 2, by + 34 * s, { size: 15 * s, weight: 800, color: Loading.fail ? '#ff9a9a' : '#fff', maxW: L.W - 40 });
    }
  };
  App.register('loading', Loading);
  function tile(id, x, y, w, h, icon, label, badge, fn, o) {
    o = o || {}; var g = UI.g, s = UI.s, pr = UI.isPressed(id), dy = pr ? 3 * s : 0;
    UI.panel(x, y + dy, w, h - dy * 0.5, o.style || 'wood', { snow: true, r: 18 * s });
    Art.drawIcon(g, icon, x + w / 2, y + dy + h * 0.38, Math.min(w * 0.46, h * 0.5));
    UI.text(label, x + w / 2, y + dy + h * 0.8, { size: Math.min(h * 0.19, 15 * s), weight: 900, color: '#fff', stroke: 'rgba(60,25,5,0.9)', maxW: w - 8 * s });
    if (badge) {
      var br = 10 * s; g.save(); g.beginPath(); g.arc(x + w - br * 0.9, y + br * 0.9, br, 0, 6.2832); g.fillStyle = '#e8283c'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.restore();
      UI.text(String(badge), x + w - br * 0.9, y + br * 0.95, { size: br * 1.15, weight: 900, color: '#fff' });
    }
    UI.hit(id, x, y, w, h, fn);
  }
  var Menu = {
    react: 0, blink: 3, loginAsked: false,
    enter: function (p) {
      Audio.musicStart('menu'); Audio.setMusicMode('menu');
      Menu.react = 0; Menu.blink = 2 + Math.random() * 3;
      MC.Store.save(false);
      if (!Menu.loginAsked && Store.profile.flags.tutorial && Meta.loginAvailable()) {
        Menu.loginAsked = true; Menu.loginTimer = 0.5;
      }
    },
    update: function (dt) {
      Menu.blink -= dt; if (Menu.react > 0) Menu.react -= dt;
      if (Menu.loginTimer > 0) { Menu.loginTimer -= dt; if (Menu.loginTimer <= 0 && App.curName === 'menu' && !App.hasModal()) MC.Modals.login(); }
    },
    render: function (g, L) {
      var s = UI.s, p = Store.profile, t = UI.time, safe = L.safe, portrait = L.portrait;
      var topH = 44 * s, top = safe.t + 8 * s, pad = 10 * s;
      C.levelBadge(safe.l + pad, top, topH);
      var gx = L.W - safe.r - pad - topH;
      UI.button('m_set', gx, top, topH, topH, { color: 'blue', icon: 'gear', iconOnly: true, onClick: function () { App.go('settings'); } });
      var txt = U.fmt(p.slices), chH = topH * 0.84, cw = chH + UI.measure(txt, chH * 0.52, 900) + chH * 0.35;
      UI.chip(gx - 8 * s - cw, top + (topH - chH) / 2, chH, 'slice', txt);
      var tileH = (portrait ? 84 : 86) * s, gap = 10 * s;
      var colX, colW, logoCx, logoW, logoY, mascotCx, mascotCy, u, playX, playY, playW, playH, tilesY, tilesX, tilesW;
      if (portrait) {
        colW = Math.min(L.W - 2 * pad - safe.l - safe.r, 460 * s); colX = safe.l + (L.W - safe.l - safe.r - colW) / 2;
        playH = 78 * s; playW = Math.min(colW, 330 * s); playX = (L.W - playW) / 2;
        var tilesTotal = tileH * 2 + gap;
        tilesY = L.H - safe.b - 14 * s - tilesTotal; playY = tilesY - 44 * s - playH;
        logoW = Math.min(L.W - 24, 430 * s); logoCx = L.W / 2; logoY = top + topH + 12 * s;
        var logoH = C.logo(g, logoCx, logoY, logoW);
        var subY = logoY + logoH + 2 * s;
        UI.text(MC.SUBTITLE, L.W / 2, subY + 8 * s, { size: 14 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.9)', maxW: L.W - 24 });
        var avail = playY - (subY + 24 * s) - 8 * s;
        u = Math.min(avail / 3.5, L.W * 0.26, 140 * s); mascotCx = L.W / 2; mascotCy = subY + 24 * s + avail / 2;
        tilesX = colX; tilesW = colW;
      } else {
        var leftW = L.W * 0.46;
        logoW = Math.min(leftW - 24 * s, 500 * s); logoCx = safe.l + leftW / 2 + 6 * s; logoY = top + topH + 4 * s;
        var lh = C.logo(g, logoCx, logoY, logoW, { k: Math.min(1, L.H / 560) });
        UI.text(MC.SUBTITLE, logoCx, logoY + lh + 4 * s, { size: 14 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.9)', maxW: leftW - 20 });
        var mTop = logoY + lh + 24 * s, mAvail = L.H - safe.b - mTop - 10 * s;
        u = Math.min(mAvail / 3.5, leftW / 3.4, 150 * s); mascotCx = logoCx; mascotCy = mTop + mAvail / 2;
        colX = safe.l + leftW + 8 * s; colW = L.W - safe.r - pad - colX;
        playW = Math.min(colW, 360 * s); playX = colX + (colW - playW) / 2; playH = 82 * s;
        var blockH = playH + 46 * s + tileH * 2 + gap, by0 = Math.max(top + topH + 14 * s, (L.H - safe.b - blockH) / 2 + 10 * s);
        playY = by0; tilesY = playY + playH + 46 * s; tilesX = playX - (Math.min(colW, 420 * s) - playW) / 2; tilesW = Math.min(colW, 420 * s);
      }
      var expr = (Menu.react > 0) ? 'cheer' : (Menu.blink < 0.22 && Menu.blink > 0 ? 'wink' : 'happy');
      if (Menu.blink < 0) Menu.blink = 3 + Math.random() * 3;
      var bob = Math.sin(t * 2.2) * 0.03, squash = Menu.react > 0 ? 1 + Math.sin(Menu.react * 22) * 0.04 * Menu.react : 1;
      C.mascot(g, mascotCx, mascotCy + bob * u, u, expr, { sx: 1 / squash, sy: squash });
      UI.hit('m_mascot', mascotCx - u * 1.1, mascotCy - u * 1.6, u * 2.2, u * 3.2, function () { Menu.react = 0.9; Audio.sfx('hitSnow'); }, { silent: true });
      var mode = MC.MODES[p.settings.mode] || MC.MODES.classic;
      UI.button('m_play', playX, playY, playW, playH, { color: 'orange', label: 'ИГРАТЬ', icon: 'play', size: 34 * s, pulse: true, onClick: function () { Menu.play(); } });
      var best = p.settings.mode === 'survival' ? p.best.survival : (p.settings.mode === 'daily' ? p.challenge.best : p.best.classic);
      UI.text(mode.name + (best > 0 ? '  •  рекорд ' + U.fmt(best) : ''), playX + playW / 2, playY + playH + 17 * s, { size: 14 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.9)', maxW: playW });
      var n = portrait ? 3 : 3, tw = (tilesW - gap * 2) / 3;
      var claim = Meta.claimableMissions();
      var tiles = [
        ['m_modes', 'flag', 'Режимы', 0, function () { App.go('modes'); }],
        ['m_tasks', 'calendar', 'Задания', claim, function () { App.go('missions'); }],
        ['m_coll', 'hat', 'Коллекция', 0, function () { App.go('collection'); }],
        ['m_shop', 'bag', 'Магазин', 0, function () { App.go('shop'); }],
        ['m_ach', 'medal', 'Достижения', 0, function () { App.go('achievements'); }]
      ];
      tiles.forEach(function (tl, i) {
        var row = i < 3 ? 0 : 1, col = i < 3 ? i : i - 3, rowW = (row === 0 ? 3 : 2) * tw + (row === 0 ? 2 : 1) * gap, rx = tilesX + (tilesW - rowW) / 2;
        tile(tl[0], rx + col * (tw + gap), tilesY + row * (tileH + gap), tw, tileH, tl[1], tl[2], tl[3], tl[4]);
      });
      if (MC.App.platform && MC.App.platform.mode !== 'pikabu') UI.text('Локальный режим: облако и реклама доступны на Пикабу Играх', L.W / 2, L.H - safe.b - 4 * s, { size: 10 * s, weight: 700, color: 'rgba(255,255,255,0.55)' });
    },
    play: function () {
      var p = Store.profile;
      if (!p.flags.tutorial) { App.go('tutorial', { first: true }); return; }
      MC.Modals.prep(p.settings.mode);
    },
    back: function () { }
  };
  MC.SUBTITLE = 'Лови мандарины. Не лови хлопушки!';
  App.register('menu', Menu);
  var Modes = {
    enter: function () { },
    back: function () { App.go('menu'); },
    update: function () { },
    render: function (g, L) {
      var s = UI.s, p = Store.profile, area = C.header(L, 'Режимы'), col = C.col(L, 760);
      var wide = col.w > 640 && L.W > L.H;
      var info = Meta.challengeInfo();
      var cards = [
        { id: 'classic', icon: 'clock', title: 'Классика', desc: '60 секунд и три жизни. Главный режим: набери максимум очков и побей рекорд.', rec: 'Рекорд: ' + U.fmt(p.best.classic), tag: null },
        { id: 'survival', icon: 'heart', title: 'Выживание', desc: 'Без таймера. Поток всё быстрее, а ошибиться можно трижды. За каждые 40 удачных нажатий подряд — +1 жизнь (до 5).', rec: 'Рекорд: ' + U.fmt(p.best.survival) + '  •  ' + Math.floor(p.best.survivalTime) + ' с', tag: Meta.survivalUnlocked() ? null : 'lock' },
        { id: 'daily', icon: 'calendar', title: 'Ежедневный вызов', desc: 'Сегодня: «' + info.mod.name + '» — ' + info.mod.desc.toLowerCase() + '. Порядок предметов один для всех в этот день.', rec: info.done ? 'Пройден ✓  •  лучший: ' + U.fmt(info.best) : (info.best > 0 ? 'Лучший сегодня: ' + U.fmt(info.best) : 'Ещё не пройден'), tag: 'daily' }
      ];
      var gap = 12 * s, ch, cw, x0 = col.x, y0 = area.y;
      function cardInfo(c) {
        var locked = c.tag === 'lock', dtxt = locked ? Meta.survivalHint() : c.desc;
        return { locked: locked, dtxt: dtxt };
      }
      var sc = null, heights = [];
      if (wide) { cw = (col.w - gap * 2) / 3; ch = Math.min(area.h - 8 * s, 360 * s); }
      else {
        cw = col.w;
        heights = cards.map(function (c) { var inf = cardInfo(c); var n = UI.wrap(inf.dtxt, 13 * s, 700, cw - 28 * s).length; return 14 * s + 48 * s + 12 * s + n * 16.5 * s + 14 * s + 40 * s + 12 * s; });
        var total = heights.reduce(function (a, b) { return a + b + gap; }, 0);
        sc = UI.scrollBegin('modes', col.x - 4, area.y, col.w + 8, area.h - 16 * s, total); y0 = area.y - sc.off;
      }
      var yy = y0;
      cards.forEach(function (c, i) {
        var inf = cardInfo(c), locked = inf.locked, sel = p.settings.mode === c.id;
        var x = wide ? x0 + i * (cw + gap) : x0, y = wide ? y0 : yy;
        if (!wide) { ch = heights[i]; yy += ch + gap; }
        UI.panel(x, y, cw, ch, locked ? 'night' : 'cream', { snow: true });
        if (sel && !locked) { g.save(); UI.rr(g, x, y, cw, ch, 22 * s); g.lineWidth = 4 * s; g.strokeStyle = '#ff8a1f'; g.stroke(); g.restore(); }
        var ic = wide ? 56 * s : 48 * s;
        UI.panel(x + 12 * s, y + 14 * s, ic, ic, locked ? 'dark' : 'wood', { r: 14 * s, shadow: false });
        Art.drawIcon(g, locked ? 'lock' : c.icon, x + 12 * s + ic / 2, y + 14 * s + ic / 2, ic * 0.66);
        UI.text(c.title, x + 24 * s + ic, y + 14 * s + ic * 0.34, { size: (wide ? 19 : 20) * s, weight: 900, color: locked ? '#fff' : '#7a3a10', align: 'left', maxW: cw - ic - 40 * s });
        UI.text(locked ? 'Закрыто' : c.rec, x + 24 * s + ic, y + 14 * s + ic * 0.78, { size: 12.5 * s, weight: 800, color: locked ? '#ffb4b4' : '#a0622a', align: 'left', maxW: cw - ic - 40 * s });
        UI.paragraph(inf.dtxt, x + 14 * s, y + ic + 36 * s, cw - 28 * s, { size: 13 * s, weight: 700, color: locked ? 'rgba(255,255,255,0.85)' : '#6a4a2a', align: 'left', lh: 16.5 * s });
        var bh = 40 * s;
        UI.button('mode_' + c.id, x + 14 * s, y + ch - bh - 12 * s, cw - 28 * s, bh, {
          color: locked ? 'gray' : (c.id === 'daily' ? 'purple' : 'orange'), label: locked ? 'Закрыто' : (c.id === 'daily' && info.done ? 'Сыграть ещё раз' : 'Играть'), size: 17 * s, icon: locked ? 'lock' : null,
          onClick: locked ? null : function () { MC.Modals.prep(c.id); }, onDisabled: function () { UI.toast(Meta.survivalHint(), { icon: 'lock' }); }, disabled: locked
        });
      });
      if (sc) UI.scrollEnd(sc);
      if (L.W > 0) UI.text('Таблицы рекордов — личные: общий рейтинг появится, когда платформа его поддержит', L.W / 2, L.H - L.safe.b - 8 * s, { size: 10.5 * s, weight: 700, color: 'rgba(255,255,255,0.6)', maxW: L.W - 20 });
    }
  };
  App.register('modes', Modes);
  var Tutorial = {
    step: 0, first: false, t: 0,
    enter: function (p) { Tutorial.step = 0; Tutorial.first = !!p.first; Tutorial.t = 0; Audio.musicStart('menu'); },
    update: function (dt) { Tutorial.t += dt; },
    back: function () { Tutorial.finish(false); },
    finish: function (play) {
      Store.profile.flags.tutorial = true; Store.save(true);
      if (play && Tutorial.first) App.go('play', { mode: 'classic', first: true }); else App.go(Tutorial.first ? 'menu' : 'settings');
    },
    render: function (g, L) {
      var s = UI.s, col = C.col(L, 520), top = L.safe.t + 10 * s;
      var ph = Math.min(L.H - top - L.safe.b - 90 * s, 520 * s), pw = col.w, px = col.x, py = top + 6 * s;
      UI.panel(px, py, pw, ph, 'cream', { snow: true });
      var st = Tutorial.step, titles = ['Лови полезное!', 'Не трогай хлопушки!', 'Собирай серии!'], t = Tutorial.t;
      UI.text(titles[st], L.W / 2, py + 40 * s, { size: 28 * s, weight: 900, color: '#d4540a', stroke: '#fff', strokeW: 5 * s, maxW: pw - 30 * s });
      var cy = py + ph * 0.38, sp = Math.min(pw / 5, 86 * s), R = sp * 0.42;
      function item(key, x, y, r, label, sub) {
        var k = key; var spr = Art.item(k, r, App.rs); Art.blit(g, spr, x, y + Math.sin(t * 2.5 + x) * 4 * s, r, Math.sin(t * 1.5 + x) * 0.15);
        if (label) UI.text(label, x, y + r * 1.55, { size: 15 * s, weight: 900, color: '#7a3a10', maxW: sp });
        if (sub) UI.text(sub, x, y + r * 2.2, { size: 11 * s, weight: 800, color: '#a0622a', maxW: sp * 1.1 });
      }
      var bodyY = py + ph * 0.66, bw = pw - 40 * s, txt;
      if (st === 0) {
        var xs = [-1.5, -0.5, 0.5, 1.5].map(function (k) { return L.W / 2 + k * sp; });
        item('mandarin', xs[0], cy, R, '+10', 'мандарин'); item('cane', xs[1], cy, R, '+15', 'трость'); item('gift0', xs[2], cy, R, '+20', 'подарок'); item('golden', xs[3], cy, R * 1.1, '+50', 'золотой');
        item('snow', L.W / 2, cy + sp * 1.6, R * 0.9, null, null);
        UI.text('Снежинка замедляет поток на 3 секунды', L.W / 2, cy + sp * 1.6 + R * 1.6, { size: 12.5 * s, weight: 800, color: '#2f7ab8', maxW: pw - 30 * s });
        txt = 'Нажимай на мандарины, конфеты и подарки — они приносят очки. Пустые нажатия безопасны.';
      } else if (st === 1) {
        item('cracker', L.W / 2 - sp, cy, R * 1.1, 'Хлопушка', null); item('rotten', L.W / 2 + sp, cy, R * 1.1, 'Гнилой', null);
        g.save(); g.lineWidth = 7 * s; g.strokeStyle = 'rgba(232,40,60,0.9)'; g.lineCap = 'round';
        [-1, 1].forEach(function (d) { var cx = L.W / 2 + d * sp, y = cy; g.beginPath(); g.arc(cx, y, R * 1.45, 0, 6.2832); g.stroke(); g.beginPath(); g.moveTo(cx - R * 1.03, y - R * 1.03); g.lineTo(cx + R * 1.03, y + R * 1.03); g.stroke(); });
        g.restore();
        for (var i = 0; i < 3; i++) UI.heart(L.W / 2 + (i - 1) * 32 * s, cy + sp * 1.55, 28 * s, i < 2);
        UI.text('−1 жизнь', L.W / 2, cy + sp * 1.55 + 28 * s, { size: 14 * s, weight: 900, color: '#d4283a' });
        txt = 'Хлопушка и гнилой мандарин отнимают жизнь и обрывают серию. Они светятся предупреждающим ореолом.';
      } else {
        var mults = [['×1', '1–4'], ['×2', '5+'], ['×3', '10+'], ['×4', '20+']];
        mults.forEach(function (m, i) {
          var x = L.W / 2 + (i - 1.5) * sp * 1.05, hgt = (22 + i * 14) * s, active = (Math.floor(t * 1.4) % 4) === i;
          UI.panel(x - sp * 0.4, cy + 20 * s - hgt, sp * 0.8, hgt + 32 * s, active ? 'gold' : 'wood', { r: 12 * s, shadow: false });
          UI.text(m[0], x, cy + 20 * s - hgt + 22 * s, { size: 20 * s, weight: 900, color: '#fff', stroke: 'rgba(60,25,5,0.8)' });
          UI.text(m[1], x, cy + 30 * s + 2, { size: 11 * s, weight: 800, color: '#fff', stroke: 'rgba(60,25,5,0.8)' });
        });
        var az = (t * 0.35) % 1; UI.progress(L.W / 2 - 110 * s, cy + sp * 1.5, 220 * s, 16 * s, az, { glow: az > 0.9 });
        Art.drawIcon(g, 'star', L.W / 2 + 120 * s, cy + sp * 1.5 + 8 * s, 28 * s);
        UI.text('Азарт → «Мандариновый вихрь»: очки ×2 на 5 секунд', L.W / 2, cy + sp * 1.5 + 32 * s, { size: 12.5 * s, weight: 800, color: '#a0622a', maxW: pw - 30 * s });
        txt = 'Чем больше попаданий подряд, тем выше множитель очков. Следующее попадание нужно сделать в течение 1,2 секунды.';
      }
      UI.paragraph(txt, px + 20 * s, py + ph - 70 * s - (UI.wrap(txt, 14.5 * s, 700, bw).length - 1) * 9 * s, bw, { size: 14.5 * s, weight: 700, color: '#6a4a2a', lh: 18 * s, align: 'left' });
      for (var d = 0; d < 3; d++) { g.beginPath(); g.arc(L.W / 2 + (d - 1) * 16 * s, py + ph - 20 * s, 5 * s, 0, 6.2832); g.fillStyle = d === st ? '#ff8a1f' : 'rgba(120,70,30,0.3)'; g.fill(); }
      var by = py + ph + 12 * s, bh = 56 * s;
      var last = st === 2;
      UI.button('tut_next', px + (pw - Math.min(pw, 320 * s)) / 2, by, Math.min(pw, 320 * s), bh, { color: last ? 'green' : 'orange', label: last ? (Tutorial.first ? 'В БОЙ!' : 'ГОТОВО') : 'ДАЛЬШЕ', size: 24 * s, onClick: function () { if (last) Tutorial.finish(true); else Tutorial.step++; } });
      if (!last) UI.button('tut_skip', by + bh + 8 * s + 32 * s <= L.H - L.safe.b ? L.W / 2 - 70 * s : L.W - L.safe.r - 100 * s, by + bh + 8 * s + 32 * s <= L.H - L.safe.b ? by + bh + 8 * s : 4 * s, by + bh + 8 * s + 32 * s <= L.H - L.safe.b ? 140 * s : 92 * s, 28 * s, { color: 'gray', label: 'Пропустить', size: 13 * s, onClick: function () { Tutorial.finish(true); } });
    }
  };
  App.register('tutorial', Tutorial);
})();
/* 14_play.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, UI = MC.UI, Art = MC.Art, Store = MC.Store, Meta = MC.Meta, Audio = MC.Audio, App = MC.App, C = MC.Common, CFG = MC.CFG, Scene = MC.Scene;
  var Play = {
    round: null, mode: 'classic', first: false, lay: null, dispScore: 0, scorePop: 0, endT: 0, ending: false, adLock: false, adOk: false,
    pauseModal: null, contModal: null, hintT: 0, countAnim: 0, countN: 0, goAnim: 0, lastVortex: false, lastWarn: 0
  };
  Play.ownBackground = false;
  Play.layout = function (L) {
    var s = UI.s, safe = L.safe, pad = 8 * s;
    var availW = L.W - safe.l - safe.r - pad * 2, fw = Math.min(availW, 1100), fx = safe.l + pad + (availW - fw) / 2;
    var wideHud = fw >= 640 * Math.max(0.9, s * 0.8);
    var top = safe.t + 6 * s, r1 = 50 * s, r2 = wideHud ? 0 : 36 * s, gap = 6 * s;
    var hudH = r1 + (r2 ? r2 + gap : 0);
    var barH = (L.portrait ? 84 : 76) * s;
    var fy = top + hudH + 8 * s, fh = L.H - safe.b - barH - fy - 2 * s;
    var f = { x: fx, y: fy, w: fw, h: Math.max(120, fh) };
    return { f: f, R: U.clamp(Math.min(f.w * 0.082, f.h * 0.078), 26, 58), top: top, r1: r1, r2: r2, gap: gap, wideHud: wideHud, barH: barH, barY: f.y + f.h + 2 * s, hudX: fx, hudW: fw };
  };
  Play.resize = function (L) {
    Play.lay = Play.layout(L);
    if (Play.round) Play.round.relayout(Play.lay.f, Play.lay.R);
  };
  Play.enter = function (p) {
    var L = App.L, prof = Store.profile;
    Play.mode = p.mode || 'classic'; Play.first = !!p.first;
    Play.lay = Play.layout(L);
    Play.ending = false; Play.finished = false; Play.endT = 0; Play.adLock = false; Play.adOk = false; Play.hintT = Play.first ? 3.2 : 0; Play.pauseModal = null; Play.contModal = null;
    Play.dispScore = 0; Play.scorePop = 0; Play.lastVortex = false; Play.warnT = 0;
    prof.settings.mode = Play.mode;
    var info = (Play.mode === 'daily') ? Meta.challengeInfo() : null;
    var assist = 0;
    if (Play.mode !== 'daily' && prof.stats.rounds >= CFG.levelAssist.minRounds) assist = Math.min(CFG.levelAssist.max, (prof.level - 1) * CFG.levelAssist.perLevel);
    var carry = Meta.carryNow();
    var round = Play.round = new MC.Round({
      mode: Play.mode, field: Play.lay.f, R: Play.lay.R, carry: carry, trail: prof.equip.trail,
      seed: info ? info.seed : null, dailyMod: info ? info.mod : null, assist: assist,
      hintFor: info ? function () { return false; } : function (type) { return Meta.hintNeeded(type); },
      consume: function (kind) { var pp = Store.profile; if (pp.boosters[kind] <= 0) return false; pp.boosters[kind]--; Store.touch(); return true; },
      hooks: { emit: Play.onEvent }
    });
    Play.prewarm();
    Audio.musicStart('game'); Audio.setMusicMode('game');
    Audio.hold('pause', false);
    Play.countN = 4;
    Audio.sfx('whoosh');
  };
  Play.prewarm = function () {
    var R = Play.lay.R, rs = App.rs;
    Art.itemKeys.forEach(function (k) { [0.94, 1.0, 1.06, 1.14].forEach(function (m) { Art.item(k, R * m * (k === 'golden' ? 1.1 : 1), rs); }); });
  };
  Play.exit = function () {
    Audio.hold('pause', false);
    if (Play.pauseModal) { App.closeModal(Play.pauseModal); Play.pauseModal = null; }
    if (Play.contModal) { App.closeModal(Play.contModal); Play.contModal = null; }
  };
  Play.onEvent = function (name, d) {
    var r = Play.round;
    switch (name) {
      case 'count': Audio.sfx('countdown'); Play.countN = d; Play.countAnim = 1; break;
      case 'go': Audio.sfx('go'); Play.goAnim = 1; Play.countN = 0; break;
      case 'hit': {
        var step = Math.min(10, Math.floor(d.combo / 2));
        if (d.type === 'golden') Audio.sfx('hitGolden'); else if (d.type === 'snow') Audio.sfx('hitSnow'); else if (d.type === 'gift') Audio.sfx('hitGift', { step: Math.min(5, step) });
        else if (d.type === 'cane') Audio.sfx('hitCane', { step: step }); else Audio.sfx('hit', { step: step });
        Play.scorePop = 1; break;
      }
      case 'tier': Audio.sfx('combo', { tier: d }); break;
      case 'hazard': Audio.sfx('hazard'); Audio.vibrate(70); break;
      case 'shield': Audio.sfx('shield'); Audio.vibrate(25); break;
      case 'booster': Audio.sfx(d === 'snow' ? 'boosterSnow' : (d === 'magnet' ? 'boosterMagnet' : 'boosterShield')); break;
      case 'vortex': Audio.sfx('vortex'); Audio.setMusicMode('vortex'); Audio.vibrate(30); break;
      case 'vortexEnd': Audio.sfx('vortexEnd'); Audio.setMusicMode('game'); break;
      case 'life': Audio.sfx('life'); break;
      case 'snowPickup': Audio.sfx('boosterSnow'); break;
      case 'comboBreak': Audio.sfx('deny'); break;
      case 'hint': if (d) Meta.hintShown(d); break;
      case 'tick': if (d <= 5) Audio.sfx('countdown'); break;
      case 'end': Play.onEnd(d); break;
    }
  };
  Play.onEnd = function (reason) {
    Play.ending = true; Play.endT = 0; Play.endReason = reason;
    Audio.setMusicMode('menu');
    Audio.sfx('end');
    Play.checkAd();
  };
  Play.checkAd = function () {
    Play.adOk = false;
    var pf = App.platform;
    if (!pf || !pf.adSupported('rewarded')) return;
    pf.adCanShow('rewarded').then(function (ok) { Play.adOk = !!ok; });
  };
  Play.pause = function (why) {
    var r = Play.round; if (!r || r.state === 'ended' || r.paused || Play.ending) return;
    r.paused = true; Audio.hold('pause', true);
    if (why === 'ad') return;                       // реклама сама закрывает экран
    Play.openPause(why);
  };
  Play.openPause = function (why) {
    if (Play.pauseModal) return;
    var m = {
      render: function (g, L) {
        var s = UI.s; C.backdrop(L, 0.62);
        var pw = Math.min(L.W - 24 * s, 380 * s), bh = 52 * s, g2 = 10 * s, rows = 5;
        var ph = 88 * s + rows * (bh + g2) + 10 * s, px = (L.W - pw) / 2, py = Math.max(L.safe.t + 6 * s, (L.H - ph) / 2), e = U.ease.outBack(Math.min(1, m.t * 5));
        g.save(); g.translate(L.W / 2, py + ph / 2); g.scale(e, e); g.translate(-L.W / 2, -(py + ph / 2));
        UI.panel(px, py, pw, ph, 'wood', { snow: true });
        UI.text('ПАУЗА', L.W / 2, py + 36 * s, { size: 32 * s, weight: 900, color: '#fff', stroke: '#4a2610' });
        if (why === 'hidden' || why === 'visibility' || why === 'pagehide' || why === 'blur') UI.text('Игра остановлена, пока вы были в другой вкладке', L.W / 2, py + 62 * s, { size: 12 * s, weight: 800, color: '#ffe9c4', maxW: pw - 30 * s });
        var y = py + 78 * s, x = px + 20 * s, w = pw - 40 * s;
        UI.button('p_resume', x, y, w, bh, { color: 'green', label: 'ПРОДОЛЖИТЬ', icon: 'play', size: 21 * s, onClick: function () { Play.resume(); } }); y += bh + g2;
        UI.button('p_restart', x, y, w, bh, { color: 'orange', label: 'Начать заново', icon: 'restart', size: 18 * s, onClick: function () {
          C.confirm({ title: 'Начать заново?', text: 'Результат этого раунда не засчитается. Использованные бустеры не возвращаются.', okLabel: 'Заново', cancelLabel: 'Назад', onOk: function () { Play.closePause(); Play.restart(); } }); } }); y += bh + g2;
        var half = (w - g2) / 2, p = Store.profile;
        UI.button('p_music', x, y, half, bh, { color: p.settings.music ? 'blue' : 'gray', label: 'Музыка', icon: 'music', iconOpts: { off: !p.settings.music }, size: 15 * s, onClick: function () { p.settings.music = !p.settings.music; Audio.setMusic(p.settings.music); Store.save(false); } });
        UI.button('p_sfx', x + half + g2, y, half, bh, { color: p.settings.sfx ? 'blue' : 'gray', label: 'Звуки', icon: 'sound', iconOpts: { off: !p.settings.sfx }, size: 15 * s, onClick: function () { p.settings.sfx = !p.settings.sfx; Audio.setSfx(p.settings.sfx); Store.save(false); } }); y += bh + g2;
        UI.button('p_menu', x, y, w, bh, { color: 'red', label: 'В меню', icon: 'home', size: 18 * s, onClick: function () {
          C.confirm({ title: 'Выйти в меню?', text: 'Текущий раунд будет прерван, очки не засчитаются.', okLabel: 'Выйти', okColor: 'red', cancelLabel: 'Назад', onOk: function () { Play.closePause(); Play.leave(); } }); } });
        g.restore();
      },
      onBack: function () { Play.resume(); }
    };
    Play.pauseModal = App.openModal(m);
  };
  Play.closePause = function () { if (Play.pauseModal) { App.closeModal(Play.pauseModal); Play.pauseModal = null; } };
  Play.resume = function () {
    var r = Play.round; if (!r) return;
    Play.closePause();
    Audio.hold('pause', false);
    r.paused = false;
    if (r.state === 'play' || r.state === 'ready') r.beginReady(CFG.round.resumeCountdown);
    Play.countN = 4;
  };
  Play.onHide = function (why) {
    var r = Play.round;
    if (!r || Play.ending) return;
    if (r.state === 'play' || r.state === 'ready') Play.pause(why);
  };
  Play.onShow = function () { };
  Play.back = function () {
    var r = Play.round; if (!r) return;
    if (r.paused) { if (Play.pauseModal) Play.resume(); } else if (!Play.ending) Play.pause('user');
  };
  Play.restart = function () { App.go('play', { mode: Play.mode, first: false }); };
  Play.leave = function () { Store.save(true); App.go('menu'); };
  Play.onTap = function (x, y) {
    var r = Play.round; if (!r || App.adActive) return;
    r.tap(x, y);
  };
  Play.update = function (dt) {
    var r = Play.round; if (!r) return;
    if (!App.adActive) r.update(dt);
    Play.dispScore += (r.score - Play.dispScore) * Math.min(1, dt * 12);
    if (Math.abs(r.score - Play.dispScore) < 0.5) Play.dispScore = r.score;
    if (Play.scorePop > 0) Play.scorePop = Math.max(0, Play.scorePop - dt * 4);
    if (Play.countAnim > 0) Play.countAnim = Math.max(0, Play.countAnim - dt * 1.6);
    if (Play.goAnim > 0) Play.goAnim = Math.max(0, Play.goAnim - dt * 1.6);
    if (Play.hintT > 0 && r.state === 'play') Play.hintT -= dt;
    if (Play.ending) {
      Play.endT += dt;
      if (Play.endT > 1.0 && !Play.contModal && !App.adActive) Play.afterEnd();
    }
  };
  Play.afterEnd = function () {
    var r = Play.round;
    if (Play.afterEndDone) return;
    var canContinue = (Play.endReason === 'lives') && !r.continued && !r.adUsed && Play.adOk && (!r.timed || r.timeLeft() > 4);
    if (canContinue) { Play.openContinue(); return; }
    Play.finish();
  };
  Play.finish = function () {
    var r = Play.round; if (Play.finished) return;
    Play.finished = true;
    var res = Meta.settleRound(r);
    Audio.sfx(res.newRecord ? 'record' : (r.endReason === 'time' ? 'endWin' : 'end'));
    App.go('results', { round: r, result: res });
  };
  Play.openContinue = function () {
    var r = Play.round, busy = false;
    var m = {
      render: function (g, L) {
        var s = UI.s; C.backdrop(L, 0.7);
        var pw = Math.min(L.W - 24 * s, 400 * s), ph = 330 * s, px = (L.W - pw) / 2, py = (L.H - ph) / 2, e = U.ease.outBack(Math.min(1, m.t * 5));
        g.save(); g.translate(L.W / 2, L.H / 2); g.scale(e, e); g.translate(-L.W / 2, -L.H / 2);
        UI.panel(px, py, pw, ph, 'cream', { snow: true });
        UI.text('Жизни закончились!', L.W / 2, py + 36 * s, { size: 25 * s, weight: 900, color: '#c0282a', maxW: pw - 30 * s });
        C.mascot(g, L.W / 2, py + 120 * s, 40 * s, 'sad', { sy: 1 + Math.sin(UI.time * 3) * 0.015 });
        UI.text('Счёт: ' + U.fmt(r.score), L.W / 2, py + 192 * s, { size: 20 * s, weight: 900, color: '#7a3a10' });
        var bh = 52 * s, x = px + 20 * s, w = pw - 40 * s;
        var tl = r.timed ? ' (осталось ' + Math.ceil(r.timeLeft()) + ' с)' : '';
        UI.button('c_ad', x, py + 212 * s, w, bh, { color: 'purple', label: 'Вернуться с 1 жизнью', icon: 'heart', size: 18 * s, sub: 'Смотреть рекламу' + tl, disabled: busy, onClick: function () { Play.watchContinue(m, function (b) { busy = b; }); } });
        UI.button('c_end', x, py + 212 * s + bh + 10 * s, w, 46 * s, { color: 'gray', label: 'Завершить раунд', size: 16 * s, onClick: function () { App.closeModal(m); Play.contModal = null; Play.finish(); }, disabled: busy });
        g.restore();
      },
      onBack: function () { }
    };
    Play.contModal = App.openModal(m);
  };
  Play.watchContinue = function (m, setBusy) {
    var r = Play.round, pf = App.platform;
    if (Play.adLock) return; Play.adLock = true; setBusy(true);
    pf.showRewardedAd().then(function (res) {
      Play.adLock = false; setBusy(false);
      if (res.status === 'rewarded') {
        r.adUsed = true;
        App.closeModal(m); Play.contModal = null;
        if (r.continueRun()) { Play.ending = false; Play.endT = 0; Play.countN = 4; Audio.setMusicMode('game'); UI.toast('Вы вернулись с одной жизнью!', { icon: 'heart', color: 'good' }); }
      } else if (res.status === 'closed') {
        r.adUsed = true; UI.toast('Реклама закрыта раньше времени — награда не выдана');
      } else {
        UI.toast('Сейчас реклама недоступна. Можно продолжить без неё.');
        Play.adOk = false; App.closeModal(m); Play.contModal = null; Play.finish();
      }
    }).catch(function () { Play.adLock = false; setBusy(false); });
  };
  function frameStyle() { return UI.frameStyle(Store.profile.equip.frame); }
  Play.render = function (g, L) {
    var r = Play.round, lay = Play.lay; if (!r || !lay) return;
    var s = UI.s, f = lay.f, t = UI.time;
    Scene.drawDecor(g, Store.profile.equip.decor, f, t, App.rs);
    if (r.slowT > 0) { var sa = Math.min(1, r.slowT * 2) * 0.22; g.save(); var gr = g.createRadialGradient(L.W / 2, f.y + f.h / 2, Math.min(f.w, f.h) * 0.35, L.W / 2, f.y + f.h / 2, Math.max(L.W, L.H) * 0.7); gr.addColorStop(0, 'rgba(120,200,255,0)'); gr.addColorStop(1, 'rgba(120,200,255,' + sa + ')'); g.fillStyle = gr; g.fillRect(0, 0, L.W, L.H); g.restore(); }
    r.draw(g, t, App.rs);
    if (r.flash > 0) { g.save(); var fg = g.createRadialGradient(L.W / 2, L.H / 2, Math.min(L.W, L.H) * 0.3, L.W / 2, L.H / 2, Math.max(L.W, L.H) * 0.75); fg.addColorStop(0, 'rgba(' + r.flashColor + ',0)'); fg.addColorStop(1, 'rgba(' + r.flashColor + ',' + (r.flash * 0.5) + ')'); g.fillStyle = fg; g.fillRect(0, 0, L.W, L.H); g.restore(); }
    Play.drawBar(g, L, lay);
    Play.drawHud(g, L, lay);
    Play.drawCenter(g, L, lay);
  };
  Play.drawHud = function (g, L, lay) {
    var r = Play.round, s = UI.s, fs = frameStyle(), x0 = lay.hudX, W = lay.hudW, y1 = lay.top, h1 = lay.r1, y2 = y1 + h1 + lay.gap, h2 = lay.r2;
    var pb = h1 * 0.92;
    UI.button('hud_pause', x0, y1 + (h1 - pb) / 2, pb, pb, { color: 'orange', icon: 'pause', iconOnly: true, down: false, onClick: function () { Play.pause('user'); }, silent: false });
    var sx = x0 + pb + 8 * s, timerW = 78 * s;
    var heartsW = 3 * 26 * s + 12 * s, comboW = 128 * s;
    var scoreW, azX, azW, cX, cW, hX;
    if (lay.wideHud) {
      scoreW = Math.min(230 * s, W * 0.24);
      var timerX = sx + scoreW + 8 * s; hX = timerX + timerW + 8 * s; cX = hX + heartsW + 10 * s; azX = cX + comboW + 6 * s; azW = x0 + W - azX;
      Play.drawScore(g, sx, y1 + 2 * s, scoreW, h1 - 4 * s, fs);
      Play.drawTimer(g, timerX, y1 + 2 * s, timerW, h1 - 4 * s, fs);
      Play.drawHearts(g, hX, y1, heartsW, h1);
      Play.drawCombo(g, cX, y1, comboW, h1);
      Play.drawAzart(g, azX, y1 + h1 * 0.2, azW, h1 * 0.6);
    } else {
      scoreW = W - pb - 8 * s - timerW - 8 * s;
      Play.drawScore(g, sx, y1 + 2 * s, scoreW, h1 - 4 * s, fs);
      Play.drawTimer(g, sx + scoreW + 8 * s, y1 + 2 * s, timerW, h1 - 4 * s, fs);
      hX = x0; Play.drawHearts(g, hX, y2, heartsW, h2);
      cX = hX + heartsW + 4 * s; Play.drawCombo(g, cX, y2, comboW * 0.9, h2);
      azX = cX + comboW * 0.9 + 6 * s; azW = x0 + W - azX; Play.drawAzart(g, azX, y2 + h2 * 0.12, azW, h2 * 0.76);
    }
    var ey = lay.f.y + 6 * s, ex = lay.f.x + 6 * s, es = 34 * s;
    if (r.slowT > 0) { Play.effectChip(g, ex, ey, es, 'snow', r.slowT.toFixed(1), '#7fd0ff'); ex += es + 52 * s; }
    if (r.magnetT > 0) { Play.effectChip(g, ex, ey, es, 'magnet', r.magnetT.toFixed(1), '#ff9a9a'); ex += es + 52 * s; }
    if (r.shield) { Play.effectChip(g, ex, ey, es, 'shield', 'щит', '#9fd0ff'); ex += es + 52 * s; }
  };
  Play.effectChip = function (g, x, y, h, icon, txt, col) {
    var s = UI.s; UI.panel(x, y, h + 46 * s, h, 'night', { r: h / 2, shadow: false });
    Art.drawIcon(g, icon, x + h * 0.55, y + h / 2, h * 0.78); UI.text(txt, x + h + 22 * s, y + h / 2 + 1, { size: 14 * s, weight: 900, color: col });
  };
  Play.drawScore = function (g, x, y, w, h, fs) {
    var r = Play.round, s = UI.s, pop = Play.scorePop;
    UI.panel(x, y, w, h, fs, { snow: true, r: h * 0.34 });
    var sc = 1 + pop * 0.12;
    Art.drawIcon(g, 'star', x + h * 0.52, y + h / 2, h * 0.72);
    g.save(); g.translate(x + w * 0.58, y + h / 2 + 1); g.scale(sc, sc);
    UI.text(U.fmt(Math.round(Play.dispScore)), 0, 0, { size: h * 0.56, weight: 900, color: '#fff', stroke: 'rgba(40,15,0,0.85)', maxW: w - h * 1.1 });
    g.restore();
    if (r.vortexT > 0) UI.text('×2', x + w - 6 * s, y + h * 0.18, { size: h * 0.32, weight: 900, color: '#ffe27a', stroke: '#7a3205', align: 'right' });
  };
  Play.drawTimer = function (g, x, y, w, h, fs) {
    var r = Play.round, s = UI.s;
    var low = r.timed && r.timeLeft() <= 10 && r.state === 'play';
    UI.panel(x, y, w, h, fs === 'wood' ? 'wood' : fs, { r: h * 0.34 });
    var val = r.timed ? Math.ceil(r.timeLeft() - 0.001) : Math.floor(r.t);
    if (r.timed && r.state === 'ready' && r.t === 0) val = r.duration;
    var pulse = low ? 1 + 0.08 * Math.sin(UI.time * 12) : 1;
    Art.drawIcon(g, 'clock', x + h * 0.5, y + h / 2, h * 0.68);
    g.save(); g.translate(x + w * 0.66, y + h / 2 + 1); g.scale(pulse, pulse);
    UI.text(String(Math.max(0, val)), 0, 0, { size: h * 0.54, weight: 900, color: low ? '#ff8a8a' : '#fff', stroke: 'rgba(40,15,0,0.85)', maxW: w - h * 0.9 });
    g.restore();
  };
  Play.drawHearts = function (g, x, y, w, h) {
    var r = Play.round, s = UI.s, hs = Math.min(h * 0.82, 26 * s), max = Math.max(3, r.lives), n = Math.min(5, Math.max(3, r.lives));
    var step = Math.min(hs * 1.02, (w - 4) / n);
    for (var i = 0; i < n; i++) UI.heart(x + hs / 2 + i * step + 2, y + h / 2, hs, i < r.lives, (i === r.lives - 1 && r.lifeFlash > 0) ? r.lifeFlash : 0);
  };
  Play.drawCombo = function (g, x, y, w, h) {
    var r = Play.round, s = UI.s;
    if (r.combo < 2) { UI.text('Серия', x + w / 2, y + h / 2, { size: h * 0.4, weight: 800, color: 'rgba(255,255,255,0.45)', stroke: 'rgba(20,10,70,0.6)' }); return; }
    var mult = r.mult, pop = 1 + r.comboPop * 0.25;
    g.save(); g.translate(x + w / 2, y + h * 0.4); g.scale(pop, pop);
    UI.text('Комбо ×' + mult, 0, 0, { size: h * 0.46, weight: 900, color: mult >= 4 ? '#ff7a5a' : (mult >= 3 ? '#ffb03a' : '#ffe27a'), stroke: '#3a1a00', maxW: w });
    g.restore();
    UI.text(r.combo + ' подряд', x + w / 2, y + h * 0.76, { size: h * 0.26, weight: 800, color: '#fff', stroke: 'rgba(20,10,70,0.8)' });
    UI.progress(x + w * 0.12, y + h * 0.9, w * 0.76, Math.max(3, h * 0.07), U.clamp(r.comboT / CFG.round.comboWindow, 0, 1), { colors: ['#fff', '#ffd86a'], edge: 'rgba(255,255,255,0.2)', bg: 'rgba(0,0,0,0.35)' });
  };
  Play.drawAzart = function (g, x, y, w, h) {
    var r = Play.round, s = UI.s, v = r.azart / CFG.azartMax, vort = r.vortexT > 0;
    UI.progress(x, y, w - h * 0.4, h, v, { colors: vort ? ['#fff3a0', '#ff8a1f'] : ['#9be8ff', '#3a8cff'], glow: vort || v > 0.85 });
    Art.drawIcon(g, 'star', x + w - h * 0.5, y + h / 2, h * 1.5, null);
    UI.text(vort ? 'ВИХРЬ!' : 'Азарт', x + (w - h * 0.4) / 2, y + h / 2 + 1, { size: h * 0.62, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.85)', maxW: w - h * 2.2 });
  };
  Play.drawBar = function (g, L, lay) {
    var r = Play.round, s = UI.s, f = lay.f, y = lay.barY, h = lay.barH, x = f.x, w = f.w;
    var fs = frameStyle();
    UI.panel(x - 4 * s, y, w + 8 * s, h + 40 * s, fs === 'wood' ? 'wood' : fs, { snow: true, r: 22 * s });
    var u = Math.min(h * 0.4, 40 * s);
    var expr = r.mood.t > 0 ? (r.mood.name === 'sad' ? 'sad' : 'cheer') : (r.vortexT > 0 ? 'cheer' : 'happy');
    C.mascot(g, x + 14 * s + u * 1.1, y + h * 0.5 + u * 0.3, u, expr, { sy: 1 + Math.sin(UI.time * 2.4) * 0.015 });
    var bs = Math.min(h - 14 * s, 66 * s), gap = 14 * s, total = 3 * bs + 2 * gap, bx = Math.min(x + w / 2 - total / 2 + (L.portrait ? 30 * s : 0), x + w - total - 10 * s);
    CFG.boosterOrder.forEach(function (k, i) { Play.drawBooster(g, k, bx + i * (bs + gap), y + (h - bs) / 2 + 2 * s, bs); });
  };
  var BOOST_ICON = { snow: 'snow', magnet: 'magnet', shield: 'shield' };
  Play.drawBooster = function (g, k, x, y, size) {
    var r = Play.round, s = UI.s, n = r.carry[k], active = (k === 'snow' && r.boostActive.snow > 0) || (k === 'magnet' && r.magnetT > 0) || (k === 'shield' && r.shield);
    var enabled = n > 0 && !active && r.state === 'play' && !r.paused, id = 'boost_' + k, pr = UI.isPressed(id);
    var dy = pr ? 2 * s : 0;
    g.save();
    UI.panel(x, y + dy, size, size, active ? 'gold' : 'dark', { r: size * 0.26, shadow: false });
    g.globalAlpha = n > 0 ? 1 : 0.35;
    Art.drawIcon(g, BOOST_ICON[k], x + size / 2, y + dy + size / 2, size * 0.68);
    g.restore();
    if (active && k !== 'shield') {
      var total = k === 'snow' ? CFG.boosters.snow.duration : CFG.boosters.magnet.duration, left = k === 'snow' ? r.boostActive.snow : r.magnetT;
      g.save(); g.lineWidth = 4 * s; g.strokeStyle = '#ffd23c'; g.beginPath(); g.arc(x + size / 2, y + size / 2, size * 0.5, -Math.PI / 2, -Math.PI / 2 + 6.2832 * U.clamp(left / total, 0, 1)); g.stroke(); g.restore();
    }
    var br = size * 0.24, bx = x + size - br * 0.6, by = y + size - br * 0.6;
    g.save(); g.beginPath(); g.arc(bx, by, br, 0, 6.2832); g.fillStyle = n > 0 ? '#e8283c' : '#5a5f8a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.restore();
    UI.text(String(n), bx, by + 0.5, { size: br * 1.25, weight: 900, color: '#fff' });
    if (r.state === 'play') UI.hit(id, x - 3 * s, y - 6 * s, size + 6 * s, size + 12 * s, function () { Play.useBooster(k); }, { down: true, silent: true });
  };
  Play.onKey = function (key) {
    if (key === '1') Play.useBooster('snow'); else if (key === '2') Play.useBooster('magnet'); else if (key === '3') Play.useBooster('shield');
    else if (key === 'p' || key === 'P' || key === ' ') { if (Play.round && Play.round.paused) Play.resume(); else Play.pause('user'); }
  };
  Play.useBooster = function (k) {
    var r = Play.round; if (!r || App.adActive) return;
    if (r.carry[k] <= 0) { UI.toast('Бустер «' + CFG.boosters[k].label + '» закончился — пополните в магазине'); return; }
    r.useBooster(k);
  };
  Play.drawCenter = function (g, L, lay) {
    var r = Play.round, s = UI.s, f = lay.f, cx = f.x + f.w / 2;
    if (r.state === 'ready') {
      var n = Math.max(1, Math.ceil(r.readyT)), a = Play.countAnim;
      var sc = 1 + a * 0.5;
      g.save(); g.translate(cx, f.y + f.h * 0.42); g.scale(sc, sc); g.globalAlpha = 0.35 + 0.65 * (1 - a * 0.4);
      UI.text(String(n), 0, 0, { size: 150 * s, weight: 900, color: '#ffe27a', stroke: '#7a3205', strokeW: 14 * s });
      g.restore();
      if (Play.first && r.t === 0) UI.text('Нажимай на мандарины — и не трогай хлопушки!', cx, f.y + f.h * 0.62, { size: 17 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.9)', maxW: f.w - 30 * s });
    }
    if (Play.goAnim > 0 && r.state === 'play') {
      g.save(); g.globalAlpha = Play.goAnim; g.translate(cx, f.y + f.h * 0.42); g.scale(1 + (1 - Play.goAnim) * 0.6, 1 + (1 - Play.goAnim) * 0.6);
      UI.text('ПОЕХАЛИ!', 0, 0, { size: 58 * s, weight: 900, color: '#8aff9a', stroke: '#0f5220', strokeW: 10 * s, maxW: f.w - 30 * s }); g.restore();
    }
    if (r.banner && r.state === 'play') {
      var b = r.banner, k = Math.min(1, (1.0 - b.t) * 6 + (b.hazard ? 0 : 0));
      var e = b.hazard ? 1 : U.ease.outBack(Math.min(1, (b.max ? 1 : (1 - Math.max(0, b.t - 0.6)))));
      g.save(); g.globalAlpha = Math.min(1, b.t * 3);
      var by = f.y + f.h * (b.hazard ? 0.16 : 0.26) + (b.combo ? 0 : 0);
      if (b.hazard) {
        var tw = Math.min(f.w - 20 * s, UI.measure(b.text, 22 * s, 900) + 70 * s); UI.panel(cx - tw / 2, by - 24 * s, tw, 48 * s, 'dark', { r: 24 * s, shadow: false });
        Art.drawIcon(g, b.hazard === 'cracker' ? 'cracker' : 'rotten', cx - tw / 2 + 28 * s, by, 36 * s);
        UI.text(b.text, cx + 16 * s, by + 1, { size: 20 * s, weight: 900, color: b.color, maxW: tw - 70 * s });
      } else {
        g.translate(cx, by); var bsx = 0.85 + 0.15 * Math.min(1, (b.t > 0.7 ? 1 : 1)); g.scale(bsx, bsx);
        UI.text(b.text, 0, 0, { size: 36 * s, weight: 900, color: b.color, stroke: '#4a1c00', strokeW: 8 * s, maxW: f.w - 30 * s });
      }
      g.restore();
    }
    if (Play.hintT > 0 && r.state === 'play') {
      UI.text(r.combo === 0 ? 'Нажимай на мандарины!' : 'Отлично! Держи серию!', cx, f.y + f.h * 0.93, { size: 17 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.9)', alpha: Math.min(1, Play.hintT), maxW: f.w - 20 * s });
    }
    if (Play.ending && r.state === 'ended') {
      var msg = r.endReason === 'time' ? 'Время вышло!' : 'Жизни закончились!';
      g.save(); var ea = Math.min(1, Play.endT * 4); g.globalAlpha = ea; g.translate(cx, f.y + f.h * 0.4); var es = 0.6 + 0.4 * U.ease.outBack(Math.min(1, Play.endT * 3)); g.scale(es, es);
      UI.text(msg, 0, 0, { size: 42 * s, weight: 900, color: '#fff', stroke: '#3a1a80', strokeW: 9 * s, maxW: f.w - 20 * s }); g.restore();
    }
  };
  App.register('play', Play);
  MC.Play = Play;
})();
/* 15_results.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, UI = MC.UI, Art = MC.Art, Store = MC.Store, Meta = MC.Meta, Audio = MC.Audio, App = MC.App, C = MC.Common, CFG = MC.CFG;
  var R = {
    round: null, res: null, t: 0, adState: 'none', busy: false, confetti: [], contentH: 600, notified: false, doubled: false
  };
  R.enter = function (p) {
    R.round = p.round; R.res = p.result; R.t = 0; R.busy = false; R.doubled = false; R.notified = false; R.adState = 'none'; R.confetti = [];
    R.lastShown = 0;
    Audio.musicStart('menu'); Audio.setMusicMode('menu');
    if (UI.scrolls.results) UI.scrolls.results.off = 0;
    var pf = App.platform;
    if (!R.round.adUsed && pf && pf.adSupported('rewarded') && R.res.slices > 0) {
      R.adState = 'checking';
      pf.adCanShow('rewarded').then(function (ok) { if (R.adState === 'checking') R.adState = ok ? 'available' : 'none'; });
    }
    if (R.res.newRecord) for (var i = 0; i < 90; i++) R.confetti.push({ x: Math.random(), y: -Math.random() * 0.6, vy: 0.18 + Math.random() * 0.3, vx: (Math.random() - 0.5) * 0.1, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 8, c: ['#ff5a6a', '#ffd23c', '#5ad8ff', '#7bff8a', '#ff9aef'][i % 5], s: 5 + Math.random() * 6 });
  };
  R.back = function () { R.leave('menu'); };
  R.update = function (dt) {
    R.t += dt;
    for (var i = 0; i < R.confetti.length; i++) { var c = R.confetti[i]; c.y += c.vy * dt; c.x += c.vx * dt; c.r += c.vr * dt; if (c.y > 1.1) { c.y = -0.05; } }
    if (!R.notified && R.t > 1.4) {
      R.notified = true;
      var res = R.res;
      if (res.levelUps.length) MC.Modals.levelUp(res.levelUps);
      else R.queueNotices();
    }
  };
  R.queueNotices = function () {
    var res = R.res, list = [];
    res.newAch.forEach(function (a) { list.push({ text: 'Достижение: ' + a.name, icon: 'medal' }); });
    res.newCosmetics.forEach(function (c) { list.push({ text: 'Открыто: ' + c.name, icon: 'hat' }); });
    res.unlockedModes.forEach(function () { list.push({ text: 'Открыт режим «Выживание»!', icon: 'heart' }); });
    list.forEach(function (n, i) { setTimeout(function () { if (App.curName === 'results') { UI.toast(n.text, { icon: n.icon, color: 'good', dur: 3 }); Audio.sfx('unlock'); } }, 300 + i * 1300); });
  };
  R.leave = function (target) {
    if (R.busy) return; R.busy = true;
    var pf = App.platform, go = function () { R.busy = false; if (target === 'again') App.go('play', { mode: R.res.mode }); else App.go('menu'); };
    if (pf && !R.round.adUsed && pf.fullscreenAllowed(Meta.sessionRounds)) {
      pf.adCanShow('fullscreen').then(function (ok) {
        if (!ok) { go(); return; }
        return pf.showFullscreenAd().then(function () { go(); });
      }).catch(function () { go(); });
    } else go();
  };
  R.doubleReward = function () {
    var pf = App.platform, res = R.res;
    if (R.busy || R.doubled || R.adState !== 'available') return; R.busy = true;
    pf.showRewardedAd().then(function (out) {
      R.busy = false;
      if (out.status === 'rewarded' && !R.doubled) {
        R.doubled = true; R.round.adUsed = true; R.adState = 'used';
        Meta.addSlices(res.slices); res.doubledBy = res.slices; Store.save(true);
        Audio.sfx('claim'); UI.toast('Награда удвоена: +' + res.slices + ' ' + U.plural(res.slices, ['долька', 'дольки', 'долек']), { icon: 'slice', color: 'good' });
      } else if (out.status === 'closed') { R.round.adUsed = true; R.adState = 'none'; UI.toast('Реклама закрыта раньше времени — награда не выдана'); }
      else { R.adState = 'none'; UI.toast('Сейчас реклама недоступна'); }
    });
  };
  var fmtTime = function (sec) { var m = Math.floor(sec / 60), s = Math.floor(sec % 60); return m + ':' + (s < 10 ? '0' : '') + s; };
  R.render = function (g, L) {
    var res = R.res, round = R.round, s = UI.s, t = R.t, p = Store.profile, col = C.col(L, 560);
    var safe = L.safe, top = safe.t + 8 * s;
    var btnH = 56 * s, adH = (R.adState === 'available' || R.adState === 'used') ? 50 * s : 0, gap = 8 * s;
    var bottomH = btnH + (adH ? adH + gap : 0) + 16 * s + safe.b;
    var py = top, ph = L.H - bottomH - py;
    UI.panel(col.x, py, col.w, ph, 'cream', { snow: true });
    var sc = UI.scrollBegin('results', col.x + 2, py + 8 * s, col.w - 4, ph - 16 * s, R.contentH);
    var x = col.x + 16 * s, w = col.w - 32 * s, y = py + 16 * s - sc.off, cx = col.x + col.w / 2;
    var title = res.newRecord ? 'НОВЫЙ РЕКОРД!' : (res.reason === 'time' ? 'Время вышло!' : 'Раунд окончен');
    if (res.newRecord) { var cs = 1 + Math.sin(t * 5) * 0.06; Art.drawIcon(g, 'crown', cx - UI.measure(title, 30 * s, 900) / 2 - 26 * s, y + 20 * s, 38 * s * cs); }
    UI.text(title, cx, y + 20 * s, { size: 30 * s, weight: 900, color: res.newRecord ? '#e8590c' : '#7a3a10', stroke: '#fff', strokeW: 5 * s, maxW: w - 50 * s });
    y += 48 * s;
    var u = Math.min(46 * s, w * 0.14), mexpr = res.newRecord ? 'cheer' : (res.reason === 'lives' && res.score < (res.prevBest || 1) * 0.5 ? 'sad' : 'happy');
    C.mascot(g, x + u * 1.25, y + u * 1.4, u, mexpr, { sy: 1 + Math.sin(t * 3) * 0.015 });
    var sx = x + u * 2.7, sw = w - u * 2.7;
    var shown = Math.round(res.score * U.ease.outCubic(U.clamp(t / 1.3, 0, 1)));
    UI.text('Счёт', sx + sw / 2, y + 12 * s, { size: 15 * s, weight: 800, color: '#a0622a' });
    UI.text(U.fmt(shown), sx + sw / 2, y + 50 * s, { size: 54 * s, weight: 900, color: '#e8590c', stroke: '#fff', strokeW: 6 * s, maxW: sw });
    var best = Math.max(res.prevBest, res.score), modeLabel = MC.MODES[res.mode].name;
    if (res.newRecord && res.prevBest > 0) UI.text('Прошлый рекорд: ' + U.fmt(res.prevBest), sx + sw / 2, y + 86 * s, { size: 13 * s, weight: 800, color: '#a0622a', maxW: sw });
    else if (res.prevBest > 0) {
      UI.text('Рекорд (' + modeLabel + '): ' + U.fmt(res.prevBest), sx + sw / 2, y + 84 * s, { size: 13 * s, weight: 800, color: '#a0622a', maxW: sw });
      UI.progress(sx + 6 * s, y + 98 * s, sw - 12 * s, 12 * s, res.score / res.prevBest, { colors: ['#9be8ff', '#3a8cff'] });
      UI.text('До рекорда ещё ' + U.fmt(res.prevBest - res.score), sx + sw / 2, y + 122 * s, { size: 13 * s, weight: 900, color: '#2f7ab8', maxW: sw });
    }
    y += Math.max(u * 2.9, 134 * s) + 6 * s;
    var cells = [['Собрано', res.counts.mandarin + res.counts.cane + res.counts.gift + res.counts.golden + res.counts.snow], ['Макс. серия', res.maxCombo], ['Ошибок', res.errors], [round.timed ? 'Вихрей' : 'Время', round.timed ? round.vortexCount : fmtTime(res.time)]];
    var cw = (w - 3 * 8 * s) / 4, ch = 56 * s;
    cells.forEach(function (c, i) {
      var cxx = x + i * (cw + 8 * s);
      UI.panel(cxx, y, cw, ch, 'wood', { r: 12 * s, shadow: false });
      UI.text(String(c[1]), cxx + cw / 2, y + ch * 0.4, { size: 21 * s, weight: 900, color: '#fff', stroke: 'rgba(60,25,5,0.8)', maxW: cw - 8 * s });
      UI.text(c[0], cxx + cw / 2, y + ch * 0.8, { size: 11 * s, weight: 800, color: '#ffe9c4', maxW: cw - 6 * s });
    });
    y += ch + 14 * s;
    UI.text('Награда', x, y + 10 * s, { size: 18 * s, weight: 900, color: '#7a3a10', align: 'left' });
    y += 26 * s;
    var rowH = 26 * s;
    res.lines.forEach(function (ln, i) {
      var a = U.clamp((t - 0.9 - i * 0.28) / 0.25, 0, 1);
      g.save(); g.globalAlpha = a;
      UI.text(ln.label, x + 6 * s, y + rowH / 2 + (1 - a) * 6 * s, { size: 14 * s, weight: 700, color: '#6a4a2a', align: 'left', maxW: w * 0.68 });
      UI.text('+' + ln.v, x + w - 34 * s, y + rowH / 2 + (1 - a) * 6 * s, { size: 16 * s, weight: 900, color: '#d4540a', align: 'right' });
      Art.drawIcon(g, 'slice', x + w - 16 * s, y + rowH / 2, 22 * s);
      g.restore();
      y += rowH;
    });
    var ta = U.clamp((t - 0.9 - res.lines.length * 0.28) / 0.3, 0, 1);
    UI.rr(g, x, y + 2 * s, w, 1.5, 1); g.fillStyle = 'rgba(160,100,50,0.3)'; g.fill();
    g.save(); g.globalAlpha = ta;
    var total = res.slices + (res.doubledBy || 0);
    UI.text('Всего' + (res.doubledBy ? ' (удвоено)' : ''), x + 6 * s, y + 24 * s, { size: 17 * s, weight: 900, color: '#7a3a10', align: 'left' });
    UI.text('+' + U.fmt(total), x + w - 40 * s, y + 24 * s, { size: 24 * s, weight: 900, color: '#e8590c', align: 'right', stroke: '#fff', strokeW: 4 * s });
    Art.drawIcon(g, 'slice', x + w - 18 * s, y + 24 * s, 28 * s);
    g.restore();
    y += 46 * s;
    var need = MC.xpForLevel(res.levelAfter), vNow = res.levelAfter >= CFG.maxLevel ? 1 : res.xpAfter / need;
    var xa = U.clamp((t - 1.2 - res.lines.length * 0.28) / 0.8, 0, 1);
    UI.text('Уровень ' + res.levelAfter + '  •  +' + res.xp + ' опыта', x + 6 * s, y + 8 * s, { size: 14 * s, weight: 900, color: '#6a4a2a', align: 'left' });
    UI.progress(x, y + 20 * s, w, 14 * s, vNow * U.ease.outCubic(xa), { colors: ['#9bf08a', '#2fb34a'] });
    if (res.levelAfter < CFG.maxLevel) UI.text('До уровня ' + (res.levelAfter + 1) + ': ' + (need - res.xpAfter) + ' опыта', x + w / 2, y + 47 * s, { size: 12 * s, weight: 800, color: '#a0622a' });
    if (res.levelUps.length) UI.text('Новый уровень: ' + res.levelAfter + '!', x + w - 4 * s, y + 8 * s, { size: 14 * s, weight: 900, color: '#e8590c', align: 'right' });
    y += 62 * s;
    if (res.missions.length) {
      UI.text('Ежедневные задания', x, y + 10 * s, { size: 18 * s, weight: 900, color: '#7a3a10', align: 'left' }); y += 28 * s;
      res.missions.forEach(function (m) {
        var mh = 46 * s;
        UI.panel(x, y, w, mh, 'wood', { r: 12 * s, shadow: false });
        Art.drawIcon(g, m.icon, x + 24 * s, y + mh / 2, 28 * s);
        UI.text(m.text, x + 46 * s, y + mh * 0.32, { size: 12.5 * s, weight: 800, color: '#fff', align: 'left', maxW: w - 100 * s, stroke: 'rgba(60,25,5,0.7)' });
        var frac = U.lerp(m.before / m.goal, m.after / m.goal, U.ease.outCubic(U.clamp((t - 1.5) / 0.8, 0, 1)));
        UI.progress(x + 46 * s, y + mh * 0.62, w - 100 * s, 9 * s, frac, { colors: m.done ? ['#9bf08a', '#2fb34a'] : ['#ffd86a', '#ff8a1f'] });
        UI.text(m.done ? 'Готово!' : m.after + '/' + m.goal, x + w - 10 * s, y + mh / 2, { size: 13 * s, weight: 900, color: m.done ? '#9bf08a' : '#fff', align: 'right', stroke: 'rgba(60,25,5,0.7)' });
        y += mh + 6 * s;
      });
      if (res.missions.some(function (m) { return m.done; })) UI.text('Награду можно забрать на экране «Задания»', x + w / 2, y + 8 * s, { size: 12 * s, weight: 800, color: '#2f7ab8' });
      y += 24 * s;
    }
    if (res.newAch.length || res.newCosmetics.length || res.unlockedModes.length) {
      UI.text('Новое', x, y + 10 * s, { size: 18 * s, weight: 900, color: '#7a3a10', align: 'left' }); y += 28 * s;
      res.newAch.forEach(function (a) { y += R.chip(g, x, y, w, 'medal', 'Достижение: ' + a.name, Meta.rewardText(a.reward)); });
      res.newCosmetics.forEach(function (c) { y += R.chip(g, x, y, w, 'hat', 'Открыто: ' + c.name, MC.RARITY[c.rar].name); });
      res.unlockedModes.forEach(function () { y += R.chip(g, x, y, w, 'heart', 'Открыт режим «Выживание»', 'Смотри в «Режимах»'); });
    }
    y += 10 * s;
    R.contentH = y + sc.off - (py + 16 * s) + 12 * s;
    UI.scrollEnd(sc);
    var bx = col.x, by = L.H - safe.b - 10 * s - btnH, bw = col.w;
    var half = (bw - gap) * 0.62;
    UI.button('r_again', bx, by, half, btnH, { color: 'orange', label: 'ИГРАТЬ ЕЩЁ', icon: 'restart', size: 21 * s, pulse: true, onClick: function () { R.leave('again'); } });
    UI.button('r_menu', bx + half + gap, by, bw - half - gap, btnH, { color: 'blue', label: 'В меню', icon: 'home', size: 17 * s, onClick: function () { R.leave('menu'); } });
    if (adH) {
      var used = R.adState === 'used';
      UI.button('r_ad', bx, by - gap - adH, bw, adH, { color: used ? 'gray' : 'purple', label: used ? 'Награда удвоена ✓' : 'Удвоить дольки: +' + res.slices, icon: used ? null : 'slice', size: 18 * s, sub: used ? null : 'Смотреть рекламу', disabled: used || R.busy, onClick: R.doubleReward });
    }
    if (R.confetti.length) {
      g.save();
      R.confetti.forEach(function (c) { g.save(); g.translate(c.x * L.W, c.y * L.H); g.rotate(c.r); g.fillStyle = c.c; g.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2); g.restore(); });
      g.restore();
    }
  };
  R.chip = function (g, x, y, w, icon, text, sub) {
    var s = UI.s, h = 40 * s;
    UI.panel(x, y, w, h, 'gold', { r: 12 * s, shadow: false });
    Art.drawIcon(g, icon, x + 22 * s, y + h / 2, 26 * s);
    UI.text(text, x + 42 * s, y + h * 0.36, { size: 13.5 * s, weight: 900, color: '#5a3a00', align: 'left', maxW: w - 52 * s });
    UI.text(sub, x + 42 * s, y + h * 0.74, { size: 11 * s, weight: 800, color: '#8a5a10', align: 'left', maxW: w - 52 * s });
    return h + 6 * s;
  };
  App.register('results', R);
  MC.Results = R;
})();
/* 16_screens_meta.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, UI = MC.UI, Art = MC.Art, Store = MC.Store, Meta = MC.Meta, Audio = MC.Audio, App = MC.App, C = MC.Common, CFG = MC.CFG, Scene = MC.Scene;
  var TRAIL_SHAPES = { trail_spark: 'spark', trail_snow: 'snow', trail_heart: 'heart', trail_star: 'star', trail_confetti: 'conf', trail_fire: 'flame' };
  function drawShape(g, shape, color, x, y, sz, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = color;
    if (shape === 'heart') { g.beginPath(); g.moveTo(0, sz); g.bezierCurveTo(-sz * 1.6, -sz * 0.2, -sz * 0.8, -sz * 1.4, 0, -sz * 0.4); g.bezierCurveTo(sz * 0.8, -sz * 1.4, sz * 1.6, -sz * 0.2, 0, sz); g.fill(); }
    else if (shape === 'star' || shape === 'snow') Art.star4(g, 0, 0, sz * 1.5, 1);
    else if (shape === 'conf') g.fillRect(-sz, -sz * 0.5, sz * 2, sz);
    else { g.beginPath(); g.arc(0, 0, sz, 0, 6.2832); g.fill(); }
    g.restore();
  }
  function preview(g, c, x, y, w, h, big) {
    var s = UI.s, cx = x + w / 2, cy = y + h / 2, eq = Store.profile.equip;
    g.save(); g.beginPath(); UI.rr(g, x, y, w, h, 14 * s); g.clip();
    if (c.cat === 'bg') {
      g.drawImage(Scene.get(c.id, Math.max(80, w * App.rs), Math.max(80, h * App.rs)), x, y, w, h);
    } else if (c.cat === 'decor') {
      g.drawImage(Scene.get(eq.bg, Math.max(80, w * App.rs), Math.max(80, h * App.rs)), x, y, w, h);
      var f = { x: x + w * 0.06, y: y + h * 0.1, w: w * 0.88, h: h * 0.8 };
      g.save(); g.translate(f.x, f.y); var k = f.w / 360; g.scale(k, k);
      Scene.drawDecor(g, c.id, { x: 0, y: 0, w: 360, h: 360 * f.h / f.w }, UI.time, 1); g.restore();
      if (c.id === 'decor_none') UI.text('Чистое поле', cx, cy, { size: 13 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.8)' });
    } else {
      var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(52,44,140,0.95)'); gr.addColorStop(1, 'rgba(30,22,96,0.95)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
      var u = Math.min(w, h) * 0.3;
      if (c.cat === 'hat' || c.cat === 'scarf') {
        var hat = c.cat === 'hat' ? c.id : eq.hat, scarf = c.cat === 'scarf' ? c.id : eq.scarf;
        C.mascot(g, cx, cy + u * 0.12 + (c.cat === 'hat' ? u * 0.1 : -u * 0.1), u * (big ? 1.0 : 1.02), 'happy', { hat: hat, scarf: scarf, sy: 1 + Math.sin(UI.time * 2.4) * 0.012 });
      } else if (c.cat === 'trail') {
        var shape = TRAIL_SHAPES[c.id] || 'spark', col = c.color || '#ffd45a', cols = ['#ff5a6a', '#ffd23c', '#5ad8ff', '#7bff8a', '#ff9aef'];
        for (var i = 0; i < 9; i++) {
          var a = i * 0.7 + UI.time * 0.8, rr2 = Math.min(w, h) * (0.12 + 0.22 * ((i * 37) % 10) / 10 + 0.04 * Math.sin(UI.time * 3 + i));
          drawShape(g, shape, shape === 'conf' ? cols[i % 5] : col, cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2, 4 * s + (i % 3) * s, a * 2);
        }
        Art.drawIcon(g, 'mandarin', cx, cy, Math.min(w, h) * 0.28);
      } else if (c.cat === 'frame') {
        var st = UI.frameStyle(c.id), pw = w * 0.74, ph = h * 0.32;
        UI.panel(cx - pw / 2, cy - ph / 2, pw, ph, st, { snow: true, r: ph * 0.34, shadow: false });
        Art.drawIcon(g, 'star', cx - pw / 2 + ph * 0.5, cy, ph * 0.7); UI.text('1 250', cx + ph * 0.15, cy + 1, { size: ph * 0.5, weight: 900, color: '#fff', stroke: 'rgba(40,15,0,0.85)' });
      }
    }
    g.restore();
  }
  function stateOf(c) {
    var p = Store.profile, owned = Meta.owns(c.id), eq = p.equip[c.cat] === c.id;
    return { owned: owned, equipped: eq && owned, buyable: c.price > 0 && !owned, afford: p.slices >= c.price };
  }
  function condText(c) {
    if (!c.unlock) return '';
    if (c.unlock.type === 'level') return 'Откроется на ' + c.unlock.value + ' уровне';
    var a = MC.achById[c.unlock.value]; return 'Награда за достижение «' + (a ? a.name : '') + '»';
  }
  function openItem(c, onChange) {
    var m = {
      render: function (g, L) {
        var s = UI.s, st = stateOf(c); C.backdrop(L, 0.7);
        var pw = Math.min(L.W - 24 * s, 400 * s), ph = 470 * s, px = (L.W - pw) / 2, py = Math.max(L.safe.t + 6 * s, (L.H - ph) / 2), e = U.ease.outBack(Math.min(1, m.t * 5));
        g.save(); g.translate(L.W / 2, L.H / 2); g.scale(e, e); g.translate(-L.W / 2, -L.H / 2);
        UI.panel(px, py, pw, ph, 'cream', { snow: true });
        UI.text(c.name, L.W / 2, py + 34 * s, { size: 24 * s, weight: 900, color: '#7a3a10', maxW: pw - 30 * s });
        C.rarityBadge(L.W / 2 - 55 * s, py + 54 * s, 110 * s, 22 * s, c.rar);
        var prH = 190 * s; preview(g, c, px + 20 * s, py + 88 * s, pw - 40 * s, prH, true);
        var dy = py + 88 * s + prH + 14 * s;
        dy += UI.paragraph(c.desc, L.W / 2, dy + 8 * s, pw - 50 * s, { size: 14 * s, weight: 700, color: '#6a4a2a', lh: 18 * s });
        UI.text('Косметика — на игровой процесс не влияет', L.W / 2, dy + 18 * s, { size: 11.5 * s, weight: 800, color: '#a0622a', maxW: pw - 30 * s });
        var bh = 50 * s, bx = px + 20 * s, bw = pw - 40 * s, by = py + ph - bh - 16 * s;
        var half = (bw - 10 * s) / 2;
        if (st.owned) {
          if (st.equipped) UI.button('it_eq', bx, by - bh - 8 * s, bw, bh, { color: 'gray', label: 'Выбрано ✓', size: 18 * s, disabled: true });
          else UI.button('it_eq', bx, by - bh - 8 * s, bw, bh, { color: 'green', label: 'ВЫБРАТЬ', size: 20 * s, onClick: function () { Meta.equip(c.id); Audio.sfx('claim'); if (onChange) onChange(); } });
        } else if (c.price > 0) {
          UI.button('it_buy', bx, by - bh - 8 * s, bw, bh, { color: st.afford ? 'orange' : 'gray', label: 'Купить за ' + c.price, icon: 'slice', size: 19 * s, sub: st.afford ? null : 'Не хватает ' + (c.price - Store.profile.slices) + ' долек', onClick: function () { Shop.confirmBuy(c, function () { if (onChange) onChange(); }); }, onDisabled: function () { Audio.sfx('deny'); UI.toast('Не хватает долек: нужно ещё ' + (c.price - Store.profile.slices), { icon: 'slice' }); }, disabled: !st.afford });
        } else {
          UI.button('it_lock', bx, by - bh - 8 * s, bw, bh, { color: 'gray', label: condText(c), size: 14 * s, icon: 'lock', disabled: true });
        }
        UI.button('it_close', bx, by, bw, bh * 0.9, { color: 'blue', label: 'Закрыть', size: 17 * s, onClick: function () { App.closeModal(m); }, sound: 'back' });
        g.restore();
      },
      onBack: function () { App.closeModal(m); }
    };
    return App.openModal(m);
  }
  UI.tabs = function (id, x, y, w, h, tabs, sel, onSel) {
    var s = UI.s, n = tabs.length, gap = 4 * s, tw = (w - gap * (n - 1)) / n;
    tabs.forEach(function (t, i) {
      var tx = x + i * (tw + gap), on = t.id === sel, g = UI.g;
      UI.panel(tx, y + (on ? 0 : 3 * s), tw, h - (on ? 0 : 3 * s), on ? 'gold' : 'wood', { r: 12 * s, shadow: false });
      if (t.icon) Art.drawIcon(g, t.icon, tx + tw / 2, y + h * 0.36, h * 0.46, null, on ? 1 : 0.85);
      UI.text(t.label, tx + tw / 2, y + h * (t.icon ? 0.78 : 0.5), { size: Math.min(h * 0.24, 13 * s), weight: 900, color: on ? '#5a3a00' : '#fff', stroke: on ? null : 'rgba(60,25,5,0.8)', maxW: tw - 4 * s });
      UI.hit(id + '_' + t.id, tx, y, tw, h, function () { onSel(t.id); });
    });
  };
  function grid(id, x, y, w, h, items, minW, cardH, drawCard) {
    var s = UI.s, gap = 10 * s, cols = Math.max(2, Math.floor((w + gap) / (minW * s + gap))), cw = (w - gap * (cols - 1)) / cols, ch = cardH(cw);
    var rows = Math.ceil(items.length / cols), total = rows * (ch + gap) + gap;
    var sc = UI.scrollBegin(id, x - 6 * s, y, w + 12 * s, h, total);
    items.forEach(function (it, i) {
      var r = Math.floor(i / cols), c = i % cols, cx = x + c * (cw + gap), cy = y + gap * 0.5 + r * (ch + gap) - sc.off;
      if (cy + ch < y - 4 || cy > y + h + 4) return;
      drawCard(it, cx, cy, cw, ch, i);
    });
    UI.scrollEnd(sc);
  }
  var Coll = { cat: 'hat' };
  Coll.enter = function (p) { if (p && p.cat) Coll.cat = p.cat; if (UI.scrolls.coll) UI.scrolls.coll.off = 0; };
  Coll.back = function () { App.go('menu'); };
  Coll.update = function () { };
  Coll.render = function (g, L) {
    var s = UI.s, p = Store.profile, area = C.header(L, 'Коллекция'), col = C.col(L, 760);
    var total = MC.COSMETICS.length, owned = p.owned.length;
    UI.progress(col.x, area.y, col.w - 100 * s, 14 * s, owned / total, { colors: ['#9bf08a', '#2fb34a'] });
    UI.text('Собрано: ' + owned + ' из ' + total, col.x + col.w, area.y + 7 * s, { size: 13 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.9)', align: 'right' });
    var tabsY = area.y + 24 * s, tabH = 46 * s;
    var tabs = MC.CATS.map(function (c) { return { id: c.id, label: c.name }; });
    UI.tabs('coll_tab', col.x, tabsY, col.w, tabH, tabs, Coll.cat, function (id) { Coll.cat = id; UI.scrolls.coll && (UI.scrolls.coll.off = 0); });
    var gy = tabsY + tabH + 8 * s, gh = L.H - L.safe.b - gy - 6 * s;
    var items = MC.COSMETICS.filter(function (c) { return c.cat === Coll.cat; });
    grid('coll', col.x, gy, col.w, gh, items, 118, function (cw) { return cw * 1.32; }, function (c, x, y, w, h) {
      var st = stateOf(c), pr = UI.isPressed('cc_' + c.id), dy = pr ? 2 * s : 0;
      UI.panel(x, y + dy, w, h, st.equipped ? 'gold' : (st.owned ? 'cream' : 'night'), { r: 16 * s, shadow: false });
      var pad = 7 * s, ph = w - pad * 2;
      g.save(); if (!st.owned) g.globalAlpha = 0.6; preview(g, c, x + pad, y + pad + dy, ph, ph * 0.8, false); g.restore();
      if (!st.owned) { Art.drawIcon(g, 'lock', x + w - 20 * s, y + 22 * s, 24 * s); }
      var nameColor = st.owned ? '#7a3a10' : '#fff';
      UI.text(c.name, x + w / 2, y + pad + ph * 0.8 + 16 * s + dy, { size: 12.5 * s, weight: 900, color: nameColor, maxW: w - 10 * s });
      var sub = st.equipped ? 'Выбрано' : (st.owned ? 'Надеть' : (c.price > 0 ? '' : 'Закрыто'));
      if (sub) UI.text(sub, x + w / 2, y + h - 14 * s + dy, { size: 12 * s, weight: 900, color: st.equipped ? '#2f8a2f' : (st.owned ? '#e8590c' : '#ffb4b4') });
      else { var tw = UI.measure(String(c.price), 13 * s, 900); Art.drawIcon(g, 'slice', x + w / 2 - tw / 2 - 9 * s, y + h - 15 * s + dy, 17 * s); UI.text(String(c.price), x + w / 2 + 8 * s, y + h - 14 * s + dy, { size: 13 * s, weight: 900, color: st.afford ? '#ffe27a' : '#ffb4b4' }); }
      g.save(); g.fillStyle = MC.RARITY[c.rar].color; g.beginPath(); g.arc(x + 14 * s, y + 14 * s + dy, 5 * s, 0, 6.2832); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,0.5)'; g.stroke(); g.restore();
      UI.hit('cc_' + c.id, x, y, w, h, function () { openItem(c); });
    });
  };
  App.register('collection', Coll);
  var Shop = { tab: 'boost', busy: false };
  Shop.enter = function (p) { if (p && p.tab) Shop.tab = p.tab; if (UI.scrolls.shop) UI.scrolls.shop.off = 0; Shop.busy = false; };
  Shop.back = function () { App.go('menu'); };
  Shop.update = function () { };
  Shop.confirmBuy = function (c, done) {
    C.confirm({
      title: 'Купить?', text: '«' + c.name + '» за ' + c.price + ' ' + U.plural(c.price, ['дольку', 'дольки', 'долек']) + '. Цена фиксированная, случайностей нет.',
      okLabel: 'Купить', okColor: 'green', cancelLabel: 'Отмена',
      onOk: function () {
        if (Shop.busy) return; Shop.busy = true; setTimeout(function () { Shop.busy = false; }, 350);
        var r = Meta.buyCosmetic(c.id);
        if (r.ok) { Audio.sfx('buy'); UI.toast('Куплено: ' + c.name, { icon: 'check', color: 'good' }); if (r.newAch && r.newAch.length) r.newAch.forEach(function (a) { UI.toast('Достижение: ' + a.name, { icon: 'medal', color: 'good' }); }); if (done) done(); }
        else if (r.reason === 'funds') { Audio.sfx('deny'); UI.toast('Не хватает долек: нужно ещё ' + r.lack, { icon: 'slice' }); }
        else UI.toast('Этот предмет уже у вас');
      }
    });
  };
  Shop.buyBooster = function (b) {
    var lab = CFG.boosters[b.boost].label, cnt = b.qty;
    C.confirm({
      title: 'Купить бустер?', text: lab + ' ×' + cnt + ' за ' + b.price + ' ' + U.plural(b.price, ['дольку', 'дольки', 'долек']) + '.', okLabel: 'Купить', okColor: 'green', cancelLabel: 'Отмена',
      onOk: function () {
        if (Shop.busy) return; Shop.busy = true; setTimeout(function () { Shop.busy = false; }, 350);
        var r = Meta.buyBooster(b.id);
        if (r.ok) { Audio.sfx('buy'); UI.toast('Куплено: ' + lab + ' ×' + cnt, { icon: BOOST_ICON[b.boost], color: 'good' }); }
        else if (r.reason === 'funds') { Audio.sfx('deny'); UI.toast('Не хватает долек: нужно ещё ' + r.lack, { icon: 'slice' }); }
        else UI.toast('Достигнут максимум запаса');
      }
    });
  };
  var BOOST_ICON = { snow: 'snow', magnet: 'magnet', shield: 'shield' };
  var SHOP_TABS = [
    { id: 'boost', label: 'Бустеры', icon: 'snow', cats: null },
    { id: 'wear', label: 'Наряды', icon: 'hat', cats: ['hat', 'scarf'] },
    { id: 'fx', label: 'Эффекты', icon: 'star', cats: ['trail', 'frame'] },
    { id: 'look', label: 'Оформление', icon: 'flag', cats: ['bg', 'decor'] }
  ];
  Shop.render = function (g, L) {
    var s = UI.s, p = Store.profile, area = C.header(L, 'Магазин'), col = C.col(L, 760);
    var tabsY = area.y, tabH = 52 * s;
    UI.tabs('shop_tab', col.x, tabsY, col.w, tabH, SHOP_TABS.map(function (t) { return { id: t.id, label: t.label, icon: t.icon }; }), Shop.tab, function (id) { Shop.tab = id; UI.scrolls.shop && (UI.scrolls.shop.off = 0); });
    var gy = tabsY + tabH + 8 * s, gh = L.H - L.safe.b - gy - 6 * s;
    if (Shop.tab === 'boost') {
      var rowH = 78 * s, gap = 8 * s, items = MC.SHOP_BOOSTERS;
      var sc = UI.scrollBegin('shop', col.x - 6 * s, gy, col.w + 12 * s, gh, items.length * (rowH + gap) + 40 * s);
      items.forEach(function (b, i) {
        var y = gy + i * (rowH + gap) - sc.off, x = col.x, w = col.w; if (y + rowH < gy || y > gy + gh) return;
        var bc = CFG.boosters[b.boost], afford = p.slices >= b.price;
        UI.panel(x, y, w, rowH, 'cream', { r: 16 * s, shadow: false });
        UI.panel(x + 8 * s, y + 8 * s, rowH - 16 * s, rowH - 16 * s, 'dark', { r: 12 * s, shadow: false });
        Art.drawIcon(g, BOOST_ICON[b.boost], x + rowH / 2, y + rowH / 2, (rowH - 24 * s) * 0.9);
        UI.text(bc.label + (b.qty > 1 ? ' ×' + b.qty : ''), x + rowH + 4 * s, y + rowH * 0.28, { size: 17 * s, weight: 900, color: '#7a3a10', align: 'left', maxW: w - rowH - 130 * s });
        UI.text(bc.desc, x + rowH + 4 * s, y + rowH * 0.55, { size: 12.5 * s, weight: 700, color: '#6a4a2a', align: 'left', maxW: w - rowH - 130 * s });
        UI.text('В запасе: ' + p.boosters[b.boost], x + rowH + 4 * s, y + rowH * 0.8, { size: 12 * s, weight: 900, color: '#2f7ab8', align: 'left' });
        UI.button('bb_' + b.id, x + w - 118 * s, y + 14 * s, 108 * s, rowH - 28 * s, { color: afford ? 'orange' : 'gray', label: String(b.price), icon: 'slice', size: 17 * s, onClick: function () { Shop.buyBooster(b); }, onDisabled: function () { Audio.sfx('deny'); UI.toast('Не хватает долек: нужно ещё ' + (b.price - p.slices), { icon: 'slice' }); }, disabled: !afford });
      });
      UI.text('Бустеры не обязательны для игры — их можно получать за задания и уровни.', col.x + col.w / 2, gy + items.length * (rowH + gap) + 14 * s - sc.off, { size: 11.5 * s, weight: 700, color: '#fff', stroke: 'rgba(20,10,70,0.8)', maxW: col.w });
      UI.scrollEnd(sc);
    } else {
      var tab = SHOP_TABS.filter(function (t) { return t.id === Shop.tab; })[0];
      var list = MC.COSMETICS.filter(function (c) { return tab.cats.indexOf(c.cat) >= 0 && (c.price > 0 || c.unlock); });
      grid('shop', col.x, gy, col.w, gh, list, 118, function (cw) { return cw * 1.4; }, function (c, x, y, w, h) {
        var st = stateOf(c), pr = UI.isPressed('sc_' + c.id), dy = pr ? 2 * s : 0;
        UI.panel(x, y + dy, w, h, st.owned ? 'cream' : 'night', { r: 16 * s, shadow: false });
        var pad = 7 * s, ph = w - pad * 2;
        preview(g, c, x + pad, y + pad + dy, ph, ph * 0.78, false);
        g.save(); g.fillStyle = MC.RARITY[c.rar].color; g.beginPath(); g.arc(x + 14 * s, y + 14 * s + dy, 5 * s, 0, 6.2832); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,0.5)'; g.stroke(); g.restore();
        UI.text(c.name, x + w / 2, y + pad + ph * 0.78 + 15 * s + dy, { size: 12.5 * s, weight: 900, color: st.owned ? '#7a3a10' : '#fff', maxW: w - 10 * s });
        var by = y + h - 30 * s + dy;
        if (st.owned) UI.text(st.equipped ? 'Выбрано ✓' : 'Куплено ✓', x + w / 2, by + 13 * s, { size: 13 * s, weight: 900, color: '#2f8a2f' });
        else if (c.price > 0) UI.button('sb_' + c.id, x + 8 * s, by - 2 * s, w - 16 * s, 28 * s, { color: st.afford ? 'orange' : 'gray', label: String(c.price), icon: 'slice', size: 14 * s, onClick: function () { Shop.confirmBuy(c); }, onDisabled: function () { Audio.sfx('deny'); UI.toast('Не хватает долек: нужно ещё ' + (c.price - p.slices), { icon: 'slice' }); }, disabled: !st.afford });
        else UI.text(condText(c), x + w / 2, by + 13 * s, { size: 10.5 * s, weight: 800, color: '#ffb4b4', maxW: w - 8 * s });
        UI.hit('sc_' + c.id, x, y, w, h - 34 * s, function () { openItem(c); });
      });
    }
  };
  App.register('shop', Shop);
  var Missions = {};
  Missions.enter = function () { Meta.ensureDaily(); if (UI.scrolls.missions) UI.scrolls.missions.off = 0; };
  Missions.back = function () { App.go('menu'); };
  Missions.update = function () { };
  var LOGIN_LABELS = ['День 1', 'День 2', 'День 3', 'День 4', 'День 5', 'День 6', 'День 7'];
  Missions.rewardIcon = function (r) { return r.boost ? (r.slices ? 'gift' : BOOST_ICON[Object.keys(r.boost)[0]]) : 'slice'; };
  Missions.render = function (g, L) {
    var s = UI.s, p = Store.profile, area = C.header(L, 'Задания'), col = C.col(L, 640);
    var sc = UI.scrollBegin('missions', col.x - 6 * s, area.y, col.w + 12 * s, area.h - 4 * s, Missions.contentH || 800);
    var x = col.x, w = col.w, y = area.y - sc.off + 2 * s;
    UI.text('Обновление через ' + U.fmtClock(U.msToMidnight()), x + w / 2, y + 10 * s, { size: 14 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.9)' }); y += 26 * s;
    var lh = 142 * s;
    UI.panel(x, y, w, lh, 'dark', { r: 18 * s, snow: true });
    UI.text('Подарок за вход', x + 14 * s, y + 22 * s, { size: 17 * s, weight: 900, color: '#ffe27a', align: 'left' });
    UI.text('Без штрафов за пропуск — просто заходи, когда удобно', x + w - 12 * s, y + 22 * s, { size: 10.5 * s, weight: 700, color: 'rgba(255,255,255,0.7)', align: 'right', maxW: w * 0.46 });
    var n = MC.LOGIN_REWARDS.length, cg = 5 * s, cwid = (w - 20 * s - cg * (n - 1)) / n, avail = Meta.loginAvailable();
    for (var i = 0; i < n; i++) {
      var cx = x + 10 * s + i * (cwid + cg), cy = y + 36 * s, chh = 58 * s, r = MC.LOGIN_REWARDS[i], isNext = (i === p.login.day);
      UI.panel(cx, cy, cwid, chh, isNext && avail ? 'gold' : (isNext ? 'cream' : 'wood'), { r: 10 * s, shadow: false });
      Art.drawIcon(g, Missions.rewardIcon(r), cx + cwid / 2, cy + chh * 0.4, Math.min(cwid * 0.7, chh * 0.5));
      UI.text(r.slices ? '+' + r.slices : '+1', cx + cwid / 2, cy + chh - 9 * s, { size: 11 * s, weight: 900, color: isNext && avail ? '#5a3a00' : '#fff', maxW: cwid - 2 });
    }
    var rw = MC.LOGIN_REWARDS[p.login.day];
    UI.button('login_claim', x + 14 * s, y + lh - 42 * s, w - 28 * s, 34 * s, { color: avail ? 'green' : 'gray', label: avail ? 'Забрать: ' + Meta.rewardText(rw) : 'Сегодня награда получена — до завтра!', size: 14 * s, disabled: !avail, onClick: function () { var r2 = Meta.claimLogin(); if (r2) { Audio.sfx('claim'); UI.toast('Получено: ' + Meta.rewardText(r2.reward), { icon: 'gift', color: 'good' }); } } });
    y += lh + 12 * s;
    UI.text('Задания дня', x, y + 10 * s, { size: 18 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.9)', align: 'left' }); y += 26 * s;
    p.daily.missions.forEach(function (m, idx) {
      var mh = 92 * s, done = Meta.missionDone(m), rw2 = MC.MISSION_REWARDS[m.tier];
      UI.panel(x, y, w, mh, m.claimed ? 'night' : 'cream', { r: 16 * s, shadow: false });
      UI.panel(x + 10 * s, y + 10 * s, 44 * s, 44 * s, 'wood', { r: 12 * s, shadow: false });
      Art.drawIcon(g, Meta.missionIcon(m), x + 32 * s, y + 32 * s, 32 * s);
      var tcol = m.claimed ? '#fff' : '#7a3a10';
      UI.text(Meta.missionText(m), x + 64 * s, y + 20 * s, { size: 14.5 * s, weight: 900, color: tcol, align: 'left', maxW: w - 64 * s - (m.claimed ? 100 : 104) * s });
      UI.progress(x + 64 * s, y + 38 * s, w - 64 * s - 104 * s, 12 * s, m.prog / m.goal, { colors: done ? ['#9bf08a', '#2fb34a'] : ['#ffd86a', '#ff8a1f'] });
      UI.text(U.fmt(m.prog) + ' / ' + U.fmt(m.goal), x + 64 * s, y + 62 * s, { size: 12 * s, weight: 800, color: m.claimed ? 'rgba(255,255,255,0.7)' : '#a0622a', align: 'left' });
      var rx = x + 64 * s + 80 * s;
      Art.drawIcon(g, 'slice', rx + 8 * s, y + 71 * s, 18 * s); UI.text('+' + rw2.slices, rx + 22 * s, y + 71 * s, { size: 12 * s, weight: 900, color: m.claimed ? '#ffe27a' : '#d4540a', align: 'left' });
      Art.drawIcon(g, 'star', rx + 62 * s, y + 71 * s, 18 * s); UI.text('+' + rw2.xp + ' опыта', rx + 76 * s, y + 71 * s, { size: 12 * s, weight: 900, color: m.claimed ? '#cfe8ff' : '#2f7ab8', align: 'left' });
      if (m.claimed) { UI.text('Получено ✓', x + w - 14 * s, y + mh * 0.5, { size: 14 * s, weight: 900, color: '#9bf08a', align: 'right' }); }
      else UI.button('mc_' + idx, x + w - 92 * s, y + 24 * s, 82 * s, 44 * s, { color: done ? 'green' : 'gray', label: done ? 'Забрать' : '…', size: 14 * s, disabled: !done, onClick: function () { var r3 = Meta.claimMission(idx); if (r3) { Audio.sfx('claim'); UI.toast('Награда получена!', { icon: 'check', color: 'good' }); if (r3.levelUps.length) MC.Modals.levelUp(r3.levelUps); } } });
      y += mh + 8 * s;
    });
    var bh = 86 * s, ready = Meta.dailyBonusReady(), claimed = p.daily.bonusClaimed;
    UI.panel(x, y, w, bh, claimed ? 'night' : (ready ? 'gold' : 'dark'), { r: 16 * s, shadow: false });
    Art.drawIcon(g, 'gift', x + 38 * s, y + bh / 2, 46 * s);
    UI.text('Подарок дня', x + 76 * s, y + 22 * s, { size: 16 * s, weight: 900, color: ready ? '#5a3a00' : '#ffe27a', align: 'left' });
    UI.text('За все три задания: ' + Meta.rewardText(MC.MISSION_ALL_BONUS), x + 76 * s, y + 44 * s, { size: 11.5 * s, weight: 800, color: ready ? '#6a4a00' : 'rgba(255,255,255,0.8)', align: 'left', maxW: w - 190 * s });
    var got = p.daily.missions.filter(function (m) { return m.claimed; }).length;
    UI.text('Получено заданий: ' + got + ' из 3', x + 76 * s, y + 66 * s, { size: 11.5 * s, weight: 800, color: ready ? '#6a4a00' : 'rgba(255,255,255,0.7)', align: 'left' });
    if (claimed) UI.text('Получено ✓', x + w - 14 * s, y + bh / 2, { size: 14 * s, weight: 900, color: '#9bf08a', align: 'right' });
    else UI.button('mc_bonus', x + w - 104 * s, y + 21 * s, 92 * s, 44 * s, { color: ready ? 'green' : 'gray', label: 'Забрать', size: 14 * s, disabled: !ready, onClick: function () { var b = Meta.claimDailyBonus(); if (b) { Audio.sfx('claim'); UI.toast('Подарок дня: ' + Meta.rewardText(b), { icon: 'gift', color: 'good' }); } } });
    y += bh + 20 * s;
    Missions.contentH = y + sc.off - area.y;
    UI.scrollEnd(sc);
  };
  App.register('missions', Missions);
  var Ach = {};
  Ach.enter = function () { if (UI.scrolls.ach) UI.scrolls.ach.off = 0; };
  Ach.back = function () { App.go('menu'); };
  Ach.update = function () { };
  Ach.render = function (g, L) {
    var s = UI.s, p = Store.profile, area = C.header(L, 'Достижения'), col = C.col(L, 640);
    var done = p.ach.length, total = MC.ACHIEVEMENTS.length;
    UI.progress(col.x, area.y, col.w - 100 * s, 14 * s, done / total, { colors: ['#ffd86a', '#ff8a1f'] });
    UI.text('Получено: ' + done + ' из ' + total, col.x + col.w, area.y + 7 * s, { size: 13 * s, weight: 900, color: '#fff', stroke: 'rgba(20,10,70,0.9)', align: 'right' });
    var gy = area.y + 26 * s, gh = L.H - L.safe.b - gy - 4 * s, rowH = 72 * s, gap = 7 * s;
    var list = MC.ACHIEVEMENTS.slice().sort(function (a, b) {
      var da = p.ach.indexOf(a.id) >= 0, db = p.ach.indexOf(b.id) >= 0; if (da !== db) return da ? 1 : -1;
      var pa = Meta.achProgress(a), pb = Meta.achProgress(b); return pb[0] / pb[1] - pa[0] / pa[1];
    });
    var sc = UI.scrollBegin('ach', col.x - 6 * s, gy, col.w + 12 * s, gh, list.length * (rowH + gap) + 10 * s);
    list.forEach(function (a, i) {
      var y = gy + i * (rowH + gap) - sc.off, x = col.x, w = col.w; if (y + rowH < gy || y > gy + gh) return;
      var got = p.ach.indexOf(a.id) >= 0, pr = Meta.achProgress(a);
      UI.panel(x, y, w, rowH, got ? 'gold' : 'dark', { r: 16 * s, shadow: false });
      UI.panel(x + 8 * s, y + 8 * s, rowH - 16 * s, rowH - 16 * s, got ? 'cream' : 'night', { r: 12 * s, shadow: false });
      g.save(); if (!got) g.globalAlpha = 0.45; Art.drawIcon(g, a.icon, x + rowH / 2, y + rowH / 2, (rowH - 22 * s) * 0.82); g.restore();
      UI.text(a.name, x + rowH + 2 * s, y + 20 * s, { size: 15 * s, weight: 900, color: got ? '#5a3a00' : '#fff', align: 'left', maxW: w - rowH - 80 * s });
      UI.text(a.desc, x + rowH + 2 * s, y + 38 * s, { size: 11.5 * s, weight: 700, color: got ? '#7a5a10' : 'rgba(255,255,255,0.75)', align: 'left', maxW: w - rowH - 24 * s });
      if (got) UI.text('Получено: ' + Meta.rewardText(a.reward), x + rowH + 2 * s, y + 58 * s, { size: 11.5 * s, weight: 900, color: '#2f7a2f', align: 'left', maxW: w - rowH - 24 * s });
      else {
        UI.progress(x + rowH + 2 * s, y + 52 * s, w - rowH - 100 * s, 9 * s, pr[0] / pr[1], { colors: ['#ffd86a', '#ff8a1f'] });
        UI.text(U.fmt(pr[0]) + ' / ' + U.fmt(pr[1]), x + w - 12 * s, y + 56 * s, { size: 11.5 * s, weight: 800, color: '#fff', align: 'right' });
        UI.text(Meta.rewardText(a.reward), x + w - 12 * s, y + 20 * s, { size: 11 * s, weight: 900, color: '#ffe27a', align: 'right', maxW: 80 * s });
      }
      if (got) Art.drawIcon(g, 'check', x + w - 24 * s, y + 22 * s, 22 * s, null, 0.0);
    });
    UI.scrollEnd(sc);
  };
  App.register('achievements', Ach);
  var Settings = { busy: false };
  Settings.enter = function () { if (UI.scrolls.settings) UI.scrolls.settings.off = 0; };
  Settings.back = function () { App.go('menu'); };
  Settings.update = function () { };
  Settings.render = function (g, L) {
    var s = UI.s, p = Store.profile, pf = App.platform, area = C.header(L, 'Настройки', { noBalance: true }), col = C.col(L, 520);
    var sc = UI.scrollBegin('settings', col.x - 6 * s, area.y, col.w + 12 * s, area.h - 4 * s, Settings.contentH || 900);
    var x = col.x, w = col.w, y = area.y - sc.off + 2 * s, rh = 50 * s, gap = 8 * s;
    UI.checkbox('s_music', x, y, w, rh, 'Музыка', p.settings.music, function () { p.settings.music = !p.settings.music; Audio.setMusic(p.settings.music); Store.save(false); }); y += rh + gap;
    UI.checkbox('s_sfx', x, y, w, rh, 'Звуковые эффекты', p.settings.sfx, function () { p.settings.sfx = !p.settings.sfx; Audio.setSfx(p.settings.sfx); Store.save(false); }); y += rh + gap;
    var canVib = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
    if (canVib) { UI.checkbox('s_vib', x, y, w, rh, 'Вибрация при ошибке', p.settings.vibrate, function () { p.settings.vibrate = !p.settings.vibrate; Store.save(false); }); y += rh + gap; }
    UI.button('s_tut', x, y, w, rh, { color: 'blue', label: 'Показать обучение', icon: 'info', size: 17 * s, onClick: function () { App.go('tutorial', { first: false }); } }); y += rh + gap + 4 * s;
    var info = pf ? pf.getPlayerInfo() : { available: false };
    var ph = 110 * s; UI.panel(x, y, w, ph, 'dark', { r: 16 * s, shadow: false });
    UI.text('Профиль и сохранение', x + 14 * s, y + 20 * s, { size: 15 * s, weight: 900, color: '#ffe27a', align: 'left' });
    var line = !pf || pf.mode !== 'pikabu' ? 'Вы играете вне Пикабу Игр: прогресс хранится только в этом браузере.' : (info.isAuthorized ? 'Игрок: ' + info.name + ' — прогресс привязан к аккаунту.' : 'Вы играете как гость. Прогресс сохраняется в облаке Пикабу.');
    UI.paragraph(line, x + 14 * s, y + 42 * s, w - 28 * s, { size: 12.5 * s, weight: 700, color: '#fff', align: 'left', lh: 16 * s });
    UI.text(Store.statusText(), x + 14 * s, y + ph - 16 * s, { size: 12 * s, weight: 800, color: Store.status === 'conflict' || Store.status === 'error' ? '#ff9a9a' : '#9bf08a', align: 'left', maxW: w - 150 * s });
    UI.button('s_save', x + w - 130 * s, y + ph - 40 * s, 118 * s, 32 * s, { color: 'green', label: 'Сохранить', size: 13 * s, onClick: function () { Store.save(true).then(function (ok) { UI.toast(ok ? 'Прогресс сохранён' : 'Не удалось отправить сохранение — повторим позже'); }); } });
    y += ph + gap;
    if (pf && pf.canAuth() && !info.isAuthorized) { UI.button('s_auth', x, y, w, rh, { color: 'purple', label: 'Войти в аккаунт Пикабу', sub: 'необязательно — игра доступна без входа', icon: 'user', size: 16 * s, onClick: function () { pf.openAuth(); } }); y += rh + gap + 4 * s; }
    UI.paragraph('Игра немного подстраивается под ваш уровень: чем он выше, тем быстрее разгоняется поток предметов в раундах Классики и Выживания.', x, y + 6 * s, w, { size: 12 * s, weight: 700, color: '#fff', align: 'left', lh: 15.5 * s, stroke: 'rgba(20,10,70,0.8)' }); y += 54 * s;
    UI.button('s_reset', x, y, w, 44 * s, { color: 'red', label: 'Сбросить прогресс', icon: 'restart', size: 15 * s, onClick: function () {
      C.confirm({ title: 'Сбросить прогресс?', text: 'Все дольки, уровни, предметы и достижения будут удалены без возможности восстановления.', okLabel: 'Продолжить', okColor: 'red', cancelLabel: 'Отмена', onOk: function () {
        C.confirm({ title: 'Точно сбросить?', text: 'Это действие необратимо.', okLabel: 'Да, сбросить', okColor: 'red', cancelLabel: 'Нет', onOk: function () { Store.reset().then(function () { Meta.ensureDaily(); Audio.setMusic(true); Audio.setSfx(true); UI.toast('Прогресс сброшен'); App.go('menu'); }); } });
      } });
    } }); y += 44 * s + 14 * s;
    UI.text('«Мандариновый хаос» v' + MC.VERSION + '  •  Шрифт Nunito (SIL OFL)', x + w / 2, y + 6 * s, { size: 11 * s, weight: 700, color: 'rgba(255,255,255,0.6)' }); y += 30 * s;
    Settings.contentH = y + sc.off - area.y;
    UI.scrollEnd(sc);
  };
  App.register('settings', Settings);
  MC.Shop = Shop;
})();
/* 17_modals.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, UI = MC.UI, Art = MC.Art, Store = MC.Store, Meta = MC.Meta, Audio = MC.Audio, App = MC.App, C = MC.Common, CFG = MC.CFG;
  var Modals = MC.Modals = {};
  var BOOST_ICON = { snow: 'snow', magnet: 'magnet', shield: 'shield' };
  Modals.prep = function (mode) {
    var md = MC.MODES[mode], p = Store.profile, starting = false;
    if (!Meta.modeUnlocked(mode)) { UI.toast(Meta.survivalHint(), { icon: 'lock' }); return; }
    var info = mode === 'daily' ? Meta.challengeInfo() : null;
    CFG.boosterOrder.forEach(function (k) { Meta.setCarry(k, p.carry[k]); });
    var m = {
      render: function (g, L) {
        var s = UI.s; C.backdrop(L, 0.66);
        var rowH = 66 * s, gap = 8 * s, extra = info ? 40 * s : 0;
        var pw = Math.min(L.W - 20 * s, 420 * s), ph = 130 * s + extra + 3 * (rowH + gap) + 66 * s, px = (L.W - pw) / 2, py = Math.max(L.safe.t + 4 * s, (L.H - ph) / 2), e = U.ease.outBack(Math.min(1, m.t * 5));
        g.save(); g.translate(L.W / 2, L.H / 2); g.scale(e, e); g.translate(-L.W / 2, -L.H / 2);
        UI.panel(px, py, pw, ph, 'cream', { snow: true });
        UI.text(md.name, L.W / 2, py + 34 * s, { size: 27 * s, weight: 900, color: '#d4540a', stroke: '#fff', strokeW: 5 * s, maxW: pw - 80 * s });
        UI.text(md.short, L.W / 2, py + 62 * s, { size: 13.5 * s, weight: 800, color: '#a0622a' });
        var y = py + 80 * s;
        if (info) {
          UI.panel(px + 14 * s, y, pw - 28 * s, 34 * s, 'wood', { r: 12 * s, shadow: false });
          UI.text('Сегодня: «' + info.mod.name + '» — ' + info.mod.desc, L.W / 2, y + 17 * s, { size: 12 * s, weight: 800, color: '#fff', maxW: pw - 50 * s, stroke: 'rgba(60,25,5,0.7)' });
          y += 40 * s;
        }
        UI.text('Бустеры в раунд (необязательно)', px + 18 * s, y + 8 * s, { size: 13.5 * s, weight: 900, color: '#7a3a10', align: 'left' }); y += 20 * s;
        CFG.boosterOrder.forEach(function (k) {
          var bc = CFG.boosters[k], own = p.boosters[k], take = Math.min(p.carry[k], own);
          UI.panel(px + 12 * s, y, pw - 24 * s, rowH, 'dark', { r: 14 * s, shadow: false });
          Art.drawIcon(g, BOOST_ICON[k], px + 12 * s + rowH * 0.5, y + rowH / 2, rowH * 0.66);
          UI.text(bc.label, px + 12 * s + rowH + 2 * s, y + rowH * 0.3, { size: 16 * s, weight: 900, color: '#fff', align: 'left', maxW: pw - rowH - 170 * s });
          UI.text(bc.desc, px + 12 * s + rowH + 2 * s, y + rowH * 0.62, { size: 10.5 * s, weight: 700, color: 'rgba(255,255,255,0.78)', align: 'left', maxW: pw - rowH - 160 * s });
          UI.text('В запасе: ' + own, px + 12 * s + rowH + 2 * s, y + rowH * 0.86, { size: 10.5 * s, weight: 900, color: own > 0 ? '#9bf08a' : '#ff9a9a', align: 'left' });
          var bs = 34 * s, sx = px + pw - 12 * s - 108 * s;
          if (own > 0) {
            UI.button('pm_' + k, sx, y + (rowH - bs) / 2, bs, bs, { color: 'red', icon: 'minus', iconOnly: true, disabled: take <= 0, onClick: function () { Meta.setCarry(k, take - 1); } });
            UI.text(String(take), sx + 54 * s, y + rowH / 2, { size: 22 * s, weight: 900, color: '#ffe27a' });
            UI.button('pp_' + k, sx + 72 * s, y + (rowH - bs) / 2, bs, bs, { color: 'green', icon: 'plus', iconOnly: true, disabled: take >= Math.min(CFG.maxCarry, own), onClick: function () { Meta.setCarry(k, take + 1); } });
          } else {
            UI.button('pb_' + k, sx - 4 * s, y + (rowH - bs) / 2, 112 * s, bs, { color: 'orange', label: 'Купить', size: 13 * s, onClick: function () { App.closeModal(m); App.go('shop', { tab: 'boost' }); } });
          }
          y += rowH + gap;
        });
        var bh = 56 * s;
        UI.button('pm_go', px + 20 * s, py + ph - bh - 12 * s, pw - 40 * s - 56 * s, bh, { color: 'green', label: 'В БОЙ!', icon: 'play', size: 25 * s, pulse: true, disabled: starting, onClick: function () {
          if (starting) return; starting = true; Store.save(false);
          App.closeModal(m); App.go('play', { mode: mode });
        } });
        UI.button('pm_x', px + pw - 20 * s - 48 * s, py + ph - bh - 12 * s, 48 * s, bh, { color: 'gray', icon: 'close', iconOnly: true, onClick: function () { App.closeModal(m); }, sound: 'back' });
        g.restore();
      },
      onBack: function () { App.closeModal(m); }
    };
    return App.openModal(m);
  };
  Modals.login = function () {
    if (!Meta.loginAvailable()) return null;
    var p = Store.profile, claimed = null;
    var m = {
      render: function (g, L) {
        var s = UI.s; C.backdrop(L, 0.7);
        var pw = Math.min(L.W - 24 * s, 420 * s), ph = 350 * s, px = (L.W - pw) / 2, py = (L.H - ph) / 2, e = U.ease.outBack(Math.min(1, m.t * 5));
        g.save(); g.translate(L.W / 2, L.H / 2); g.scale(e, e); g.translate(-L.W / 2, -L.H / 2);
        UI.panel(px, py, pw, ph, 'cream', { snow: true });
        UI.text(claimed ? 'Получено!' : 'Подарок за вход!', L.W / 2, py + 36 * s, { size: 27 * s, weight: 900, color: '#d4540a', stroke: '#fff', strokeW: 5 * s, maxW: pw - 40 * s });
        var rw = MC.LOGIN_REWARDS[claimed ? claimed.day : p.login.day];
        UI.text('День ' + ((claimed ? claimed.day : p.login.day) + 1) + ' из 7', L.W / 2, py + 64 * s, { size: 14 * s, weight: 800, color: '#a0622a' });
        var cg = 5 * s, n = 7, cw = (pw - 28 * s - cg * (n - 1)) / n, cur = claimed ? claimed.day : p.login.day;
        for (var i = 0; i < n; i++) {
          var cx = px + 14 * s + i * (cw + cg), cy = py + 82 * s, ch = 62 * s, r = MC.LOGIN_REWARDS[i], on = i === cur, past = claimed ? i <= cur : i < cur;
          UI.panel(cx, cy, cw, ch, on ? 'gold' : 'wood', { r: 10 * s, shadow: false });
          g.save(); if (past && !on) g.globalAlpha = 0.5; Art.drawIcon(g, Missions_icon(r), cx + cw / 2, cy + ch * 0.4, Math.min(cw * 0.75, ch * 0.5)); g.restore();
          UI.text(r.slices ? '+' + r.slices : '+1', cx + cw / 2, cy + ch - 10 * s, { size: 11 * s, weight: 900, color: on ? '#5a3a00' : '#fff' });
        }
        Art.drawIcon(g, 'gift', L.W / 2, py + 190 * s, 70 * s * (1 + Math.sin(UI.time * 4) * 0.04));
        UI.text(Meta.rewardText(rw), L.W / 2, py + 244 * s, { size: 19 * s, weight: 900, color: '#d4540a', maxW: pw - 40 * s });
        UI.text('Пропустил день? Ничего страшного — награды никуда не денутся.', L.W / 2, py + 268 * s, { size: 11.5 * s, weight: 700, color: '#a0622a', maxW: pw - 40 * s });
        var bh = 52 * s;
        if (!claimed) UI.button('lg_claim', px + 24 * s, py + ph - bh - 14 * s, pw - 48 * s, bh, { color: 'green', label: 'ЗАБРАТЬ', size: 23 * s, pulse: true, onClick: function () { claimed = Meta.claimLogin(); if (claimed) Audio.sfx('claim'); } });
        else UI.button('lg_ok', px + 24 * s, py + ph - bh - 14 * s, pw - 48 * s, bh, { color: 'orange', label: 'Отлично!', size: 21 * s, onClick: function () { App.closeModal(m); } });
        g.restore();
      },
      onBack: function () { App.closeModal(m); }
    };
    function Missions_icon(r) { return r.boost ? (r.slices ? 'gift' : BOOST_ICON[Object.keys(r.boost)[0]]) : 'slice'; }
    return App.openModal(m);
  };
  Modals.levelUp = function (ups, done) {
    var last = ups[ups.length - 1], total = { slices: 0, boost: {} };
    ups.forEach(function (u) { var r = u.reward; if (r.slices) total.slices += r.slices; if (r.boost) Object.keys(r.boost).forEach(function (k) { total.boost[k] = (total.boost[k] || 0) + r.boost[k]; }); });
    if (!Object.keys(total.boost).length) delete total.boost;
    var unlocked = MC.COSMETICS.filter(function (c) { return c.unlock && c.unlock.type === 'level' && c.unlock.value > last.level - ups.length && c.unlock.value <= last.level; });
    var bits = []; for (var i = 0; i < 40; i++) bits.push({ a: Math.random() * 6.28, d: Math.random(), c: ['#ff5a6a', '#ffd23c', '#5ad8ff', '#7bff8a', '#ff9aef'][i % 5] });
    var m = {
      render: function (g, L) {
        var s = UI.s; C.backdrop(L, 0.72);
        var pw = Math.min(L.W - 24 * s, 400 * s), ph = 380 * s, px = (L.W - pw) / 2, py = (L.H - ph) / 2, e = U.ease.outBack(Math.min(1, m.t * 4));
        g.save(); g.translate(L.W / 2, py + 120 * s); g.globalAlpha = 0.35 * Math.min(1, m.t * 2); g.rotate(UI.time * 0.4);
        for (var i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-20 * s, -pw); g.lineTo(20 * s, -pw); g.fill(); }
        g.restore();
        g.save(); g.translate(L.W / 2, L.H / 2); g.scale(e, e); g.translate(-L.W / 2, -L.H / 2);
        UI.panel(px, py, pw, ph, 'cream', { snow: true });
        UI.text('НОВЫЙ УРОВЕНЬ!', L.W / 2, py + 36 * s, { size: 27 * s, weight: 900, color: '#d4540a', stroke: '#fff', strokeW: 5 * s, maxW: pw - 30 * s });
        C.mascot(g, L.W / 2 - 80 * s, py + 130 * s, 42 * s, 'cheer', { sy: 1 + Math.sin(UI.time * 6) * 0.03 });
        var bs = 84 * s * (1 + Math.sin(UI.time * 5) * 0.03);
        g.save(); g.beginPath(); g.arc(L.W / 2 + 70 * s, py + 125 * s, bs / 2, 0, 6.2832); g.fillStyle = '#7c4fe0'; g.fill(); g.lineWidth = 5 * s; g.strokeStyle = '#fff'; g.stroke(); g.restore();
        Art.drawIcon(g, 'star', L.W / 2 + 70 * s, py + 125 * s, bs * 0.95, null, 0.4);
        UI.text(String(last.level), L.W / 2 + 70 * s, py + 127 * s, { size: bs * 0.5, weight: 900, color: '#fff', stroke: '#3a1a80' });
        UI.text('Награда', L.W / 2, py + 216 * s, { size: 15 * s, weight: 900, color: '#7a3a10' });
        UI.text(Meta.rewardText(total), L.W / 2, py + 244 * s, { size: 20 * s, weight: 900, color: '#e8590c', maxW: pw - 30 * s });
        if (unlocked.length) UI.text('Открыто: ' + unlocked.map(function (c) { return c.name; }).join(', '), L.W / 2, py + 276 * s, { size: 13 * s, weight: 900, color: '#2f7ab8', maxW: pw - 30 * s });
        var bh = 52 * s;
        UI.button('lv_ok', px + 24 * s, py + ph - bh - 16 * s, pw - 48 * s, bh, { color: 'green', label: 'Отлично!', size: 22 * s, onClick: function () { App.closeModal(m); if (done) done(); else if (App.curName === 'results' && MC.Results) MC.Results.queueNotices(); } });
        g.restore();
        g.save(); bits.forEach(function (b) { var t = (UI.time * 0.5 + b.d) % 1, r = t * pw * 0.55; g.globalAlpha = 1 - t; g.fillStyle = b.c; g.beginPath(); g.arc(L.W / 2 + Math.cos(b.a) * r, py + 120 * s + Math.sin(b.a) * r * 0.8, 3 * s, 0, 6.2832); g.fill(); }); g.restore();
      },
      onBack: function () { }
    };
    Audio.sfx('level');
    return App.openModal(m);
  };
  Modals.conflict = function () {
    if (Modals._conflictOpen) return; Modals._conflictOpen = true;
    var m = {
      render: function (g, L) {
        var s = UI.s; C.backdrop(L, 0.8);
        var pw = Math.min(L.W - 24 * s, 420 * s), lines = UI.wrap('Прогресс был изменён в другой вкладке или на другом устройстве. Чтобы не потерять данные, перезагрузите игру — сохранения подтянутся заново.', 15 * s, 700, pw - 48 * s), ph = 190 * s + lines.length * 20 * s, px = (L.W - pw) / 2, py = (L.H - ph) / 2;
        UI.panel(px, py, pw, ph, 'cream', { snow: true });
        UI.text('Сохранение изменилось', L.W / 2, py + 34 * s, { size: 22 * s, weight: 900, color: '#c0282a', maxW: pw - 30 * s });
        for (var i = 0; i < lines.length; i++) UI.text(lines[i], L.W / 2, py + 68 * s + i * 20 * s, { size: 15 * s, weight: 700, color: '#6a4a2a' });
        var bh = 50 * s, y = py + ph - bh * 2 - 26 * s;
        UI.button('cf_reload', px + 24 * s, y, pw - 48 * s, bh, { color: 'green', label: 'Перезагрузить игру', size: 19 * s, onClick: function () { try { window.location.reload(); } catch (e) {} } });
        UI.button('cf_cont', px + 24 * s, y + bh + 10 * s, pw - 48 * s, bh * 0.8, { color: 'gray', label: 'Играть без сохранения', size: 14 * s, onClick: function () { App.closeModal(m); Modals._conflictOpen = false; } });
      },
      onBack: function () { }
    };
    return App.openModal(m);
  };
})();
/* 18_main.js */
(function () {
  'use strict';
  var MC = window.MC, U = MC.U, UI = MC.UI, Art = MC.Art, Store = MC.Store, Meta = MC.Meta, Audio = MC.Audio, App = MC.App;
  function withTimeout(p, ms, fallback) {
    return new Promise(function (resolve) {
      var done = false, t = setTimeout(function () { if (!done) { done = true; resolve(fallback); } }, ms);
      Promise.resolve(p).then(function (v) { if (!done) { done = true; clearTimeout(t); resolve(v); } }, function () { if (!done) { done = true; clearTimeout(t); resolve(fallback); } });
    });
  }
  function nextFrame() { return new Promise(function (r) { window.requestAnimationFrame(function () { r(); }); }); }
  MC.loadFonts = function () {
    if (typeof FontFace === 'undefined' || !document.fonts) return Promise.resolve(false);
    var defs = [['700', 'fonts/Nunito-700.ttf'], ['800', 'fonts/Nunito-800.ttf'], ['900', 'fonts/Nunito-900.ttf']];
    return Promise.all(defs.map(function (d) {
      var ff = new FontFace('Nunito', 'url(' + d[1] + ')', { weight: d[0] });
      return ff.load().then(function (f) { document.fonts.add(f); return true; }).catch(function () { return false; });
    })).then(function (r) { return r.every(Boolean); });
  };
  MC.warmup = function (L) {
    var lay = MC.Play.layout(L), R = lay.R, rs = App.rs;
    Art.itemKeys.forEach(function (k) { Art.item(k, R, rs); });
    var eq = Store.profile.equip;
    ['happy', 'cheer', 'sad', 'wink'].forEach(function (e) { Art.mascot(e, eq.hat, eq.scarf, 140 * rs * 2 * Art.MASCOT_MARGIN / 2); });
    ['star', 'heart', 'clock', 'pause', 'play', 'slice', 'snow', 'magnet', 'shield', 'gear', 'lock', 'check', 'home', 'restart', 'back', 'close'].forEach(function (n) { Art.icon(n, 48 * rs); });
    MC.Scene.get(App.bgId(), L.W * rs, L.H * rs);
  };
  MC.boot = function () {
    var canvas = document.getElementById('game');
    var Loading = App.screens.loading;
    App.attach(canvas);
    App.go('loading', {}, true);
    App.start();
    var pf = App.platform = new MC.PlatformAdapter();
    var setP = function (v, msg) { Loading.progress = Math.max(Loading.progress, v); if (msg) Loading.msg = msg; };
    pf.on('adstart', function () { App.onPlatformAd(true); });
    pf.on('adend', function () { App.onPlatformAd(false); });
    pf.on('overlayStart', function () { App.onPlatformAd(true); });
    pf.on('overlayEnd', function () { App.onPlatformAd(false); });
    pf.on('authorized', function (player) { UI.toast('Вы вошли как ' + (player && player.name || 'игрок'), { icon: 'user', color: 'good' }); Store.save(true); });
    pf.on('storageError', function (reason) { U.warn('[storage] ошибка сохранения:', reason); });
    setP(0.05, 'Загружаем шрифты…');
    var fonts = withTimeout(MC.loadFonts(), 4000, false);
    var sdk = pf.initialize({ timeoutMs: 7000 });
    return Promise.all([fonts, sdk]).then(function () {
      setP(0.45, 'Загружаем прогресс…');
      try { Store.init(pf); } catch (e) { U.warn('[boot] профиль повреждён — создан новый', e); Store.profile = Store.sanitize(null); Store.platform = pf; }
      Store.onConflict = function () { MC.Modals.conflict(); };
      Store.onToast = function (m) { UI.toast(m); };
      Meta.ensureDaily(); Meta.checkUnlocks();
      var prof = Store.profile;
      Audio.musicOn = prof.settings.music; Audio.sfxOn = prof.settings.sfx;
      Meta.onEvent = function (name, d) {
        if (name === 'achievement') UI.toast('Достижение: ' + d.name, { icon: 'medal', color: 'good', dur: 3 });
      };
      setP(0.65, 'Рисуем мандарины…');
      return nextFrame();
    }).then(function () {
      try { MC.warmup(App.L); } catch (e) { U.warn('[boot] прогрев', e); }
      setP(0.95, 'Почти готово!');
      return nextFrame();
    }).then(function () {
      Loading.progress = 1;
      var first = !Store.profile.flags.tutorial;
      App.go(first ? 'tutorial' : 'menu', { first: first }, true);
      Store.save(false);
      return nextFrame();
    }).then(nextFrame).then(function () {
      pf.gameReady();                  // sdk.gameStarted(): ассеты загружены, первый экран готов
      U.log('[boot] готово, режим платформы:', pf.mode);
    }).catch(function (e) {
      U.warn('[boot] критическая ошибка', e);
      Loading.fail = 'Не удалось запустить игру. Обновите страницу.';
    });
  };
})();
