(function () {
  var SITE = "https://antiripple.github.io/";
  var SUBMIT = "https://github.com/antiripple/antiripple.github.io/issues/new";
  var apps = window.APPS || [], T = window.T, $ = function (id) { return document.getElementById(id); };
  var ICON = {
    chrome: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#DB4437"/><path d="M12 12L21.3 8.2A10 10 0 0 1 12 22z" fill="#FFCD40"/><path d="M12 12L12 22A10 10 0 0 1 2.7 8.2z" fill="#0F9D58"/><path d="M12 12L2.7 8.2A10 10 0 0 1 21.3 8.2z" fill="#DB4437"/><circle cx="12" cy="12" r="4.6" fill="#fff"/><circle cx="12" cy="12" r="3.6" fill="#4285F4"/></svg>',
    firefox: '<svg viewBox="0 0 24 24"><defs><linearGradient id="ffg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFBD4F"/><stop offset=".5" stop-color="#FF4F5E"/><stop offset="1" stop-color="#9059FF"/></linearGradient></defs><circle cx="12" cy="12" r="10" fill="url(#ffg)"/><circle cx="12.6" cy="12.8" r="5.4" fill="#3A1D8F" opacity=".9"/><path d="M5 9c1.5-3.5 5-5 8-4.5-2 .5-3 2-3 3.5 2.5-1 5.5.5 6 3" fill="none" stroke="#FFD567" stroke-width="1.6" stroke-linecap="round"/></svg>',
    site: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/></svg>',
    releases: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M5 3l9 9-9 9z" fill="#00A0FF"/><path d="M5 3l12 7-3 2z" fill="#32A071"/><path d="M5 21l12-7-3-2z" fill="#EA4335"/><path d="M17 10l4 2-4 2-3-2z" fill="#FBBC04"/></svg>',
    fdroid: '<svg viewBox="0 0 24 24"><path d="M6 3l2 3M18 3l-2 3" stroke="#8AB000" stroke-width="1.8" stroke-linecap="round"/><rect x="3" y="5" width="18" height="6" rx="2" fill="#8AB000"/><rect x="3" y="12" width="18" height="9" rx="2" fill="#1976D2"/><circle cx="8" cy="8" r="1.1" fill="#fff"/><circle cx="16" cy="8" r="1.1" fill="#fff"/><circle cx="12" cy="16.5" r="2.6" fill="none" stroke="#fff" stroke-width="1.4"/></svg>',
    github: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>'
  };
  var state = { type: "all", group: "all", q: "", lang: "en" };

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function t(k) { return (T[state.lang] && T[state.lang][k]) || T.en[k] || k; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function flag(code) { return '<svg viewBox="0 0 32 32" width="20" height="20">' + window.FLAGS[code] + "</svg>"; }
  function line(a) { return (a.line && (a.line[state.lang] || a.line.en)) || ""; }
  function dev(a) { return a.dev || "skyDev"; }

  function matches(a) {
    if (state.type === "pro" && !a.pro) return false;
    if (state.type === "devs" && dev(a) === "skyDev") return false;
    if (state.type === "linux" && !/Linux/.test(a.platforms)) return false;
    if (["windows", "browser", "android"].indexOf(state.type) > -1 && a.type !== state.type) return false;
    if (state.group !== "all" && a.group !== state.group) return false;
    if (state.q) {
      var hay = (a.name + " " + line(a) + " " + (a.line ? a.line.en : "") + " " + t(a.group) + " " + a.group + " " + a.platforms + " " + a.type + " " + dev(a)).toLowerCase();
      return state.q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
    }
    return true;
  }

  function src(p) { return /^https?:|^icons\//.test(p) ? p : SITE + "assets/" + p; }

  function draw() {
    var groups = ["all"];
    apps.forEach(function (a) { if (groups.indexOf(a.group) < 0) groups.push(a.group); });
    $("chips").innerHTML = groups.map(function (g) {
      return '<button class="chip' + (g === state.group ? " on" : "") + '" data-group="' + g + '">' + esc(t(g === "all" ? "groupAll" : g)) + "</button>";
    }).join("");

    var list = apps.filter(matches);
    $("grid").innerHTML = list.map(function (a) {
      var badge = a.pro ? '<span class="badge pro">⭐ Pro</span>' : (a.tag === "new" ? '<span class="badge new">' + esc(t("newT")) + "</span>" : "");
      var href = esc(a.page ? SITE + a.page : a.site || a.repo) + (a.page ? "" : '" target="_blank" rel="noopener');   // other developers: open their own page
      var links = [["site", "Website", ICON.site], ["chrome", "Chrome", ICON.chrome], ["firefox", "Firefox", ICON.firefox], ["play", "Google Play", ICON.play], ["fdroid", "F-Droid", ICON.fdroid], ["releases", "Releases", ICON.releases], ["repo", "GitHub", ICON.github]]
        .filter(function (l) { return a[l[0]]; })
        .map(function (l) { return '<a class="get ' + l[0] + '" href="' + esc(a[l[0]]) + '" target="_blank" rel="noopener">' + l[2] + l[1] + "</a>"; }).join("");
      return '<article class="card">' +
        '<a class="cover" href="' + href + '"><img src="' + esc(src(a.cover)) + '" alt="" loading="lazy">' + badge + "</a>" +
        '<div class="body"><a class="name" href="' + href + '"><img class="ico" src="' + esc(src(a.icon)) + '" alt="" width="32" height="32">' +
        '<span><b>' + esc(a.name) + '</b><small>' + esc(t("by")) + " " + esc(dev(a)) + "</small></span></a>" +
        "<p>" + esc(line(a)) + "</p>" +
        '<span class="meta">' + esc(a.platforms) + (a.version ? " · v" + esc(a.version) : "") + "</span>" +
        (links ? '<div class="gets">' + links + "</div>" : "") + "</div></article>";
    }).join("");
    var empty = $("empty");
    empty.hidden = list.length > 0;
    empty.innerHTML = state.type === "devs" && !state.q
      ? esc(t("devsEmpty")) + ' <a href="#" class="link" data-open="1">' + esc(t("submit")) + " →</a>"
      : esc(t("none"));
    $("count").textContent = list.length + " " + t(list.length === 1 ? "app" : "apps");
    $("title").textContent = t(state.type);
  }

  function setLang(code) {
    state.lang = T[code] ? code : "en";
    store("hubLang", state.lang);
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    [].forEach.call(document.querySelectorAll("[data-t]"), function (el) { el.textContent = t(el.dataset.t); });
    $("q").placeholder = t("search");
    var name = window.LANGS.filter(function (l) { return l[0] === state.lang; })[0][1];
    $("langFlag").innerHTML = flag(state.lang); $("langName").textContent = name;
    $("langList").innerHTML = window.LANGS.map(function (l) {
      return '<button data-lang="' + l[0] + '"' + (l[0] === state.lang ? ' class="on"' : "") + ">" + flag(l[0]) + "<span>" + l[1] + "</span></button>";
    }).join("");
    $("subGo").href = SUBMIT + "?title=" + encodeURIComponent("App Hub: ") + "&body=" + encodeURIComponent(
      "App name:\nGitHub repo link:\nWhat it does (one line):\nPlatform (Windows / Browser / Android / Linux):\nScreenshot link:\nYour name or developer name:\n");
    $("getHow").textContent = t(howKey());
    draw();
  }

  function openSubmit(e) { if (e) e.preventDefault(); $("submit").hidden = false; $("subGo").focus(); }
  function closeSubmit() { $("submit").hidden = true; }

  // Phone: menu button opens and closes the side menu
  function sideMenu(open) {
    $("side").classList.toggle("open", open); $("shade").hidden = !open;
    $("menuBtn").setAttribute("aria-expanded", String(open));
  }
  $("menuBtn").addEventListener("click", function () { sideMenu(true); });
  $("shade").addEventListener("click", function () { sideMenu(false); });
  $("side").addEventListener("click", function (e) { if (e.target.closest("a, button[data-type]")) sideMenu(false); });

  $("menu").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-type]"); if (!b) return;
    state.type = b.dataset.type;
    [].forEach.call(this.querySelectorAll("button[data-type]"), function (x) { x.classList.toggle("on", x === b); });
    draw();
  });
  $("openSubmit").addEventListener("click", openSubmit);
  $("empty").addEventListener("click", function (e) { if (e.target.dataset.open) openSubmit(e); });
  $("subClose").addEventListener("click", closeSubmit);
  $("submit").addEventListener("click", function (e) { if (e.target === this) closeSubmit(); });
  $("chips").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    state.group = b.dataset.group; draw();
  });
  $("q").addEventListener("input", function () { state.q = this.value.trim().toLowerCase(); draw(); });
  $("langBtn").addEventListener("click", function (e) {
    e.stopPropagation();
    var list = $("langList"); list.hidden = !list.hidden; this.setAttribute("aria-expanded", String(!list.hidden));
  });
  $("langList").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    setLang(b.dataset.lang); this.hidden = true; $("langBtn").setAttribute("aria-expanded", "false");
  });
  document.addEventListener("click", function () { $("langList").hidden = true; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { sideMenu(false); closeSubmit(); $("get").hidden = $("back").hidden = true; $("langList").hidden = true; } });

  // Download App Hub: installs this page as an app. It always reads from this site, so it stays up to date.
  var installer = null;
  function howKey() {
    var u = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return "dlIos";
    if (/Windows/.test(u)) return "dlZip";
    return /Chrome\//.test(u) && !/OPR\//.test(u) ? "dlPc" : "dlOther";
  }
  // Android phones get the APK link, iPhones get the home screen steps, PCs see both links.
  if (/Android/.test(navigator.userAgent)) $("openGet").classList.add("off");
  if (howKey() === "dlIos") { $("getApk").classList.add("off"); $("getPcName").dataset.t = "dl"; }
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) $("openGet").hidden = true;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installer = e; });
  window.addEventListener("appinstalled", function () { $("openGet").hidden = true; $("get").hidden = true; });
  $("openGet").addEventListener("click", function (e) {
    if (howKey() === "dlZip") {          // Windows: the link downloads the zip, this box says what to do next
      $("get").hidden = false; $("getClose").focus(); return;
    }
    e.preventDefault();
    if (installer) { installer.prompt(); installer = null; return; }
    $("get").hidden = false; $("getClose").focus();
  });
  // In the App Hub window on a PC, links open inside that same window instead of a second browser window.
  var inApp = matchMedia("(display-mode: standalone)").matches && !/Android|iPhone|iPad/.test(navigator.userAgent);
  if (inApp) document.addEventListener("click", function (e) {
    var l = e.target.closest('a[target="_blank"]');
    if (!l || e.button || e.ctrlKey || e.shiftKey || e.metaKey) return;
    e.preventDefault();
    if (store("hubBackTip")) { location.href = l.href; return; }
    $("backGo").href = l.href; $("back").hidden = false; $("backGo").focus();   // first time only: how to come back
  });
  $("backGo").addEventListener("click", function () { store("hubBackTip", "1"); $("back").hidden = true; });
  $("back").addEventListener("click", function (e) { if (e.target === this) this.hidden = true; });
  $("getClose").addEventListener("click", function () { $("get").hidden = true; });
  $("get").addEventListener("click", function (e) { if (e.target === this) this.hidden = true; });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});

  // Newest version numbers, straight from each repo's latest GitHub release. Asked at most every 6 hours.
  function versions() {
    var saved = {}; try { saved = JSON.parse(store("hubVersions")) || {}; } catch (e) {}
    function use() { apps.forEach(function (a) { if (a.repo && saved.v && saved.v[a.repo]) a.version = saved.v[a.repo]; }); }
    if (saved.at && Date.now() - saved.at < 6 * 3600e3) { use(); return; }
    var got = {}, ok = 0;
    Promise.all(apps.map(function (a) {
      if (a.noVersion || !/^https:\/\/github\.com\//.test(a.repo || "")) return null;
      return fetch(a.repo.replace("https://github.com/", "https://api.github.com/repos/") + "/releases/latest")
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (r) { var m = r && /\d+(\.\d+)+/.exec(r.tag_name || ""); if (m) { got[a.repo] = m[0]; ok++; } })
        .catch(function () {});
    })).then(function () {
      if (!ok) return;
      saved = { at: Date.now(), v: got }; store("hubVersions", JSON.stringify(saved)); use(); draw();
    });
  }
  versions();

  var saved = store("hubLang"), guess = (navigator.language || "en").slice(0, 2).toLowerCase();
  setLang(saved || (T[guess] ? guess : "en"));
})();
