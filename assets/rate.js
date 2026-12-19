/* Touchi store 评分 · 五分制 · 一个账号一个应用只能打一次
   用法：<script src="/assets/rate.js"></script>
        TouchiRate.mount(容器元素, '应用key') */
(function () {
  'use strict';
  var SUPA = 'https://zksvgqqohqmqnooivtaw.supabase.co';
  var SKEY = 'sb_publishable_EiMOp2ou6FzQ14LtQg5BoA_P1RWBkKo';
  var REF = 'zksvgqqohqmqnooivtaw';

  var CSS = [
    '.tr{font-size:13px;color:#26262e;line-height:1.7}',
    '.tr-top{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;margin-bottom:8px}',
    '.tr-avg{font-size:26px;font-weight:700;letter-spacing:-.02em}',
    '.tr-avg small{font-size:11.5px;font-weight:400;color:#8e8e99;margin-left:6px;letter-spacing:0}',
    '.tr-empty{font-size:12.5px;color:#8e8e99}',
    '.tr-stars{display:inline-flex;gap:5px;font-size:25px;line-height:1;color:#d2d2da;touch-action:manipulation}',
    '.tr-stars span{transition:color .12s,transform .12s;-webkit-tap-highlight-color:transparent;cursor:pointer;user-select:none}',
    '.tr-stars span.on{color:#0b0b0f}',
    '.tr-stars[data-mode="done"] span,.tr-stars[data-mode="login"] span{cursor:default}',
    '.tr-stars[data-mode="rate"] span:active{transform:scale(.9)}',
    '.tr-note{margin:8px 0 0;font-size:11.5px;color:#8e8e99;line-height:1.65}',
    '.tr-note a{color:#0b0b0f;font-weight:600;text-decoration:underline;text-underline-offset:2px}',
    '.tr-note b{color:#0b0b0f;font-weight:600}',
    '.tr-btn{margin-top:9px;height:38px;padding:0 18px;border:0;border-radius:4px;background:#0b0b0f;color:#fff;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer}',
    '.tr-btn:active{opacity:.86}',
    '.tr-btn[hidden]{display:none}'
  ].join('');

  function addCSS() {
    if (document.getElementById('tr-css')) return;
    var s = document.createElement('style');
    s.id = 'tr-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // 从 supabase-js 存在同域 localStorage 的会话里取当前登录
  function session() {
    try {
      var raw = localStorage.getItem('sb-' + REF + '-auth-token');
      if (!raw) return null;
      if (raw.indexOf('base64-') === 0) {
        var b = raw.slice(7).replace(/-/g, '+').replace(/_/g, '/');
        raw = decodeURIComponent(escape(atob(b)));
      }
      var o = JSON.parse(raw);
      var s = o && (o.currentSession || o.session || o);
      if (s && s.access_token && s.user && s.user.id) return s;
    } catch (e) {}
    return null;
  }

  function get(path, tok) {
    return fetch(SUPA + path, {
      cache: 'no-store',
      headers: { apikey: SKEY, Authorization: 'Bearer ' + (tok || SKEY) }
    }).then(function (r) {
      if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; throw e; }
      return r.json();
    });
  }

  function mount(el, key) {
    if (!el || !key) return;
    addCSS();

    var st = { avg: 0, votes: 0, mine: 0, pick: 0, ready: false, msg: '', busy: false };
    el.innerHTML = '<div class="tr"><p class="tr-empty">读取评分…</p></div>';

    var s0 = session();
    var tok0 = s0 ? s0.access_token : '';

    // 汇总（匿名可读的视图）
    get('/rest/v1/app_rating_summary?select=avg_score,votes&app_key=eq.' + encodeURIComponent(key))
      .then(function (rows) {
        if (rows && rows[0]) { st.avg = Number(rows[0].avg_score) || 0; st.votes = Number(rows[0].votes) || 0; }
        st.ready = true;
        draw();
      })
      .catch(function (e) {
        // 表还没建（404/schema 缓存没刷）就整块不显示，不打扰浏览
        if (e.status === 404 || e.status === 400) { el.innerHTML = ''; return; }
        st.ready = true;
        draw();
      });

    // 我自己打过的分
    if (s0) {
      get('/rest/v1/app_ratings?select=score&app_key=eq.' + encodeURIComponent(key)
        + '&user_id=eq.' + encodeURIComponent(s0.user.id), tok0)
        .then(function (rows) {
          if (rows && rows[0]) { st.mine = Number(rows[0].score) || 0; st.pick = st.mine; }
          if (st.ready) draw();
        })
        .catch(function () {});
    }

    function mode() {
      if (st.mine > 0) return 'done';
      return session() ? 'rate' : 'login';
    }

    function draw() {
      if (!st.ready) return;
      var m = mode();
      var lit = st.mine > 0 ? st.mine : (st.pick || Math.round(st.avg));
      var h = '<div class="tr">';
      h += '<div class="tr-top">';
      h += st.votes > 0
        ? '<span class="tr-avg">' + st.avg.toFixed(1) + '<small>' + st.votes + ' 人评分</small></span>'
        : '<span class="tr-empty">还没有人评分</span>';
      h += '</div>';
      h += '<div class="tr-stars" data-mode="' + m + '">';
      for (var i = 1; i <= 5; i++) {
        h += '<span data-v="' + i + '"' + (i <= lit ? ' class="on"' : '') + '>★</span>';
      }
      h += '</div>';

      var note = '';
      if (st.mine > 0) {
        note = '你打了 <b>' + st.mine + ' 分</b>。一个应用只能打一次，改不了。';
      } else if (!session()) {
        note = '要打分得先<a href="/account.html?mode=signup">登录 / 注册</a>，一个账号只能打一次。';
      } else if (st.pick > 0) {
        note = '确认给 <b>' + st.pick + ' 分</b>？提交后改不了。';
      } else {
        note = '点星星打分，五分制，一个账号一个应用只能打一次。';
      }
      if (st.msg) note = st.msg;
      h += '<p class="tr-note">' + note + '</p>';

      if (m === 'rate' && st.pick > 0) {
        h += '<button class="tr-btn" type="button"' + (st.busy ? ' disabled' : '') + '>提交 ' + st.pick + ' 分</button>';
      }
      h += '</div>';
      el.innerHTML = h;
      bind();
    }

    function bind() {
      var stars = el.querySelector('.tr-stars');
      if (stars) {
        stars.addEventListener('click', function (e) {
          var t = e.target.closest('span[data-v]');
          if (!t) return;
          var m = stars.getAttribute('data-mode');
          if (m === 'done') return;
          if (m === 'login') {
            st.msg = '先<a href="/account.html?mode=signup">登录 / 注册</a>才能打分。';
            draw();
            return;
          }
          st.pick = Number(t.getAttribute('data-v')) || 0;
          st.msg = '';
          draw();
        });
      }
      var btn = el.querySelector('.tr-btn');
      if (btn) btn.addEventListener('click', submit);
    }

    function submit() {
      var s = session();
      if (!s) { st.msg = '登录失效了，去<a href="/account.html?mode=signup">登录 / 注册</a>。'; draw(); return; }
      if (st.busy || !st.pick) return;
      st.busy = true;
      var v = st.pick;
      draw();
      fetch(SUPA + '/rest/v1/app_ratings', {
        method: 'POST',
        cache: 'no-store',
        headers: {
          apikey: SKEY,
          Authorization: 'Bearer ' + s.access_token,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({ app_key: key, user_id: s.user.id, score: v })
      }).then(function (r) {
        st.busy = false;
        if (r.ok) {
          st.mine = v;
          st.msg = '打好了，' + v + ' 分，谢谢。';
          draw();
          get('/rest/v1/app_rating_summary?select=avg_score,votes&app_key=eq.' + encodeURIComponent(key))
            .then(function (rows) {
              if (rows && rows[0]) { st.avg = Number(rows[0].avg_score) || st.avg; st.votes = Number(rows[0].votes) || st.votes; }
              draw();
            }).catch(function () {});
          return;
        }
        if (r.status === 409) {
          st.mine = v; st.msg = '你已经给这个应用打过分了，一个应用只能打一次。'; draw(); return;
        }
        if (r.status === 401 || r.status === 403) {
          st.msg = '登录状态过期了，去<a href="/account.html?mode=signup">登录 / 注册</a>。'; draw(); return;
        }
        st.msg = '没提交上去，稍后再试一次。'; draw();
      }).catch(function () {
        st.busy = false;
        st.msg = '网络不通，稍后再试一次。'; draw();
      });
    }
  }

  window.TouchiRate = { mount: mount };
})();
