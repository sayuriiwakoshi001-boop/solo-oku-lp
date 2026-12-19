(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SPIN = 1700;

  /* 文字を1文字ずつ出す */
  function type(el, text, speed, done){
    clearInterval(el._t);
    if (reduce){ el.textContent = text; done && done(); return; }
    var i = 0; el.textContent = ''; el.classList.add('is-typing');
    el._t = setInterval(function(){
      el.textContent = text.slice(0, ++i);
      if (i >= text.length){ clearInterval(el._t); el.classList.remove('is-typing'); done && done(); }
    }, speed || 45);
  }

  /* 光の粒をはじけさせる */
  function burst(host){
    if (reduce) return;
    for (var i = 0; i < 18; i++){
      var s = document.createElement('i'); s.className = 'burst';
      var a = Math.PI * 2 * i / 18, r = 90 + Math.random() * 90;
      s.style.setProperty('--x', Math.cos(a) * r + 'px'); s.style.setProperty('--y', Math.sin(a) * r * .7 + 'px');
      s.style.animationDelay = (Math.random() * .15) + 's';
      host.appendChild(s); setTimeout(function(el){ el.remove(); }.bind(null, s), 1300);
    }
  }

  /* チケットをくるくる回して出す */
  function spin(card, host){
    card.classList.remove('is-spin'); void card.offsetWidth; card.classList.add('is-spin');
    setTimeout(function(){ burst(host); }, reduce ? 0 : SPIN - 500);
  }

  /* AI社員を仲間にしよう */
  (function(){
    var quest = document.getElementById('quest'); if (!quest) return;
    var jobs = quest.querySelectorAll('.job'), mission = document.getElementById('qMission');
    var hint = document.getElementById('qHint'), ai = document.getElementById('qAi');
    var aiImg = document.getElementById('qAiImg'), aiRole = document.getElementById('qAiRole'), aiLine = document.getElementById('qAiLine');
    var mates = document.getElementById('qMates'), count = document.getElementById('qCount'), get = document.getElementById('qGet');
    var wrap = document.getElementById('gtWrap'), gt = document.getElementById('gt'), gtMates = document.getElementById('gtMates');
    var section = document.getElementById('try');

    /* 画面に入ったら、ミッションを打ち出す */
    var seen = false;
    new IntersectionObserver(function(es, io){
      if (es[0].isIntersecting && !seen){ seen = true; type(mission, mission.dataset.text, 60); io.disconnect(); }
    }, {threshold: .4}).observe(quest);

    function picked(){ return [].filter.call(jobs, function(j){ return j.getAttribute('aria-pressed') === 'true'; }); }
    function show(btn){
      hint.hidden = true; ai.hidden = false;
      aiImg.src = 'images/' + btn.dataset.img + '.webp'; aiImg.alt = btn.dataset.role + 'のシロ';
      aiRole.textContent = btn.dataset.role;
      ai.classList.remove('is-pop'); void ai.offsetWidth; ai.classList.add('is-pop');
      type(aiLine, btn.dataset.line, 40);
    }
    function refresh(){
      var on = picked();
      count.textContent = on.length;
      [].forEach.call(mates.children, function(li){
        li.hidden = !on.some(function(j){ return j.dataset.k === li.dataset.k; });
      });
      get.disabled = !on.length;
      if (!on.length){ ai.hidden = true; hint.hidden = false; }
    }
    jobs.forEach(function(btn){
      btn.addEventListener('click', function(){
        var on = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', on);
        if (on) show(btn);
        else { var rest = picked(); if (rest.length) show(rest[rest.length - 1]); }
        refresh();
      });
    });

    get.addEventListener('click', function(){
      gtMates.innerHTML = '';
      picked().forEach(function(j){
        var li = document.createElement('li'), im = document.createElement('img');
        im.src = 'images/' + j.dataset.img + '.webp'; im.alt = ''; im.width = 30; im.height = 30;
        li.appendChild(im); li.appendChild(document.createTextNode(j.dataset.role)); gtMates.appendChild(li);
      });
      quest.hidden = true; wrap.hidden = false;
      wrap.classList.remove('is-on'); void wrap.offsetWidth; wrap.classList.add('is-on');
      wrap.querySelector('.gt-get').classList.add('is-on');
      spin(gt, section);
      if (section.getBoundingClientRect().top < 0) section.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
    });

    document.getElementById('qReset').addEventListener('click', function(){
      jobs.forEach(function(j){ j.setAttribute('aria-pressed', 'false'); });
      refresh(); wrap.hidden = true; quest.hidden = false; jobs[0].focus({preventScroll:true});
    });
  })();

  /* ワクワク：銀のロゴが画面に入ったら、光を走らせる */
  var fx = document.querySelectorAll('.fx');
  if (!reduce && 'IntersectionObserver' in window){
    var fio = new IntersectionObserver(function(es){
      es.forEach(function(e){ e.target.classList.toggle('is-in', e.isIntersecting); });
    }, {threshold: .25});
    fx.forEach(function(el){ fio.observe(el); });
  }

  /* ワクワク：次の講義までのカウントダウン（FVを過ぎたら出し、最後の申し込みでしまう） */
  (function(){
    var cd = document.getElementById('cd'); if (!cd) return;
    var DAYS = [['DAY1', '2027-01-12T20:00:00+09:00'], ['DAY2', '2027-01-14T20:00:00+09:00'], ['DAY3', '2027-01-16T20:00:00+09:00']];
    var L = document.getElementById('cdL'), D = document.getElementById('cdD'), H = document.getElementById('cdH'), M = document.getElementById('cdM'), S = document.getElementById('cdS');
    var pad = function(n){ return (n < 10 ? '0' : '') + n; };
    function tick(){
      var now = Date.now(), next = null;
      for (var i = 0; i < DAYS.length; i++){ if (new Date(DAYS[i][1]).getTime() > now){ next = DAYS[i]; break; } }
      if (!next){ cd.remove(); clearInterval(t); return; }
      var r = Math.floor((new Date(next[1]).getTime() - now) / 1000);
      L.textContent = next[0] + ' 開講まで';
      D.textContent = Math.floor(r / 86400); H.textContent = pad(Math.floor(r % 86400 / 3600)); M.textContent = pad(Math.floor(r % 3600 / 60)); S.textContent = pad(r % 60);
    }
    tick(); var t = setInterval(tick, 1000);
    var past = false, atEnd = false;
    function set(){ var on = past && !atEnd; cd.classList.toggle('is-on', on); cd.setAttribute('aria-hidden', !on); cd.querySelector('a').tabIndex = on ? 0 : -1; }
    var fv = document.getElementById('p-01-fv'), ends = [document.getElementById('door'), document.getElementById('p-12-cta')].filter(Boolean), vis = {};
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function(es){ past = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; set(); }).observe(fv);
    /* ゲームと最後の申し込みが見えている間は、申し込みボタンが2つ並ばないよう帯をしまう */
    var eio = new IntersectionObserver(function(es){
      es.forEach(function(e){ vis[e.target.id] = e.isIntersecting; });
      atEnd = Object.keys(vis).some(function(k){ return vis[k]; }); set();
    }, {threshold: .15});
    ends.forEach(function(el){ eio.observe(el); });
  })();

})();

/* v11 扉：スクロールに合わせて扉が開き、開ききるとAI社員たちが迎える */
(function () {
  var door = document.getElementById('door'); if (!door) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // 開いた状態のまま見せる
  door.classList.add('js-door');
  var stage = door.querySelector('.door-stage'), ticking = false;
  function update() {
    ticking = false;
    var r = door.getBoundingClientRect(), span = r.height - window.innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
    var o = Math.min(1, Math.max(0, (p - .12) / .55));        // 0.12〜0.67 で扉が開く
    o = o * o * (3 - 2 * o);
    stage.style.setProperty('--o', o.toFixed(3));
    door.classList.toggle('is-open', o > .82);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, {passive: true});
  window.addEventListener('resize', onScroll);
  update();
})();

/* v21 特典の受け取りまで：シロはスクロールに合わせて、いま読んでいるステップの横へ移動する（時間ではなく位置で動く） */
(function () {
  var w = document.querySelector('.walker');
  if (!w || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var part = w.parentElement, stops = [24.30, 41.61, 58.16, 75.17], ticking = false;
  w.classList.add('js-walk');
  var boxes = Array.prototype.slice.call(part.querySelectorAll('.glowbox'));
  boxes.forEach(function (b) { b.classList.add('js-walk'); });
  function update() {
    ticking = false;
    var r = part.getBoundingClientRect(), vh = window.innerHeight;
    // ページの上端が画面の75%に来た時にSTEP1、下端が画面の65%に来た時にSTEP4（その間をスクロールに合わせて進む）
    var p = (vh * .75 - r.top) / (vh * .10 + r.height);
    p = Math.min(1, Math.max(0, p));
    var top = stops[0] + (stops[stops.length - 1] - stops[0]) * p;
    w.style.top = top.toFixed(2) + '%';
    // シロがいるステップの枠だけを光らせる
    var near = 0;
    stops.forEach(function (v, i) { if (Math.abs(v - top) < Math.abs(stops[near] - top)) near = i; });
    boxes.forEach(function (b, i) { b.classList.toggle('is-on', i === near); });
    w.style.opacity = (r.bottom < 0 || r.top > vh) ? 0 : 1;
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  update();
})();

/* 学ぶこと：スクロールに合わせて、シロが光の流れに沿って進む。札の後ろを通るところは見えなくする */
(function () {
  var rider = document.querySelector('.rider');
  var path = document.querySelector('.rpath path');
  if (!rider || !path || !path.getTotalLength) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // 動きを減らす設定では、元の位置に立ったまま
  var sec = rider.parentElement, L = path.getTotalLength();
  var cards = [[30, 560, 482, 786], [30, 900, 482, 1126], [30, 1240, 482, 1466]];
  function isBehind(pt) { return cards.some(function (c) { return pt.x > c[0] - 30 && pt.x < c[2] + 10 && pt.y > c[1] - 10 && pt.y < c[3] + 30; }); }
  // 道のうち、札にかくれない区間だけを使う（かくれる所は飛ばして、ふっと消えて次の区間に出る）
  var segs = [], cur = null, step = 4;
  for (var d = 0; d <= L; d += step) {
    var hid = isBehind(path.getPointAtLength(d));
    if (!hid && !cur) { cur = [d, d]; segs.push(cur); }
    if (!hid && cur) cur[1] = d;
    if (hid) cur = null;
  }
  var total = segs.reduce(function (a, g) { return a + (g[1] - g[0]); }, 0);
  var lastX = null, ticking = false;
  rider.classList.add('bob');
  function update() {
    ticking = false;
    var r = sec.getBoundingClientRect(), vh = window.innerHeight;
    var p = (vh * 0.75 - (r.top + r.height * 0.35)) / (r.height * 0.4);
    p = Math.max(0, Math.min(1, p));
    var want = p * total, d = segs[0][0], fade = false;
    for (var k = 0; k < segs.length; k++) {
      var len = segs[k][1] - segs[k][0];
      if (want <= len || k === segs.length - 1) {
        d = segs[k][0] + Math.min(want, len);
        fade = (k > 0 && want < 14) || (k < segs.length - 1 && len - want < 14);
        break;
      }
      want -= len;
    }
    var pt = path.getPointAtLength(d);
    rider.style.left = (pt.x / 1024 * 100) + '%';
    rider.style.top = (pt.y / 1792 * 100) + '%';
    rider.classList.toggle('hide', fade);
    if (lastX !== null && Math.abs(pt.x - lastX) > 0.5) rider.classList.toggle('flip', pt.x < lastX);
    lastX = pt.x;
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  update();
})();
