/* Recipe Box site: language menu + translations */
(function () {
  "use strict";
  var L = window.I18N || {}, ORDER = ["en", "pl", "it", "fr", "de", "es", "ja", "ko", "zh", "ar"];
  var KEY = "rbsite-lang", page = document.body.dataset.page;
  var main = document.getElementById("main"), box = document.querySelector(".lang");
  var btn = box.querySelector(".lang-btn"), menu = box.querySelector(".lang-menu");
  var items = Array.prototype.slice.call(menu.querySelectorAll("li"));
  var cur = "en";

  function pick() {
    var q = new URLSearchParams(location.search).get("lang");
    if (L[q]) return q;
    try { var s = localStorage.getItem(KEY); if (L[s]) return s; } catch (e) {}
    var list = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) { var k = String(list[i]).toLowerCase().slice(0, 2); if (L[k]) return k; }
    return "en";
  }

  /* Links to the other pages keep the chosen language. */
  function links(lang) {
    var as = document.querySelectorAll('a[href]');
    for (var i = 0; i < as.length; i++) {
      var a = as[i], h = a.getAttribute("href").split("?")[0];
      if (h === "./" || /^[a-z]+\.html$/.test(h)) a.setAttribute("href", lang === "en" ? h : h + "?lang=" + lang);
    }
  }

  /* Floating food only moves while the hero is on screen. */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle("vis", e.isIntersecting); });
  }) : null;
  function watch() { var h = document.querySelector(".hero-art"); if (h && io) { io.disconnect(); io.observe(h); } }

  function apply(lang, user) {
    var d = L[lang]; if (!d) return;
    var changed = lang !== cur;
    cur = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = d.titles[page];
    var ui = document.querySelectorAll("[data-ui]");
    for (var i = 0; i < ui.length; i++) { var t = d.ui[ui[i].getAttribute("data-ui")]; if (t) ui[i].textContent = t; }
    btn.querySelector(".lang-name").textContent = d.name;
    btn.setAttribute("aria-label", d.ui.lang); menu.setAttribute("aria-label", d.ui.lang);
    items.forEach(function (li) { li.setAttribute("aria-selected", String(li.dataset.l === lang)); });
    if (changed) {
      if (user) {
        main.classList.add("swap");
        setTimeout(function () { main.innerHTML = d.pages[page]; main.classList.remove("swap"); links(lang); watch(); }, 150);
      } else { main.innerHTML = d.pages[page]; }
    }
    links(lang); watch();
    if (user) {
      try { localStorage.setItem(KEY, lang); } catch (e) {}
      try { var u = new URL(location.href); if (lang === "en") u.searchParams.delete("lang"); else u.searchParams.set("lang", lang); history.replaceState(null, "", u); } catch (e) {}
    }
  }

  /* custom menu: open, close, keyboard */
  function open() { box.classList.add("open"); btn.setAttribute("aria-expanded", "true"); var s = menu.querySelector('[aria-selected="true"]') || items[0]; setTimeout(function () { s.focus(); }, 30); }
  function close(f) { box.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); if (f) btn.focus(); }
  btn.addEventListener("click", function (e) { e.stopPropagation(); box.classList.contains("open") ? close() : open(); });
  menu.addEventListener("click", function (e) { var li = e.target.closest("li"); if (!li) return; close(true); apply(li.dataset.l, true); });
  menu.addEventListener("keydown", function (e) {
    var i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); items[Math.min(items.length - 1, i + 1)].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); items[Math.max(0, i - 1)].focus(); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i >= 0) { close(true); apply(items[i].dataset.l, true); } }
    else if (e.key === "Escape" || e.key === "Tab") { close(e.key === "Escape"); }
  });
  btn.addEventListener("keydown", function (e) { if (e.key === "ArrowDown") { e.preventDefault(); open(); } });
  document.addEventListener("click", function (e) { if (!box.contains(e.target)) close(); });

  apply(pick(), false);
})();
