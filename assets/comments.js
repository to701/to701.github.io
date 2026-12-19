/* Touchi store 评论区 · 匿名展示（名字首尾保留）+ 回复 + 屏蔽 + 举报
   用法：<script src="/assets/comments.js"></script>
        TouchiComments.mount(容器, '应用key') */
(function () {
  'use strict';
  var SUPA = 'https://zksvgqqohqmqnooivtaw.supabase.co';
  var SKEY = 'sb_publishable_EiMOp2ou6FzQ14LtQg5BoA_P1RWBkKo';
  var REF = 'zksvgqqohqmqnooivtaw';

  var CSS = [
    '.cm{margin-top:8px;font-size:13.5px;color:var(--text,#0b0b0f)}',
    '.cm-hd{display:flex;align-items:baseline;gap:7px;margin-bottom:12px}',
    '.cm-hd b{font-size:13.5px;font-weight:700}',
    '.cm-hd span{font-size:11.5px;color:var(--dim,#8e8e99)}',
    '.cm-box{border:1px solid var(--line,#e2e2e8);border-radius:6px;padding:10px 11px;margin-bottom:18px}',
    '.cm-box textarea{display:block;width:100%;min-height:64px;resize:vertical;border:0;outline:none;'
      + 'background:none;color:inherit;font:inherit;font-size:14px;line-height:1.65;padding:0}',
    '.cm-box .bar{display:flex;align-items:center;gap:9px;margin-top:6px}',
    '.cm-box .cnt{font-size:11px;color:var(--dim,#8e8e99);margin-right:auto}',
    '.cm-box .send{height:34px;padding:0 16px;border-radius:5px;background:var(--text,#0b0b0f);'
      + 'color:var(--bg,#fff);font-size:13px;font-weight:600;border:0;cursor:pointer}',
    '.cm-box .send[disabled]{opacity:.45}',
    '.cm-tip{font-size:11.5px;color:var(--dim,#8e8e99);margin:0 0 18px;line-height:1.7}',
    '.cm-tip a{color:var(--text,#0b0b0f);font-weight:600;text-decoration:underline;text-underline-offset:2px}',
    '.cm-rep{display:none;align-items:center;gap:8px;font-size:11.5px;color:var(--dim,#8e8e99);margin-top:8px}',
    '.cm-rep.on{display:flex}',
    '.cm-rep button{border:0;background:none;color:var(--muted,#5f5f6a);text-decoration:underline;font-size:11.5px;cursor:pointer;padding:0}',
    '.cm-item{display:flex;gap:10px;padding:14px 0;border-top:1px solid var(--line-2,#efeff3)}',
    '.cm-item:first-child{border-top:0}',
    '.cm-ava{flex:none;width:30px;height:30px;border-radius:50%;background:var(--text,#0b0b0f);'
      + 'color:var(--bg,#fff);display:flex;align-items:center;justify-content:center;font-size:13px}',
    '.cm-main{flex:1;min-width:0}',
    '.cm-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
    '.cm-top b{font-size:12.5px;font-weight:600}',
    '.cm-top i{font-style:normal;font-size:10px;font-weight:600;color:#fff;background:#2f6fdb;'
      + 'border-radius:3px;padding:1px 5px;letter-spacing:.02em}',
    '.cm-top time{font-size:10.5px;color:var(--dim,#8e8e99)}',
    '.cm-body{margin:5px 0 0;font-size:13.5px;line-height:1.75;white-space:pre-wrap;word-break:break-word}',
    '.cm-acts{display:flex;gap:14px;margin-top:6px;align-items:baseline}',
    '.cm-dev{margin-left:auto;font-size:11px;color:var(--dim,#8e8e99);white-space:nowrap;letter-spacing:0;font-variant-numeric:tabular-nums}',
    '.cm-acts button{border:0;background:none;padding:0;font-size:11.5px;color:var(--dim,#8e8e99);cursor:pointer}',
    '.cm-item.cm-sub{margin-left:38px}',
    '.cm-at{font-size:11px;color:var(--dim,#8e8e99)}',
    '.cm-acts button:active{color:var(--text,#0b0b0f)}',
    '.cm-kids{margin-top:12px;padding-left:12px;border-left:1px solid var(--line-2,#efeff3)}',
    '.cm-kids .cm-item{border-top:1px solid var(--line-2,#efeff3);padding:11px 0}',
    '.cm-kids .cm-item:first-child{border-top:0;padding-top:0}',
    '.cm-menu{margin-top:7px;display:flex;gap:8px;flex-wrap:wrap}',
    '.cm-menu button{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid var(--line,#e2e2e8);border-radius:4px;'
      + 'white-space:nowrap;background:none;color:var(--muted,#5f5f6a);font-size:11.5px;cursor:pointer}',
    '.cm-menu button svg{flex:none;display:block}',
    '.cm-menu button.warn{color:#a3242c;border-color:#e0c9cb}',
    '.cm-empty{padding:22px 0;text-align:center;font-size:12px;color:var(--dim,#8e8e99)}'
  ].join('');

  function addCSS() {
    if (document.getElementById('cm-css')) return;
    var s = document.createElement('style');
    s.id = 'cm-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function session() {
    try {
      var raw = localStorage.getItem('sb-' + REF + '-auth-token');
      if (!raw) return null;
      if (raw.indexOf('base64-') === 0) {
        raw = decodeURIComponent(escape(atob(raw.slice(7).replace(/-/g, '+').replace(/_/g, '/'))));
      }
      var o = JSON.parse(raw);
      var s = o && (o.currentSession || o.session || o);
      if (s && s.access_token && s.user && s.user.id) return s;
    } catch (e) {}
    return null;
  }

  function api(path, opt) {
    opt = opt || {};
    var h = { apikey: SKEY, Authorization: 'Bearer ' + (opt.token || SKEY) };
    if (opt.headers) for (var k in opt.headers) h[k] = opt.headers[k];
    opt.headers = h;
    opt.cache = 'no-store';
    return fetch(SUPA + path, opt);
  }

  function ago(iso) {
    var t = new Date(iso).getTime();
    if (!t) return '';
    var d = Math.floor((Date.now() - t) / 1000);
    if (d < 60) return '刚刚';
    if (d < 3600) return Math.floor(d / 60) + ' 分钟前';
    if (d < 86400) return Math.floor(d / 3600) + ' 小时前';
    if (d < 86400 * 30) return Math.floor(d / 86400) + ' 天前';
    var x = new Date(t);
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }

  function blocked() {
    try { var v = JSON.parse(localStorage.getItem('touchi:blocked') || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function block(id) {
    try {
      var all = blocked().map(String);
      if (all.indexOf(String(id)) < 0) all.push(String(id));
      localStorage.setItem('touchi:blocked', JSON.stringify(all));
    } catch (e) {}
  }

  function mount(el, key) {
    if (!el || !key) return;
    addCSS();

    var st = { list: [], replyTo: null, busy: false, admin: false, dead: false, hasDev: true };

    function pad2(n) { return (n < 10 ? '0' : '') + n; }
    function fmtTime(iso) {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      var diff = Date.now() - d.getTime();
      if (diff >= 0 && diff < 86400000) return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
      return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
    }
    function devName() {
      var ua = navigator.userAgent || '';
      var m = ua.match(/Android\s+[\d.]+;\s*([^;)]+?)(?:\s+Build|\s*\))/i);
      if (m) {
        var v = m[1].replace(/\s*wv$/, '').trim();
        if (v && !/^K$/i.test(v)) return v;
      }
      if (/iPhone/.test(ua)) return 'iPhone';
      if (/iPad/.test(ua)) return 'iPad';
      if (/Windows NT 10/.test(ua)) return 'Windows';
      if (/Windows NT/.test(ua)) return 'Windows';
      if (/Mac OS X|Macintosh/.test(ua)) return 'Mac';
      if (/Linux/.test(ua)) return 'Linux';
      if (/HarmonyOS/.test(ua)) return 'HarmonyOS';
      return '';
    }
    el.innerHTML = '<div class="cm"><p class="cm-empty">读取评论…</p></div>';

    // 管理员身份（决定是否显示删帖）
    var s0 = session();
    if (s0) {
      api('/rest/v1/rpc/is_admin', {
        method: 'POST', token: s0.access_token,
        headers: { 'Content-Type': 'application/json' }, body: '{}'
      }).then(function (r) { return r.ok ? r.json() : false; })
        .then(function (v) { st.admin = v === true; })
        .catch(function () {});
    }

    function load() {
      var s0 = session();
      var sel = 'id,parent_id,body,created_at,who,is_owner,is_mine' + (st.hasDev ? ',device' : '');
      api('/rest/v1/comments_public?select=' + sel
        + '&app_key=eq.' + encodeURIComponent(key) + '&order=created_at.asc&limit=300',
        s0 ? { token: s0.access_token } : undefined)
        .then(function (r) {
          if (r.status === 400 && st.hasDev) { st.hasDev = false; return load(); }
          if (r.status === 404) { st.dead = true; return null; }
          if (!r.ok) throw new Error('http ' + r.status);
          return r.json();
        })
        .then(function (list) { if (list === null) { draw(); return; } st.list = list || []; draw(); })
        .catch(function () { st.dead = true; draw(); });
    }

    function draw() {
      var s = session();
      var blk = blocked();
      var list = (st.list || []).filter(function (c) { return blk.indexOf(String(c.id)) < 0; });
      var tops = list.filter(function (c) { return !c.parent_id; });
      var kids = {};
      list.filter(function (c) { return c.parent_id; }).forEach(function (c) {
        (kids[c.parent_id] = kids[c.parent_id] || []).push(c);
      });

      st.mineTops = list.filter(function (c) { return c.is_mine && !c.parent_id; }).length;
      st.mineKids = list.filter(function (c) { return c.is_mine && c.parent_id; }).length;

      var h = '<div class="cm">';
      h += '<div class="cm-hd"><b>评论</b><span>' + list.length + ' 条</span></div>';

      if (st.dead) {
        h += '<p class="cm-tip">评论区还没开，等你把补丁跑上去。</p></div>';
        el.innerHTML = h;
        return;
      }

      // 输入框
      if (s) {
        h += '<div class="cm-box"><textarea id="cm-in" maxlength="500" placeholder="'
          + (st.replyTo ? '回复 ' + esc(st.replyTo.who) + '…' : '说点什么，别人看见的是脱敏名字')
          + '"></textarea>'
          + '<div class="cm-rep' + (st.replyTo ? ' on' : '') + '">正在回复 <b>' + esc(st.replyTo ? st.replyTo.who : '') + '</b>'
          + '<button type="button" id="cm-cancel">取消</button></div>'
          + '<div class="bar"><span class="cnt" id="cm-cnt">0/500 · ' + quota() + '</span>'
          + '<button class="send" id="cm-send" type="button">发布</button></div></div>';
      } else {
        h += '<p class="cm-tip">评论要登录。<a href="/account.html?mode=signup">注册或登录</a>，名字会脱敏显示。</p>';
      }

      // 列表
      if (!tops.length) {
        h += '<p class="cm-empty">还没有人说话，第一条留给你。</p>';
      } else {
        tops.forEach(function (c) {
          h += itemHtml(c);
          (kids[c.id] || []).forEach(function (k) { h += itemHtml(k, c.who); });
        });
      }
      h += '</div>';
      el.innerHTML = h;
      bind();
    }

    function quota() {
      return st.replyTo ? '回复 ' + (st.mineKids || 0) + '/10' : '评论 ' + (st.mineTops || 0) + '/5';
    }

    function itemHtml(c, parentWho) {
      return '<div class="cm-item' + (c.parent_id ? ' cm-sub' : '') + '" data-id="' + c.id + '" data-mine="' + (c.is_mine ? '1' : '0') + '">'
        + '<span class="cm-ava">' + esc((c.who || '匿').slice(0, 1)) + '</span>'
        + '<div class="cm-main">'
        + '<div class="cm-top"><b>' + esc(c.who || '匿名') + '</b>'
        + (parentWho ? '<span class="cm-at">回复 ' + esc(parentWho) + '</span>' : '')
        + (c.is_owner ? '<i>上传者</i>' : '')
        + '</div>'
        + '<p class="cm-body">' + esc(c.body) + '</p>'
        + '<div class="cm-acts">'
        + '<button type="button" data-act="reply">回复</button>'
        + '<button type="button" data-act="more">⋯</button>'
        + '<span class="cm-dev">' + esc([(c.device || '').trim(), fmtTime(c.created_at)].filter(Boolean).join(' · ')) + '</span>'
        + '</div></div></div>';
    }

    function bind() {
      var ta = document.getElementById('cm-in');
      if (ta) {
        ta.addEventListener('input', function () {
          var c = document.getElementById('cm-cnt');
          if (c) c.textContent = ta.value.length + '/500 · ' + quota();
        });
      }
      var send = document.getElementById('cm-send');
      if (send) send.addEventListener('click', post);
      var cancel = document.getElementById('cm-cancel');
      if (cancel) cancel.addEventListener('click', function () { st.replyTo = null; draw(); });

      Array.prototype.forEach.call(el.querySelectorAll('.cm-item'), function (it) {
        var id = Number(it.getAttribute('data-id'));
        var mine = it.getAttribute('data-mine') === '1';
        var c = (st.list || []).filter(function (x) { return x.id === id; })[0];
        Array.prototype.forEach.call(it.querySelectorAll('[data-act]'), function (b) {
          b.addEventListener('click', function () {
            var act = b.getAttribute('data-act');
            if (act === 'reply') {
              if (!session()) { location.href = '/account.html?mode=signup'; return; }
              st.replyTo = { id: id, who: c ? c.who : '' };
              draw();
              var ta2 = document.getElementById('cm-in');
              if (ta2) { ta2.focus(); }
              return;
            }
            if (act === 'more') showMenu(it, id, mine);
          });
        });
      });
    }

    function showMenu(it, id, mine) {
      var old = el.querySelector('.cm-menu');
      if (old) old.parentNode.removeChild(old);
      var box = document.createElement('div');
      box.className = 'cm-menu';
      var icoBlock = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        + '<circle cx="12" cy="12" r="9"/>'
        + '<path d="M8 15.2v-3.4a1.1 1.1 0 0 1 2.2 0"/>'
        + '<path d="M10.2 11.6V8.1a1.1 1.1 0 0 1 2.2 0v2.6"/>'
        + '<path d="M12.4 10.7V8.6a1.1 1.1 0 0 1 2.2 0v2.6"/>'
        + '<path d="M14.6 11.2v-1.4a1.1 1.1 0 0 1 2.2 0v4.9a4.3 4.3 0 0 1-4.3 4.3h-.3a3.5 3.5 0 0 1-3.5-3.5v-1.2"/>'
        + '<path d="M4.6 19.4 19.4 4.6"/></svg>';
      var icoReport = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">'
        + '<path d="M11 4.1a1.15 1.15 0 0 1 2 0l7.9 13.7a1.15 1.15 0 0 1-1 1.7H4.1a1.15 1.15 0 0 1-1-1.7Z" fill="#d92b2b" stroke="#d92b2b" stroke-width="1.8" stroke-linejoin="round"/>'
        + '<path d="M12 9.2v4.3" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>'
        + '<circle cx="12" cy="16.6" r="1.05" fill="#fff"/></svg>';
      box.innerHTML = (!st.admin ? '<button type="button" data-m="block">' + icoBlock + '屏蔽</button>' : '')
        + '<button type="button" data-m="report">' + icoReport + '举报</button>'
        + (st.admin ? '<button type="button" class="warn" data-m="del">删帖（所有人）</button>'
                    + '<button type="button" class="warn" data-m="hard">彻底删除</button>' : '');
      it.querySelector('.cm-main').appendChild(box);
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
        b.addEventListener('click', function () {
          var m = b.getAttribute('data-m');
          if (m === 'block') { block(id); draw(); alertBox('已屏蔽，只影响你这台设备。'); }
          if (m === 'report') report(id);
          if (m === 'del') del(id, false);
          if (m === 'hard') del(id, true);
        });
      });
    }

    function report(id) {
      var s = session();
      if (!s) { location.href = '/account.html?mode=signup'; return; }
      api('/rest/v1/comment_reports', {
        method: 'POST', token: s.access_token,
        headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ comment_id: id, reporter: s.user.id, reason: '' })
      }).then(function (r) {
        if (r.ok) alertBox('举报收到了，站长会看到。');
        else if (r.status === 409) alertBox('你已经举报过这条了。');
        else alertBox('举报没提交上去，稍后再试。');
      }).catch(function () { alertBox('网络不通。'); });
    }

    function del(id, hard) {
      var s = session();
      if (!s) return;
      api('/rest/v1/rpc/' + (hard ? 'delete_comment' : 'hide_comment'), {
        method: 'POST', token: s.access_token,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cid: id })
      }).then(function (r) {
        if (!r.ok) { alertBox('没成功，稍后再试。'); return; }
        return r.json().then(function (okv) {
          if (okv === true) {
            st.list = st.list.filter(function (x) { return x.id !== id && x.parent_id !== id; });
            draw();
          } else alertBox('没有权限，或者这条已经处理过了。');
        });
      }).catch(function () { alertBox('网络不通。'); });
    }

    function alertBox(t) {
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:99;'
        + 'background:rgba(11,11,15,.92);color:#fff;font-size:12.5px;padding:9px 15px;border-radius:20px;'
        + 'max-width:78vw;text-align:center;line-height:1.5';
      d.textContent = t;
      document.body.appendChild(d);
      setTimeout(function () { d.parentNode && d.parentNode.removeChild(d); }, 2400);
    }

    function post() {
      var s = session();
      if (!s) { location.href = '/account.html?mode=signup'; return; }
      var ta = document.getElementById('cm-in');
      var body = (ta.value || '').trim();
      if (body.length < 1) { alertBox('写点什么再发。'); return; }
      if (st.replyTo && st.mineKids >= 10) { alertBox('你的回复已经满 10 条了，不能再发。'); return; }
      if (!st.replyTo && st.mineTops >= 5) { alertBox('你在这个应用已经发了 5 条评论，到上限了。'); return; }
      if (st.busy) return;
      st.busy = true;
      var btn = document.getElementById('cm-send');
      if (btn) btn.disabled = true;

      function send(withDev) {
        var payload = {
          app_key: key, user_id: s.user.id, body: body,
          parent_id: st.replyTo ? st.replyTo.id : null
        };
        if (withDev) payload.device = devName();
        return api('/rest/v1/app_comments', {
          method: 'POST', token: s.access_token,
          headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify(payload)
        }).then(function (r) {
          if (r.status === 400 && withDev) return send(false);
          return r;
        });
      }
      send(st.hasDev).then(function (r) {
        st.busy = false;
        if (btn) btn.disabled = false;
        if (r.ok) { st.replyTo = null; load(); return; }
        if (r.status === 401 || r.status === 403) { alertBox('登录过期了，重新登录再发。'); return; }
        if (r.status === 400) {
          return r.json().then(function (d) {
            var msg = String((d && (d.message || d.hint)) || '');
            alertBox(/5 条/.test(msg) ? '你在这个应用已经发了 5 条评论。'
              : /10 条/.test(msg) ? '你的回复已经满 10 条了。'
              : '没发出去，稍后再试。');
          }).catch(function () { alertBox('没发出去，稍后再试。'); });
        }
        alertBox('没发出去，稍后再试。');
      }).catch(function () {
        st.busy = false;
        if (btn) btn.disabled = false;
        alertBox('网络不通。');
      });
    }

    load();
  }

  window.TouchiComments = { mount: mount };
})();
