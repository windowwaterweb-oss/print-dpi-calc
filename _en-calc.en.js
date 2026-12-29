/* Print DPI Calculator — English edition (WindowWaterWeb). Shares /print-dpi-calc/calc.css */
(function () {
  "use strict";
  var MM_PER_IN = 25.4;
  var PRESETS = [
    { id: "us-card",   name: "US Business Card", sub: "3.5×2 in · bleed 0.125 · 300",  w: 88.9,   h: 50.8,  b: 3.175, s: 3.175, dpi: 300, unit: "in" },
    { id: "eu-card",   name: "EU / KR Card",     sub: "90×50 mm · bleed 2 · 300",      w: 90,     h: 50,    b: 2,     s: 3,     dpi: 300, unit: "mm" },
    { id: "us-letter", name: "US Letter",        sub: "8.5×11 in · bleed 0.125 · 300", w: 215.9,  h: 279.4, b: 3.175, s: 3.175, dpi: 300, unit: "in" },
    { id: "a4",        name: "A4",               sub: "210×297 mm · bleed 3 · 300",    w: 210,    h: 297,   b: 3,     s: 3,     dpi: 300, unit: "mm" },
    { id: "poster",    name: "Poster 18×24 in",  sub: "18×24 in · bleed 0.125 · 150",  w: 457.2,  h: 609.6, b: 3.175, s: 6.35,  dpi: 150, unit: "in" },
    { id: "banner",    name: "Vinyl Banner",     sub: "72×36 in · bleed 0.25 · 100",   w: 1828.8, h: 914.4, b: 6.35,  s: 25.4,  dpi: 100, unit: "in" },
    { id: "sticker",   name: "Sticker 2×2 in",   sub: "2×2 in · bleed 0.125 · 300",    w: 50.8,   h: 50.8,  b: 3.175, s: 3.175, dpi: 300, unit: "in" },
    { id: "a5",        name: "A5 Flyer",         sub: "148×210 mm · bleed 3 · 300",    w: 148,    h: 210,   b: 3,     s: 3,     dpi: 300, unit: "mm" }
  ];
  var DPI_CHIPS = [72, 100, 150, 200, 300];
  var INIT = window.__CALC_INIT_EN || {};
  var $ = function (id) { return document.getElementById(id); };
  var state = { preset: INIT.preset || "us-card", unit: INIT.unit === "mm" ? "mm" : "in", w: 88.9, h: 50.8, b: 3.175, s: 3.175, dpi: 300 };

  function n(v) { var x = parseFloat(v); return isFinite(x) ? x : NaN; }
  function jsRound(x) { return Math.floor(x + 0.5); }
  function px(mm, dpi) { return jsRound(mm / 25.4 * dpi); }
  function fmtInt(x) { return jsRound(x).toLocaleString("en-US"); }
  function trim(x) { return (Math.round(x * 1000) / 1000).toLocaleString("en-US", { maximumFractionDigits: 3 }); }
  function toUnit(mm, unit) { return unit === "in" ? mm / MM_PER_IN : mm; }
  function fromUnit(v, unit) { return unit === "in" ? v * MM_PER_IN : v; }
  function dimText(mm, unit) { return unit === "in" ? trim(mm / MM_PER_IN) + " in" : trim(mm) + " mm"; }
  function pairText(wmm, hmm, unit) {
    if (unit === "in") return trim(wmm / MM_PER_IN) + " × " + trim(hmm / MM_PER_IN) + " in · " + trim(wmm) + " × " + trim(hmm) + " mm";
    return trim(wmm) + " × " + trim(hmm) + " mm · " + trim(wmm / MM_PER_IN) + " × " + trim(hmm / MM_PER_IN) + " in";
  }
  function gcd(a, b) { a = Math.abs(jsRound(a)); b = Math.abs(jsRound(b)); while (b) { var t = b; b = a % b; a = t; } return a || 1; }

  function recommendedDpi(w, h) {
    var m = Math.max(w, h);
    if (m <= 450) return 300;
    if (m <= 800) return 200;
    if (m <= 1200) return 150;
    if (m <= 2500) return 100;
    return 72;
  }

  /* ── presets ── */
  function buildPresets() {
    var box = $("presets");
    box.innerHTML = "";
    PRESETS.forEach(function (p) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset";
      btn.dataset.id = p.id;
      btn.innerHTML = '<span class="pn">' + p.name + '</span><span class="ps">' + p.sub + '</span>';
      btn.addEventListener("click", function () { applyPreset(p.id); });
      box.appendChild(btn);
    });
    var c = document.createElement("button");
    c.type = "button"; c.className = "preset"; c.dataset.id = "custom";
    c.innerHTML = '<span class="pn">Custom</span><span class="ps">Enter your own size</span>';
    c.addEventListener("click", function () {
      state.preset = "custom"; markPreset(); update();
      $("inW").focus();
    });
    box.appendChild(c);
  }
  function markPreset() {
    var els = document.querySelectorAll(".preset");
    for (var i = 0; i < els.length; i++) els[i].classList.toggle("active", els[i].dataset.id === state.preset);
  }
  function applyPreset(id) {
    var p = null;
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) p = PRESETS[i];
    if (!p) return;
    state.preset = id;
    state.w = p.w; state.h = p.h; state.b = p.b; state.s = p.s; state.dpi = p.dpi;
    if (p.unit) state.unit = p.unit;
    syncUnitUI(); renderInputs(); markPreset(); update();
  }

  /* ── DPI chips ── */
  function buildChips() {
    var box = $("dpiChips");
    DPI_CHIPS.forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.dataset.dpi = d; b.textContent = d + " DPI";
      b.addEventListener("click", function () {
        state.dpi = d; state.preset = "custom";
        renderInputs(); markPreset(); update();
      });
      box.appendChild(b);
    });
  }

  /* ── units / inputs ── */
  function inputVal(mm) { return String(Math.round(toUnit(mm, state.unit) * 1000) / 1000); }
  function renderInputs() {
    $("inW").value = inputVal(state.w);
    $("inH").value = inputVal(state.h);
    $("inB").value = inputVal(state.b);
    $("inS").value = inputVal(state.s);
    $("inD").value = state.dpi;
  }
  function syncUnitUI() {
    var ub = document.querySelectorAll("[data-unit]");
    for (var i = 0; i < ub.length; i++) ub[i].classList.toggle("active", ub[i].getAttribute("data-unit") === state.unit);
    var uels = document.querySelectorAll(".u");
    for (var j = 0; j < uels.length; j++) uels[j].textContent = state.unit;
    $("unitNote").textContent = state.unit === "in" ? "Units: inches · editing any value switches to Custom" : "Units: millimetres · editing any value switches to Custom";
  }
  function setUnit(u) {
    if (u !== "in" && u !== "mm") return;
    if (state.unit === u) return;
    state.unit = u;
    syncUnitUI(); renderInputs(); update();
  }
  function readInputs() {
    var u = state.unit;
    var W = fromUnit(n($("inW").value), u), H = fromUnit(n($("inH").value), u);
    var b = fromUnit(n($("inB").value), u), s = fromUnit(n($("inS").value), u), dpi = n($("inD").value);
    if (!(W > 0)) W = NaN;
    if (!(H > 0)) H = NaN;
    if (!(b >= 0)) b = 0;
    if (!(s >= 0)) s = 0;
    if (!(dpi >= 1)) dpi = 300;
    return { w: W, h: H, b: b, s: s, dpi: dpi };
  }
  function onEdit() {
    var r = readInputs();
    state.w = r.w; state.h = r.h; state.b = r.b; state.s = r.s; state.dpi = r.dpi;
    state.preset = "custom";
    markPreset(); update();
  }

  /* ── SVG preview ── */
  function drawPreview(s) {
    var svg = $("preview");
    var W = s.w, H = s.h, b = s.b, safe = s.s, dpi = s.dpi, u = state.unit;
    var ww = W + 2 * b, wh = H + 2 * b;
    var sw = W - 2 * safe, sh = H - 2 * safe;
    var pad = Math.max(ww, wh) * 0.11;
    svg.setAttribute("viewBox", (-pad) + " " + (-pad) + " " + (ww + 2 * pad) + " " + (wh + 2 * pad));
    var lw = Math.max(ww, wh) * 0.0035;
    var fsTop = pad * 0.34;
    var fsIn = Math.max(ww, wh) * 0.024;
    var cx = ww / 2;
    var safeValid = sw > 0 && sh > 0;
    var FONT = "Arial, Helvetica, sans-serif";
    var parts = [];
    parts.push('<rect x="0" y="0" width="' + ww + '" height="' + wh + '" fill="#e6effd" stroke="#7ea2dd" stroke-width="' + lw + '"/>');
    parts.push('<rect x="' + b + '" y="' + b + '" width="' + W + '" height="' + H + '" fill="#ffffff" stroke="#d63a2f" stroke-width="' + lw + '" stroke-dasharray="' + (lw * 5) + ' ' + (lw * 3) + '"/>');
    if (safeValid) {
      parts.push('<rect x="' + (b + safe) + '" y="' + (b + safe) + '" width="' + sw + '" height="' + sh + '" fill="none" stroke="#0a9a63" stroke-width="' + lw + '" stroke-dasharray="' + (lw * 2.2) + ' ' + (lw * 2.2) + '"/>');
      parts.push('<text x="' + (b + safe + fsIn * 0.45) + '" y="' + (b + safe + fsIn * 1.25) + '" font-size="' + fsIn + '" font-weight="700" fill="#0a9a63" font-family="' + FONT + '">Safe area ' + trim(toUnit(sw, u)) + ' × ' + trim(toUnit(sh, u)) + ' ' + u + '</text>');
    }
    if (b > 0) {
      var blFs = Math.min(fsIn * 0.95, b * 1.0);
      if (blFs > lw * 3) {
        parts.push('<text x="' + (b + 1.2 * fsIn * 0.4) + '" y="' + (b * 0.5 + blFs * 0.36) + '" font-size="' + blFs + '" font-weight="800" fill="#2f6fd0" font-family="' + FONT + '">Bleed ' + trim(toUnit(b, u)) + ' ' + u + '</text>');
      }
    }
    parts.push('<text x="' + cx + '" y="' + (-pad * 0.30) + '" text-anchor="middle" font-size="' + fsTop + '" font-weight="800" fill="#10264d" font-family="' + FONT + '">Finished ' + trim(toUnit(W, u)) + ' × ' + trim(toUnit(H, u)) + ' ' + u + '</text>');
    parts.push('<text x="' + cx + '" y="' + (wh + pad * 0.62) + '" text-anchor="middle" font-size="' + (fsTop * 0.72) + '" font-weight="700" fill="#2f6fd0" font-family="' + FONT + '">Work ' + trim(toUnit(ww, u)) + ' × ' + trim(toUnit(wh, u)) + ' ' + u + ' (incl. bleed ' + trim(toUnit(b, u)) + ' ' + u + ') · ' + dpi + ' DPI</text>');
    svg.innerHTML = parts.join("");
    svg.setAttribute("aria-label", "Finished " + trim(toUnit(W, u)) + " × " + trim(toUnit(H, u)) + " " + u + ", bleed " + trim(toUnit(b, u)) + " " + u + ", safe margin " + trim(toUnit(safe, u)) + " " + u + " preview");
  }

  /* ── warnings ── */
  function warnings(s, recDpi) {
    var out = [];
    var W = s.w, H = s.h, b = s.b, safe = s.s, dpi = s.dpi, u = state.unit;
    var maxDim = Math.max(W, H), minDim = Math.min(W, H);
    var ww = W + 2 * b, wh = H + 2 * b;
    var wpxW = px(ww, dpi), wpxH = px(wh, dpi);

    if (!(safe * 2 < minDim)) out.push(["red", "Safe margin (" + dimText(safe, u) + ") is at least half of the finished " + dimText(minDim, u) + ". The safe area would disappear — reduce the safe margin."]);
    if (b === 0 && maxDim <= 1200) out.push(["amber", "Bleed is 0 — a 1–2 mm cutting shift can leave a white edge. Cards, flyers and posters usually add 3 mm (0.125 in) on each side."]);
    if (safe === 0) out.push(["amber", "Safe margin is 0 — keep text and logos 3–6 mm (0.125–0.25 in) inside the trim line."]);
    if (dpi < recDpi) out.push(["amber", "Recommended resolution for this size is " + recDpi + " DPI. At " + dpi + " DPI the print may look soft."]);
    if (maxDim > 800 && dpi >= recDpi * 1.6) out.push(["info", "Large-format prints are fine at " + recDpi + " DPI — lowering the resolution makes the file much lighter."]);
    if (maxDim >= 1000) out.push(["info", "Large-format print: 72–150 DPI at final size is typical. If the file is heavy, work at 1:10 scale (" + dimText(W / 10, u) + " × " + dimText(H / 10, u) + " @ " + (dpi * 10) + " DPI) and tell your printer."]);
    if (Math.max(wpxW, wpxH) >= 30000) out.push(["amber", "One side is " + fmtInt(Math.max(wpxW, wpxH)) + " px — over 30,000 px. Some editing apps may refuse to open it; consider 1:10 scale."]);
    if (out.length === 0) out.push(["ok", "Looks good to send. Just set CMYK, outline fonts and embed images."]);
    return out;
  }

  /* ── print-shop memo ── */
  function memoText(s, presetName) {
    var W = s.w, H = s.h, b = s.b, safe = s.s, dpi = s.dpi, u = state.unit;
    var ww = W + 2 * b, wh = H + 2 * b, sw = W - 2 * safe, sh = H - 2 * safe;
    var lines = [
      "[Print-Shop Order Memo]",
      "Item: " + (presetName || "Custom") + " — " + pairText(W, H, u),
      "Finished size: " + pairText(W, H, u),
      "Bleed: " + dimText(b, u) + " each side → work size " + pairText(ww, wh, u),
      "Resolution: " + dpi + " DPI",
      "· Finished px: " + fmtInt(px(W, dpi)) + " × " + fmtInt(px(H, dpi)) + " px",
      "· Work px (incl. bleed): " + fmtInt(px(ww, dpi)) + " × " + fmtInt(px(wh, dpi)) + " px",
      "Safe margin: " + dimText(safe, u) + " inside trim each side → safe area " + pairText(sw, sh, u) + " (" + fmtInt(px(sw, dpi)) + " × " + fmtInt(px(sh, dpi)) + " px)",
      "Color mode: CMYK (100% K black text, outlined fonts, embedded images)",
      "File: PDF with trim and bleed marks"
    ];
    return lines.join("\n");
  }
  function presetName() {
    if (state.preset === "custom") return "Custom";
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === state.preset) return PRESETS[i].name;
    return "Custom";
  }

  var lastMemo = "";
  var cvtSrc = "mm";
  function update() {
    var s = { w: state.w, h: state.h, b: state.b, s: state.s, dpi: state.dpi };
    var u = state.unit;
    var els = document.querySelectorAll(".chip");
    for (var i = 0; i < els.length; i++) els[i].classList.toggle("active", Number(els[i].dataset.dpi) === Math.round(s.dpi));
    $("cvtDpi").textContent = Math.round(s.dpi);
    if ($("cvtMm").value !== "" || $("cvtPx").value !== "") { if (cvtSrc === "px") cvtFromPx(); else cvtFromMm(); }

    var valid = isFinite(s.w) && isFinite(s.h);
    if (!valid) {
      $("oFinished").textContent = "—"; $("oFinishedMm").textContent = "Enter width and height (greater than 0)";
      $("oWork").textContent = "—"; $("oWorkMm").textContent = "—";
      $("oSafe").textContent = "—"; $("oSafeMm").textContent = "—";
      $("oRatio").textContent = "—";
      $("warns").innerHTML = '<div class="warn w-red">Enter a width and a height greater than 0.</div>';
      $("memoPreview").textContent = "";
      lastMemo = "";
      return;
    }
    var W = s.w, H = s.h, b = s.b, safe = s.s, dpi = s.dpi;
    var ww = W + 2 * b, wh = H + 2 * b;
    var sw = W - 2 * safe, sh = H - 2 * safe;
    var safeValid = sw > 0 && sh > 0;
    var rec = state.preset === "custom" ? recommendedDpi(W, H) : (function () { for (var k = 0; k < PRESETS.length; k++) if (PRESETS[k].id === state.preset) return PRESETS[k].dpi; return recommendedDpi(W, H); })();

    $("oFinished").textContent = fmtInt(px(W, dpi)) + " × " + fmtInt(px(H, dpi)) + " px";
    $("oFinishedMm").textContent = pairText(W, H, u);
    $("oWork").textContent = fmtInt(px(ww, dpi)) + " × " + fmtInt(px(wh, dpi)) + " px";
    $("oWorkMm").textContent = pairText(ww, wh, u) + " (bleed " + dimText(b, u) + ")";
    if (safeValid) {
      $("oSafe").textContent = fmtInt(px(sw, dpi)) + " × " + fmtInt(px(sh, dpi)) + " px";
      $("oSafeMm").textContent = pairText(sw, sh, u) + " (margin " + dimText(safe, u) + ")";
    } else {
      $("oSafe").textContent = "None";
      $("oSafeMm").textContent = "Safe margin is at least half the finished size";
    }
    var g = gcd(W * 100, H * 100);
    var rw = jsRound(W * 100 / g), rh = jsRound(H * 100 / g);
    var aspect = H / W;
    $("oRatio").textContent = rw + " : " + rh;
    $("oRatioNote").textContent = "width : height = 1 : " + aspect.toFixed(2) + (Math.abs(aspect - 1) < 0.005 ? " (square)" : "");

    drawPreview(s);
    var ws = warnings(s, rec);
    var html = "";
    for (var k = 0; k < ws.length; k++) html += '<div class="warn w-' + ws[k][0] + '">' + ws[k][1] + "</div>";
    $("warns").innerHTML = html;

    lastMemo = memoText(s, presetName());
    $("memoPreview").textContent = lastMemo;
    window.__lastMemo = lastMemo;
    window.__calcState = { w: W, h: H, b: b, s: safe, dpi: dpi, preset: state.preset, unit: u };
  }

  /* ── copy / toast ── */
  var toastTimer = null;
  function toast(msg, isErr) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.toggle("err", !!isErr);
    t.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2400);
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copyText(text, done, fail) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { if (fallbackCopy(text)) done(); else fail(); });
    } else if (fallbackCopy(text)) done(); else fail();
  }
  function doCopy() {
    if (!lastMemo) { toast("Enter a width and height first.", true); return; }
    copyText(lastMemo, function () { toast("Copied ✓ Print-shop memo is on your clipboard"); }, function () { toast("Copy failed — select the text in 'Memo preview' and copy it manually.", true); });
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    var btn = (t && t.closest) ? t.closest("[data-copy-target]") : null;
    if (!btn) return;
    var el = $(btn.getAttribute("data-copy-target"));
    if (!el) return;
    copyText(el.textContent.trim(), function () { toast("Embed code copied ✓"); }, function () { toast("Copy failed — select the code and copy it manually.", true); });
  });

  /* ── mm ↔ px converter ── */
  function cvtFromMm() {
    cvtSrc = "mm";
    var mm = n($("cvtMm").value); if (!isFinite(mm)) { $("cvtPx").value = ""; return; }
    var dpi = Math.round(state.dpi) || 300;
    $("cvtPx").value = jsRound(mm / 25.4 * dpi);
    $("cvtHint").textContent = "px = mm ÷ 25.4 × DPI · " + trim(mm) + " mm @ " + dpi + " DPI = " + fmtInt(mm / 25.4 * dpi) + " px · 1 mm = " + (dpi / 25.4).toFixed(2) + " px";
  }
  function cvtFromPx() {
    cvtSrc = "px";
    var p = n($("cvtPx").value); if (!isFinite(p)) { $("cvtMm").value = ""; return; }
    var dpi = Math.round(state.dpi) || 300;
    $("cvtMm").value = Math.round(p * 25.4 / dpi * 100) / 100;
    $("cvtHint").textContent = "mm = px × 25.4 ÷ DPI · " + fmtInt(p) + " px @ " + dpi + " DPI = " + (p * 25.4 / dpi).toFixed(2) + " mm · 1 mm = " + (dpi / 25.4).toFixed(2) + " px";
  }

  /* ── init ── */
  function init() {
    if (/[?&]embed=1/.test(location.search)) document.body.classList.add("embed");
    buildPresets(); buildChips();
    ["inW", "inH", "inB", "inS", "inD"].forEach(function (id) { $(id).addEventListener("input", onEdit); });
    var ub = document.querySelectorAll("[data-unit]");
    for (var i = 0; i < ub.length; i++) ub[i].addEventListener("click", function () { setUnit(this.getAttribute("data-unit")); });
    $("copyBtn").addEventListener("click", doCopy);
    $("cvtMm").addEventListener("input", cvtFromMm);
    $("cvtPx").addEventListener("input", cvtFromPx);

    var found = null;
    for (var k = 0; k < PRESETS.length; k++) if (PRESETS[k].id === state.preset) found = PRESETS[k];
    if (!found) { state.preset = "us-card"; found = PRESETS[0]; }
    state.w = found.w; state.h = found.h; state.b = found.b; state.s = found.s; state.dpi = found.dpi;
    syncUnitUI(); renderInputs(); markPreset();
    $("cvtMm").value = Math.round(state.w * 100) / 100; cvtFromMm();
    update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
