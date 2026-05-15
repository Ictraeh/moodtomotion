/**
 * In-card React Bits–style text previews (no iframe, no React).
 * Expects GSAP 3.x on window. Optional: ScrollTrigger for scroll-linked demos.
 */
(function (w, doc) {
  "use strict";

  function gsapAvail() {
    return typeof w.gsap !== "undefined" && w.gsap && w.gsap.to;
  }

  function previewLabel() {
    return String(w.__TEXT_ANIM_PREVIEW_LABEL__ || "Hello Readdy!");
  }

  function noopCleanup() {}

  function prefersReduce() {
    return w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /** Scales from mood-motion-demo `applyTimingVars` → `window.__TEXT_ANIM_SPEED__`. */
  function textAnimMul() {
    var s = w.__TEXT_ANIM_SPEED__;
    if (!s || typeof s !== "object") return { d: 1, g: 1, l: 1 };
    return {
      d: Math.max(0.08, Number(s.durationScale) || 1),
      g: Math.max(0.08, Number(s.staggerScale) || 1),
      l: Math.max(0.1, Number(s.loopScale) || 1),
    };
  }

  function V(vars) {
    var m = textAnimMul();
    if (!vars || typeof vars !== "object") return vars;
    var out = {};
    var k;
    for (k in vars) {
      if (!Object.prototype.hasOwnProperty.call(vars, k)) continue;
      var val = vars[k];
      if (k === "duration" && typeof val === "number") out[k] = val * m.d;
      else if (k === "repeatDelay" && typeof val === "number") out[k] = val * m.l;
      else if (k === "delay" && typeof val === "number") out[k] = val * m.d;
      else if (k === "stagger") {
        if (typeof val === "number") out[k] = val * m.g;
        else if (val && typeof val === "object") {
          var sg = Object.assign({}, val);
          if (typeof sg.each === "number") sg.each *= m.g;
          if (typeof sg.amount === "number") sg.amount *= m.g;
          out[k] = sg;
        } else out[k] = val;
      } else if (k === "keyframes" && Array.isArray(val)) {
        out[k] = val.map(function (fr) {
          return fr && typeof fr === "object" ? V(fr) : fr;
        });
      } else out[k] = val;
    }
    return out;
  }

  function TV(cfg) {
    if (!cfg || typeof cfg !== "object") return cfg;
    var m = textAnimMul();
    var out = Object.assign({}, cfg);
    if (typeof out.repeatDelay === "number") out.repeatDelay *= m.l;
    if (out.defaults && typeof out.defaults === "object") out.defaults = V(out.defaults);
    return out;
  }

  function rbTo(targets, vars) {
    return w.gsap.to(targets, V(vars));
  }

  function rbFromTo(targets, fromVars, toVars) {
    return w.gsap.fromTo(targets, V(fromVars), V(toVars));
  }

  function rbTimeline(cfg) {
    return w.gsap.timeline(TV(cfg));
  }

  /** Exported for text plane + Split Text CSS card */
  function mountSplitCharsAnimation(host, wrapClassName, opts) {
    opts = opts || {};
    var replayOnHover = opts.replayOnHover !== false;
    var skipIntersection = opts.skipIntersection === true;
    if (!host || !(host instanceof HTMLElement)) return noopCleanup;
    var label = previewLabel();
    host.textContent = "";
    var wrap = doc.createElement("div");
    wrap.className = wrapClassName || "demo-split-text";
    var i,
      ch,
      span,
      frag = doc.createDocumentFragment();
    for (i = 0; i < label.length; i++) {
      ch = label.charAt(i);
      span = doc.createElement("span");
      span.className = "split-char";
      if (ch === " ") span.innerHTML = "&nbsp;";
      else span.textContent = ch;
      frag.appendChild(span);
    }
    wrap.appendChild(frag);
    host.appendChild(wrap);

    if (!gsapAvail() || prefersReduce()) return noopCleanup;

    var chars = wrap.querySelectorAll(".split-char");
    var tween = null;
    var dead = false;

    function resetState() {
      w.gsap.set(chars, { opacity: 0, y: 40, force3D: true });
    }

    function runAnim() {
      if (dead) return;
      if (tween) tween.kill();
      resetState();
      tween = rbTo(chars, {
        opacity: 1,
        y: 0,
        duration: 1.25,
        ease: "power3.out",
        stagger: 0.05,
        overwrite: "auto",
      });
    }

    var io = null;
    if (!skipIntersection && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              runAnim();
              if (io) io.unobserve(host);
            }
          });
        },
        { threshold: 0.1, rootMargin: "-20px 0px -8% 0px" }
      );
      io.observe(host);
    } else {
      requestAnimationFrame(runAnim);
    }

    function onEnter() {
      runAnim();
    }
    if (replayOnHover) host.addEventListener("pointerenter", onEnter);

    return function () {
      dead = true;
      if (tween) tween.kill();
      if (io) io.disconnect();
      if (replayOnHover) host.removeEventListener("pointerenter", onEnter);
      host.textContent = "";
    };
  }

  function hostShell(host, innerClass) {
    host.innerHTML = "";
    var wrap = doc.createElement("div");
    wrap.className = "rb-inpage-wrap anim-demo-text " + (innerClass || "");
    wrap.style.cssText =
      "display:flex;align-items:center;justify-content:center;min-height:2.2rem;width:100%;text-align:center;padding:6px 4px;font-weight:700;font-size:clamp(0.72rem,2.1vw,0.95rem);";
    host.appendChild(wrap);
    return wrap;
  }

  function mountBlurText(host) {
    var wrap = hostShell(host, "rb-blur-text");
    var text = previewLabel();
    var parts = text.split(" ");
    parts.forEach(function (word, wi) {
      var s = doc.createElement("span");
      s.style.cssText = "display:inline-block;margin:0 0.2em;will-change:filter,opacity,transform;";
      s.textContent = word;
      wrap.appendChild(s);
      if (wi < parts.length - 1) wrap.appendChild(doc.createTextNode(" "));
    });
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var spans = wrap.querySelectorAll("span");
    w.gsap.set(spans, { opacity: 0, filter: "blur(10px)", y: -18 });
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            rbTo(spans, {
              opacity: 1,
              filter: "blur(0px)",
              y: 0,
              duration: 0.55,
              stagger: 0.12,
              ease: "power3.out",
              overwrite: "auto",
            });
            io.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px" }
    );
    io.observe(host);
    return function () {
      io.disconnect();
      host.textContent = "";
    };
  }

  function mountCircularText(host) {
    var wrap = hostShell(host, "rb-circular-text");
    wrap.style.minHeight = "132px";
    var text = previewLabel().replace(/\s/g, "*") + "*";
    var letters = Array.from(text);
    var n = Math.max(1, letters.length);
    var spinDuration = 20;
    var size = 120;

    var box = doc.createElement("div");
    box.className = "rb-circular-text-ring";
    box.style.cssText =
      "position:relative;margin:0 auto;border-radius:50%;width:" +
      size +
      "px;height:" +
      size +
      "px;font-weight:900;color:var(--text,#e2e8f0);text-align:center;cursor:pointer;transform-origin:50% 50%;";

    letters.forEach(function (letter, i) {
      var rotationDeg = (360 / n) * i;
      var factor = Math.PI / n;
      var x = factor * i;
      var y = factor * i;
      var transform = "rotateZ(" + rotationDeg + "deg) translate3d(" + x + "px," + y + "px,0)";

      var sp = doc.createElement("span");
      sp.textContent = letter === " " ? "\u00A0" : letter;
      sp.style.cssText =
        "position:absolute;display:inline-block;left:0;right:0;top:0;bottom:0;" +
        "font-size:clamp(0.55rem,2vw,0.72rem);" +
        "transition:all 0.5s cubic-bezier(0,0,0,1);" +
        "transform:" +
        transform +
        ";-webkit-transform:" +
        transform +
        ";";
      box.appendChild(sp);
    });
    wrap.appendChild(box);

    if (!gsapAvail() || prefersReduce()) return noopCleanup;

    var rot = { deg: 0 };
    var tween = rbTo(rot, {
      deg: 360,
      duration: spinDuration,
      ease: "none",
      repeat: -1,
      onUpdate: function () {
        box.style.transform = "rotate(" + rot.deg + "deg) scale(" + (box._rbScale || 1) + ")";
      },
    });

    function setSpinRate(mult) {
      if (tween) tween.timeScale(mult);
    }

    function onEnter() {
      box._rbScale = 1;
      setSpinRate(4);
    }

    function onLeave() {
      box._rbScale = 1;
      setSpinRate(1);
    }

    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointerleave", onLeave);

    return function () {
      if (tween) tween.kill();
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointerleave", onLeave);
      host.textContent = "";
    };
  }

  function mountTextType(host) {
    var wrap = hostShell(host, "rb-text-type");
    var lines = [previewLabel(), "Mood → motion", "Build with care"];
    var el = doc.createElement("span");
    var cur = doc.createElement("span");
    var curs = doc.createElement("span");
    curs.textContent = "|";
    curs.style.cssText = "opacity:1;margin-left:2px;animation:rb-caret-blink 0.7s step-end infinite;";
    wrap.appendChild(el);
    el.appendChild(cur);
    el.appendChild(curs);
    if (!doc.getElementById("rb-text-type-style")) {
      var st = doc.createElement("style");
      st.id = "rb-text-type-style";
      st.textContent = "@keyframes rb-caret-blink{50%{opacity:0}}";
      doc.head.appendChild(st);
    }
    var li = 0,
      ci = 0,
      del = false,
      tid = null;
    function tick() {
      var line = lines[li % lines.length];
      if (del) {
        if (ci <= 0) {
          del = false;
          li++;
          tid = setTimeout(tick, 900);
          return;
        }
        ci--;
        cur.textContent = line.slice(0, ci);
        tid = setTimeout(tick, 45);
      } else {
        if (ci >= line.length) {
          tid = setTimeout(function () {
            del = true;
            tick();
          }, 1400);
          return;
        }
        ci++;
        cur.textContent = line.slice(0, ci);
        tid = setTimeout(tick, 85);
      }
    }
    tick();
    return function () {
      clearTimeout(tid);
      host.textContent = "";
    };
  }

  function mountShuffle(host) {
    var wrap = hostShell(host, "rb-shuffle");
    var finalT = previewLabel();
    var chars = finalT.split("");
    var pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    chars.forEach(function (ch) {
      var s = doc.createElement("span");
      s.style.cssText = "display:inline-block;min-width:0.45em;text-align:center;";
      s.textContent = ch === " " ? "\u00A0" : ch;
      wrap.appendChild(s);
    });
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var spans = wrap.querySelectorAll("span");
    var tl = rbTimeline({ paused: true });
    spans.forEach(function (sp, i) {
      var target = finalT.charAt(i);
      if (target === " ") return;
      var sub = rbTimeline();
      var k;
      for (k = 0; k < 6; k++) {
        sub.call(function () {
          sp.textContent = pool.charAt(Math.floor(Math.random() * pool.length));
        });
        sub.to({}, V({ duration: 0.035 }));
      }
      sub.call(function () {
        sp.textContent = target;
      });
      tl.add(sub, i * 0.055);
    });
    var unlocked = false;
    function replay() {
      if (!unlocked) return;
      tl.restart(true);
    }
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            tl.restart(true);
            unlocked = true;
            io.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );
    io.observe(host);
    host.addEventListener("pointerenter", replay);
    wrap.style.cursor = "pointer";
    return function () {
      tl.kill();
      io.disconnect();
      host.removeEventListener("pointerenter", replay);
      host.textContent = "";
    };
  }

  function mountShinyText(host) {
    var wrap = hostShell(host, "rb-shiny-text");
    var sp = doc.createElement("span");
    sp.textContent = previewLabel();
    sp.style.cssText =
      "background:linear-gradient(120deg,#888 0%,#888 38%,#fff 50%,#888 62%,#888 100%);background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;";
    wrap.appendChild(sp);
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var t = rbTo(sp, {
      backgroundPosition: "200% center",
      duration: 2.2,
      ease: "none",
      repeat: -1,
    });
    return function () {
      t.kill();
      host.textContent = "";
    };
  }

  function mountTextPressure(host) {
    var wrap = hostShell(host, "rb-text-pressure");
    var text = previewLabel();
    text.split("").forEach(function (ch) {
      var s = doc.createElement("span");
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.style.cssText = "display:inline-block;transition:transform .12s;font-weight:200;";
      wrap.appendChild(s);
    });
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    host.style.cursor = "crosshair";
    var spans = wrap.querySelectorAll("span");
    function onMove(e) {
      var r = host.getBoundingClientRect();
      var mx = e.clientX - r.left;
      var my = e.clientY - r.top;
      spans.forEach(function (sp) {
        var br = sp.getBoundingClientRect();
        var cx = br.left + br.width / 2 - r.left;
        var cy = br.top + br.height / 2 - r.top;
        var d = Math.sqrt((mx - cx) * (mx - cx) + (my - cy) * (my - cy));
        var wght = Math.max(100, 900 - d * 18);
        rbTo(sp, { fontWeight: wght, scale: 1 + (420 - Math.min(d, 420)) / 900, duration: 0.15, overwrite: "auto" });
      });
    }
    function onLeave() {
      rbTo(spans, { fontWeight: 400, scale: 1, duration: 0.35, stagger: 0.01 });
    }
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return function () {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.style.cursor = "";
      host.textContent = "";
    };
  }

  function mountCurvedLoop(host) {
    var wrap = hostShell(host, "rb-curved-loop");
    wrap.style.overflow = "visible";
    wrap.style.cursor = "grab";
    wrap.style.touchAction = "none";
    wrap.style.minHeight = "96px";
    wrap.style.padding = "4px 0";

    var svgNS = "http://www.w3.org/2000/svg";
    var xlinkNS = "http://www.w3.org/1999/xlink";
    var uid = "rbcl-" + Math.random().toString(36).slice(2, 10);
    var pathId = uid + "-path";
    var curveAmount = 34;
    var pathMidY = 40;

    var svg = doc.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 360 84");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.style.cssText =
      "width:100%;height:86px;display:block;color:var(--text,#e2e8f0);overflow:visible;user-select:none;";

    var defs = doc.createElementNS(svgNS, "defs");
    var path = doc.createElementNS(svgNS, "path");
    path.setAttribute("id", pathId);
    path.setAttribute("d", "M-24," + pathMidY + " Q180," + (pathMidY + curveAmount) + " 384," + pathMidY);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "transparent");
    defs.appendChild(path);
    svg.appendChild(defs);

    var phrase = previewLabel().replace(/\s+$/, "") + "\u00A0";
    var measure = doc.createElementNS(svgNS, "text");
    measure.setAttribute("xml:space", "preserve");
    measure.setAttribute("opacity", "0");
    measure.setAttribute("font-size", "19");
    measure.setAttribute("font-weight", "800");
    measure.textContent = phrase;
    svg.appendChild(measure);

    var mainText = doc.createElementNS(svgNS, "text");
    mainText.setAttribute("xml:space", "preserve");
    mainText.setAttribute("fill", "currentColor");
    mainText.setAttribute("font-size", "19");
    mainText.setAttribute("font-weight", "800");
    var textPath = doc.createElementNS(svgNS, "textPath");
    textPath.setAttributeNS(xlinkNS, "href", "#" + pathId);
    var copies = 10;
    var k;
    var total = "";
    for (k = 0; k < copies; k++) total += phrase;
    textPath.textContent = total;
    mainText.appendChild(textPath);
    svg.appendChild(mainText);
    wrap.appendChild(svg);

    var spacing = 96;
    var offset = -96;
    var speed = 0.55;
    var dragging = false;
    var lastPx = 0;
    var raf = 0;
    var dead = false;

    function syncSpacing() {
      try {
        spacing = measure.getComputedTextLength() || 80;
      } catch (e) {
        spacing = 80;
      }
      spacing = Math.max(24, spacing);
      offset = -spacing;
      textPath.setAttribute("startOffset", offset + "px");
    }
    w.requestAnimationFrame(function () {
      w.requestAnimationFrame(syncSpacing);
    });

    function tick() {
      if (dead) return;
      if (!dragging) {
        offset += speed;
        var p = spacing;
        if (offset > 0) offset -= p;
        if (offset <= -p) offset += p;
        textPath.setAttribute("startOffset", offset + "px");
      }
      raf = w.requestAnimationFrame(tick);
    }

    function onDown(e) {
      dragging = true;
      wrap.style.cursor = "grabbing";
      lastPx = e.clientX;
      try {
        if (e.pointerId != null) wrap.setPointerCapture(e.pointerId);
      } catch (eCap) {}
    }
    function onMove(e) {
      if (!dragging) return;
      var dx = e.clientX - lastPx;
      lastPx = e.clientX;
      offset += dx;
      var p = spacing;
      while (offset > 0) offset -= p;
      while (offset <= -p) offset += p;
      textPath.setAttribute("startOffset", offset + "px");
      if (Math.abs(dx) > 0.35) speed = dx > 0 ? Math.min(1.6, speed + 0.05) : Math.max(0.22, speed - 0.05);
    }
    function onUp() {
      dragging = false;
      wrap.style.cursor = "grab";
    }
    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);
    wrap.addEventListener("pointerleave", function (e) {
      if (!dragging) return;
      if (!wrap.contains(e.relatedTarget)) onUp();
    });
    raf = w.requestAnimationFrame(tick);
    return function () {
      dead = true;
      w.cancelAnimationFrame(raf);
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("pointercancel", onUp);
      host.textContent = "";
    };
  }

  function mountFuzzyText(host) {
    var wrap = hostShell(host, "rb-fuzzy-text");
    wrap.textContent = previewLabel();
    wrap.style.filter = "blur(0px)";
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var t = rbTo(wrap, {
      keyframes: [
        { filter: "blur(5px)", duration: 0.9, ease: "power1.inOut" },
        { filter: "blur(0px)", duration: 0.9, ease: "power1.inOut" },
      ],
      repeat: -1,
    });
    return function () {
      t.kill();
      host.textContent = "";
    };
  }

  function mountGradientText(host) {
    var wrap = hostShell(host, "rb-gradient-text");
    wrap.textContent = previewLabel();
    wrap.style.cssText +=
      "background:linear-gradient(90deg,#5227FF,#FF9FFC,#22d3ee,#5227FF);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;";
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var t = rbTo(wrap, { backgroundPosition: "200% center", duration: 5, ease: "none", repeat: -1 });
    return function () {
      t.kill();
      host.textContent = "";
    };
  }

  function mountFallingText(host) {
    var wrap = hostShell(host, "rb-falling-text");
    var text = previewLabel();
    text.split("").forEach(function (ch) {
      var s = doc.createElement("span");
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.style.display = "inline-block";
      wrap.appendChild(s);
    });
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var spans = wrap.querySelectorAll("span");
    w.gsap.set(spans, { y: -36, opacity: 0 });
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            rbTo(spans, { y: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: "bounce.out" });
            io.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );
    io.observe(host);
    return function () {
      io.disconnect();
      host.textContent = "";
    };
  }

  function mountTextCursor(host) {
    var wrap = hostShell(host, "rb-text-cursor");
    wrap.style.fontFamily = "ui-monospace,monospace";
    var line = previewLabel();
    var shown = doc.createElement("span");
    var cur = doc.createElement("span");
    cur.textContent = "▍";
    cur.style.cssText = "display:inline-block;margin-left:1px;animation:rb-caret-blink 0.7s step-end infinite;";
    wrap.appendChild(shown);
    wrap.appendChild(cur);
    if (!doc.getElementById("rb-text-type-style")) {
      var st = doc.createElement("style");
      st.id = "rb-text-type-style";
      st.textContent = "@keyframes rb-caret-blink{50%{opacity:0}}";
      doc.head.appendChild(st);
    }
    var i = 0,
      tid = null;
    function step() {
      shown.textContent = line.slice(0, i);
      i = (i + 1) % (line.length + 1);
      tid = setTimeout(step, i === 0 ? 900 : 120);
    }
    step();
    return function () {
      clearTimeout(tid);
      host.textContent = "";
    };
  }

  function mountDecryptedText(host) {
    var wrap = hostShell(host, "rb-decrypted");
    var finalT = previewLabel();
    var pool = "█▓▒░?#%@";
    var buf = finalT
      .split("")
      .map(function () {
        return pool.charAt(Math.floor(Math.random() * pool.length));
      })
      .join("");
    wrap.textContent = buf;
    if (!gsapAvail() || prefersReduce()) {
      wrap.textContent = finalT;
      return noopCleanup;
    }
    var obj = { i: 0 };
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            rbTo(obj, {
              i: finalT.length,
              duration: 1.4,
              ease: "power2.out",
              onUpdate: function () {
                var n = Math.floor(obj.i);
                wrap.textContent =
                  finalT.slice(0, n) +
                  finalT
                    .slice(n)
                    .split("")
                    .map(function () {
                      return pool.charAt(Math.floor(Math.random() * pool.length));
                    })
                    .join("");
              },
              onComplete: function () {
                wrap.textContent = finalT;
              },
            });
            io.disconnect();
          }
        });
      },
      { threshold: 0.12 }
    );
    io.observe(host);
    return function () {
      w.gsap.killTweensOf(obj);
      io.disconnect();
      host.textContent = "";
    };
  }

  function mountTrueFocus(host) {
    var wrap = hostShell(host, "rb-true-focus");
    var text = previewLabel();
    text.split("").forEach(function (ch) {
      var s = doc.createElement("span");
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.style.cssText = "display:inline-block;filter:blur(0px);opacity:1;";
      wrap.appendChild(s);
    });
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var spans = wrap.querySelectorAll("span");
    function onMove(e) {
      var r = host.getBoundingClientRect();
      var mx = e.clientX - r.left;
      var my = e.clientY - r.top;
      spans.forEach(function (sp) {
        var br = sp.getBoundingClientRect();
        var cx = br.left + br.width / 2;
        var cy = br.top + br.height / 2;
        var d = Math.hypot(e.clientX - cx, e.clientY - cy);
        var b = Math.min(6, d / 28);
        var o = Math.max(0.35, 1 - d / 220);
        rbTo(sp, { filter: "blur(" + b + "px)", opacity: o, duration: 0.12, overwrite: "auto" });
      });
    }
    function onLeave() {
      rbTo(spans, { filter: "blur(0px)", opacity: 1, duration: 0.35 });
    }
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return function () {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.textContent = "";
    };
  }

  function mountScrollFloat(host) {
    var wrap = hostShell(host, "rb-scroll-float");
    wrap.style.overflow = "hidden";
    var text = previewLabel();
    text.split("").forEach(function (ch) {
      var s = doc.createElement("span");
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.style.cssText = "display:inline-block;will-change:transform,opacity;transform-origin:50% 0%;";
      wrap.appendChild(s);
    });
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var spans = wrap.querySelectorAll("span");
    w.gsap.set(spans, {
      opacity: 0,
      yPercent: 120,
      scaleY: 2.2,
      scaleX: 0.72,
      transformOrigin: "50% 0%",
      force3D: true,
    });

    function killSt(tw) {
      if (tw && tw.scrollTrigger) tw.scrollTrigger.kill();
      if (tw) tw.kill();
    }

    if (w.ScrollTrigger) {
      var tl = rbTimeline({
        scrollTrigger: {
          trigger: host,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.55,
        },
      });
      tl.to(
        spans,
        V({
          opacity: 1,
          yPercent: 0,
          scaleY: 1,
          scaleX: 1,
          ease: "back.inOut(2)",
          stagger: 0.06,
          duration: 1,
        })
      );
      w.requestAnimationFrame(function () {
        try {
          w.ScrollTrigger.refresh();
        } catch (eR) {}
      });
      return function () {
        killSt(tl);
        host.textContent = "";
      };
    }

    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            rbTo(spans, {
              opacity: 1,
              yPercent: 0,
              scaleY: 1,
              scaleX: 1,
              duration: 0.9,
              stagger: 0.05,
              ease: "back.out(1.6)",
              overwrite: "auto",
            });
            io.disconnect();
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 40% 0px" }
    );
    io.observe(host);
    w.requestAnimationFrame(function () {
      try {
        if (w.ScrollTrigger) w.ScrollTrigger.refresh();
      } catch (eR2) {}
    });
    return function () {
      io.disconnect();
      host.textContent = "";
    };
  }

  function mountScrollReveal(host) {
    var wrap = hostShell(host, "rb-scroll-reveal");
    wrap.textContent = previewLabel();
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    w.gsap.set(wrap, { opacity: 0, y: 22 });
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            rbTo(wrap, { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" });
            io.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );
    io.observe(host);
    return function () {
      io.disconnect();
      host.textContent = "";
    };
  }

  function mountAsciiText(host) {
    var wrap = hostShell(host, "rb-ascii");
    var finalT = previewLabel();
    wrap.textContent = finalT.replace(/./g, "█");
    if (!gsapAvail() || prefersReduce()) {
      wrap.textContent = finalT;
      return noopCleanup;
    }
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            var i = 0;
            function step() {
              if (i > finalT.length) {
                wrap.textContent = finalT;
                return;
              }
              wrap.textContent =
                finalT.slice(0, i) + finalT.slice(i).replace(/./g, i % 2 === 0 ? "░" : "▒");
              i++;
              setTimeout(step, 42);
            }
            step();
            io.disconnect();
          }
        });
      },
      { threshold: 0.12 }
    );
    io.observe(host);
    return function () {
      io.disconnect();
      host.textContent = "";
    };
  }

  function mountScrambledText(host) {
    return mountShuffle(host);
  }

  function mountRotatingText(host) {
    var wrap = hostShell(host, "rb-rotating-text");
    var phrases = [previewLabel(), "Mood → motion", "Ship the feel"];
    var el = doc.createElement("div");
    el.style.cssText = "min-height:1.35em;line-height:1.35em;";
    el.textContent = phrases[0];
    wrap.appendChild(el);
    var i = 0;
    var tid = setInterval(function () {
      i = (i + 1) % phrases.length;
      el.textContent = phrases[i];
    }, 2000);
    return function () {
      clearInterval(tid);
      host.textContent = "";
    };
  }

  function mountGlitchText(host) {
    var wrap = hostShell(host, "demo-text-glitch anim-demo-text");
    var lab = previewLabel();
    wrap.setAttribute("data-text", lab);
    wrap.textContent = lab;
    return function () {
      host.textContent = "";
    };
  }

  function mountScrollVelocity(host) {
    var wrap = hostShell(host, "rb-scroll-velocity");
    wrap.style.overflow = "hidden";
    var inner = doc.createElement("div");
    inner.style.cssText = "display:inline-flex;white-space:nowrap;gap:2rem;font-weight:800;";
    var t = previewLabel() + "   ";
    for (var i = 0; i < 5; i++) {
      var s = doc.createElement("span");
      s.textContent = t;
      inner.appendChild(s);
    }
    wrap.appendChild(inner);
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var x = 0;
    var vx = 42;
    function tick() {
      x += vx * 0.022;
      if (x > 800) x = 0;
      inner.style.transform = "translateX(" + -x + "px)";
    }
    var tickFn = tick;
    w.gsap.ticker.add(tickFn);
    function wheel(e) {
      vx += Math.sign(e.deltaY) * 10;
      vx = Math.max(14, Math.min(160, vx));
    }
    host.addEventListener("wheel", wheel, { passive: true });
    wrap.style.cursor = "ew-resize";
    function nudge(e) {
      if (typeof e.movementX === "number" && e.movementX) {
        vx += e.movementX * 0.12;
        vx = Math.max(14, Math.min(200, vx));
      }
    }
    host.addEventListener("pointermove", nudge);
    return function () {
      w.gsap.ticker.remove(tickFn);
      host.removeEventListener("wheel", wheel);
      host.removeEventListener("pointermove", nudge);
      host.textContent = "";
    };
  }

  function mountShimmerText(host) {
    var wrap = hostShell(host, "rb-shimmer-text");
    var el = doc.createElement("div");
    el.textContent = previewLabel();
    el.style.cssText =
      "font-weight:800;font-size:clamp(0.78rem,2.2vw,0.95rem);background:linear-gradient(90deg,#444 0%,#888 30%,#fff 50%,#888 70%,#444 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;";
    wrap.appendChild(el);
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    w.gsap.set(el, { backgroundPosition: "200% center" });
    var tw = rbTo(el, { backgroundPosition: "-200% center", duration: 2.5, ease: "none", repeat: -1 });
    return function () {
      tw.kill();
      host.textContent = "";
    };
  }

  function mountTextAnimate(host) {
    var wrap = hostShell(host, "rb-text-animate");
    wrap.style.overflow = "hidden";
    wrap.style.perspective = "480px";
    wrap.style.transformStyle = "preserve-3d";
    var lab = previewLabel();
    var frag = doc.createDocumentFragment();
    var i;
    for (i = 0; i < lab.length; i++) {
      var ch = lab.charAt(i);
      var sp = doc.createElement("span");
      sp.style.display = "inline-block";
      sp.style.willChange = "transform, opacity, filter";
      sp.style.transformStyle = "preserve-3d";
      sp.textContent = ch === " " ? "\u00A0" : ch;
      frag.appendChild(sp);
    }
    wrap.appendChild(frag);
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var spans = wrap.querySelectorAll("span");

    var master = rbTimeline({ repeat: -1, repeatDelay: 0.55 });
    master.fromTo(
      spans,
      V({
        opacity: 0,
        y: 20,
        filter: "blur(8px)",
        rotationX: -14,
        transformOrigin: "50% 100%",
        force3D: true,
      }),
      V({
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        rotationX: 0,
        duration: 0.58,
        stagger: 0.03,
        ease: "power3.out",
      })
    );
    master.to(
      spans,
      V({
        opacity: 0.12,
        y: -8,
        filter: "blur(4px)",
        duration: 0.4,
        stagger: { each: 0.018, from: "end" },
        ease: "power2.in",
      }),
      "+=1.05"
    );

    return function () {
      master.kill();
      host.textContent = "";
    };
  }

  function mountDiaTextReveal(host) {
    var wrap = hostShell(host, "rb-dia-text");
    wrap.style.cursor = "pointer";
    var lab = previewLabel();
    lab.split("").forEach(function (ch) {
      var sp = doc.createElement("span");
      sp.textContent = ch === " " ? "\u00A0" : ch;
      sp.style.cssText =
        "display:inline-block;margin:0 1px;padding:2px 5px;clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%);opacity:0.22;transform:scale(0.82);";
      wrap.appendChild(sp);
    });
    var spans = wrap.querySelectorAll("span");
    function revealIn() {
      if (!gsapAvail()) {
        spans.forEach(function (s) {
          s.style.opacity = "1";
          s.style.transform = "scale(1)";
        });
        return;
      }
      rbTo(spans, { opacity: 1, scale: 1, duration: 0.42, stagger: 0.03, ease: "back.out(1.35)", overwrite: "auto" });
    }
    function revealOut() {
      if (!gsapAvail()) {
        spans.forEach(function (s) {
          s.style.opacity = "0.22";
          s.style.transform = "scale(0.82)";
        });
        return;
      }
      rbTo(spans, {
        opacity: 0.22,
        scale: 0.82,
        duration: 0.32,
        stagger: { each: 0.018, from: "random" },
        ease: "power2.in",
        overwrite: "auto",
      });
    }
    if (gsapAvail() && !prefersReduce()) w.gsap.set(spans, { opacity: 0.22, scale: 0.82 });
    host.addEventListener("pointerenter", revealIn);
    host.addEventListener("pointerleave", revealOut);
    return function () {
      host.removeEventListener("pointerenter", revealIn);
      host.removeEventListener("pointerleave", revealOut);
      host.textContent = "";
    };
  }

  function mountText3DFlip(host) {
    var wrap = hostShell(host, "rb-text-3d-flip");
    wrap.style.cssText += "perspective:520px;cursor:pointer;";
    var inner = doc.createElement("div");
    inner.textContent = previewLabel();
    inner.style.cssText =
      "transform-style:preserve-3d;transition:transform .55s cubic-bezier(.2,.85,.25,1);font-weight:800;display:inline-block;";
    wrap.appendChild(inner);
    function onEnter() {
      inner.style.transform = "rotateX(-10deg) rotateY(16deg) translateZ(6px)";
    }
    function onLeave() {
      inner.style.transform = "rotateX(0) rotateY(0) translateZ(0)";
    }
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointerleave", onLeave);
    return function () {
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointerleave", onLeave);
      host.textContent = "";
    };
  }

  function mountAnimeSplittext(host) {
    var wrap = hostShell(host, "rb-anime-splittext");
    var label = previewLabel();
    var words = label.split(/\s+/);
    words.forEach(function (word, wi) {
      var ws = doc.createElement("span");
      ws.style.display = "inline-block";
      ws.style.marginRight = "0.28em";
      ws.dataset.line = String(wi % 2);
      word.split("").forEach(function (ch) {
        var cs = doc.createElement("span");
        cs.textContent = ch;
        cs.style.display = "inline-block";
        cs.dataset.line = ws.dataset.line;
        ws.appendChild(cs);
      });
      wrap.appendChild(ws);
    });
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var wordEls = w.gsap.utils.toArray(wrap.children);
    var charEls = [];
    wordEls.forEach(function (ws) {
      w.gsap.utils.toArray(ws.children).forEach(function (c) {
        charEls.push(c);
      });
    });
    var tl = rbTimeline({ repeat: -1, repeatDelay: 0.45, defaults: { ease: "power3.inOut" } });
    tl.to(
      wordEls,
      V({
        y: function (i) {
          return i % 2 ? "0.55em" : "-0.55em";
        },
        duration: 0.55,
        stagger: 0.07,
      })
    )
      .to(wordEls, V({ y: 0, duration: 0.55, stagger: 0.07 }), "-=0.2")
      .to(
        charEls,
        V({
          y: function (i, el) {
            return +el.dataset.line ? "0.4em" : "-0.4em";
          },
          duration: 0.45,
          stagger: { amount: 0.38, from: "random" },
        }),
        0
      )
      .to(charEls, V({ y: 0, duration: 0.45, stagger: { amount: 0.32, from: "random" } }), 0.35);
    return function () {
      tl.kill();
      host.textContent = "";
    };
  }

  /** Readdy CN text-effects gallery — vanilla previews (https://effects-cn.readdy.co/text-effects) */
  function mountReaddyNeon(host) {
    var wrap = hostShell(host, "rb-readdy-neon");
    wrap.textContent = previewLabel();
    wrap.style.cssText +=
      ";color:#f8fafc;text-shadow:0 0 6px #60a5fa,0 0 16px #38bdf8,0 0 26px #6366f1,0 0 2px #fff;";
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var tl = rbTimeline({ repeat: -1 });
    tl.to(wrap, V({ opacity: 0.78, filter: "brightness(1.35)", duration: 0.05 }))
      .to(wrap, V({ opacity: 1, filter: "brightness(1)", duration: 0.08 }))
      .to(wrap, V({ opacity: 0.9, duration: 0.04 }))
      .to(wrap, V({ opacity: 1, duration: 0.1 }))
      .to({}, V({ duration: 0.55 }))
      .to(wrap, V({ opacity: 0.82, duration: 0.04 }))
      .to(wrap, V({ opacity: 1, duration: 0.12 }))
      .to({}, V({ duration: 1.1 }));
    return function () {
      tl.kill();
      host.textContent = "";
    };
  }

  function mountReaddyTypewriter(host) {
    var wrap = hostShell(host, "rb-readdy-typewriter");
    var full = previewLabel();
    var line = doc.createElement("span");
    var caret = doc.createElement("span");
    caret.textContent = "\u2588";
    caret.style.cssText = "display:inline-block;width:0.45ch;margin-left:1px;font-weight:400;";
    wrap.appendChild(line);
    wrap.appendChild(caret);
    wrap.style.fontVariantLigatures = "none";
    if (!gsapAvail() || prefersReduce()) {
      line.textContent = full;
      return noopCleanup;
    }
    var blink = rbTo(caret, {
      opacity: 0.18,
      duration: 0.36,
      repeat: -1,
      yoyo: true,
      ease: "power1.inOut",
    });
    var tl = rbTimeline({ repeat: -1, repeatDelay: 0.85 });
    tl.call(function () {
      line.textContent = "";
    });
    full.split("").forEach(function (raw, idx) {
      var ch = raw === " " ? "\u00A0" : raw;
      tl.call(
        function (c) {
          line.textContent += c;
        },
        [ch],
        idx === 0 ? 0 : "+=0.052"
      );
    });
    tl.to({}, V({ duration: 0.55 }));
    return function () {
      tl.kill();
      blink.kill();
      host.textContent = "";
    };
  }

  function mountReaddyGradientFlow(host) {
    var wrap = hostShell(host, "rb-readdy-gradient-flow");
    wrap.textContent = previewLabel();
    wrap.style.cssText +=
      ";background:linear-gradient(95deg,#22d3ee 0%,#a78bfa 35%,#f472b6 65%,#22d3ee 100%);background-size:220% 100%;background-position:0% 50%;-webkit-background-clip:text;background-clip:text;color:transparent;";
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var t = rbTo(wrap, {
      backgroundPosition: "200% 50%",
      duration: 3.2,
      ease: "none",
      repeat: -1,
    });
    return function () {
      t.kill();
      host.textContent = "";
    };
  }

  function mountReaddyLetterBounce(host) {
    var wrap = hostShell(host, "rb-readdy-letter-bounce");
    var label = previewLabel();
    var i,
      ch,
      span,
      frag = doc.createDocumentFragment();
    for (i = 0; i < label.length; i++) {
      ch = label.charAt(i);
      span = doc.createElement("span");
      span.style.display = "inline-block";
      if (ch === " ") span.innerHTML = "&nbsp;";
      else span.textContent = ch;
      frag.appendChild(span);
    }
    wrap.appendChild(frag);
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var chars = wrap.querySelectorAll("span");
    var tl = rbTimeline({ repeat: -1 });
    tl.to(chars, V({ y: -10, duration: 0.38, stagger: { each: 0.04 }, ease: "power1.out" })).to(
      chars,
      V({
        y: 0,
        duration: 0.38,
        stagger: { each: 0.04 },
        ease: "power1.in",
      })
    );
    return function () {
      tl.kill();
      host.textContent = "";
    };
  }

  function mountReaddyShimmerScan(host) {
    var wrap = hostShell(host, "rb-readdy-shimmer-scan");
    wrap.style.cssText += ";position:relative;display:inline-block;overflow:hidden;";
    var inner = doc.createElement("span");
    inner.textContent = previewLabel();
    inner.style.cssText = "position:relative;z-index:1;";
    var scan = doc.createElement("span");
    scan.setAttribute("aria-hidden", "true");
    scan.style.cssText =
      "pointer-events:none;position:absolute;inset:-40% -90%;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,0.92) 50%,transparent 62%);mix-blend-mode:overlay;transform:translateX(-55%);";
    wrap.appendChild(inner);
    wrap.appendChild(scan);
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var t = rbTo(scan, { xPercent: 210, duration: 2.4, ease: "none", repeat: -1 });
    return function () {
      t.kill();
      host.textContent = "";
    };
  }

  function mountReaddyWaveLetters(host) {
    var wrap = hostShell(host, "rb-readdy-wave-letters");
    var label = previewLabel();
    var i,
      ch,
      span,
      frag = doc.createDocumentFragment();
    for (i = 0; i < label.length; i++) {
      ch = label.charAt(i);
      span = doc.createElement("span");
      span.style.display = "inline-block";
      if (ch === " ") span.innerHTML = "&nbsp;";
      else span.textContent = ch;
      frag.appendChild(span);
    }
    wrap.appendChild(frag);
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var chars = wrap.querySelectorAll("span");
    var tweens = [];
    chars.forEach(function (el, idx) {
      tweens.push(
        rbTo(el, {
          y: -7,
          duration: 0.55,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: idx * 0.06,
        })
      );
    });
    return function () {
      tweens.forEach(function (tw) {
        tw.kill();
      });
      host.textContent = "";
    };
  }

  function mountReaddyBlurReveal(host) {
    var wrap = hostShell(host, "rb-readdy-blur-reveal");
    wrap.textContent = previewLabel();
    wrap.style.willChange = "filter, opacity";
    function run() {
      if (!gsapAvail()) return;
      rbFromTo(
        wrap,
        { filter: "blur(12px)", opacity: 0.15, scale: 0.98 },
        { filter: "blur(0px)", opacity: 1, scale: 1, duration: 1.15, ease: "power2.out" }
      );
    }
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    run();
    host.addEventListener("pointerenter", run);
    return function () {
      w.gsap.killTweensOf(wrap);
      host.removeEventListener("pointerenter", run);
      host.textContent = "";
    };
  }

  function mountReaddyStrokeDraw(host) {
    var wrap = hostShell(host, "rb-readdy-stroke-draw");
    wrap.textContent = previewLabel();
    wrap.style.cssText += ";overflow:hidden;display:inline-block;";
    function run() {
      if (!gsapAvail()) return;
      rbFromTo(
        wrap,
        { clipPath: "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0)", duration: 1.35, ease: "power2.inOut" }
      );
    }
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            run();
            io.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );
    io.observe(host);
    function replayDraw() {
      w.gsap.set(wrap, { clipPath: "inset(0 100% 0 0)" });
      run();
    }
    host.addEventListener("pointerenter", replayDraw);
    return function () {
      w.gsap.killTweensOf(wrap);
      io.disconnect();
      host.removeEventListener("pointerenter", replayDraw);
      host.textContent = "";
    };
  }

  function mountReaddySlideLetters(host) {
    var wrap = hostShell(host, "rb-readdy-slide-letters");
    var label = previewLabel();
    var i,
      ch,
      span,
      frag = doc.createDocumentFragment();
    for (i = 0; i < label.length; i++) {
      ch = label.charAt(i);
      span = doc.createElement("span");
      span.style.display = "inline-block";
      if (ch === " ") span.innerHTML = "&nbsp;";
      else span.textContent = ch;
      frag.appendChild(span);
    }
    wrap.appendChild(frag);
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var chars = wrap.querySelectorAll("span");
    function play() {
      w.gsap.killTweensOf(chars);
      w.gsap.set(chars, { y: 14, opacity: 0 });
      rbTo(chars, {
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: "power3.out",
        stagger: 0.045,
        overwrite: "auto",
      });
    }
    play();
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            play();
            io.disconnect();
          }
        });
      },
      { threshold: 0.12 }
    );
    io.observe(host);
    host.addEventListener("pointerenter", play);
    return function () {
      w.gsap.killTweensOf(chars);
      io.disconnect();
      host.removeEventListener("pointerenter", play);
      host.textContent = "";
    };
  }

  function mountReaddyFlyInChars(host) {
    var wrap = hostShell(host, "rb-readdy-fly-in-chars");
    var label = previewLabel();
    var i,
      ch,
      span,
      frag = doc.createDocumentFragment();
    for (i = 0; i < label.length; i++) {
      ch = label.charAt(i);
      span = doc.createElement("span");
      span.style.display = "inline-block";
      if (ch === " ") span.innerHTML = "&nbsp;";
      else span.textContent = ch;
      frag.appendChild(span);
    }
    wrap.appendChild(frag);
    if (!gsapAvail() || prefersReduce()) return noopCleanup;
    var rng = w.gsap.utils.random;
    var chars = wrap.querySelectorAll("span");
    function play() {
      w.gsap.killTweensOf(chars);
      chars.forEach(function (el) {
        w.gsap.set(el, {
          x: rng(-120, 120),
          y: rng(-80, 80),
          opacity: 0,
          rotation: rng(-25, 25),
        });
      });
      rbTo(chars, {
        x: 0,
        y: 0,
        opacity: 1,
        rotation: 0,
        duration: 0.85,
        ease: "power3.out",
        stagger: { amount: 0.55, from: "random" },
        overwrite: "auto",
      });
    }
    play();
    host.addEventListener("pointerenter", play);
    return function () {
      w.gsap.killTweensOf(chars);
      host.removeEventListener("pointerenter", play);
      host.textContent = "";
    };
  }

  function mountReaddyBilingualHover(host) {
    var wrap = hostShell(host, "rb-readdy-bilingual-hover");
    wrap.style.cssText += ";position:relative;min-height:2.4rem;cursor:default;";
    var en = doc.createElement("div");
    en.textContent = previewLabel();
    en.style.cssText =
      "transition:opacity .35s ease;position:relative;z-index:1;";
    var zh = doc.createElement("div");
    zh.textContent = "\u4f60\u597d\uff0cReaddy\uff01";
    zh.style.cssText =
      "position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);opacity:0;transition:opacity .35s ease;pointer-events:none;";
    wrap.appendChild(en);
    wrap.appendChild(zh);
    function onIn() {
      en.style.opacity = "0";
      zh.style.opacity = "1";
    }
    function onOut() {
      en.style.opacity = "1";
      zh.style.opacity = "0";
    }
    host.addEventListener("pointerenter", onIn);
    host.addEventListener("pointerleave", onOut);
    return function () {
      host.removeEventListener("pointerenter", onIn);
      host.removeEventListener("pointerleave", onOut);
      host.textContent = "";
    };
  }

  function mountVariableProximity(host) {
    return mountTextPressure(host);
  }

  function mountCountUp(host) {
    var wrap = hostShell(host, "rb-count-up");
    wrap.textContent = "0";
    if (!gsapAvail() || prefersReduce()) {
      wrap.textContent = String(previewLabel().length);
      return noopCleanup;
    }
    var obj = { n: 0 };
    var target = previewLabel().length;
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) {
            rbTo(obj, {
              n: target,
              duration: 1.6,
              ease: "power2.out",
              onUpdate: function () {
                wrap.textContent = String(Math.round(obj.n));
              },
            });
            io.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    io.observe(host);
    return function () {
      w.gsap.killTweensOf(obj);
      io.disconnect();
      host.textContent = "";
    };
  }

  function mountFallback(host, slug) {
    var wrap = hostShell(host, "rb-fallback");
    wrap.innerHTML =
      '<span style="opacity:.85">' +
      previewLabel() +
      '</span><div style="font-size:0.58rem;font-weight:500;opacity:.65;margin-top:6px;">' +
      slug +
      "</div>";
    return function () {
      host.textContent = "";
    };
  }

  var ROUTE = {
    "split-text": function (h) {
      return mountSplitCharsAnimation(h, "anim-demo-text demo-split-text", { replayOnHover: true });
    },
    "blur-text": mountBlurText,
    "circular-text": mountCircularText,
    "text-type": mountTextType,
    shuffle: mountShuffle,
    "shiny-text": mountShinyText,
    "text-pressure": mountTextPressure,
    "curved-loop": mountCurvedLoop,
    "gradient-text": mountGradientText,
    "scroll-float": mountScrollFloat,
    "rotating-text": mountRotatingText,
    "scroll-velocity": mountScrollVelocity,
    "shimmer-text": mountShimmerText,
    "text-animate": mountTextAnimate,
    "dia-text-reveal": mountDiaTextReveal,
    "text-3d-flip": mountText3DFlip,
    "anime-splittext": mountAnimeSplittext,
    "readdy-neon": mountReaddyNeon,
    "readdy-typewriter": mountReaddyTypewriter,
    "readdy-gradient-flow": mountReaddyGradientFlow,
    "readdy-letter-bounce": mountReaddyLetterBounce,
    "readdy-shimmer-scan": mountReaddyShimmerScan,
    "readdy-wave-letters": mountReaddyWaveLetters,
    "readdy-blur-reveal": mountReaddyBlurReveal,
    "readdy-stroke-draw": mountReaddyStrokeDraw,
    "readdy-slide-letters": mountReaddySlideLetters,
    "readdy-fly-in-chars": mountReaddyFlyInChars,
    "readdy-bilingual-hover": mountReaddyBilingualHover,
  };

  w.mountSplitCharsAnimation = mountSplitCharsAnimation;
  w.mountReactbitsTextInpage = function (host, slug) {
    if (w.gsap && w.ScrollTrigger && !w.__rbScrollTriggerRegistered) {
      try {
        w.gsap.registerPlugin(w.ScrollTrigger);
        w.__rbScrollTriggerRegistered = true;
      } catch (eSt) {}
    }
    var safe = String(slug || "").replace(/[^a-z0-9-]/g, "");
    if (!host || !safe) return noopCleanup;
    var fn = ROUTE[safe] || mountFallback;
    try {
      return fn(host) || noopCleanup;
    } catch (err) {
      console.warn("mountReactbitsTextInpage", safe, err);
      return mountFallback(host, safe);
    }
  };
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : {});
