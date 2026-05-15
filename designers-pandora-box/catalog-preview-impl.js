/**
 * Catalog previews — one motion recipe per ELEMENT_CARD_DEFS.liveKind / BG_CARD_DEFS.liveKind.
 * Requires global gsap; uses anime optional for grids.
 */
(function (w) {
  "use strict";

  function K(fn) {
    return function () {
      try { fn(); } catch (e) {}
    };
  }

  function mqMini(host, g, txt, sec) {
    host.innerHTML = '<div style="overflow:hidden;height:100%;display:flex;align-items:center;mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)">' +
      '<div class="__mq" style="display:flex;white-space:nowrap;gap:1.6rem;font-size:0.62rem;font-weight:800;line-height:1.14;color:var(--cyan)"><span>' +
      txt + txt + "</span></div></div>";
    var row = host.querySelector(".__mq"), tl = g.to(row, { xPercent: -50, duration: sec, ease: "none", repeat: -1 });
    return K(function () { tl.kill(); });
  }

  function dockMini(host, g, n, gap) {
    host.innerHTML = '<div style="display:flex;height:100%;padding-bottom:10px;align-items:flex-end;justify-content:center;gap:' + gap + "px"></div>";
    var row = host.firstElementChild, ds = [], i;
    for (i = 0; i < n; i++) {
      var d = document.createElement("div");
      d.style.cssText = "width:11px;height:11px;border-radius:50%;background:linear-gradient(135deg,var(--cyan),var(--accent));opacity:0." +
        String(66 + ((i * 19) % 33));
      row.appendChild(d);
      ds.push(d);
    }
    var tl = g.timeline({ repeat: -1 });
    tl.to(ds, { y: "-=12", stagger: 0.042, duration: 0.35 }).to(ds, { y: "+=12", stagger: 0.042, duration: 0.48, ease: "bounce.out" });
    return K(function () { tl.kill(); g.killTweensOf(ds); });
  }

  function flipMini(host, g, axis) {
    axis = axis || "y";
    host.innerHTML = '<div style="perspective:520px;height:100%;display:flex;align-items:center;justify-content:center">' +
      '<div class="__ff" style="width:76%;height:54px;border-radius:10px;background:linear-gradient(135deg,rgba(124,156,255,.52),rgba(56,189,248,.34));border:1px solid rgba(255,255,255,.1);transform-style:preserve-3d"/></div>';
    var p = axis === "x" ? "rotationX" : "rotationY", el = host.querySelector(".__ff"), tl = g.timeline({ repeat: -1, repeatDelay: 0.35 });
    var a = {}, b = {}; a.duration = b.duration = 1.02; a.ease = b.ease = "power3.inOut"; a[p] = 180; b[p] = 0;
    tl.to(el, a).to(el, b);
    return K(function () { tl.kill(); });
  }

  function glowMini(host, g, cyan) {
    host.innerHTML = '<div style="position:relative;width:92%;height:74px;margin:6px auto;border-radius:12px;background:#171825;overflow:hidden;border:1px solid rgba(255,255,255,.08)">' +
      '<div class="__gl2" style="position:absolute;width:120px;height:120px;margin:-60px;background:radial-gradient(circle,hsla(var(--hue,210),92%,74%,0.78),transparent 70%);mix-blend-mode:screen"></div></div>';
    host.style.setProperty("--hue", cyan === "cyan" ? "203" : "310");
    var gl = host.querySelector(".__gl2"), mv = function (ev) {
      var r = host.getBoundingClientRect();
      gl.style.left = ev.clientX - r.left - 60 + "px";
      gl.style.top = ev.clientY - r.top - 60 + "px";
    };
    host.addEventListener("pointermove", mv);
    return K(function () { host.removeEventListener("pointermove", mv); });
  }

  function bentoMini(host, g, key) {
    var L = key === "k"
      ? [["40%29", "9%", "9%"], ["40%29", "52%", "9%"], ["40%46", "9%", "44%"], ["40%46", "52%", "42%"]]
      : key === "r"
      ? [["32%40", "12%", "10%"], ["32%40", "53%", "10%"], ["32%42", "12%", "44%"], ["32%42", "53%", "44%"]]
      : [["43%37", "7%", "9%"], ["24%37", "55%", "9%"], ["30%46", "7%", "44%"], ["38%46", "44%", "43%"]];
    host.innerHTML = "";
    var u, html = "";
    for (u = 0; u < 4; u++) {
      var wh = L[u][0].split("%");
      html += '<div class="__bx" style="position:absolute;top:' + L[u][2] + ";left:" + L[u][1] + ";width:" + wh[0] +
        "%;height:" + wh[1] + '%;border-radius:8px;background:rgba(124,156,255,.26);border:1px solid rgba(255,255,255,.09)"></div>';
    }
    host.innerHTML = html;
    var cells = g.utils.toArray(host.querySelectorAll(".__bx")), tl = g.timeline({ repeat: -1 });
    tl.fromTo(cells, { scale: 0.48, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.09, duration: 0.48, ease: "back.out(1.42)" })
      .to(cells, { y: "-=3", stagger: 0.05, duration: 0.28 }).to(cells, { y: "+=3", duration: 0.36 });
    return K(function () { tl.kill(); });
  }

  function orbMini(host, g, cnt, rad, spd) {
    host.innerHTML = '<div style="position:relative;margin:14px auto;width:' + rad * 2 + "px;height:" + rad * 2 + 'px;"></div>';
    var wrap = host.firstElementChild, i, aa;
    for (i = 0; i < cnt; i++) {
      var d = document.createElement("div");
      d.style.cssText = "position:absolute;top:50%;left:50%;margin:-6px;width:12px;height:12px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--pink));";
      aa = ((i / cnt) * Math.PI * 2) - Math.PI / 2;
      g.set(d, { x: Math.cos(aa) * rad, y: Math.sin(aa) * rad * 0.86 });
      wrap.appendChild(d);
    }
    var tw = g.to(wrap, { rotation: 360, duration: spd, repeat: -1, ease: "linear" });
    return K(function () { tw.kill(); });
  }

  function svgMini(host, g, pathD) {
    var uid = "__p" + ((Math.random() * 88999 + 11111) | 0),
      svg = '<svg viewBox="0 0 100 54" width="100%" height="100%"><defs><linearGradient id="' + uid +
        '"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#e879f9"/></linearGradient></defs><path fill="none" stroke="url(#' + uid +
        ')" stroke-width="3.2" d="' + pathD + '"/></svg>';
    host.innerHTML = svg;
    var path = host.querySelector("path"), ln = path.getTotalLength(), tl;
    path.style.strokeDasharray = ln;
    path.style.strokeDashoffset = ln;
    tl = g.timeline({ repeat: -1 });
    tl.to(path, { strokeDashoffset: 0, duration: 1.66, ease: "power2.inOut" }).to(path, { strokeDashoffset: ln, duration: 1.02, ease: "power2.in" }, "+0.14");
    return K(function () { tl.kill(); });
  }

  var PATH_MAP = {
    path1: "M6 40 Q 50 8 94 40",
    path2: "M8 44 C 26 12, 74 12, 92 44",
    pathhelp: "M14 44 L86 44 M50 14 L50 74 M26 74 Q50 44 74 74"
  };


// truncated - use full generator
