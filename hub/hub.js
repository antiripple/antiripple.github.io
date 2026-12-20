(function () {
  var SITE = "https://antiripple.github.io/";
  var SUBMIT = "https://github.com/antiripple/antiripple.github.io/issues/new";
  var apps = window.APPS || [], T = window.T, $ = function (id) { return document.getElementById(id); };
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
      var href = a.page ? SITE + a.page : a.repo;
      return '<a class="card" href="' + esc(href) + '">' +
        '<div class="cover"><img src="' + esc(src(a.cover)) + '" alt="" loading="lazy">' + badge + "</div>" +
        '<div class="body"><div class="name"><img class="ico" src="' + esc(src(a.icon)) + '" alt="" width="32" height="32">' +
        '<span><b>' + esc(a.name) + '</b><small>' + esc(t("by")) + " " + esc(dev(a)) + "</small></span></div>" +
        "<p>" + esc(line(a)) + "</p>" +
        '<span class="meta">' + esc(a.platforms) + (a.version ? " · v" + esc(a.version) : "") + "</span></div></a>";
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
    draw();
  }

  function openSubmit(e) { if (e) e.preventDefault(); $("submit").hidden = false; $("subGo").focus(); }
  function closeSubmit() { $("submit").hidden = true; }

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
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeSubmit(); $("langList").hidden = true; } });

  var saved = store("hubLang"), guess = (navigator.language || "en").slice(0, 2).toLowerCase();
  setLang(saved || (T[guess] ? guess : "en"));
})();
