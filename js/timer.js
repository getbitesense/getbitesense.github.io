(function () {
  var KEY = "bitesense-fast-start";
  var TOTAL = 10 * 3600 * 1000;
  var C = 2 * Math.PI * 52;
  var $ = function (id) { return document.getElementById(id); };
  var card = $("fast-timer"), btn = $("fast-btn"), cancel = $("fast-reset");
  if (!card || !btn) return;
  var clock = $("fast-clock"), ring = $("fast-ring"), state = $("fast-state"),
      left = $("fast-left"), meta1 = $("fast-start"), meta2 = $("fast-end"),
      note = $("fast-note"), noteT = $("fast-note-title"), noteX = $("fast-note-text"),
      live = $("fast-live");
  var tick = null;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmt(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
  }
  function getStart() {
    try { var v = parseInt(localStorage.getItem(KEY), 10); return isNaN(v) ? null : v; } catch (e) { return null; }
  }
  function setStart(v) {
    try { if (v === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(v)); } catch (e) {}
  }
  function hm(t) {
    var d = new Date(t), h = d.getHours(), m = d.getMinutes();
    var ap = h >= 12 ? "م" : "ص";
    h = h % 12; if (h === 0) h = 12;
    return h + ":" + pad(m) + " " + ap;
  }
  function render() {
    var start = getStart();
    if (start === null) {
      card.setAttribute("data-state", "idle");
      note.classList.remove("is-done");
      state.textContent = "الصيام المتقطع";
      clock.textContent = fmt(TOTAL);
      left.textContent = "متبقي";
      ring.setAttribute("stroke-dashoffset", "0");
      meta1.textContent = "المدة"; meta2.textContent = "10 ساعات";
      btn.textContent = "ابدأ الصيام"; cancel.hidden = true;
      noteT.textContent = "تنبيه";
      noteX.textContent = "الصفحة بتعلن «اكتمل الصيام» لما العشر ساعات تخلص.";
      stop(); return;
    }
    var elapsed = Date.now() - start;
    if (elapsed < 0) elapsed = 0;
    if (elapsed >= TOTAL) {
      var first = card.getAttribute("data-state") !== "done";
      card.setAttribute("data-state", "done");
      note.classList.add("is-done");
      state.textContent = "اكتمل الصيام";
      clock.textContent = "00:00:00";
      left.textContent = "تم";
      ring.setAttribute("stroke-dashoffset", String(C));
      meta1.textContent = "بدأ " + hm(start); meta2.textContent = "10 ساعات";
      btn.textContent = "ابدأ من جديد"; cancel.hidden = true;
      noteT.textContent = "اكتمل الصيام";
      noteX.textContent = "عدّت 10 ساعات. تقدر تبدأ صيام جديد.";
      if (first && live) live.textContent = "اكتمل الصيام";
      stop(); return;
    }
    card.setAttribute("data-state", "running");
    note.classList.remove("is-done");
    state.textContent = "الصيام شغال";
    clock.textContent = fmt(TOTAL - elapsed);
    left.textContent = "متبقي";
    ring.setAttribute("stroke-dashoffset", String(C * elapsed / TOTAL));
    meta1.textContent = "بدأ " + hm(start);
    meta2.textContent = "ينتهي " + hm(start + TOTAL);
    btn.textContent = "شغال..."; btn.disabled = true; cancel.hidden = false;
    noteT.textContent = "تنبيه";
    noteX.textContent = "الصفحة بتعلن «اكتمل الصيام» لما العشر ساعات تخلص.";
    if (!tick) tick = setInterval(render, 1000);
  }
  function stop() {
    if (tick) { clearInterval(tick); tick = null; }
    btn.disabled = false;
  }
  btn.addEventListener("click", function () {
    if (card.getAttribute("data-state") === "running") return;
    setStart(Date.now()); render();
  });
  cancel.addEventListener("click", function () { setStart(null); render(); });
  window.addEventListener("storage", function (e) { if (e.key === KEY) render(); });
  render();
})();
