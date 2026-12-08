(function () {
  'use strict';

  /* ---------- Data ---------- */
  var PACKS = {
    animals: [
      ['🐶', 'dog'], ['🐱', 'cat'], ['🦊', 'fox'], ['🐼', 'panda'], ['🐸', 'frog'], ['🦁', 'lion'],
      ['🐘', 'elephant'], ['🦒', 'giraffe'], ['🐢', 'turtle'], ['🦋', 'butterfly'], ['🐙', 'octopus'],
      ['🦉', 'owl'], ['🐧', 'penguin'], ['🐨', 'koala'], ['🐯', 'tiger'], ['🐵', 'monkey'],
      ['🦓', 'zebra'], ['🐬', 'dolphin']
    ],
    stem: [
      ['⚛️', 'atom'], ['🧪', 'test tube'], ['🔬', 'microscope'], ['🔭', 'telescope'], ['🧬', 'DNA'],
      ['💻', 'laptop'], ['🤖', 'robot'], ['🚀', 'rocket'], ['🛰️', 'satellite'], ['🧲', 'magnet'],
      ['💡', 'light bulb'], ['⚙️', 'gear'], ['🔋', 'battery'], ['📡', 'antenna'], ['🧮', 'abacus'],
      ['🌡️', 'thermometer'], ['🪐', 'planet'], ['🌍', 'Earth']
    ],
    naija: [
      ['🍛', 'jollof rice'], ['🍌', 'plantain'], ['🥜', 'groundnut'], ['🌽', 'corn'], ['🥭', 'mango'],
      ['🥥', 'coconut'], ['🌶️', 'pepper'], ['🍠', 'yam'], ['🥁', 'talking drum'], ['🚌', 'danfo bus'],
      ['🛺', 'keke'], ['🦅', 'eagle'], ['🐎', 'horse'], ['🌴', 'palm tree'], ['🐓', 'rooster'],
      ['🍍', 'pineapple'], ['🐐', 'goat'], ['🍉', 'watermelon']
    ]
  };
  var LEVELS = {
    easy: { cols: 4, rows: 3 },
    medium: { cols: 4, rows: 4 },
    hard: { cols: 6, rows: 6 }
  };

  /* ---------- Helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }

  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem('mcg:' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('mcg:' + key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
    }
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  function randomInt(max) {
    if (window.crypto && window.crypto.getRandomValues) {
      var buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] % max;
    }
    return Math.floor(Math.random() * max);
  }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = randomInt(i + 1);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function formatTime(total) {
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ---------- Elements ---------- */
  var el = {
    board: $('#board'), moves: $('#moves'), time: $('#time'), best: $('#best'),
    statSolo: $('#stat-solo'), statDuo: $('#stat-duo'), p1: $('#p1'), p2: $('#p2'),
    score1: $('#score1'), score2: $('#score2'), hint: $('#hint'), live: $('#live'),
    pack: $('#pack'), btnNew: $('#btn-new'), btnSound: $('#btn-sound'), btnTheme: $('#btn-theme'),
    btnShare: $('#btn-share'), btnInstall: $('#btn-install'),
    win: $('#win-dialog'), winText: $('#win-text'), winStars: $('#win-stars'), winBest: $('#win-best'),
    winTitle: $('#win-title'), winAgain: $('#win-again'), confetti: $('#confetti'),
    ios: $('#ios-dialog'), toasts: $('#toasts')
  };

  /* ---------- Settings ---------- */
  var settings = {
    level: store.get('level', 'medium'),
    players: store.get('players', 1),
    pack: store.get('pack', 'animals'),
    muted: store.get('muted', reduceMotion || saveData)
  };
  if (!LEVELS[settings.level]) settings.level = 'medium';
  if (settings.players !== 1 && settings.players !== 2) settings.players = 1;
  if (!PACKS[settings.pack]) settings.pack = 'animals';

  /* ---------- Toasts and announcements ---------- */
  function announce(message) {
    el.live.textContent = '';
    window.setTimeout(function () { el.live.textContent = message; }, 30);
  }

  function toast(message, options) {
    options = options || {};
    var node = document.createElement('div');
    node.className = 'toast';
    var text = document.createElement('span');
    text.textContent = message;
    node.appendChild(text);

    function remove() { if (node.parentNode) node.parentNode.removeChild(node); }

    if (options.actionLabel) {
      var action = document.createElement('button');
      action.type = 'button';
      action.textContent = options.actionLabel;
      action.addEventListener('click', function () { remove(); if (options.onAction) options.onAction(); });
      node.appendChild(action);
    }
    if (options.dismissLabel) {
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'toast-close';
      close.textContent = options.dismissLabel;
      close.addEventListener('click', function () { remove(); if (options.onDismiss) options.onDismiss(); });
      node.appendChild(close);
    }
    el.toasts.appendChild(node);
    if (!options.sticky) window.setTimeout(remove, options.duration || 3500);
    return remove;
  }

  /* ---------- Sound and haptics ---------- */
  var audioCtx = null;
  function getAudio() {
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try { audioCtx = new Ctx(); } catch (e) { return null; }
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function tone(freq, start, length, type, volume) {
    var ctx = getAudio();
    if (!ctx) return;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var t0 = ctx.currentTime + start;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
  }
  function buzz(pattern) {
    if (settings.muted || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (e) { /* not supported */ }
  }
  var sfx = {
    flip: function () { if (settings.muted) return; tone(520, 0, 0.08, 'triangle', 0.1); buzz(8); },
    match: function () { if (settings.muted) return; tone(660, 0, 0.14, 'sine'); tone(880, 0.1, 0.2, 'sine'); buzz([15, 40, 15]); },
    miss: function () { if (settings.muted) return; tone(220, 0, 0.18, 'sawtooth', 0.06); buzz(30); },
    win: function () {
      if (settings.muted) return;
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.12, 0.28, 'triangle', 0.13); });
      buzz([30, 50, 30, 50, 90]);
    }
  };

  function applySound() {
    el.btnSound.setAttribute('aria-pressed', String(settings.muted));
    el.btnSound.setAttribute('aria-label', settings.muted ? 'Sound is off, press to turn on' : 'Sound is on, press to mute');
    el.btnSound.querySelector('use').setAttribute('href', settings.muted ? '#i-mute' : '#i-sound');
  }

  /* ---------- Theme ---------- */
  function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    el.btnTheme.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    el.btnTheme.querySelector('use').setAttribute('href', theme === 'dark' ? '#i-sun' : '#i-moon');
    var color = theme === 'dark' ? '#0f0a1f' : '#faf7ff';
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      metas[i].setAttribute('content', color);
      metas[i].removeAttribute('media');
    }
  }

  /* ---------- Game ---------- */
  var game = null;
  var pending = null;

  function bestKey() { return 'best:' + settings.level; }

  function renderBest() {
    var best = store.get(bestKey(), null);
    el.best.textContent = best ? best.moves + ' moves' : 'None yet';
  }

  function renderStats() {
    el.moves.textContent = String(game.moves);
    el.time.textContent = formatTime(game.seconds);
    el.score1.textContent = String(game.scores[0]);
    el.score2.textContent = String(game.scores[1]);
    el.p1.classList.toggle('is-turn', game.turn === 0);
    el.p2.classList.toggle('is-turn', game.turn === 1);
  }

  function cardLabel(card, index) {
    var n = 'Card ' + (index + 1) + ' of ' + game.deck.length;
    if (card.matched) return n + ', matched, ' + card.name;
    if (card.up) return n + ', showing ' + card.name;
    return n + ', face down';
  }

  function paintCard(index) {
    var card = game.deck[index];
    var node = card.node;
    node.classList.toggle('is-up', card.up);
    node.classList.toggle('is-matched', card.matched);
    node.disabled = card.matched;
    node.setAttribute('aria-label', cardLabel(card, index));
  }

  function newGame() {
    if (game && game.timer) window.clearInterval(game.timer);
    if (pending) { window.clearTimeout(pending); pending = null; }

    var level = LEVELS[settings.level];
    var pairs = (level.cols * level.rows) / 2;
    var picks = shuffle(PACKS[settings.pack]).slice(0, pairs);
    var deck = [];
    picks.forEach(function (item, id) {
      deck.push({ id: id, emoji: item[0], name: item[1], up: false, matched: false, node: null });
      deck.push({ id: id, emoji: item[0], name: item[1], up: false, matched: false, node: null });
    });
    deck = shuffle(deck);

    game = {
      deck: deck, pairs: pairs, matchedPairs: 0, moves: 0, seconds: 0,
      timer: null, started: false, locked: false, first: -1, turn: 0, scores: [0, 0], over: false
    };

    el.board.style.setProperty('--cols', String(level.cols));
    el.board.style.setProperty('--rows', String(level.rows));

    var frag = document.createDocumentFragment();
    deck.forEach(function (card, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card';
      btn.dataset.index = String(index);
      var inner = document.createElement('span');
      inner.className = 'card-inner';
      var back = document.createElement('span');
      back.className = 'face face-back';
      back.setAttribute('aria-hidden', 'true');
      var front = document.createElement('span');
      front.className = 'face face-front';
      front.setAttribute('aria-hidden', 'true');
      front.textContent = card.emoji;
      inner.appendChild(back);
      inner.appendChild(front);
      btn.appendChild(inner);
      card.node = btn;
      frag.appendChild(btn);
    });
    el.board.replaceChildren(frag);
    deck.forEach(function (c, i) { paintCard(i); });

    var duo = settings.players === 2;
    el.statSolo.hidden = duo;
    el.statDuo.hidden = !duo;
    el.hint.textContent = duo
      ? 'Take turns. Match a pair to go again.'
      : 'Tap a card to flip it. Find every matching pair.';
    renderBest();
    renderStats();
    announce('New game. ' + level.cols * level.rows + ' cards. ' + (duo ? 'Player 1 starts.' : 'Good luck.'));
  }

  function startTimer() {
    if (game.started) return;
    game.started = true;
    game.timer = window.setInterval(function () {
      game.seconds += 1;
      el.time.textContent = formatTime(game.seconds);
    }, 1000);
  }

  function flip(index) {
    if (!game || game.locked || game.over) return;
    var card = game.deck[index];
    if (card.up || card.matched) return;

    startTimer();
    card.up = true;
    paintCard(index);
    sfx.flip();
    announce(card.name);

    if (game.first === -1) {
      game.first = index;
      return;
    }

    var firstIndex = game.first;
    game.first = -1;
    game.moves += 1;
    game.locked = true;
    renderStats();

    var delay = reduceMotion ? 500 : 750;
    if (game.deck[firstIndex].id === card.id) {
      window.setTimeout(function () { resolveMatch(firstIndex, index); }, 350);
    } else {
      pending = window.setTimeout(function () { resolveMiss(firstIndex, index); }, delay);
    }
  }

  function resolveMatch(a, b) {
    game.deck[a].matched = true;
    game.deck[b].matched = true;
    game.matchedPairs += 1;
    if (settings.players === 2) game.scores[game.turn] += 1;
    paintCard(a);
    paintCard(b);
    sfx.match();
    game.locked = false;
    renderStats();
    announce('Match! ' + game.deck[a].name + '.');
    if (game.matchedPairs === game.pairs) finish();
  }

  function resolveMiss(a, b) {
    pending = null;
    [a, b].forEach(function (i) {
      var card = game.deck[i];
      card.up = false;
      paintCard(i);
      if (!reduceMotion) {
        card.node.classList.add('is-shake');
        window.setTimeout(function () { card.node.classList.remove('is-shake'); }, 400);
      }
    });
    sfx.miss();
    if (settings.players === 2) {
      game.turn = game.turn === 0 ? 1 : 0;
      announce('No match. Player ' + (game.turn + 1) + ', your turn.');
    } else {
      announce('No match.');
    }
    game.locked = false;
    renderStats();
  }

  function starsFor(moves, pairs) {
    if (moves <= Math.ceil(pairs * 1.5)) return 3;
    if (moves <= Math.ceil(pairs * 2.2)) return 2;
    return 1;
  }

  function showConfetti() {
    el.confetti.replaceChildren();
    if (reduceMotion) return;
    var colors = ['#f59e0b', '#7c3aed', '#22c55e', '#ec4899', '#3b82f6'];
    for (var i = 0; i < 28; i++) {
      var bit = document.createElement('i');
      bit.style.left = Math.round(Math.random() * 100) + '%';
      bit.style.background = colors[i % colors.length];
      bit.style.animationDelay = Math.round(Math.random() * 400) + 'ms';
      bit.style.setProperty('--dx', Math.round(Math.random() * 120 - 60) + 'px');
      el.confetti.appendChild(bit);
    }
  }

  function finish() {
    game.over = true;
    if (game.timer) window.clearInterval(game.timer);
    sfx.win();

    var duo = settings.players === 2;
    var starCount = 0;
    el.winBest.hidden = true;

    if (duo) {
      var s1 = game.scores[0];
      var s2 = game.scores[1];
      if (s1 === s2) {
        el.winTitle.textContent = 'It is a tie!';
      } else {
        el.winTitle.textContent = 'Player ' + (s1 > s2 ? 1 : 2) + ' wins!';
      }
      el.winText.textContent = 'Final score: Player 1 has ' + s1 + ', Player 2 has ' + s2 + '.';
    } else {
      starCount = starsFor(game.moves, game.pairs);
      el.winTitle.textContent = 'You did it!';
      el.winText.textContent = 'Finished in ' + game.moves + ' moves and ' + formatTime(game.seconds) + '.';
      var best = store.get(bestKey(), null);
      var isBest = !best || game.moves < best.moves || (game.moves === best.moves && game.seconds < best.seconds);
      if (isBest) {
        store.set(bestKey(), { moves: game.moves, seconds: game.seconds });
        el.winBest.textContent = best ? 'New best score!' : 'Your first best score is saved.';
        el.winBest.hidden = false;
        renderBest();
      }
    }

    el.winStars.hidden = duo;
    el.winStars.replaceChildren();
    el.winStars.setAttribute('aria-label', starCount + ' out of 3 stars');
    for (var i = 0; i < 3; i++) {
      var ns = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('aria-hidden', 'true');
      if (i < starCount) svg.setAttribute('class', 'on');
      var use = document.createElementNS(ns, 'use');
      use.setAttribute('href', '#i-star');
      svg.appendChild(use);
      el.winStars.appendChild(svg);
    }
    showConfetti();
    announce(el.winTitle.textContent + ' ' + el.winText.textContent);
    window.setTimeout(function () {
      if (typeof el.win.showModal === 'function') el.win.showModal();
      afterFirstWin();
    }, 500);
  }

  /* ---------- Share ---------- */
  function shareGame() {
    var data = {
      title: 'Memory Card Game',
      text: 'Flip cards and match pairs for fun! Try this free memory game.',
      url: location.origin + location.pathname
    };
    if (navigator.share) {
      navigator.share(data).catch(function () { /* cancelled */ });
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(data.url).then(
        function () { toast('Link copied. Paste it to a friend.'); },
        function () { toast('Could not copy. Copy the address bar link instead.'); }
      );
    } else {
      toast('Copy the address bar link to share the game.');
    }
  }

  /* ---------- Install ---------- */
  var deferredPrompt = null;
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  var isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var installOffered = false;

  function showInstallButton() {
    if (isStandalone) return;
    el.btnInstall.hidden = false;
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    showInstallButton();
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    el.btnInstall.hidden = true;
    toast('Installed. Find the game on your home screen.');
  });

  function runInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () {
        deferredPrompt = null;
        el.btnInstall.hidden = true;
      });
    } else if (isIos && typeof el.ios.showModal === 'function') {
      el.ios.showModal();
    }
  }

  function afterFirstWin() {
    if (isStandalone || installOffered || store.get('installDismissed', false)) return;
    if (!deferredPrompt && !isIos) return;
    installOffered = true;
    window.setTimeout(function () {
      toast('Play offline anytime. Install the game?', {
        sticky: true,
        actionLabel: 'Install',
        dismissLabel: 'Not now',
        onAction: runInstall,
        onDismiss: function () { store.set('installDismissed', true); }
      });
    }, 1200);
  }

  if (isIos && !isStandalone) showInstallButton();

  /* ---------- Service worker and updates ---------- */
  function setupServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    var refreshing = false;
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).then(function (reg) {
        function promptUpdate(worker) {
          toast('A new version is ready.', {
            sticky: true,
            actionLabel: 'Refresh',
            dismissLabel: 'Later',
            onAction: function () { worker.postMessage({ type: 'SKIP_WAITING' }); }
          });
        }
        if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg.waiting);
        reg.addEventListener('updatefound', function () {
          var worker = reg.installing;
          if (!worker) return;
          worker.addEventListener('statechange', function () {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) promptUpdate(worker);
          });
        });
        window.setInterval(function () { reg.update().catch(function () { /* offline */ }); }, 60 * 60 * 1000);
      }).catch(function () { /* registration failed: the game still works online */ });
    });
  }

  window.addEventListener('offline', function () { toast('You are offline. The game still works.'); });
  window.addEventListener('online', function () { toast('Back online.'); });

  /* ---------- Wire up ---------- */
  function syncControls() {
    var levelInput = document.querySelector('input[name="level"][value="' + settings.level + '"]');
    var playersInput = document.querySelector('input[name="players"][value="' + settings.players + '"]');
    if (levelInput) levelInput.checked = true;
    if (playersInput) playersInput.checked = true;
    el.pack.value = settings.pack;
  }

  document.querySelectorAll('input[name="level"]').forEach(function (input) {
    input.addEventListener('change', function () {
      settings.level = input.value; store.set('level', settings.level); newGame();
    });
  });
  document.querySelectorAll('input[name="players"]').forEach(function (input) {
    input.addEventListener('change', function () {
      settings.players = Number(input.value); store.set('players', settings.players); newGame();
    });
  });
  el.pack.addEventListener('change', function () {
    settings.pack = el.pack.value; store.set('pack', settings.pack); newGame();
  });
  el.btnNew.addEventListener('click', newGame);
  el.board.addEventListener('click', function (event) {
    var target = event.target.closest('.card');
    if (target) flip(Number(target.dataset.index));
  });
  el.btnSound.addEventListener('click', function () {
    settings.muted = !settings.muted;
    store.set('muted', settings.muted);
    applySound();
    if (!settings.muted) sfx.flip();
  });
  el.btnTheme.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    store.set('theme', next);
    applyTheme(next);
  });
  el.btnShare.addEventListener('click', shareGame);
  el.btnInstall.addEventListener('click', runInstall);
  el.winAgain.addEventListener('click', function () { window.setTimeout(newGame, 0); });
  [el.win, el.ios].forEach(function (dialog) {
    dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
  });

  syncControls();
  applySound();
  applyTheme(currentTheme());
  newGame();
  setupServiceWorker();
})();
