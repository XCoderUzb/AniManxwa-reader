// AniManxwa veb o'qish oynasi (read.zerion.uz): boblarni brauzerda o'qish, reklama bilan.
(function () {
  var C = window.RC, api = (C.api || "").replace(/\/+$/, ""), LS = localStorage;
  var $ = function (i) { return document.getElementById(i); };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var slug = function (t) { return String(t).toLowerCase().replace(/[ʻ'’‘`]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); };
  // ---- umumiy kirish sessiyasi: zerion.uz va read.zerion.uz bir xil cookie'dan foydalanadi ----
  function ckGet() { var m = document.cookie.match(/(?:^|; )axs=([^;]*)/); if (!m) return null; try { return JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { return null; } }
  function ckSet(o) { try { var v = btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_"); document.cookie = "axs=" + v + "; Path=/; Max-Age=7776000; SameSite=Lax; Secure" + (/(^|\.)zerion\.uz$/.test(location.hostname) ? "; Domain=.zerion.uz" : ""); } catch (e) { } }
  function ckDel() { document.cookie = "axs=; Path=/; Max-Age=0; SameSite=Lax; Secure" + (/(^|\.)zerion\.uz$/.test(location.hostname) ? "; Domain=.zerion.uz" : ""); }
  var q = new URLSearchParams(location.search), T = (q.get("t") || "").toLowerCase(), SL = q.get("s") || "", CH = q.get("c") || "";
  var tok = LS.getItem("axt") || "", uidW = LS.getItem("axu") || "", CID = C.gclient || "", ADS = [], adi = 0, prem = false;
  if (!tok) { var ss0 = ckGet(); if (ss0 && ss0.t) { tok = ss0.t; LS.setItem("axt", tok); if (ss0.u) LS.setItem("axuser", JSON.stringify(ss0.u)); if (ss0.id) LS.setItem("axuid", ss0.id); } } // boshqa subdomenda kirgan bo'lsa
  if (!/^\d{10,40}$/.test(uidW)) { uidW = "1" + Array.from({ length: 22 }, function () { return Math.floor(Math.random() * 10); }).join(""); LS.setItem("axu", uidW); }
  var UID = function () { return LS.getItem("axuid") || uidW; };
  var toast = function (t) { var e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { e.hidden = true; }, 2600); };
  var msg = function (t) { $("rd").innerHTML = ""; $("rd").appendChild(el("p", "msg", t)); };

  // ---- API ----
  function J(path, o) {
    o = o || {}; var h = {}; if (tok) h["X-Auth"] = tok; h["X-Uid"] = UID(); if (o.body) h["Content-Type"] = "application/json";
    return fetch(api + path, { method: o.method || "GET", headers: h, body: o.body ? JSON.stringify(o.body) : undefined }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = Error(j.error || "Xato " + r.status); e.need = j.need; e.until = j.until; throw e; } return j; });
    });
  }
  function setSession(j) { tok = j.token; LS.setItem("axt", tok); if (j.uid) LS.setItem("axuid", j.uid); if (j.user) LS.setItem("axuser", JSON.stringify(j.user)); ckSet({ t: j.token, u: j.user, id: j.uid }); }
  function setAvatar() { var u = {}; try { u = JSON.parse(LS.getItem("axuser") || "{}"); } catch (e) { } var im = $("pfi"), em = $("pfe"); if (tok && u.picture) { im.src = u.picture; im.hidden = false; em.hidden = true; } else { im.hidden = true; em.hidden = false; } }
  function setBal(n) { var b = $("cbal"); if (b) { b.textContent = "🪙 " + n; b.hidden = false; } }
  function modal(html) { var m = $("mod"); m.innerHTML = ""; var p = el("div", "mp"); if (typeof html === "string") p.innerHTML = html; else p.appendChild(html); m.appendChild(p); m.hidden = false; return p; }
  function closeModal() { $("mod").hidden = true; $("mod").innerHTML = ""; }

  // ---- reklama: Yandex (agar ID berilgan bo'lsa) yoki o'zimizning reklamalar ----
  var yaLoaded = false;
  function loadYa() { if (yaLoaded) return; yaLoaded = true; window.yaContextCb = window.yaContextCb || []; var s = el("script"); s.src = "https://yandex.ru/ads/system/context.js"; s.async = true; document.head.appendChild(s); }
  function ownAd() {
    if (!ADS.length) return null; var a = ADS[adi++ % ADS.length];
    fetch(api + "/api/ad/" + a.id + "/view", { method: "POST" }).catch(function () { });
    var e = el("div", "ad"), ai = el("div", "ai"), md = el(a.media === "video" ? "video" : "img"); md.src = a.src;
    if (a.media === "video") { md.muted = true; md.autoplay = true; md.loop = true; md.setAttribute("playsinline", ""); } else md.alt = "";
    ai.appendChild(md); e.appendChild(ai); var at = el("div", "at"); at.appendChild(el("b", "", a.title || "")); at.appendChild(el("span", "", a.text || "")); e.appendChild(at); e.appendChild(el("i", "adb", "AD"));
    e.onclick = function () { fetch(api + "/api/ad/" + a.id + "/click", { method: "POST" }).catch(function () { }); if (a.url) window.open(a.url, "_blank", "noopener"); }; return e;
  }
  var yid = 0;
  function slot(box) { // reklama joyi (tepa, pastki va sahifalar orasi)
    if (prem) return;
    if (C.yandex && C.yandex.banner) { loadYa(); var d = el("div"); d.id = "yb" + (++yid); box.appendChild(d); window.yaContextCb.push(function () { try { Ya.Context.AdvManager.render({ blockId: C.yandex.banner, renderTo: d.id }); } catch (e) { } }); return; }
    var a = ownAd(); if (a) box.appendChild(a);
  }
  function interstitial() { // bob ochilganda to'liq ekranli reklama
    return new Promise(function (res) {
      if (prem) return res(); var last = +sessionStorage.getItem("axf") || 0; if (Date.now() - last < 9e4) return res();
      if (C.yandex && C.yandex.full) { loadYa(); sessionStorage.setItem("axf", Date.now()); window.yaContextCb.push(function () { try { Ya.Context.AdvManager.render({ blockId: C.yandex.full, type: "fullscreen", platform: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "touch" : "desktop" }); } catch (e) { } }); return res(); }
      var l = ADS.filter(function (a) { return a.kind === "full"; }); if (!l.length) return res();
      var a = l[Math.floor(Math.random() * l.length)]; sessionStorage.setItem("axf", Date.now());
      fetch(api + "/api/ad/" + a.id + "/view", { method: "POST" }).catch(function () { });
      var f = el("div", "fa"), am = el("div", "am"), md = el(a.media === "video" ? "video" : "img"); md.src = a.src; if (a.media === "video") { md.muted = true; md.autoplay = true; md.loop = true; md.setAttribute("playsinline", ""); } am.appendChild(md);
      var sk = el("button", "skip", "5"); sk.disabled = true; var n = 5, iv = setInterval(function () { n--; if (n <= 0) { clearInterval(iv); sk.disabled = false; sk.textContent = "O'tkazib yuborish ›"; } else sk.textContent = n; }, 1000);
      var go = el("a", "btn main", a.title || "Batafsil"); go.style.maxWidth = "320px"; go.href = "#"; go.onclick = function (e) { e.preventDefault(); fetch(api + "/api/ad/" + a.id + "/click", { method: "POST" }).catch(function () { }); if (a.url) window.open(a.url, "_blank", "noopener"); };
      sk.onclick = function () { f.remove(); res(); };
      f.appendChild(sk); f.appendChild(am); f.appendChild(el("p", "mu", a.text || "")); f.appendChild(go); document.body.appendChild(f);
    });
  }

  // ---- kirish (Google yoki Telegram) ----
  function needLogin(after) {
    var p = modal('<h3>Davom etish uchun kiring</h3><p>Dastlabki 5 ta bob hammaga bepul. Qolganlarini o\'qish uchun akkauntga kiring: 50 ta bepul tanga beriladi.</p>');
    var g = el("button", "btn main", "Google orqali kirish"), t = el("button", "btn tg", "Telegram orqali kirish"), st = el("p", "mu", ""), c = el("button", "btn", "Keyinroq");
    g.onclick = function () { gLogin(after); }; t.onclick = function () { tgLogin(after, st); }; c.onclick = closeModal;
    p.appendChild(g); p.appendChild(t); p.appendChild(st); p.appendChild(c);
    if (!window.google) { var s = el("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true; document.head.appendChild(s); }
  }
  function loadCid() { J("/api/auth/cfg").then(function (j) { if (j.gclient) CID = j.gclient; }).catch(function () { }); }
  function gLogin(after) {
    if (!CID) { loadCid(); return toast("Server javobi kutilmoqda, bir necha soniyadan keyin qayta bosing"); }
    if (!window.google || !google.accounts) return toast("Google yuklanmadi, qayta urinib ko'ring");
    google.accounts.oauth2.initTokenClient({ client_id: CID, scope: "openid email profile", error_callback: function (e) { toast("Google: " + (e.type === "popup_failed_to_open" ? "oyna ochilmadi, brauzerda oching" : e.type === "popup_closed" ? "oyna yopildi" : e.message || e.type)); }, callback: function (r) {
      if (!r || !r.access_token) return;
      J("/api/auth/web", { method: "POST", body: { token: r.access_token } }).then(function (j) { setSession(j); closeModal(); after(); }).catch(function (e) { toast(e.message); });
    } }).requestAccessToken();
  }
  function tgLogin(after, st) {
    var n = Array.from({ length: 24 }, function () { return Math.floor(Math.random() * 16).toString(16); }).join("");
    J("/api/auth/tg/start", { method: "POST", body: { n: n, uid: uidW } }).then(function () {
      window.open("https://t.me/" + C.bot + "?start=L_" + n, "_blank"); st.textContent = "Telegramda START ni bosing, keyin shu yerga qayting..."; var t0 = Date.now();
      (function poll() {
        if (Date.now() - t0 > 3e5) { st.textContent = "Vaqt tugadi. Qaytadan urinib ko'ring."; return; }
        J("/api/auth/tg/poll", { method: "POST", body: { n: n } }).then(function (j) { if (j.token) { setSession(j); closeModal(); after(); } else setTimeout(poll, 2000); }).catch(function (e) { st.textContent = e.message; });
      })();
    }).catch(function (e) { toast(e.message); });
  }
  function subPanel(text, until) {
    var p = modal("<h3>" + text + "</h3>"); if (until) { var t = el("p", "mu", ""); var tick = function () { var m = Math.max(1, Math.ceil((until - Date.now()) / 6e4)); t.textContent = "Limit " + Math.floor(m / 60) + "s " + String(m % 60).padStart(2, "0") + "daq dan keyin tiklanadi."; }; tick(); setInterval(tick, 3e4); p.appendChild(t); }
    var a = el("a", "btn main", "Obuna sotib olish"); a.href = "https://t.me/" + C.bot + "?start=Obuna_" + UID(); a.target = "_blank"; var c = el("button", "btn", "Yopish"); c.onclick = closeModal;
    p.appendChild(el("p", "", "Obunachilar barcha boblarni limitsiz va reklamasiz o'qiydi.")); p.appendChild(a); p.appendChild(c);
  }

  // ---- fikrlar ----
  function comments(box, m, c) {
    var last = 0, list = el("div"), more = el("button", "btn", "Yana"); more.hidden = true;
    function item(x, sub) {
      var r = el("div", "cmi" + (sub ? " sub" : "")), a = el("div", "cma"), b = el("div", "cmb"), rp = el("div", "cmrp"), ac = el("div", "cmx"), pid = x.p || x.id;
      if (x.pic) { var im = el("img"); im.src = x.pic; im.referrerPolicy = "no-referrer"; im.alt = ""; a.appendChild(im); } else a.textContent = (x.name || "?").charAt(0).toUpperCase();
      b.appendChild(el("b", "", x.name)); b.appendChild(el("p", "", x.text)); r.appendChild(a); r.appendChild(b);
      if (x.mine) { var d = el("button", "cmd", "🗑"); d.onclick = function () { J("/api/comments/" + x.id, { method: "DELETE" }).then(function () { r.remove(); }); }; b.insertBefore(d, b.firstChild); }
      var rb = el("button", "cmq", "Javob berish");
      rb.onclick = function () {
        if (!tok) return needLogin(function () { location.reload(); }); if (rp.querySelector("textarea")) return;
        var f = el("div", "cmf"), ta = el("textarea"), sb = el("button", "btn main", "Yuborish"); ta.maxLength = 600; ta.rows = 2; ta.placeholder = "Javobingiz..."; if (sub) ta.value = "@" + x.name + " ";
        sb.onclick = function () { var t = ta.value.trim(); if (t.length < 2) return; sb.disabled = true; J("/api/comments", { method: "POST", body: { m: m, c: c, p: pid, text: t } }).then(function (y) { f.remove(); (sub ? r.parentNode : rp).appendChild(item(y, true)); }).catch(function (e) { toast(e.message); sb.disabled = false; }); };
        f.appendChild(ta); f.appendChild(sb); rp.insertBefore(f, rp.firstChild);
      };
      ac.appendChild(rb);
      if (!sub && x.rc) { var tb = el("button", "cmq", "▾ " + x.rc + " ta javob"); tb.onclick = function () {
        if (rp.dataset.ok) { Array.prototype.slice.call(rp.querySelectorAll(".cmi.sub")).forEach(function (e) { e.remove(); }); delete rp.dataset.ok; tb.textContent = "▾ " + x.rc + " ta javob"; return; }
        J("/api/comments?m=" + m + "&c=" + c + "&p=" + x.id).then(function (j) { j.list.forEach(function (y) { rp.appendChild(item(y, true)); }); rp.dataset.ok = 1; tb.textContent = "▴ Yashirish"; }).catch(function () { }); }; ac.appendChild(tb); }
      b.appendChild(ac); b.appendChild(rp); return r;
    }
    function load(before) { J("/api/comments?m=" + m + "&c=" + c + (before ? "&before=" + before : "")).then(function (j) { if (!before && !j.list.length) list.appendChild(el("p", "mu", "Hozircha fikr yo'q. Birinchi bo'ling!")); j.list.forEach(function (x) { list.appendChild(item(x)); last = x.at; }); more.hidden = !j.more; }).catch(function () { }); }
    box.appendChild(el("h4", "cmh", "Ushbu bob haqida fikringizni yozib keting"));
    if (tok) { var f = el("div", "cmf"), ta = el("textarea"); ta.maxLength = 600; ta.rows = 2; ta.placeholder = "Fikringizni yozing..."; var b = el("button", "btn main", "Yuborish");
      b.onclick = function () { var t = ta.value.trim(); if (t.length < 2) return; b.disabled = true; J("/api/comments", { method: "POST", body: { m: m, c: c, text: t } }).then(function (x) { ta.value = ""; var p = list.querySelector("p.mu"); if (p) p.remove(); list.insertBefore(item(x), list.firstChild); }).catch(function (e) { if (e.need === "login") needLogin(function () { location.reload(); }); else toast(e.message); }).then(function () { b.disabled = false; }); };
      f.appendChild(ta); f.appendChild(b); box.appendChild(f);
    } else { var lb = el("button", "btn", "Fikr yozish uchun kiring"); lb.onclick = function () { needLogin(function () { location.reload(); }); }; box.appendChild(lb); }
    box.appendChild(list); more.onclick = function () { load(last); }; box.appendChild(more); load(0);
  }

  // ---- sahifalar: canvas'ga chiziladi, faqat ekran yaqinidagilari xotirada turadi ----
  var io = null;
  function loadPg(d) {
    if (d._c || d._l) return; d._l = 1; var u = d.dataset.u;
    fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(function (bmp) {
      if (!d._near) { d._l = 0; bmp.close && bmp.close(); return; }
      d.style.aspectRatio = bmp.width + "/" + bmp.height; /* haqiqiy o'lcham: sahifalar orasida bo'shliq qolmaydi */
      var cv = el("canvas"); cv.width = bmp.width; cv.height = bmp.height; cv.getContext("2d").drawImage(bmp, 0, 0); bmp.close && bmp.close(); d.appendChild(cv); d._c = cv; d._l = 0; d.classList.add("ok");
    }).catch(function () { d._l = 0; if (!d._f) { d._f = 1; var im = el("img"); im.onload = function () { d.style.aspectRatio = im.naturalWidth + "/" + im.naturalHeight; }; im.src = u; im.alt = ""; im.draggable = false; d.appendChild(im); d.classList.add("ok"); } });
  }
  function freePg(d) { if (d._c) { d._c.width = d._c.height = 0; d._c.remove(); d._c = null; d.classList.remove("ok"); } }
  function render(m, cs, i, rr) {
    var c = cs[i], rd = $("rd"); rd.innerHTML = ""; var pages = rr.pages || [];
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._near = e.isIntersecting; if (e.isIntersecting) loadPg(e.target); else freePg(e.target); }); }, { rootMargin: "1800px 0px" });
    pages.forEach(function (p, k) {
      var d = el("div", "pg"), w = p.w || 800, h = p.h || 1200; d.style.aspectRatio = w + "/" + h; d.dataset.u = p.u || p; rd.appendChild(d); io.observe(d);
      if (!prem && k > 0 && k % 6 === 5 && k < pages.length - 1) { var ad = el("div", "adin"); slot(ad); rd.appendChild(ad); }
    });
    var nav = el("div", "pn"), base = "/" + T + "/" + SL + "/", pv = cs[i - 1], nx = cs[i + 1];
    var a1 = el("a", "btn", "‹ Oldingi"), a2 = el("a", "btn main", "Keyingi ›"); if (pv) a1.href = base + pv.num; else a1.setAttribute("aria-disabled", "1"); if (nx) a2.href = base + nx.num; else a2.setAttribute("aria-disabled", "1");
    nav.appendChild(a1); nav.appendChild(a2); rd.appendChild(nav);
    var cm = el("div", "cmts"); rd.appendChild(cm); comments(cm, m.id, c.id);
    slot($("adB"));
    try { var rdn = JSON.parse(LS.getItem("axrd" + m.id) || "[]"); if (rdn.indexOf(c.num) < 0) rdn.push(c.num); LS.setItem("axrd" + m.id, JSON.stringify(rdn)); LS.setItem("axr" + m.id, c.num); } catch (e) { }
  }

  // ---- asosiy oqim ----
  function chapterList(m, cs) {
    var rd = $("rd"); rd.innerHTML = ""; var box = el("div", "box"), hd = el("div", "hd"), im = el("img"); im.src = m.cover || ""; im.alt = m.title; hd.appendChild(im);
    var tx = el("div"); tx.appendChild(el("h1", "", m.title)); tx.appendChild(el("p", "mu", (m.genres || []).join(" · "))); tx.appendChild(el("p", "mu", cs.length + " bob"));
    var last = LS.getItem("axr" + m.id), go = el("a", "btn main", last ? "▶ Davom etish · " + last + "-bob" : "▶ O'qishni boshlash"); go.href = "/" + T + "/" + SL + "/" + (last || (cs[0] && cs[0].num)); tx.appendChild(go); hd.appendChild(tx); box.appendChild(hd);
    var rdn = []; try { rdn = JSON.parse(LS.getItem("axrd" + m.id) || "[]"); } catch (e) { }
    var cl = el("div", "cl"); cs.slice().reverse().forEach(function (c) { var a = el("a", rdn.indexOf(c.num) > -1 ? "rdn" : ""); a.href = "/" + T + "/" + SL + "/" + c.num; a.appendChild(el("b", "", c.num + "-bob" + (c.title ? " · " + c.title : ""))); a.appendChild(el("i", "", (c.vip ? "🔒 " : "") + "👁 " + (c.views || 0))); cl.appendChild(a); });
    box.appendChild(cl); rd.appendChild(box); slot($("adB"));
  }
  async function openChapter(m, cs, i, buy) {
    var c = cs[i]; $("ttl").textContent = m.title + " · " + c.num + "-bob"; document.title = m.title + " " + c.num + "-bob · AniManxwa";
    await interstitial(); msg("Yuklanmoqda...");
    var retry = function () { openChapter(m, cs, i); };
    try { var rr = await J("/api/chapter/" + m.id + "/" + c.id + (buy ? "?buy=1" : "")); render(m, cs, i, rr); if (rr.coins) { toast("−" + rr.coins.spent + " tanga · qoldi " + rr.coins.bal + " 🪙"); setBal(rr.coins.bal); } }
    catch (e) { msg(e.message); if (e.need === "login") needLogin(retry); else if (e.need === "coin") coinAsk(e, function () { openChapter(m, cs, i, true); }); else if (e.need === "coins") coinLack(e); else if (e.need === "vip") subPanel("Ushbu bobni o'qish uchun Obuna talab qilinadi"); }
  }
  // ---- hamyon, profil va kutubxona (veb) ----
  var WL = null;
  var fmtT = function (ms) { var m = Math.max(0, Math.floor(ms / 6e4)); return Math.floor(m / 60) + "s " + String(m % 60).padStart(2, "0") + "daq"; };
  function loadWallet() { if (!tok) return Promise.resolve(null); return J("/api/coins").then(function (j) { WL = j; setBal(j.bal); return j; }).catch(function () { return null; }); }
  function loadGsi() { if (!window.google) { var s = el("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true; document.head.appendChild(s); } }
  function coinAsk(e, go) {
    var p = modal("<h3>Obunachilar uchun bob</h3><p>" + e.cost + " tanga evaziga ochasizmi? Sizda: <b>" + e.bal + "</b> tanga.</p>");
    var b = el("button", "btn main", e.cost + " tanga bilan ochish"), s = el("a", "btn", "Obuna sotib olish"), c = el("button", "btn", "Yopish");
    s.href = "https://t.me/" + C.bot + "?start=Obuna_" + UID(); s.target = "_blank"; b.onclick = function () { closeModal(); go(); }; c.onclick = closeModal; p.appendChild(b); p.appendChild(s); p.appendChild(c);
  }
  function coinLack(e) {
    var p = modal("<h3>Tanga yetarli emas</h3><p>Kerak: " + e.cost + ", sizda: " + e.bal + ". Har soatda 1 tanga to'planadi.</p>");
    if (e.avail > 0) { var b = el("button", "btn main", "Tangani olish (+" + e.avail + ")"); b.onclick = function () { J("/api/coins/claim", { method: "POST" }).then(function () { location.reload(); }).catch(function (x) { toast(x.message); }); }; p.appendChild(b); }
    var s = el("a", "btn", "Tanga sotib olish"), h = el("a", "btn", "Hamyon"), c = el("button", "btn", "Yopish"); s.href = "https://t.me/" + C.bot + "?start=Obuna_" + UID(); s.target = "_blank"; h.href = "/?p=profile"; c.onclick = closeModal;
    p.appendChild(s); p.appendChild(h); p.appendChild(c);
  }
  function walletDraw(box) {
    box.innerHTML = ""; var w = WL; if (!w) { box.appendChild(el("p", "mu", "Hamyon yuklanmadi")); return; }
    var c = w.cfg, dt = function (t) { return new Date(t).toLocaleDateString(); };
    var wb = el("div", "wbox"); wb.appendChild(el("div", "wbig", "🪙 " + w.bal)); wb.appendChild(el("div", "mu", "Bepul: " + w.f + " · Sotib olingan: " + w.p)); box.appendChild(wb);
    var cl = el("button", "btn main", w.avail ? "Tangani olish (+" + w.avail + ")" : "Hozircha tanga yo'q"); cl.disabled = !w.avail;
    cl.onclick = function () { J("/api/coins/claim", { method: "POST" }).then(function (j) { WL = j; setBal(j.bal); toast("+" + j.got + " tanga 🪙"); walletDraw(box); }).catch(function (e) { toast(e.message); }); }; box.appendChild(cl);
    box.appendChild(el("p", "mu", "Har soatda 1 tanga to'planadi (kuniga 24 tagacha). Olinmagan tangalar soat 10:00 da yonadi (" + fmtT(w.left) + " qoldi). Bir kun umuman kirmasangiz, bepul tangalaringiz ham yonadi."));
    if (w.burned) box.appendChild(el("p", "err", "Kirmagan kuningiz uchun " + w.burned + " ta bepul tanga yondi."));
    if (w.sub) box.appendChild(el("p", "", "✅ Obuna " + dt(w.sub.until) + " gacha" + (w.sub.cap ? " (bugun " + w.sub.used + "/" + w.sub.cap + " bob)" : ""))); if (w.tr) { var tb = el("div", "wbox"); tb.appendChild(el("p", "", "🎓 Tarjimon " + dt(w.tr.until) + " gacha · Daromad: " + w.tr.earn + " 🪙 (" + w.tr.unl + " ta ochilish)")); var ta = el("a", "btn main", "Manhwa yuklash (veb)"); ta.href = C.site + "/admin.html"; tb.appendChild(ta); box.appendChild(tb); }
    box.appendChild(el("h3", "", "Tanga evaziga")); var sh = el("div", "wshop");
    [["day", "1 kunlik obuna (kuniga " + c.cap + " bob)", c.day], ["ten", "10 kunlik obuna (kuniga " + c.cap10 + " bob)", c.ten], ["tr", "Tarjimon bo'lish (1 oy)", c.tr]].forEach(function (x) {
      var b = el("button", ""); b.appendChild(el("span", "", x[1])); b.appendChild(el("b", "", x[2] + " 🪙"));
      b.onclick = function () { if (!confirm(x[1] + " sotib olinsinmi?")) return; J("/api/coins/buy", { method: "POST", body: { item: x[0] } }).then(function (j) { WL = j; toast("✓ Sotib olindi"); walletDraw(box); }).catch(function (e) { toast(e.message); }); }; sh.appendChild(b);
    }); box.appendChild(sh);
    box.appendChild(el("p", "mu", "1 tanga = 1 bob · obuna bobi = " + c.vip + " tanga")); box.appendChild(el("h3", "", "Tanga sotib olish"));
    (c.tariffs || []).forEach(function (t) { var r = el("div", "cl"), a = el("a", ""); a.href = "https://t.me/" + C.bot + "?start=Obuna_" + UID(); a.target = "_blank"; a.appendChild(el("b", "", t.name + " · " + t.coins + " 🪙")); a.appendChild(el("i", "", String(t.price).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm")); r.appendChild(a); box.appendChild(r); });
  }
  function profileView() {
    document.title = "Profil · AniManxwa"; $("ttl").textContent = "Profil"; $("bk").href = "/"; var rd = $("rd"); rd.innerHTML = ""; var box = el("div", "box"); rd.appendChild(box);
    if (!tok) {
      box.appendChild(el("h2", "", "Profil")); box.appendChild(el("p", "mu", "Kirsangiz 50 ta bepul tanga olasiz. 18+ asarlar yoshingiz tasdiqlangach ochiladi."));
      var g = el("button", "btn main", "Google orqali kirish"), t = el("button", "btn tg", "Telegram orqali kirish"), st = el("p", "mu", ""); loadGsi();
      g.onclick = function () { gLogin(function () { location.reload(); }); }; t.onclick = function () { tgLogin(function () { location.reload(); }, st); }; box.appendChild(g); box.appendChild(t); box.appendChild(st); return;
    }
    var u = {}; try { u = JSON.parse(LS.getItem("axuser") || "{}"); } catch (e) { }
    var hd = el("div", "hd"); if (u.picture) { var im = el("img"); im.src = u.picture; im.referrerPolicy = "no-referrer"; im.alt = ""; hd.appendChild(im); }
    var tx = el("div"); tx.appendChild(el("h1", "", u.name || "Foydalanuvchi")); tx.appendChild(el("p", "mu", "ID: " + UID())); hd.appendChild(tx); box.appendChild(hd);
    var wal = el("div"); box.appendChild(wal); loadWallet().then(function () { walletDraw(wal); });
    box.appendChild(el("h3", "", "Yosh va 18+ asarlar")); var age = null;
    if (u.bd) { var d = new Date(u.bd), n = new Date(); age = n.getFullYear() - d.getFullYear() - ((n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) ? 1 : 0); }
    if (age != null) box.appendChild(el("p", "", "Yoshingiz: " + age + (age >= 18 ? " — 18+ asarlar ochiq ✓" : " — 18+ asarlar yopiq")));
    else { box.appendChild(el("p", "mu", "18+ asarlarni ko'rish uchun tug'ilgan sanangizni kiriting (bir marta kiritiladi, keyin o'zgarmaydi).")); var di = el("input"); di.type = "date"; di.className = "sq"; di.max = new Date().toISOString().slice(0, 10); var sb = el("button", "btn main", "Saqlash");
      sb.onclick = function () { if (!di.value) return; J("/api/auth/bd", { method: "POST", body: { bd: di.value } }).then(function (j) { setSession(j); location.reload(); }).catch(function (e) { toast(e.message); }); }; box.appendChild(di); box.appendChild(sb); }
    var lib = el("a", "btn", "📚 Kutubxona"); lib.href = "/"; var out = el("button", "btn", "Chiqish"); out.onclick = function () { ["axt", "axuser", "axuid"].forEach(function (k) { LS.removeItem(k); }); ckDel(); location.href = "/?p=profile"; }; box.appendChild(lib); box.appendChild(out);
  }
  function homeView() {
    document.title = "Kutubxona · AniManxwa"; $("ttl").innerHTML = "Ani<span>Manxwa</span>"; $("bk").href = C.site; var rd = $("rd"); rd.innerHTML = ""; var box = el("div", "box"), inp = el("input", "sq"), gr = el("div", "gr"); inp.placeholder = "Qidirish (nom, English, Русский, teg)"; box.appendChild(inp); box.appendChild(gr); rd.appendChild(box); loadGsi();
    var all = [];
    function draw() { var qs = inp.value.trim().toLowerCase(); gr.innerHTML = ""; all.filter(function (m) { return !qs || (m.title + " " + (m.titleEn || "") + " " + (m.titleRu || "") + " " + (m.author || "") + " " + (m.tags || []).join(" ")).toLowerCase().indexOf(qs) > -1; }).forEach(function (m) {
      var a = el("a", "mc"), p = el("div", "p"), im = el("img"); im.loading = "lazy"; im.alt = m.title; im.src = m.cover || ""; p.appendChild(im); if (m.age >= 12) p.appendChild(el("span", "b" + (m.age >= 18 ? " x" : ""), m.age + "+"));
      a.href = "/" + String(m.type).toLowerCase() + "/" + slug(m.title) + "/"; a.appendChild(p); a.appendChild(el("div", "t", m.title)); a.appendChild(el("div", "s", "★ " + (m.rating ? m.rating.toFixed(1) : "-") + " · " + (m.chapters || []).length + " bob")); gr.appendChild(a); }); }
    inp.oninput = draw; Promise.all([J("/api/manga"), J("/api/ads").catch(function () { return []; }), J("/api/me?uid=" + UID()).catch(function () { return {}; })]).then(function (r) { all = r[0]; ADS = Array.isArray(r[1]) ? r[1] : []; prem = (r[2].premium || 0) > Date.now(); draw(); slot($("adT")); }).catch(function (e) { msg(e.message); });
  }
  async function main() {
    if (!api) return msg("Sozlanmagan: config.js ichida api manzili yo'q.");
    setAvatar(); loadWallet(); loadCid(); // Client ID hamma sahifada (profil va bosh sahifada ham) kerak
    if (q.get("p") === "profile") return profileView();
    if (!T || !SL) return homeView();
    $("bk").href = C.site + "/" + T + "/" + SL + "/"; var ap = $("app"); ap.href = C.site + "/" + T + "/" + SL + (CH ? "/" + CH : ""); ap.hidden = false;
    msg("Yuklanmoqda...");
    try {
      var res = await Promise.all([J("/api/manga"), J("/api/ads").catch(function () { return []; }), J("/api/me?uid=" + UID()).catch(function () { return {}; })]);
      ADS = (Array.isArray(res[1]) ? res[1] : []); prem = (res[2].premium || 0) > Date.now();
      var m = res[0].filter(function (x) { return String(x.type).toLowerCase() === T && slug(x.title) === SL; })[0] || res[0].filter(function (x) { return slug(x.title) === SL; })[0];
      if (!m) return msg("Manga topilmadi (yoki u 18+ bo'lib, akkaunt kerak).");
      var cs = (m.chapters || []).slice().sort(function (a, b) { return a.num - b.num; });
      slot($("adT"));
      if (!CH) return chapterList(m, cs);
      var i = cs.findIndex(function (c) { return String(c.num) === CH; }); if (i < 0) return chapterList(m, cs);
      await openChapter(m, cs, i);
    } catch (e) { msg(e.message === "Failed to fetch" ? "Serverga ulanib bo'lmadi. Server uyg'onayotgan bo'lishi mumkin, 30 soniyadan keyin sahifani yangilang." : e.message); }
  }

  // ---- nusxa olishdan himoya (to'liq to'sib bo'lmaydi, lekin oddiy yo'llarni yopadi) ----
  ["contextmenu", "dragstart", "selectstart", "copy", "cut"].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target && /^(textarea|input)$/i.test(e.target.tagName)) return; e.preventDefault(); }); });
  document.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && /^[spuac]$/i.test(e.key) && !/^(textarea|input)$/i.test((e.target.tagName || ""))) e.preventDefault(); });
  (function () { // ilova taklifi (yopilsa, shu sessiyada qaytmaydi)
    if (sessionStorage.getItem("axdl")) return; var b = el("div", "dlb"), a = el("a", "", "📲 Ilovani yuklab oling: tezroq va reklamasiz"), x = el("button", "", "✕");
    a.href = C.site + "/Yuklab-Olish"; x.onclick = function () { sessionStorage.setItem("axdl", 1); b.remove(); }; b.appendChild(a); b.appendChild(x); document.body.insertBefore(b, document.body.firstChild);
  })();
  main();
})();

/* ---- auto o'qish ---- */
(function(){
const SP=[.25,.5,.75,1,1.25,1.5,1.75,2],BASE=60; /* 1X = sekundiga 60px */
let v=1,on=false,open=false,pos=0,last=0,hold=0,raf=0;
try{v=+localStorage.getItem("ax_as")||1}catch(e){}
const doc=()=>document.scrollingElement||document.documentElement;
function sc(){ /* hozir ochiq o'qish oynasi */
const p=document.getElementById("pgs");if(p)return p.classList.contains("hz")?null:document.getElementById("o");
const r=document.getElementById("reader");if(r)return r.style.display=="block"?doc():null;
return document.querySelector("#rd .pg")?doc():null}
const bar=document.createElement("div"),pill=document.createElement("button"),css="position:fixed;z-index:99999;left:50%;transform:translateX(-50%);bottom:calc(70px + env(safe-area-inset-bottom,0px));background:rgba(21,21,28,.94);color:#fff;border:1px solid #444;border-radius:24px;font:600 13px sans-serif;";
const B=(a,t,s)=>`<button data-s="${a}" style="border:0;border-radius:14px;padding:8px 10px;color:#fff;font:inherit;background:${s?"#ff3b3b":"#2b2b36"}">${t}</button>`;
function draw(){const ok=!!sc();bar.style.display=ok&&open?"flex":"none";pill.style.display=ok&&!open&&!document.getElementById("pgs")?"block":"none";
bar.innerHTML=B("t",on?"⏸ To'xtatish":"▶ Boshlash",1)+SP.map(x=>B(x,x+"X",x==v)).join("")+B("x","✕")}
function stop(){on=false;cancelAnimationFrame(raf);draw()}
function step(t){if(!on)return;const e=sc();if(!e)return stop();
const dt=Math.min(.1,(t-last)/1000||0);last=t;
if(hold||Math.abs(e.scrollTop-pos)>3)pos=e.scrollTop; /* qo'lda surilsa, o'sha joydan davom etadi */
if(!hold){pos+=BASE*v*dt;e.scrollTop=pos;if(e.scrollTop+e.clientHeight>=e.scrollHeight-2)return stop()}
raf=requestAnimationFrame(step)}
function start(){const e=sc();if(!e)return;cancelAnimationFrame(raf);e.style.scrollBehavior="auto";on=open=true;pos=e.scrollTop;last=performance.now();draw();raf=requestAnimationFrame(step)}
bar.style.cssText=css+"display:none;gap:5px;padding:7px;flex-wrap:wrap;justify-content:center;width:max-content;max-width:94vw";
pill.style.cssText=css+"display:none;padding:10px 16px";pill.textContent="⚙ Auto o'qish";
pill.onclick=()=>{open=true;draw()};
bar.onclick=ev=>{ev.stopPropagation();const b=ev.target.closest("[data-s]");if(!b)return;const a=b.dataset.s;
if(a=="t")on?stop():start();else if(a=="x"){open=false;stop()}else{v=+a;try{localStorage.setItem("ax_as",v)}catch(e){}draw()}};
addEventListener("touchstart",ev=>{if(!bar.contains(ev.target))hold=1},{passive:true});
["touchend","touchcancel"].forEach(n=>addEventListener(n,()=>hold=0,{passive:true}));
let was=false;setInterval(()=>{const ok=!!sc();if(!ok&&(on||open)){open=false;stop()}if(ok!=was){was=ok;draw()}},400);
document.body.append(bar,pill);
window.axAuto={start,open(){open=true;draw()}};
})();
