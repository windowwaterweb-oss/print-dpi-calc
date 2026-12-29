/* 인쇄 DPI·재단선 계산기 공용 스크립트 — window.__CALC_INIT 로 프리셋/규격을 지정합니다 */
(function () {
  "use strict";
  var PRESETS = [
    { id: "card",    name: "명함",         sub: "90×50 · 도련 2 · 300",     w: 90,   h: 50,   b: 2,  s: 3,   dpi: 300 },
    { id: "a4",      name: "전단지 A4",    sub: "210×297 · 도련 3 · 300",   w: 210,  h: 297,  b: 3,  s: 3,   dpi: 300 },
    { id: "a3",      name: "포스터 A3",    sub: "297×420 · 도련 3 · 300",   w: 297,  h: 420,  b: 3,  s: 5,   dpi: 300 },
    { id: "a2",      name: "포스터 A2",    sub: "420×594 · 도련 3 · 200",   w: 420,  h: 594,  b: 3,  s: 5,   dpi: 200 },
    { id: "xbanner", name: "X배너",        sub: "600×1800 · 도련 5 · 150",  w: 600,  h: 1800, b: 5,  s: 50,  dpi: 150 },
    { id: "banner",  name: "대형 현수막",  sub: "5000×900 · 도련 0 · 72",   w: 5000, h: 900,  b: 0,  s: 100, dpi: 72  },
    { id: "book",    name: "단행본 A5",    sub: "148×210 · 도련 3 · 300",   w: 148,  h: 210,  b: 3,  s: 5,   dpi: 300 },
    { id: "sticker", name: "정사각 스티커", sub: "50×50 · 도련 2 · 300",     w: 50,   h: 50,   b: 2,  s: 2,   dpi: 300 }
  ];
  var DPI_CHIPS = [72, 100, 150, 200, 300];
  var $ = function (id) { return document.getElementById(id); };
  var state = { preset: "card" };

  var CALC_INIT = window.__CALC_INIT || {};
  var CALC_HTML = "      <h2><span class=\"num\">1</span> 인쇄 규격 계산기</h2>\n      <p class=\"lead\">@@LEAD@@</p>\n        @@VARIANTS@@\n\n      <div class=\"step\">\n        <div class=\"step-title\"><b>품목 프리셋</b><span>8가지 · 클릭하면 사이즈·도련·DPI가 채워집니다</span></div>\n        <div class=\"presets\" id=\"presets\" role=\"group\" aria-label=\"인쇄 품목 프리셋\"></div>\n      </div>\n\n      <div class=\"step\">\n        <div class=\"step-title\"><b>사이즈 · 도련 · 해상도</b><span>단위 mm · 직접 입력하면 프리셋이 '직접 입력'으로 바뀝니다</span></div>\n        <div class=\"inputs\">\n          <div class=\"field\"><label class=\"f\" for=\"inW\"><span>완성 가로</span>W (mm)</label><input id=\"inW\" type=\"number\" inputmode=\"decimal\" min=\"1\" step=\"0.1\" aria-label=\"완성 가로 mm\"></div>\n          <div class=\"field\"><label class=\"f\" for=\"inH\"><span>완성 세로</span>H (mm)</label><input id=\"inH\" type=\"number\" inputmode=\"decimal\" min=\"1\" step=\"0.1\" aria-label=\"완성 세로 mm\"></div>\n          <div class=\"field\"><label class=\"f\" for=\"inB\"><span>재단 여유</span>도련 (mm)</label><input id=\"inB\" type=\"number\" inputmode=\"decimal\" min=\"0\" step=\"0.5\" aria-label=\"도련 mm\"></div>\n          <div class=\"field\"><label class=\"f\" for=\"inS\"><span>글자·로고 안쪽</span>안전 여백 (mm)</label><input id=\"inS\" type=\"number\" inputmode=\"decimal\" min=\"0\" step=\"0.5\" aria-label=\"안전 여백 mm\"></div>\n          <div class=\"field f-dpi\"><label class=\"f\" for=\"inD\"><span>해상도</span>DPI</label><input id=\"inD\" type=\"number\" inputmode=\"numeric\" min=\"30\" max=\"2400\" step=\"1\" aria-label=\"해상도 DPI\"></div>\n        </div>\n        <div class=\"chips\" id=\"dpiChips\" aria-label=\"DPI 빠른 선택\"></div>\n      </div>\n\n      <div class=\"stage\">\n        <div class=\"preview\">\n          <svg id=\"preview\" role=\"img\" aria-label=\"재단선·도련·안전선 미리보기\" xmlns=\"http://www.w3.org/2000/svg\"></svg>\n          <div class=\"legend\">\n            <span class=\"lg\"><span class=\"sw blue\"></span>도련(작업선 바깥)</span>\n            <span class=\"lg\"><span class=\"sw red dash\"></span>재단선(완성 크기)</span>\n            <span class=\"lg\"><span class=\"sw green dash\"></span>안전선</span>\n          </div>\n        </div>\n        <div class=\"result\" id=\"result\" aria-live=\"polite\">\n          <div class=\"rrow\">\n            <div class=\"rlab\">완성 크기<small>실제로 잘려 나오는 크기</small></div>\n            <div class=\"rval\"><b id=\"oFinished\">—</b><span id=\"oFinishedMm\">—</span></div>\n          </div>\n          <div class=\"rrow\">\n            <div class=\"rlab\">작업 캔버스<small>도련 포함 · 이 크기로 파일을 만드세요</small></div>\n            <div class=\"rval\"><b class=\"big\" id=\"oWork\">—</b><span id=\"oWorkMm\">—</span></div>\n          </div>\n          <div class=\"rrow\">\n            <div class=\"rlab\">안전 영역<small>글자·로고는 이 안쪽에</small></div>\n            <div class=\"rval\"><b id=\"oSafe\">—</b><span id=\"oSafeMm\">—</span></div>\n          </div>\n          <div class=\"rrow\">\n            <div class=\"rlab\">파일 비율</div>\n            <div class=\"rval\"><b id=\"oRatio\">—</b><span id=\"oRatioNote\">가로 : 세로</span></div>\n          </div>\n          <div class=\"color-note\" id=\"oColor\">색상 모드 <b>CMYK</b> · 검정 글자는 K 100% · 폰트 아웃라인 · 이미지 임베드</div>\n        </div>\n      </div>\n\n      <div class=\"warns\" id=\"warns\" aria-live=\"polite\"></div>\n\n      <div class=\"copybar\">\n        <button class=\"copybtn\" id=\"copyBtn\" type=\"button\">📋 인쇄소 주문 메모 복사</button>\n        <details class=\"memo\">\n          <summary>주문 메모 미리보기</summary>\n          <pre id=\"memoPreview\"></pre>\n        </details>\n      </div>\n      <div id=\"toast\" role=\"status\" aria-live=\"assertive\"></div>\n    ";
  var CONVERT_HTML = "      <h2><span class=\"num\">2</span> mm ↔ px 변환기</h2>\n      <p class=\"lead\">위에서 고른 DPI(<b id=\"cvtDpi\">300</b> DPI) 기준으로 양방향 변환합니다. 한쪽에만 넣으면 반대쪽이 바로 바뀝니다.</p>\n      <div class=\"cvt\">\n        <div>\n          <label class=\"f\" for=\"cvtMm\"><span>밀리미터</span>mm</label>\n          <input id=\"cvtMm\" type=\"number\" inputmode=\"decimal\" min=\"0\" step=\"0.1\" aria-label=\"mm 입력\">\n        </div>\n        <div class=\"arrow\">⇄</div>\n        <div>\n          <label class=\"f\" for=\"cvtPx\"><span>픽셀</span>px</label>\n          <input id=\"cvtPx\" type=\"number\" inputmode=\"numeric\" min=\"0\" step=\"1\" aria-label=\"px 입력\">\n        </div>\n      </div>\n      <p class=\"hint\" id=\"cvtHint\">px = mm ÷ 25.4 × DPI · 예: A4 210mm @ 300 DPI = 2,480px · 1mm = 11.81px</p>\n    ";

  function n(v) { var x = parseFloat(v); return isFinite(x) ? x : NaN; }
  function fmt(x) { return Math.round(x).toLocaleString("ko-KR"); }
  function trim(x) { return (Math.round(x * 100) / 100).toLocaleString("ko-KR"); }
  function px(mm, dpi) { return Math.round(mm / 25.4 * dpi); }
  function gcd(a, b) { a = Math.round(a); b = Math.round(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function recommendedDpi(w, h) {
    var m = Math.max(w, h);
    if (m <= 450) return 300;
    if (m <= 800) return 200;
    if (m <= 1200) return 150;
    if (m <= 2500) return 100;
    return 72;
  }

  function readState() {
    var W = n($("inW").value), H = n($("inH").value), b = n($("inB").value), s = n($("inS").value), dpi = n($("inD").value);
    if (!(W > 0)) W = NaN; if (!(H > 0)) H = NaN;
    if (!(b >= 0)) b = 0; if (!(s >= 0)) s = 0; if (!(dpi >= 1)) dpi = 300;
    return { W: W, H: H, b: b, s: s, dpi: dpi };
  }

  /* ── 프리셋 버튼 ── */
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
    c.innerHTML = '<span class="pn">직접 입력</span><span class="ps">내 사이즈로 계산</span>';
    c.addEventListener("click", function () {
      state.preset = "custom"; markPreset(); update();
      $("inW").focus();
    });
    box.appendChild(c);
  }
  function markPreset() {
    var els = document.querySelectorAll(".preset");
    for (var i = 0; i < els.length; i++) {
      els[i].classList.toggle("active", els[i].dataset.id === state.preset);
    }
  }
  function applyPreset(id) {
    var p = null;
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) p = PRESETS[i];
    if (!p) return;
    state.preset = id;
    $("inW").value = p.w; $("inH").value = p.h; $("inB").value = p.b; $("inS").value = p.s; $("inD").value = p.dpi;
    markPreset(); update();
  }

  /* ── DPI 칩 ── */
  function buildChips() {
    var box = $("dpiChips");
    DPI_CHIPS.forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.dataset.dpi = d; b.textContent = d + " DPI";
      b.addEventListener("click", function () {
        $("inD").value = d; state.preset = "custom"; markPreset(); update();
      });
      box.appendChild(b);
    });
  }

  /* ── 미리보기 SVG ── */
  function drawPreview(s) {
    var svg = $("preview");
    var W = s.W, H = s.H, b = s.b, safe = s.s, dpi = s.dpi;
    var ww = W + 2 * b, wh = H + 2 * b;
    var sw = W - 2 * safe, sh = H - 2 * safe;
    var pad = Math.max(ww, wh) * 0.11;
    svg.setAttribute("viewBox", (-pad) + " " + (-pad) + " " + (ww + 2 * pad) + " " + (wh + 2 * pad));
    var lw = Math.max(ww, wh) * 0.0035;
    var fsTop = pad * 0.34;
    var fsIn = Math.max(ww, wh) * 0.024;
    var cx = ww / 2;
    var safeValid = sw > 0 && sh > 0;
    var parts = [];
    parts.push('<rect x="0" y="0" width="' + ww + '" height="' + wh + '" fill="#e6effd" stroke="#7ea2dd" stroke-width="' + lw + '"/>');
    parts.push('<rect x="' + b + '" y="' + b + '" width="' + W + '" height="' + H + '" fill="#ffffff" stroke="#d63a2f" stroke-width="' + lw + '" stroke-dasharray="' + (lw * 5) + ' ' + (lw * 3) + '"/>');
    if (safeValid) {
      parts.push('<rect x="' + (b + safe) + '" y="' + (b + safe) + '" width="' + sw + '" height="' + sh + '" fill="none" stroke="#0a9a63" stroke-width="' + lw + '" stroke-dasharray="' + (lw * 2.2) + ' ' + (lw * 2.2) + '"/>');
      parts.push('<text x="' + (b + safe + fsIn * 0.45) + '" y="' + (b + safe + fsIn * 1.25) + '" font-size="' + fsIn + '" font-weight="700" fill="#0a9a63" font-family="Apple SD Gothic Neo,Malgun Gothic,Noto Sans KR,sans-serif">안전 영역 ' + trim(sw) + ' × ' + trim(sh) + ' mm</text>');
    }
    if (b > 0) {
      var blFs = Math.min(fsIn * 0.95, b * 1.0);
      if (blFs > lw * 3) {
        parts.push('<text x="' + (b + 1.2 * fsIn * 0.4) + '" y="' + (b * 0.5 + blFs * 0.36) + '" font-size="' + blFs + '" font-weight="800" fill="#2f6fd0" font-family="Apple SD Gothic Neo,Malgun Gothic,Noto Sans KR,sans-serif">도련 ' + trim(b) + 'mm</text>');
      }
    }
    parts.push('<text x="' + cx + '" y="' + (-pad * 0.30) + '" text-anchor="middle" font-size="' + fsTop + '" font-weight="800" fill="#10264d" font-family="Apple SD Gothic Neo,Malgun Gothic,Noto Sans KR,sans-serif">완성 ' + trim(W) + ' × ' + trim(H) + ' mm</text>');
    parts.push('<text x="' + cx + '" y="' + (wh + pad * 0.62) + '" text-anchor="middle" font-size="' + (fsTop * 0.72) + '" font-weight="700" fill="#2f6fd0" font-family="Apple SD Gothic Neo,Malgun Gothic,Noto Sans KR,sans-serif">작업 사이즈 ' + trim(ww) + ' × ' + trim(wh) + ' mm (도련 ' + trim(b) + 'mm 포함) · ' + dpi + ' DPI</text>');
    svg.innerHTML = parts.join("");
    svg.setAttribute("aria-label", "완성 " + trim(W) + "×" + trim(H) + "mm, 도련 " + trim(b) + "mm, 안전 여백 " + trim(safe) + "mm 미리보기");
  }

  /* ── 경고 ── */
  function warnings(s, recDpi) {
    var out = [];
    var W = s.W, H = s.H, b = s.b, safe = s.s, dpi = s.dpi;
    var maxDim = Math.max(W, H), minDim = Math.min(W, H);
    var fw = px(W, dpi), fh = px(H, dpi), ww = W + 2 * b, wh = H + 2 * b;
    var wpxW = px(ww, dpi), wpxH = px(wh, dpi);

    if (!(safe * 2 < minDim)) out.push(["red", "안전 여백(" + trim(safe) + "mm)이 완성 " + trim(minDim) + "mm의 절반 이상이에요. 안전 영역이 사라지니 안전 여백을 줄여 주세요."]);
    if (b === 0 && maxDim <= 1200) out.push(["amber", "도련 0mm — 재단이 1~2mm 밀리면 가장자리에 흰 테두리가 생길 수 있어요. 명함·전단·포스터는 보통 사방 2~3mm를 더해요."]);
    if (safe === 0) out.push(["amber", "안전 여백 0mm — 글자·로고가 재단선에 닿지 않게 사방 3~5mm를 두세요."]);
    if (dpi < recDpi) out.push(["amber", "이 크기에 권장하는 해상도는 " + recDpi + " DPI예요. 지금 " + dpi + " DPI면 인쇄가 흐릿하게 나올 수 있어요."]);
    if (maxDim > 800 && dpi >= recDpi * 1.6) out.push(["info", "대형 출력물에는 " + recDpi + " DPI면 충분해요. 해상도를 낮추면 파일이 훨씬 가벼워집니다."]);
    if (maxDim >= 1000) out.push(["info", "대형 출력물이에요. 실제 크기 기준 72~150 DPI가 보통이고, 파일이 무거우면 1:10 축소(예: " + trim(W / 10) + "×" + trim(H / 10) + "mm @ " + (dpi * 10) + " DPI)로 작업해 인쇄소에 알려 주세요."]);
    if (Math.max(wpxW, wpxH) >= 30000) out.push(["amber", "한 변이 " + fmt(Math.max(wpxW, wpxH)) + "px로 30,000px을 넘어요. 일부 편집 프로그램에서 열리지 않을 수 있으니 1:10 축소를 권장해요."]);
    if (out.length === 0) out.push(["ok", "이대로 주문해도 좋아요. 색상 모드 CMYK · 폰트 아웃라인 · 이미지 임베드만 잊지 마세요."]);
    return out;
  }

  /* ── 주문 메모 ── */
  function memoText(s, presetName) {
    var W = s.W, H = s.H, b = s.b, safe = s.s, dpi = s.dpi;
    var ww = W + 2 * b, wh = H + 2 * b, sw = W - 2 * safe, sh = H - 2 * safe;
    var lines = [
      "[인쇄소 주문 메모]",
      "품목: " + (presetName || "직접 입력") + " (" + trim(W) + "×" + trim(H) + "mm)",
      "완성 사이즈: " + trim(W) + " × " + trim(H) + " mm",
      "도련(재단 여유): 사방 " + trim(b) + " mm → 작업 사이즈 " + trim(ww) + " × " + trim(wh) + " mm",
      "해상도: " + dpi + " DPI",
      "· 완성 px: " + fmt(px(W, dpi)) + " × " + fmt(px(H, dpi)) + " px",
      "· 작업 px(도련 포함): " + fmt(px(ww, dpi)) + " × " + fmt(px(wh, dpi)) + " px",
      "안전 여백: 재단선 안쪽 사방 " + trim(safe) + " mm (안전 영역 " + trim(sw) + " × " + trim(sh) + " mm, " + fmt(px(sw, dpi)) + " × " + fmt(px(sh, dpi)) + " px)",
      "색상 모드: CMYK (검정 글자 K 100%, 폰트 아웃라인, 이미지 임베드)",
      "파일: PDF (재단선·도련 가이드 포함)"
    ];
    return lines.join("\n");
  }

  function presetName() {
    if (state.preset === "custom") return "직접 입력";
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === state.preset) return PRESETS[i].name;
    return "직접 입력";
  }

  /* ── 메인 업데이트 ── */
  var lastMemo = "";
  var cvtSrc = "mm";
  function update() {
    var s = readState();
    var valid = isFinite(s.W) && isFinite(s.H);
    var els = document.querySelectorAll(".chip");
    for (var i = 0; i < els.length; i++) els[i].classList.toggle("active", Number(els[i].dataset.dpi) === Math.round(s.dpi));
    $("cvtDpi").textContent = Math.round(s.dpi);
    if ($("cvtMm").value !== "" || $("cvtPx").value !== "") { if (cvtSrc === "px") cvtFromPx(); else cvtFromMm(); }

    if (!valid) {
      $("oFinished").textContent = "—"; $("oFinishedMm").textContent = "가로·세로를 1mm 이상 입력하세요";
      $("oWork").textContent = "—"; $("oWorkMm").textContent = "—";
      $("oSafe").textContent = "—"; $("oSafeMm").textContent = "—";
      $("oRatio").textContent = "—";
      $("warns").innerHTML = '<div class="warn w-red">가로(W)·세로(H)에 0보다 큰 숫자를 넣어 주세요.</div>';
      $("memoPreview").textContent = "";
      lastMemo = "";
      return;
    }
    var W = s.W, H = s.H, b = s.b, safe = s.s, dpi = s.dpi;
    var ww = W + 2 * b, wh = H + 2 * b;
    var sw = W - 2 * safe, sh = H - 2 * safe;
    var safeValid = sw > 0 && sh > 0;
    var rec = state.preset === "custom" ? recommendedDpi(W, H) : (function () { for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === state.preset) return PRESETS[i].dpi; return recommendedDpi(W, H); })();

    $("oFinished").textContent = fmt(px(W, dpi)) + " × " + fmt(px(H, dpi)) + " px";
    $("oFinishedMm").textContent = trim(W) + " × " + trim(H) + " mm";
    $("oWork").textContent = fmt(px(ww, dpi)) + " × " + fmt(px(wh, dpi)) + " px";
    $("oWorkMm").textContent = trim(ww) + " × " + trim(wh) + " mm (도련 " + trim(b) + "mm 포함)";
    if (safeValid) {
      $("oSafe").textContent = fmt(px(sw, dpi)) + " × " + fmt(px(sh, dpi)) + " px";
      $("oSafeMm").textContent = trim(sw) + " × " + trim(sh) + " mm (사방 " + trim(safe) + "mm)";
    } else {
      $("oSafe").textContent = "없음";
      $("oSafeMm").textContent = "안전 여백이 완성 크기의 절반 이상이에요";
    }
    var g = gcd(W, H);
    var rw = Math.round(W / g), rh = Math.round(H / g);
    var aspect = H / W;
    $("oRatio").textContent = rw + " : " + rh;
    $("oRatioNote").textContent = "가로 : 세로 = 1 : " + aspect.toFixed(2) + (Math.abs(aspect - 1) < 0.005 ? " (정사각형)" : "");

    drawPreview(s);
    var ws = warnings(s, rec);
    var html = "";
    for (var k = 0; k < ws.length; k++) html += '<div class="warn w-' + ws[k][0] + '">' + ws[k][1] + "</div>";
    $("warns").innerHTML = html;

    lastMemo = memoText(s, presetName());
    $("memoPreview").textContent = lastMemo;
    window.__lastMemo = lastMemo;
    window.__calcState = { W: W, H: H, b: b, s: safe, dpi: dpi, preset: state.preset };
  }

  /* ── 복사 ── */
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
  function doCopy() {
    if (!lastMemo) { toast("먼저 가로·세로 사이즈를 입력해 주세요.", true); return; }
    var text = lastMemo;
    function done() { toast("복사했어요 ✓ 주문 메모가 클립보드에 담겼어요"); }
    function fail() {
      if (fallbackCopy(text)) done();
      else toast("복사가 안 됐어요 — '주문 메모 미리보기'에서 직접 선택해 복사해 주세요.", true);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else fail();
  }

  /* ── mm↔px 변환기 ── */
  function cvtFromMm() {
    cvtSrc = "mm";
    var mm = n($("cvtMm").value); if (!isFinite(mm)) { $("cvtPx").value = ""; return; }
    var dpi = Math.round(readState().dpi) || 300;
    $("cvtPx").value = Math.round(mm / 25.4 * dpi);
    $("cvtHint").textContent = "px = mm ÷ 25.4 × DPI · " + trim(mm) + "mm @ " + dpi + " DPI = " + fmt(mm / 25.4 * dpi) + "px · 1mm = " + (dpi / 25.4).toFixed(2) + "px";
  }
  function cvtFromPx() {
    cvtSrc = "px";
    var p = n($("cvtPx").value); if (!isFinite(p)) { $("cvtMm").value = ""; return; }
    var dpi = Math.round(readState().dpi) || 300;
    $("cvtMm").value = Math.round(p * 25.4 / dpi * 100) / 100;
    $("cvtHint").textContent = "mm = px × 25.4 ÷ DPI · " + fmt(p) + "px @ " + dpi + " DPI = " + (p * 25.4 / dpi).toFixed(2) + "mm · 1mm = " + (dpi / 25.4).toFixed(2) + "px";
  }

  /* ── 초기화 ── */
  function mountSections() {
    var host = $("calc");
    if (host && host.getAttribute("data-mount") === "1") {
      var lead = CALC_INIT.lead || "품목을 고르거나 숫자를 직접 넣어 보세요. 아래 미리보기와 결과가 바로 바뀝니다.";
      var vhtml = "";
      if (CALC_INIT.variants && CALC_INIT.variants.length) {
        vhtml = '<div class="variant" role="group" aria-label="규격 빠른 전환"><span class="vlab">규격 전환</span>';
        for (var i = 0; i < CALC_INIT.variants.length; i++) {
          var vv = CALC_INIT.variants[i];
          vhtml += '<button type="button" class="vbtn' + (i === 0 ? " active" : "") + '" data-variant="' + vv.v + '">' + vv.label + "</button>";
        }
        vhtml += "</div>";
      }
      host.innerHTML = CALC_HTML.replace("@@LEAD@@", lead).replace("@@VARIANTS@@", vhtml);
    }
    var chost = $("convert");
    if (chost && chost.getAttribute("data-mount") === "1") chost.innerHTML = CONVERT_HTML;
  }
  function initVariants() {
    var btns = document.querySelectorAll("[data-variant]");
    if (!btns.length) return;
    function apply(b) {
      var v = b.getAttribute("data-variant").split(",");
      $("inW").value = v[0]; $("inH").value = v[1]; $("inB").value = v[2]; $("inS").value = v[3]; $("inD").value = v[4];
      ["inW", "inH", "inB", "inS", "inD"].forEach(function (id) {
        $(id).dispatchEvent(new Event("input", { bubbles: true }));
      });
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("active", btns[i] === b);
    }
    for (var i = 0; i < btns.length; i++) btns[i].addEventListener("click", function () { apply(this); });
  }
  function init() {
    if (/[?&]embed=1/.test(location.search)) document.body.classList.add("embed");
    mountSections();
    buildPresets(); buildChips(); initVariants();
    ["inW", "inH", "inB", "inS", "inD"].forEach(function (id) {
      $(id).addEventListener("input", function () { state.preset = "custom"; markPreset(); update(); });
    });
    $("copyBtn").addEventListener("click", doCopy);
    $("cvtMm").addEventListener("input", cvtFromMm);
    $("cvtPx").addEventListener("input", cvtFromPx);
    if (CALC_INIT.preset) {
      applyPreset(CALC_INIT.preset);
    } else if (CALC_INIT.custom) {
      var c = CALC_INIT.custom;
      $("inW").value = c[0]; $("inH").value = c[1]; $("inB").value = c[2]; $("inS").value = c[3]; $("inD").value = c[4];
      state.preset = "custom"; markPreset(); update();
    } else {
      applyPreset("a4");
    }
    $("cvtMm").value = CALC_INIT.cvt || (CALC_INIT.custom ? CALC_INIT.custom[0] : 210); cvtFromMm();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})()
