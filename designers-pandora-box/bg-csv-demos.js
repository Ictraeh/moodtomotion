/**
 * Background previews for mood-motion-demo.html — from background animations.csv
 * Vanilla DOM + GSAP (no iframe). Interactive slugs use pointer events when interactive=true.
 */
(function (w) {
  "use strict";
  function K(fn) {
    return function () {
      try {
        fn();
      } catch (e) {}
    };
  }
  function needG(host) {
    var g = w.gsap;
    if (!g || !g.to) {
      host.innerHTML =
        '<div style="padding:12px;font-size:0.7rem;color:var(--muted);text-align:center">GSAP</div>';
      return null;
    }
    return g;
  }

  function canvasFit(host, c) {
    var r = host.getBoundingClientRect();
    var dpr = Math.min(2, w.devicePixelRatio || 1);
    c.width = Math.max(40, (r.width || host.clientWidth) * dpr) | 0;
    c.height = Math.max(40, (r.height || host.clientHeight) * dpr) | 0;
    c.style.width = "100%";
    c.style.height = "100%";
    var ctx = c.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, dpr: dpr };
  }

  function dratio(g) {
    return (g.ticker.deltaRatio && g.ticker.deltaRatio()) || 1;
  }

  /** three.js for Vanta (0.5.24 targets WebGL1-friendly builds). */
  var VANTA_THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.134.0/build/three.min.js";
  var VANTA_URL_CLOUDS = "https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.clouds.min.js";
  var VANTA_URL_CLOUDS2 = "https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.clouds2.min.js";
  var VANTA_URL_HALO = "https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.halo.min.js";
  var VANTA_URL_DOTS = "https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.dots.min.js";

  var _scriptOnce = {};
  function loadScriptOnce(src) {
    if (_scriptOnce[src]) return _scriptOnce[src];
    _scriptOnce[src] = new Promise(function (resolve, reject) {
      var head = document.head || document.getElementsByTagName("head")[0];
      var ex = head.querySelector('script[src="' + src + '"]');
      if (ex) {
        if (ex.getAttribute("data-loaded") === "1") {
          resolve();
          return;
        }
        ex.addEventListener(
          "load",
          function () {
            resolve();
          },
          { once: true }
        );
        ex.addEventListener(
          "error",
          function () {
            reject(new Error(src));
          },
          { once: true }
        );
        return;
      }
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = function () {
        s.setAttribute("data-loaded", "1");
        resolve();
      };
      s.onerror = function () {
        reject(new Error(src));
      };
      head.appendChild(s);
    });
    return _scriptOnce[src];
  }

  function ensureThreeForVanta() {
    if (w.THREE && w.THREE.WebGLRenderer) return Promise.resolve();
    return loadScriptOnce(VANTA_THREE_CDN);
  }

  /** CLOUDS2 needs a real noise texture; npm build defaults to ./gallery/noise.png which does not exist. */
  function vantaClouds2TextureUrl() {
    try {
      return new URL("vanta-noise.png", w.location.href).href;
    } catch (e1) {
      return "vanta-noise.png";
    }
  }

  /**
   * @param {HTMLElement} host
   * @param {string} vantaScriptUrl
   * @param {"CLOUDS"|"CLOUDS2"|"HALO"|"DOTS"} effectKey
   * @param {boolean} interactive
   * @param {Object=} extraOpts merged into Vanta constructor options
   */
  function mountVanta(host, vantaScriptUrl, effectKey, interactive, extraOpts) {
    host.innerHTML = "";
    host.style.position = "relative";
    host.style.overflow = "hidden";
    host.style.minHeight = "80px";
    var effect = null;
    var ro = null;
    var destroyed = false;

    function showErr(msg) {
      if (destroyed) return;
      host.innerHTML =
        '<div style="padding:12px;font-size:0.68rem;color:var(--muted);text-align:center">' +
        String(msg || "Vanta error") +
        "</div>";
    }

    ensureThreeForVanta()
      .then(function () {
        return loadScriptOnce(vantaScriptUrl);
      })
      .then(function () {
        if (destroyed) return;
        var V = w.VANTA;
        var T = w.THREE;
        if (!V || typeof V[effectKey] !== "function" || !T) {
          showErr("THREE or VANTA." + effectKey + " not available");
          return;
        }
        try {
          var opts = {
            el: host,
            THREE: T,
            mouseControls: !!interactive,
            touchControls: !!interactive,
            gyroControls: false,
            minHeight: 100,
            minWidth: 100,
          };
          if (extraOpts && typeof extraOpts === "object") {
            var k;
            for (k in extraOpts) {
              if (Object.prototype.hasOwnProperty.call(extraOpts, k)) opts[k] = extraOpts[k];
            }
          }
          effect = V[effectKey](opts);
        } catch (err) {
          showErr("Vanta init failed");
          return;
        }
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if (!destroyed && effect && typeof effect.resize === "function") effect.resize();
          });
        });
        if (effect && typeof effect.resize === "function" && typeof ResizeObserver !== "undefined") {
          ro = new ResizeObserver(function () {
            if (!destroyed && effect && typeof effect.resize === "function") effect.resize();
          });
          ro.observe(host);
        }
      })
      .catch(function () {
        showErr("Could not load Vanta / Three.js (network?)");
      });

    return K(function () {
      destroyed = true;
      if (ro) {
        try {
          ro.disconnect();
        } catch (e0) {}
        ro = null;
      }
      if (effect && typeof effect.destroy === "function") {
        try {
          effect.destroy();
        } catch (e1) {}
      }
      effect = null;
      host.innerHTML = "";
    });
  }

  var DEMOS = {};

  /** React Bits Antigravity — THREE.InstancedMesh + same frame logic as Antigravity.jsx (fiber-free). */
  DEMOS.antigravity = function (host, g, interactive) {
    void g;
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#030014";

    var destroyed = false;
    var rafId = 0;
    var ro = null;
    var onWinResize = null;
    var renderer = null;
    var scene = null;
    var camera = null;
    var mesh = null;
    var geometry = null;
    var material = null;
    var dummy = null;
    var particles = null;
    var pointerNdc = { x: 0, y: 0 };
    var lastMousePos = { x: 0, y: 0 };
    var lastMouseMoveTime = 0;
    var virtualMouse = { x: 0, y: 0 };
    var clockStart = 0;

    var count = interactive ? 280 : 200;
    var magnetRadius = 10;
    var ringRadius = 10;
    var waveSpeed = 0.4;
    var waveAmplitude = 1;
    var particleSize = 2;
    var lerpSpeed = 0.1;
    var colorHex = "#FF9FFC";
    var autoAnimate = !interactive;
    var particleVariance = 1;
    var rotationSpeed = 0;
    var depthFactor = 1;
    var pulseSpeed = 3;
    var particleShape = "capsule";
    var fieldStrength = 10;

    function disposeAll() {
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      if (ro) {
        try {
          ro.disconnect();
        } catch (e0) {}
        ro = null;
      }
      if (interactive) {
        host.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerleave", onPointerLeave);
      }
      if (onWinResize) {
        w.removeEventListener("resize", onWinResize, false);
        onWinResize = null;
      }
      if (mesh && scene) {
        try {
          scene.remove(mesh);
        } catch (e1) {}
      }
      mesh = null;
      if (geometry) {
        try {
          geometry.dispose();
        } catch (e2) {}
        geometry = null;
      }
      if (material) {
        try {
          material.dispose();
        } catch (e3) {}
        material = null;
      }
      if (renderer) {
        try {
          if (renderer.domElement && renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        } catch (e4) {}
        try {
          renderer.forceContextLoss();
        } catch (e5) {}
        try {
          renderer.dispose();
        } catch (e6) {}
        renderer = null;
      }
      scene = null;
      camera = null;
      dummy = null;
      particles = null;
      host.innerHTML = "";
      host.style.cssText = "";
    }

    function viewportWorldSize(cam, rw, rh) {
      var dist = cam.position.z;
      var fov = (cam.fov * Math.PI) / 180;
      var vH = 2 * Math.tan(fov / 2) * dist;
      var vW = vH * (rw / Math.max(1, rh));
      return { width: vW, height: vH };
    }

    function initParticles(THREE, vw, vh) {
      var temp = [];
      var width = vw || 100;
      var height = vh || 100;
      var i;
      for (i = 0; i < count; i++) {
        var t = Math.random() * 100;
        var factor = 20 + Math.random() * 100;
        var speed = 0.01 + Math.random() / 200;
        var xFactor = -50 + Math.random() * 100;
        var yFactor = -50 + Math.random() * 100;
        var zFactor = -50 + Math.random() * 100;
        var x = (Math.random() - 0.5) * width;
        var y = (Math.random() - 0.5) * height;
        var z = (Math.random() - 0.5) * 20;
        var randomRadiusOffset = (Math.random() - 0.5) * 2;
        temp.push({
          t: t,
          factor: factor,
          speed: speed,
          xFactor: xFactor,
          yFactor: yFactor,
          zFactor: zFactor,
          mx: x,
          my: y,
          mz: z,
          cx: x,
          cy: y,
          cz: z,
          vx: 0,
          vy: 0,
          vz: 0,
          randomRadiusOffset: randomRadiusOffset,
        });
      }
      return temp;
    }

    function makeGeometry(THREE) {
      if (particleShape === "sphere") return new THREE.SphereGeometry(0.2, 16, 16);
      if (particleShape === "box") return new THREE.BoxGeometry(0.3, 0.3, 0.3);
      if (particleShape === "tetrahedron") return new THREE.TetrahedronGeometry(0.3);
      if (THREE.CapsuleGeometry) return new THREE.CapsuleGeometry(0.1, 0.4, 4, 8);
      return new THREE.CylinderGeometry(0.1, 0.1, 0.45, 8, 1);
    }

    function onPointerMove(ev) {
      var rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    }

    function onPointerLeave() {
      pointerNdc.x = 0;
      pointerNdc.y = 0;
    }

    function bootstrap() {
      if (destroyed) return;
      var THREE = w.THREE;
      if (!THREE || !THREE.WebGLRenderer) {
        host.innerHTML =
          '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
        return;
      }

      clockStart = w.performance && w.performance.now ? w.performance.now() : Date.now();
      lastMouseMoveTime = clockStart;
      dummy = new THREE.Object3D();

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(35, 1, 0.1, 500);
      camera.position.set(0, 0, 50);

      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          premultipliedAlpha: false,
          powerPreference: "high-performance",
        });
      } catch (eR) {
        host.innerHTML =
          '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
        return;
      }
      renderer.setClearColor(0x030014, 1);
      renderer.setPixelRatio(Math.min(w.devicePixelRatio || 1, 2));
      var el = renderer.domElement;
      el.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none";
      host.appendChild(el);

      var rw0 = Math.max(1, host.clientWidth || host.offsetWidth || 1);
      var rh0 = Math.max(1, host.clientHeight || host.offsetHeight || 1);
      renderer.setSize(rw0, rh0);
      camera.aspect = rw0 / rh0;
      camera.updateProjectionMatrix();

      var vp0 = viewportWorldSize(camera, rw0, rh0);
      particles = initParticles(THREE, vp0.width, vp0.height);

      geometry = makeGeometry(THREE);
      material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex),
        toneMapped: false,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      });
      mesh = new THREE.InstancedMesh(geometry, material, count);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      scene.add(mesh);

      if (interactive) {
        host.addEventListener("pointermove", onPointerMove, { passive: true });
        host.addEventListener("pointerleave", onPointerLeave, { passive: true });
      }

      onWinResize = function () {
        if (destroyed || !renderer || !camera) return;
        var rw = Math.max(1, host.clientWidth || host.offsetWidth || 1);
        var rh = Math.max(1, host.clientHeight || host.offsetHeight || 1);
        renderer.setSize(rw, rh);
        camera.aspect = rw / rh;
        camera.updateProjectionMatrix();
      };

      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(onWinResize);
        ro.observe(host);
      }
      w.addEventListener("resize", onWinResize, false);

      function tick() {
        if (destroyed || !mesh || !camera || !renderer || !particles) return;
        rafId = w.requestAnimationFrame(tick);

        var nowMs = w.performance && w.performance.now ? w.performance.now() : Date.now();
        var elapsed = (nowMs - clockStart) * 0.001;

        var rw = Math.max(1, host.clientWidth || host.offsetWidth || 1);
        var rh = Math.max(1, host.clientHeight || host.offsetHeight || 1);
        var v = viewportWorldSize(camera, rw, rh);
        var m = pointerNdc;

        var mouseDist = Math.sqrt(Math.pow(m.x - lastMousePos.x, 2) + Math.pow(m.y - lastMousePos.y, 2));
        if (mouseDist > 0.001) {
          lastMouseMoveTime = nowMs;
          lastMousePos.x = m.x;
          lastMousePos.y = m.y;
        }

        var destX = (m.x * v.width) / 2;
        var destY = (m.y * v.height) / 2;
        if (autoAnimate && nowMs - lastMouseMoveTime > 2000) {
          destX = Math.sin(elapsed * 0.5) * (v.width / 4);
          destY = Math.cos(elapsed * 0.5 * 2) * (v.height / 4);
        }

        var smoothFactor = 0.05;
        virtualMouse.x += (destX - virtualMouse.x) * smoothFactor;
        virtualMouse.y += (destY - virtualMouse.y) * smoothFactor;

        var targetX = virtualMouse.x;
        var targetY = virtualMouse.y;
        var globalRotation = elapsed * rotationSpeed;

        var i;
        for (i = 0; i < particles.length; i++) {
          var particle = particles[i];
          var t = particle.t;
          var speed = particle.speed;
          var mx = particle.mx;
          var my = particle.my;
          var mz = particle.mz;
          var cz = particle.cz;
          var randomRadiusOffset = particle.randomRadiusOffset;

          particle.t += speed / 2;
          t = particle.t;

          var projectionFactor = 1 - cz / 50;
          var projectedTargetX = targetX * projectionFactor;
          var projectedTargetY = targetY * projectionFactor;

          var dx = mx - projectedTargetX;
          var dy = my - projectedTargetY;
          var dist = Math.sqrt(dx * dx + dy * dy);

          var targetPos = { x: mx, y: my, z: mz * depthFactor };

          if (dist < magnetRadius) {
            var angle = Math.atan2(dy, dx) + globalRotation;
            var wave = Math.sin(t * waveSpeed + angle) * (0.5 * waveAmplitude);
            var deviation = randomRadiusOffset * (5 / (fieldStrength + 0.1));
            var currentRingRadius = ringRadius + wave + deviation;
            targetPos.x = projectedTargetX + currentRingRadius * Math.cos(angle);
            targetPos.y = projectedTargetY + currentRingRadius * Math.sin(angle);
            targetPos.z = mz * depthFactor + Math.sin(t) * (1 * waveAmplitude * depthFactor);
          }

          particle.cx += (targetPos.x - particle.cx) * lerpSpeed;
          particle.cy += (targetPos.y - particle.cy) * lerpSpeed;
          particle.cz += (targetPos.z - particle.cz) * lerpSpeed;

          dummy.position.set(particle.cx, particle.cy, particle.cz);
          dummy.lookAt(projectedTargetX, projectedTargetY, particle.cz);
          dummy.rotateX(Math.PI / 2);

          var currentDistToMouse = Math.sqrt(
            Math.pow(particle.cx - projectedTargetX, 2) + Math.pow(particle.cy - projectedTargetY, 2)
          );
          var distFromRing = Math.abs(currentDistToMouse - ringRadius);
          var scaleFactor = 1 - distFromRing / 10;
          scaleFactor = Math.max(0, Math.min(1, scaleFactor));
          var finalScale =
            scaleFactor * (0.8 + Math.sin(t * pulseSpeed) * 0.2 * particleVariance) * particleSize;
          dummy.scale.set(finalScale, finalScale, finalScale);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }

        mesh.instanceMatrix.needsUpdate = true;
        renderer.render(scene, camera);
      }

      rafId = w.requestAnimationFrame(tick);
    }

    ensureThreeForVanta()
      .then(bootstrap)
      .catch(function () {
        if (!destroyed) {
          host.innerHTML =
            '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Three.js</div>';
        }
      });

    return K(function () {
      destroyed = true;
      disposeAll();
    });
  };

  /** React Bits Magic Rings — THREE ShaderMaterial fullscreen quad (matches MagicRings.jsx). */
  DEMOS["magic-rings"] = function (host, g, interactive) {
    void g;
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#030014";

    var destroyed = false;
    var rafId = 0;
    var ro = null;
    var onWinResize = null;
    var renderer = null;
    var scene = null;
    var camera = null;
    var mesh = null;
    var material = null;
    var geometry = null;

    var props = {
      color: "#fc42ff",
      colorTwo: "#42fcff",
      speed: 1,
      ringCount: 6,
      attenuation: 10,
      lineThickness: 2,
      baseRadius: 0.35,
      radiusStep: 0.1,
      scaleRate: 0.1,
      opacity: 1,
      blur: 0,
      noiseAmount: 0.1,
      rotation: 0,
      ringGap: 1.5,
      fadeIn: 0.7,
      fadeOut: 0.5,
      followMouse: !!interactive,
      mouseInfluence: 0.2,
      hoverScale: 1.2,
      parallax: 0.05,
      clickBurst: !!interactive,
    };

    var mouseRef = [0, 0];
    var smoothMouse = [0, 0];
    var hoverAmount = 0;
    var isHovered = false;
    var burst = 0;

    function disposeAll() {
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      if (onWinResize) {
        w.removeEventListener("resize", onWinResize, false);
        onWinResize = null;
      }
      if (ro) {
        try {
          ro.disconnect();
        } catch (e0) {}
        ro = null;
      }
      host.removeEventListener("mousemove", onMouseMove);
      host.removeEventListener("mouseenter", onMouseEnter);
      host.removeEventListener("mouseleave", onMouseLeave);
      host.removeEventListener("click", onClick);
      if (mesh && scene) {
        try {
          scene.remove(mesh);
        } catch (e1) {}
      }
      mesh = null;
      if (geometry) {
        try {
          geometry.dispose();
        } catch (e2) {}
        geometry = null;
      }
      if (material) {
        try {
          material.dispose();
        } catch (e3) {}
        material = null;
      }
      if (renderer) {
        try {
          if (renderer.domElement && renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        } catch (e4) {}
        try {
          renderer.forceContextLoss();
        } catch (e5) {}
        try {
          renderer.dispose();
        } catch (e6) {}
        renderer = null;
      }
      scene = null;
      camera = null;
      host.style.filter = "";
      host.innerHTML = "";
      host.style.cssText = "";
    }

    function onMouseMove(e) {
      var rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseRef[0] = (e.clientX - rect.left) / rect.width - 0.5;
      mouseRef[1] = -((e.clientY - rect.top) / rect.height - 0.5);
    }

    function onMouseEnter() {
      isHovered = true;
    }

    function onMouseLeave() {
      isHovered = false;
      mouseRef[0] = 0;
      mouseRef[1] = 0;
    }

    function onClick() {
      burst = 1;
    }

    var vertexShader =
      "void main() {\n" +
      "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n" +
      "}\n";

    var fragmentShader =
      "precision highp float;\n\n" +
      "uniform float uTime, uAttenuation, uLineThickness;\n" +
      "uniform float uBaseRadius, uRadiusStep, uScaleRate;\n" +
      "uniform float uOpacity, uNoiseAmount, uRotation, uRingGap;\n" +
      "uniform float uFadeIn, uFadeOut;\n" +
      "uniform float uMouseInfluence, uHoverAmount, uHoverScale, uParallax, uBurst;\n" +
      "uniform vec2 uResolution, uMouse;\n" +
      "uniform vec3 uColor, uColorTwo;\n" +
      "uniform int uRingCount;\n\n" +
      "const float HP = 1.5707963;\n" +
      "const float CYCLE = 3.45;\n\n" +
      "float fade(float t) {\n" +
      "  return t < uFadeIn ? smoothstep(0.0, uFadeIn, t) : 1.0 - smoothstep(uFadeOut, CYCLE - 0.2, t);\n" +
      "}\n\n" +
      "float ring(vec2 p, float ri, float cut, float t0, float px) {\n" +
      "  float t = mod(uTime + t0, CYCLE);\n" +
      "  float r = ri + t / CYCLE * uScaleRate;\n" +
      "  float d = abs(length(p) - r);\n" +
      "  float a = atan(abs(p.y), abs(p.x)) / HP;\n" +
      "  float th = max(1.0 - a, 0.5) * px * uLineThickness;\n" +
      "  float h = (1.0 - smoothstep(th, th * 1.5, d)) + 1.0;\n" +
      "  d += pow(cut * a, 3.0) * r;\n" +
      "  return h * exp(-uAttenuation * d) * fade(t);\n" +
      "}\n\n" +
      "void main() {\n" +
      "  float px = 1.0 / min(uResolution.x, uResolution.y);\n" +
      "  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution.xy) * px;\n" +
      "  float cr = cos(uRotation), sr = sin(uRotation);\n" +
      "  p = mat2(cr, -sr, sr, cr) * p;\n" +
      "  p -= uMouse * uMouseInfluence;\n" +
      "  float sc = mix(1.0, uHoverScale, uHoverAmount) + uBurst * 0.3;\n" +
      "  p /= sc;\n" +
      "  vec3 c = vec3(0.0);\n" +
      "  float rcf = max(float(uRingCount) - 1.0, 1.0);\n" +
      "  for (int i = 0; i < 10; i++) {\n" +
      "    if (i >= uRingCount) break;\n" +
      "    float fi = float(i);\n" +
      "    vec2 pr = p - fi * uParallax * uMouse;\n" +
      "    vec3 rc = mix(uColor, uColorTwo, fi / rcf);\n" +
      "    c = mix(c, rc, vec3(ring(pr, uBaseRadius + fi * uRadiusStep, pow(uRingGap, fi), i == 0 ? 0.0 : 2.95 * fi, px)));\n" +
      "  }\n" +
      "  c *= 1.0 + uBurst * 2.0;\n" +
      "  float n = fract(sin(dot(gl_FragCoord.xy + uTime * 100.0, vec2(12.9898, 78.233))) * 43758.5453);\n" +
      "  c += (n - 0.5) * uNoiseAmount;\n" +
      "  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)) * uOpacity);\n" +
      "}\n";

    function bootstrap() {
      if (destroyed) return;
      var THREE = w.THREE;
      if (!THREE || !THREE.WebGLRenderer) {
        host.innerHTML =
          '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
        return;
      }

      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          premultipliedAlpha: false,
          powerPreference: "high-performance",
        });
      } catch (eR) {
        host.innerHTML =
          '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
        return;
      }

      if (!renderer.capabilities.isWebGL2) {
        try {
          renderer.dispose();
        } catch (eW2) {}
        renderer = null;
        host.innerHTML =
          '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL 2</div>';
        return;
      }

      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(w.devicePixelRatio || 1, 2));
      var el = renderer.domElement;
      el.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none";
      host.appendChild(el);

      if (props.blur > 0) {
        host.style.filter = "blur(" + props.blur + "px)";
      }

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
      camera.position.z = 1;

      var p0 = props;
      var rc = Math.max(1, Math.min(10, p0.ringCount | 0));

      material = new THREE.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uAttenuation: { value: p0.attenuation },
          uResolution: { value: new THREE.Vector2(1, 1) },
          uColor: { value: new THREE.Color(p0.color) },
          uColorTwo: { value: new THREE.Color(p0.colorTwo) },
          uLineThickness: { value: p0.lineThickness },
          uBaseRadius: { value: p0.baseRadius },
          uRadiusStep: { value: p0.radiusStep },
          uScaleRate: { value: p0.scaleRate },
          uRingCount: { value: rc },
          uOpacity: { value: p0.opacity },
          uNoiseAmount: { value: p0.noiseAmount },
          uRotation: { value: (p0.rotation * Math.PI) / 180 },
          uRingGap: { value: p0.ringGap },
          uFadeIn: { value: p0.fadeIn },
          uFadeOut: { value: p0.fadeOut },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uMouseInfluence: { value: p0.followMouse ? p0.mouseInfluence : 0 },
          uHoverAmount: { value: 0 },
          uHoverScale: { value: p0.hoverScale },
          uParallax: { value: p0.parallax },
          uBurst: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: false,
      });

      geometry = new THREE.PlaneGeometry(1, 1);
      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      host.addEventListener("mousemove", onMouseMove, { passive: true });
      host.addEventListener("mouseenter", onMouseEnter, { passive: true });
      host.addEventListener("mouseleave", onMouseLeave, { passive: true });
      host.addEventListener("click", onClick, { passive: true });

      onWinResize = function () {
        if (destroyed || !renderer || !camera || !material) return;
        var rw = Math.max(1, host.clientWidth || host.offsetWidth || 1);
        var rh = Math.max(1, host.clientHeight || host.offsetHeight || 1);
        var dpr = Math.min(w.devicePixelRatio || 1, 2);
        renderer.setSize(rw, rh);
        renderer.setPixelRatio(dpr);
        material.uniforms.uResolution.value.set(rw * dpr, rh * dpr);
      };

      onWinResize();
      w.addEventListener("resize", onWinResize, false);
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(onWinResize);
        ro.observe(host);
      }

      function tick(t) {
        if (destroyed || !renderer || !scene || !camera || !material) return;
        rafId = w.requestAnimationFrame(tick);

        var p = props;
        smoothMouse[0] += (mouseRef[0] - smoothMouse[0]) * 0.08;
        smoothMouse[1] += (mouseRef[1] - smoothMouse[1]) * 0.08;
        hoverAmount += ((isHovered ? 1 : 0) - hoverAmount) * 0.08;
        burst *= 0.95;
        if (burst < 0.001) burst = 0;

        material.uniforms.uTime.value = t * 0.001 * p.speed;
        material.uniforms.uAttenuation.value = p.attenuation;
        material.uniforms.uColor.value.set(p.color);
        material.uniforms.uColorTwo.value.set(p.colorTwo);
        material.uniforms.uLineThickness.value = p.lineThickness;
        material.uniforms.uBaseRadius.value = p.baseRadius;
        material.uniforms.uRadiusStep.value = p.radiusStep;
        material.uniforms.uScaleRate.value = p.scaleRate;
        material.uniforms.uRingCount.value = Math.max(1, Math.min(10, p.ringCount | 0));
        material.uniforms.uOpacity.value = p.opacity;
        material.uniforms.uNoiseAmount.value = p.noiseAmount;
        material.uniforms.uRotation.value = (p.rotation * Math.PI) / 180;
        material.uniforms.uRingGap.value = p.ringGap;
        material.uniforms.uFadeIn.value = p.fadeIn;
        material.uniforms.uFadeOut.value = p.fadeOut;
        material.uniforms.uMouse.value.set(smoothMouse[0], smoothMouse[1]);
        material.uniforms.uMouseInfluence.value = p.followMouse ? p.mouseInfluence : 0;
        material.uniforms.uHoverAmount.value = hoverAmount;
        material.uniforms.uHoverScale.value = p.hoverScale;
        material.uniforms.uParallax.value = p.parallax;
        material.uniforms.uBurst.value = p.clickBurst ? burst : 0;

        renderer.render(scene, camera);
      }

      rafId = w.requestAnimationFrame(tick);
    }

    ensureThreeForVanta()
      .then(bootstrap)
      .catch(function () {
        if (!destroyed) {
          host.innerHTML =
            '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Three.js</div>';
        }
      });

    return K(function () {
      destroyed = true;
      disposeAll();
    });
  };

  /** React Bits LaserFlow — THREE RawShaderMaterial fullscreen triangle (see laser-flow-shaders.js). */
  DEMOS["laser-flow"] = function (host, g, interactive) {
    void g;
    void interactive;
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#000";

    var vertSrc = w.__LASER_FLOW_VERT__;
    var fragSrc = w.__LASER_FLOW_FRAG__;
    if (!vertSrc || !fragSrc) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">LaserFlow shaders</div>';
      return K();
    }

    /* Negative uBeamYFrac anchors the flare to the bottom of the preview (beam rises from lower edge). */
    var props = {
      wispDensity: 1,
      dpr: null,
      mouseSmoothTime: 0,
      mouseTiltStrength: 0.01,
      horizontalBeamOffset: 0.1,
      verticalBeamOffset: -0.42,
      flowSpeed: 0.35,
      verticalSizing: 2,
      horizontalSizing: 0.5,
      fogIntensity: 0.45,
      fogScale: 0.3,
      wispSpeed: 15,
      wispIntensity: 5,
      flowStrength: 0.25,
      decay: 1.1,
      falloffStart: 1.2,
      fogFallSpeed: 0.6,
      color: "#38BDF8",
    };

    var destroyed = false;
    var rafId = 0;
    var resizeRaf = 0;
    var renderer = null;
    var scene = null;
    var camera = null;
    var mesh = null;
    var material = null;
    var geometry = null;
    var clock = null;
    var ro = null;
    var io = null;
    var canvas = null;
    var onVis = null;
    var onMove = null;
    var onLeave = null;
    var onCtxLost = null;
    var onCtxRestored = null;

    var hasFaded = false;
    var fade = 0;
    var prevTime = 0;
    var rectRef = { left: 0, top: 0, width: 1, height: 1 };
    var lastSize = { width: 0, height: 0, dpr: 0 };
    var baseDpr = Math.min(w.devicePixelRatio || 1, 2);
    var currentDpr = baseDpr;
    var fpsSamples = [];
    var lastFpsCheck = w.performance && w.performance.now ? w.performance.now() : Date.now();
    var emaDt = 16.7;
    var paused = false;
    var inView = true;
    var lastDprChange = 0;
    var mouseTarget = { x: 0, y: 0 };
    var mouseSmooth = { x: 0, y: 0 };

    function hexToRgb(hex) {
      var c = String(hex || "#ffffff").trim();
      if (c.charAt(0) === "#") c = c.slice(1);
      if (c.length === 3) {
        c = c.charAt(0) + c.charAt(0) + c.charAt(1) + c.charAt(1) + c.charAt(2) + c.charAt(2);
      }
      var n = parseInt(c, 16);
      if (!isFinite(n) || n < 0) n = 0xffffff;
      return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
    }

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function syncPropsToUniforms(u) {
      if (!u) return;
      u.uWispDensity.value = props.wispDensity;
      u.uTiltScale.value = props.mouseTiltStrength;
      u.uBeamXFrac.value = props.horizontalBeamOffset;
      u.uBeamYFrac.value = props.verticalBeamOffset;
      u.uFlowSpeed.value = props.flowSpeed;
      u.uVLenFactor.value = props.verticalSizing;
      u.uHLenFactor.value = props.horizontalSizing;
      u.uFogIntensity.value = props.fogIntensity;
      u.uFogScale.value = props.fogScale;
      u.uWSpeed.value = props.wispSpeed;
      u.uWIntensity.value = props.wispIntensity;
      u.uFlowStrength.value = props.flowStrength;
      u.uDecay.value = props.decay;
      u.uFalloffStart.value = props.falloffStart;
      u.uFogFallSpeed.value = props.fogFallSpeed;
      var rgb = hexToRgb(props.color);
      u.uColor.value.set(rgb.r, rgb.g, rgb.b);
    }

    function disposeAll() {
      destroyed = true;
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      if (resizeRaf) w.cancelAnimationFrame(resizeRaf);
      resizeRaf = 0;
      if (ro) {
        try {
          ro.disconnect();
        } catch (e0) {}
        ro = null;
      }
      if (io) {
        try {
          io.disconnect();
        } catch (e1) {}
        io = null;
      }
      if (onVis && document.removeEventListener) {
        document.removeEventListener("visibilitychange", onVis, false);
        onVis = null;
      }
      if (canvas && onMove) {
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerdown", onMove);
        canvas.removeEventListener("pointerenter", onMove);
        canvas.removeEventListener("pointerleave", onLeave);
        canvas.removeEventListener("webglcontextlost", onCtxLost, false);
        canvas.removeEventListener("webglcontextrestored", onCtxRestored, false);
      }
      onMove = null;
      onLeave = null;
      onCtxLost = null;
      onCtxRestored = null;
      if (mesh && scene) {
        try {
          scene.remove(mesh);
        } catch (e2) {}
      }
      mesh = null;
      if (geometry) {
        try {
          geometry.dispose();
        } catch (e3) {}
        geometry = null;
      }
      if (material) {
        try {
          material.dispose();
        } catch (e4) {}
        material = null;
      }
      if (renderer) {
        try {
          if (canvas && canvas.parentNode === host) host.removeChild(canvas);
        } catch (e5) {}
        try {
          renderer.forceContextLoss();
        } catch (e6) {}
        try {
          renderer.dispose();
        } catch (e7) {}
        renderer = null;
      }
      canvas = null;
      scene = null;
      camera = null;
      clock = null;
      host.innerHTML = "";
      host.style.cssText = "";
    }

    function bootstrap() {
      if (destroyed) return;
      var THREE = w.THREE;
      if (!THREE || !THREE.WebGLRenderer) {
        host.innerHTML =
          '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">THREE</div>';
        return;
      }

      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: false,
          depth: false,
          stencil: false,
          powerPreference: "high-performance",
          premultipliedAlpha: false,
          preserveDrawingBuffer: false,
          failIfMajorPerformanceCaveat: false,
          logarithmicDepthBuffer: false,
        });
      } catch (eR) {
        host.innerHTML =
          '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
        return;
      }

      renderer.shadowMap.enabled = false;
      if (THREE.SRGBColorSpace !== undefined) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      } else if (THREE.sRGBEncoding !== undefined && renderer.outputEncoding !== undefined) {
        renderer.outputEncoding = THREE.sRGBEncoding;
      }
      renderer.setClearColor(0x000000, 1);
      baseDpr = Math.min(props.dpr != null ? props.dpr : w.devicePixelRatio || 1, 2);
      currentDpr = baseDpr;
      renderer.setPixelRatio(currentDpr);

      canvas = renderer.domElement;
      canvas.style.cssText =
        "position:absolute;top:0;left:0;width:100%;height:100%;display:block;touch-action:none";
      host.appendChild(canvas);

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
      );

      var uniforms = {
        iTime: { value: 0 },
        iResolution: { value: new THREE.Vector3(1, 1, 1) },
        iMouse: { value: new THREE.Vector4(0, 0, 0, 0) },
        uWispDensity: { value: props.wispDensity },
        uTiltScale: { value: props.mouseTiltStrength },
        uFlowTime: { value: 0 },
        uFogTime: { value: 0 },
        uBeamXFrac: { value: props.horizontalBeamOffset },
        uBeamYFrac: { value: props.verticalBeamOffset },
        uFlowSpeed: { value: props.flowSpeed },
        uVLenFactor: { value: props.verticalSizing },
        uHLenFactor: { value: props.horizontalSizing },
        uFogIntensity: { value: props.fogIntensity },
        uFogScale: { value: props.fogScale },
        uWSpeed: { value: props.wispSpeed },
        uWIntensity: { value: props.wispIntensity },
        uFlowStrength: { value: props.flowStrength },
        uDecay: { value: props.decay },
        uFalloffStart: { value: props.falloffStart },
        uFogFallSpeed: { value: props.fogFallSpeed },
        uColor: { value: new THREE.Vector3(1, 1, 1) },
        uFade: { value: hasFaded ? 1 : 0 },
      };
      syncPropsToUniforms(uniforms);
      fade = hasFaded ? 1 : 0;
      uniforms.uFade.value = fade;

      material = new THREE.RawShaderMaterial({
        vertexShader: vertSrc,
        fragmentShader: fragSrc,
        uniforms: uniforms,
        transparent: false,
        depthTest: false,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });

      mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      scene.add(mesh);

      clock = new THREE.Clock();
      prevTime = 0;

      function setSizeNow() {
        if (destroyed || !renderer || !uniforms) return;
        var ww = mountDimsW();
        var hh = mountDimsH();
        var pr = currentDpr;
        var sizeChanged = Math.abs(ww - lastSize.width) > 0.5 || Math.abs(hh - lastSize.height) > 0.5;
        var dprChanged = Math.abs(pr - lastSize.dpr) > 0.01;
        if (!sizeChanged && !dprChanged) return;
        lastSize.width = ww;
        lastSize.height = hh;
        lastSize.dpr = pr;
        renderer.setPixelRatio(pr);
        renderer.setSize(ww, hh, false);
        uniforms.iResolution.value.set(ww * pr, hh * pr, pr);
        var br = canvas.getBoundingClientRect();
        rectRef.left = br.left;
        rectRef.top = br.top;
        rectRef.width = br.width;
        rectRef.height = br.height;
        if (!paused) renderer.render(scene, camera);
      }

      function mountDimsW() {
        return Math.max(1, host.clientWidth || host.offsetWidth || 1);
      }

      function mountDimsH() {
        return Math.max(1, host.clientHeight || host.offsetHeight || 1);
      }

      function scheduleResize() {
        if (resizeRaf) w.cancelAnimationFrame(resizeRaf);
        resizeRaf = w.requestAnimationFrame(function () {
          resizeRaf = 0;
          setSizeNow();
        });
      }

      setSizeNow();
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(scheduleResize);
        ro.observe(host);
      }

      if (typeof IntersectionObserver !== "undefined") {
        io = new IntersectionObserver(
          function (entries) {
            var e = entries && entries[0];
            inView = e && "isIntersecting" in e ? !!e.isIntersecting : true;
          },
          { root: null, threshold: 0 }
        );
        io.observe(host);
      }

      onVis = function () {
        paused = !!document.hidden;
      };
      document.addEventListener("visibilitychange", onVis, false);

      function updateMouse(clientX, clientY) {
        var ratio = currentDpr;
        var x = clientX - rectRef.left;
        var y = clientY - rectRef.top;
        var hb = rectRef.height * ratio;
        mouseTarget.x = x * ratio;
        mouseTarget.y = hb - y * ratio;
      }

      onMove = function (ev) {
        updateMouse(ev.clientX, ev.clientY);
      };
      onLeave = function () {
        mouseTarget.x = 0;
        mouseTarget.y = 0;
      };
      canvas.addEventListener("pointermove", onMove, { passive: true });
      canvas.addEventListener("pointerdown", onMove, { passive: true });
      canvas.addEventListener("pointerenter", onMove, { passive: true });
      canvas.addEventListener("pointerleave", onLeave, { passive: true });

      onCtxLost = function (e) {
        if (e && e.preventDefault) e.preventDefault();
        paused = true;
      };
      onCtxRestored = function () {
        paused = false;
        scheduleResize();
      };
      canvas.addEventListener("webglcontextlost", onCtxLost, false);
      canvas.addEventListener("webglcontextrestored", onCtxRestored, false);

      function adjustDprIfNeeded(now) {
        var elapsed = now - lastFpsCheck;
        if (elapsed < 750) return;
        if (fpsSamples.length === 0) {
          lastFpsCheck = now;
          return;
        }
        var sum = 0;
        var j;
        for (j = 0; j < fpsSamples.length; j++) sum += fpsSamples[j];
        var avgFps = sum / fpsSamples.length;
        var next = currentDpr;
        var base = baseDpr;
        if (avgFps < 50) {
          next = clamp(currentDpr * 0.85, 0.6, base);
        } else if (avgFps > 58 && currentDpr < base) {
          next = clamp(currentDpr * 1.1, 0.6, base);
        }
        if (Math.abs(next - currentDpr) > 0.01 && now - lastDprChange > 2000) {
          currentDpr = next;
          lastDprChange = now;
          setSizeNow();
        }
        fpsSamples.length = 0;
        lastFpsCheck = now;
      }

      function animate() {
        if (destroyed) return;
        rafId = w.requestAnimationFrame(animate);
        if (paused || !inView || !renderer || !uniforms || !clock) return;

        var t = clock.getElapsedTime();
        var dt = Math.max(0, t - prevTime);
        prevTime = t;

        var dtMs = dt * 1000;
        emaDt = emaDt * 0.9 + dtMs * 0.1;
        fpsSamples.push(1000 / Math.max(1, emaDt));

        uniforms.iTime.value = t;
        var cdt = Math.min(0.033, Math.max(0.001, dt));
        uniforms.uFlowTime.value += cdt;
        uniforms.uFogTime.value += cdt;

        if (!hasFaded) {
          fade = Math.min(1, fade + cdt / 1.0);
          uniforms.uFade.value = fade;
          if (fade >= 1) hasFaded = true;
        }

        var tau = Math.max(1e-3, props.mouseSmoothTime);
        var alpha = 1 - Math.exp(-cdt / tau);
        mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * alpha;
        mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * alpha;
        uniforms.iMouse.value.set(mouseSmooth.x, mouseSmooth.y, 0, 0);

        renderer.render(scene, camera);

        var nowMs = w.performance && w.performance.now ? w.performance.now() : Date.now();
        adjustDprIfNeeded(nowMs);
      }

      rafId = w.requestAnimationFrame(animate);
    }

    ensureThreeForVanta()
      .then(bootstrap)
      .catch(function () {
        if (!destroyed) {
          host.innerHTML =
            '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">THREE</div>';
        }
      });

    return K(disposeAll);
  };

  DEMOS["magnet-lines"] = function (host, g, interactive) {
    host.style.background = "radial-gradient(ellipse 100% 100% at 50% 50%,#0b1224 0%,#030014 100%)";
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 200 120");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    host.appendChild(svg);
    var lines = [],
      gx = 100,
      gy = 60,
      a,
      b;
    for (a = 0; a < 10; a++)
      for (b = 0; b < 6; b++) {
        var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("stroke", "rgba(56,189,248,0.45)");
        line.setAttribute("stroke-width", "0.75");
        line.setAttribute("stroke-linecap", "round");
        svg.appendChild(line);
        lines.push({ el: line, bx: a * 20 + 10, by: b * 20 + 10 });
      }
    function mv(ev) {
      var r = host.getBoundingClientRect();
      gx = ((ev.clientX - r.left) / r.width) * 200;
      gy = ((ev.clientY - r.top) / r.height) * 120;
    }
    if (interactive) host.addEventListener("pointermove", mv);
    var id = g.ticker.add(function () {
      var i,
        L,
        dx,
        dy,
        ang,
        len = 14;
      for (i = 0; i < lines.length; i++) {
        L = lines[i];
        dx = gx - L.bx;
        dy = gy - L.by;
        ang = Math.atan2(dy, dx);
        L.el.setAttribute("x1", L.bx - Math.cos(ang) * len * 0.3);
        L.el.setAttribute("y1", L.by - Math.sin(ang) * len * 0.3);
        L.el.setAttribute("x2", L.bx + Math.cos(ang) * len);
        L.el.setAttribute("y2", L.by + Math.sin(ang) * len);
      }
    });
    return K(function () {
      g.ticker.remove(id);
      if (interactive) host.removeEventListener("pointermove", mv);
      host.style.background = "";
      host.innerHTML = "";
    });
  };

  DEMOS["ghost-cursor"] = function (host, g, interactive) {
    host.innerHTML =
      '<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#0f172a 0%,#030014 100%)"></div>';
    var ghosts = [],
      gi;
    for (gi = 0; gi < 12; gi++) {
      var gh = document.createElement("div");
      var sz = 28 + gi * 5;
      gh.style.cssText =
        "position:absolute;width:" +
        sz +
        "px;height:" +
        sz +
        "px;border-radius:50%;pointer-events:none;left:50%;top:50%;margin:-" +
        sz * 0.5 +
        "px 0 0 -" +
        sz * 0.5 +
        "px;border:1px solid rgba(125,211,252," +
        (0.42 - gi * 0.028) +
        ");box-shadow:0 0 " +
        (14 + gi * 3) +
        "px rgba(167,139,250," +
        (0.22 - gi * 0.014) +
        ")";
      gh.style.opacity = String(0.5 - gi * 0.035);
      host.appendChild(gh);
      ghosts.push(gh);
    }
    var tx = host.clientWidth * 0.5,
      ty = host.clientHeight * 0.5,
      px = tx,
      py = ty;
    function mv(ev) {
      var b = host.getBoundingClientRect();
      tx = ev.clientX - b.left;
      ty = ev.clientY - b.top;
    }
    if (interactive) host.addEventListener("pointermove", mv);
    var id = g.ticker.add(function () {
      var d = dratio(g);
      px += (tx - px) * 0.18 * d;
      py += (ty - py) * 0.18 * d;
      var i;
      for (i = ghosts.length - 1; i > 0; i--) {
        ghosts[i].style.left = ghosts[i - 1].style.left;
        ghosts[i].style.top = ghosts[i - 1].style.top;
      }
      ghosts[0].style.left = px + "px";
      ghosts[0].style.top = py + "px";
    });
    return K(function () {
      g.ticker.remove(id);
      if (interactive) host.removeEventListener("pointermove", mv);
      host.innerHTML = "";
    });
  };

  DEMOS["shape-blur"] = function (host, g, interactive) {
    host.innerHTML =
      '<div style="position:absolute;inset:0;background:#030014"></div><div class="_sb2" style="position:absolute;width:62%;height:52%;left:10%;top:18%;border-radius:38%;background:linear-gradient(160deg,rgba(56,189,248,0.35),rgba(167,139,250,0.25));filter:blur(32px);opacity:0.75"></div><div class="_sb" style="position:absolute;width:52%;height:44%;left:24%;top:30%;border-radius:32%;background:linear-gradient(135deg,rgba(244,114,182,0.5),rgba(124,156,255,0.45));filter:blur(22px);transform:rotate(-8deg)"></div>';
    var sb = host.querySelector("._sb"),
      sb2 = host.querySelector("._sb2"),
      mx = 0.5,
      my = 0.5;
    function mv(ev) {
      var b = host.getBoundingClientRect();
      mx = (ev.clientX - b.left) / b.width;
      my = (ev.clientY - b.top) / b.height;
    }
    if (interactive) host.addEventListener("pointermove", mv);
    var tw = g.to(sb, {
      repeat: -1,
      duration: 0.38,
      onRepeat: function () {
        var blur = interactive ? 8 + (1 - Math.hypot(mx - 0.5, my - 0.5)) * 26 : 14 + Math.sin(Date.now() / 420) * 5;
        sb.style.filter = "blur(" + blur + "px)";
        sb.style.left = 24 + (mx - 0.5) * 22 + "%";
        sb.style.top = 30 + (my - 0.5) * 18 + "%";
        sb2.style.left = 10 + (0.5 - mx) * 12 + "%";
        sb2.style.top = 18 + (my - 0.5) * 10 + "%";
      },
    });
    var rot = g.to(sb, { rotation: 14, duration: 5.5, repeat: -1, yoyo: true, ease: "sine.inOut" });
    var rot2 = g.to(sb2, { rotation: -10, duration: 6.2, repeat: -1, yoyo: true, ease: "sine.inOut" });
    return K(function () {
      tw.kill();
      rot.kill();
      rot2.kill();
      if (interactive) host.removeEventListener("pointermove", mv);
      host.innerHTML = "";
    });
  };

  /** Additive fluid blobs — echo of React Bits Liquid Ether (2D, no WebGL). */
  DEMOS["liquid-ether"] = function (host, g, interactive) {
    host.innerHTML = "";
    var c = document.createElement("canvas");
    c.style.cssText = "position:absolute;inset:0;display:block";
    host.appendChild(c);
    var mx = 0.5,
      my = 0.5,
      t = 0;
    var blobs = [
      { x: 0.32, y: 0.42, r: 0.5, ax: 0.11, ay: 0.08, c: "rgba(56,189,248," },
      { x: 0.68, y: 0.48, r: 0.44, ax: -0.09, ay: 0.09, c: "rgba(232,121,249," },
      { x: 0.52, y: 0.58, r: 0.38, ax: 0.07, ay: -0.1, c: "rgba(167,139,250," },
      { x: 0.45, y: 0.35, r: 0.32, ax: -0.05, ay: 0.06, c: "rgba(52,211,153," },
    ];
    function mv(ev) {
      var r = host.getBoundingClientRect();
      mx = (ev.clientX - r.left) / r.width;
      my = (ev.clientY - r.top) / r.height;
    }
    if (interactive) host.addEventListener("pointermove", mv);
    var id = g.ticker.add(function () {
      var fit = canvasFit(host, c);
      var ctx = fit.ctx;
      if (!ctx) return;
      var W = host.clientWidth,
        H = host.clientHeight,
        d = dratio(g);
      t += 0.011 * d;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#030014";
      ctx.fillRect(0, 0, W, H);
      var i, b, px, py, rad, jx, jy;
      ctx.globalCompositeOperation = "screen";
      for (i = 0; i < blobs.length; i++) {
        b = blobs[i];
        jx = interactive ? (mx - 0.5) * 0.08 : 0;
        jy = interactive ? (my - 0.5) * 0.06 : 0;
        b.x += (Math.sin(t * 0.7 + i) * b.ax + jx) * d * 0.012;
        b.y += (Math.cos(t * 0.55 + i * 1.2) * b.ay + jy) * d * 0.012;
        b.x = Math.max(0.12, Math.min(0.88, b.x));
        b.y = Math.max(0.12, Math.min(0.88, b.y));
        px = b.x * W;
        py = b.y * H;
        rad = b.r * Math.min(W, H);
        var rg = ctx.createRadialGradient(px, py, 0, px, py, rad);
        rg.addColorStop(0, b.c + "0.55)");
        rg.addColorStop(0.45, b.c + "0.22)");
        rg.addColorStop(1, b.c + "0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, 6.28);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    });
    return K(function () {
      g.ticker.remove(id);
      if (interactive) host.removeEventListener("pointermove", mv);
      host.innerHTML = "";
    });
  };

  /**
   * React Bits Prism — OGL Prism.jsx port (vanilla WebGL1 full-screen triangle + same fragment).
   * Matches raymarch SDF pyramid, wobble / hover / 3drotate modes, tanh4 tone-map, noise + hue.
   */
  DEMOS.prism = function (host, g, interactive) {
    void g;
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#000";

    var H = Math.max(0.001, 3.5);
    var BW = Math.max(0.001, 5.5);
    var BASE_HALF = BW * 0.5;
    var GLOW = Math.max(0.0, 1);
    var NOISE = Math.max(0.0, 0.5);
    var offX = 0;
    var offY = 0;
    var transparent = true;
    var SAT = transparent ? 1.5 : 1;
    var SCALE = Math.max(0.001, 3.6);
    var HUE = 0;
    var CFREQ = Math.max(0.0, 1);
    var BLOOM = Math.max(0.0, 1);
    var RSX = 1;
    var RSY = 1;
    var RSZ = 1;
    var TS = Math.max(0, 0.5);
    var HOVSTR = Math.max(0, 2);
    var inertia = 0.05;
    var INERT = Math.max(0, Math.min(1, inertia || 0.12));
    var animationType = "rotate";
    var suspendWhenOffscreen = false;

    var dpr = Math.min(2, w.devicePixelRatio || 1);
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none";
    host.appendChild(canvas);

    var gl =
      canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
        stencil: false,
        depth: false,
      }) ||
      canvas.getContext("experimental-webgl", {
        alpha: true,
        premultipliedAlpha: false,
      });
    if (!gl) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);

    function compileShader(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    var vertexSrc =
      "attribute vec2 position;\n" + "void main() {\n" + "  gl_Position = vec4(position, 0.0, 1.0);\n" + "}\n";

    var fragmentSrc =
      "precision highp float;\n" +
      "uniform vec2  iResolution;\n" +
      "uniform float iTime;\n" +
      "uniform float uHeight;\n" +
      "uniform float uBaseHalf;\n" +
      "uniform mat3  uRot;\n" +
      "uniform int   uUseBaseWobble;\n" +
      "uniform float uGlow;\n" +
      "uniform vec2  uOffsetPx;\n" +
      "uniform float uNoise;\n" +
      "uniform float uSaturation;\n" +
      "uniform float uScale;\n" +
      "uniform float uHueShift;\n" +
      "uniform float uColorFreq;\n" +
      "uniform float uBloom;\n" +
      "uniform float uCenterShift;\n" +
      "uniform float uInvBaseHalf;\n" +
      "uniform float uInvHeight;\n" +
      "uniform float uMinAxis;\n" +
      "uniform float uPxScale;\n" +
      "uniform float uTimeScale;\n" +
      "vec4 tanh4(vec4 x){\n" +
      "  vec4 e2x = exp(2.0*x);\n" +
      "  return (e2x - 1.0) / (e2x + 1.0);\n" +
      "}\n" +
      "float rand(vec2 co){\n" +
      "  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453123);\n" +
      "}\n" +
      "float sdOctaAnisoInv(vec3 p){\n" +
      "  vec3 q = vec3(abs(p.x) * uInvBaseHalf, abs(p.y) * uInvHeight, abs(p.z) * uInvBaseHalf);\n" +
      "  float m = q.x + q.y + q.z - 1.0;\n" +
      "  return m * uMinAxis * 0.5773502691896258;\n" +
      "}\n" +
      "float sdPyramidUpInv(vec3 p){\n" +
      "  float oct = sdOctaAnisoInv(p);\n" +
      "  float halfSpace = -p.y;\n" +
      "  return max(oct, halfSpace);\n" +
      "}\n" +
      "mat3 hueRotation(float a){\n" +
      "  float c = cos(a), s = sin(a);\n" +
      "  mat3 W = mat3(\n" +
      "    0.299, 0.587, 0.114,\n" +
      "    0.299, 0.587, 0.114,\n" +
      "    0.299, 0.587, 0.114\n" +
      "  );\n" +
      "  mat3 U = mat3(\n" +
      "     0.701, -0.587, -0.114,\n" +
      "    -0.299,  0.413, -0.114,\n" +
      "    -0.300, -0.588,  0.886\n" +
      "  );\n" +
      "  mat3 V = mat3(\n" +
      "     0.168, -0.331,  0.500,\n" +
      "     0.328,  0.035, -0.500,\n" +
      "    -0.497,  0.296,  0.201\n" +
      "  );\n" +
      "  return W + U * c + V * s;\n" +
      "}\n" +
      "void main(){\n" +
      "  vec2 f = (gl_FragCoord.xy - 0.5 * iResolution.xy - uOffsetPx) * uPxScale;\n" +
      "  float z = 5.0;\n" +
      "  float d = 0.0;\n" +
      "  vec3 p;\n" +
      "  vec4 o = vec4(0.0);\n" +
      "  float centerShift = uCenterShift;\n" +
      "  float cf = uColorFreq;\n" +
      "  mat2 wob = mat2(1.0);\n" +
      "  if (uUseBaseWobble == 1) {\n" +
      "    float t = iTime * uTimeScale;\n" +
      "    float c0 = cos(t + 0.0);\n" +
      "    float c1 = cos(t + 33.0);\n" +
      "    float c2 = cos(t + 11.0);\n" +
      "    wob = mat2(c0, c1, c2, c0);\n" +
      "  }\n" +
      "  const int STEPS = 100;\n" +
      "  for (int i = 0; i < STEPS; i++) {\n" +
      "    p = vec3(f, z);\n" +
      "    p.xz = p.xz * wob;\n" +
      "    p = uRot * p;\n" +
      "    vec3 q = p;\n" +
      "    q.y += centerShift;\n" +
      "    d = 0.1 + 0.2 * abs(sdPyramidUpInv(q));\n" +
      "    z -= d;\n" +
      "    o += (sin((p.y + z) * cf + vec4(0.0, 1.0, 2.0, 3.0)) + 1.0) / d;\n" +
      "  }\n" +
      "  o = tanh4(o * o * (uGlow * uBloom) / 1e5);\n" +
      "  vec3 col = o.rgb;\n" +
      "  float n = rand(gl_FragCoord.xy + vec2(iTime));\n" +
      "  col += (n - 0.5) * uNoise;\n" +
      "  col = clamp(col, 0.0, 1.0);\n" +
      "  float L = dot(col, vec3(0.2126, 0.7152, 0.0722));\n" +
      "  col = clamp(mix(vec3(L), col, uSaturation), 0.0, 1.0);\n" +
      "  if(abs(uHueShift) > 0.0001){\n" +
      "    col = clamp(hueRotation(uHueShift) * col, 0.0, 1.0);\n" +
      "  }\n" +
      "  gl_FragColor = vec4(col, o.a);\n" +
      "}\n";

    var vs = compileShader(gl.VERTEX_SHADER, vertexSrc);
    var fs = compileShader(gl.FRAGMENT_SHADER, fragmentSrc);
    if (!vs || !fs) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Shader</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "position");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Program</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    gl.useProgram(program);

    var triPos = new Float32Array([-1, -1, 3, -1, -1, 3]);
    var posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triPos, gl.STATIC_DRAW);

    var locPos = 0;
    var u = {
      iResolution: gl.getUniformLocation(program, "iResolution"),
      iTime: gl.getUniformLocation(program, "iTime"),
      uHeight: gl.getUniformLocation(program, "uHeight"),
      uBaseHalf: gl.getUniformLocation(program, "uBaseHalf"),
      uRot: gl.getUniformLocation(program, "uRot"),
      uUseBaseWobble: gl.getUniformLocation(program, "uUseBaseWobble"),
      uGlow: gl.getUniformLocation(program, "uGlow"),
      uOffsetPx: gl.getUniformLocation(program, "uOffsetPx"),
      uNoise: gl.getUniformLocation(program, "uNoise"),
      uSaturation: gl.getUniformLocation(program, "uSaturation"),
      uScale: gl.getUniformLocation(program, "uScale"),
      uHueShift: gl.getUniformLocation(program, "uHueShift"),
      uColorFreq: gl.getUniformLocation(program, "uColorFreq"),
      uBloom: gl.getUniformLocation(program, "uBloom"),
      uCenterShift: gl.getUniformLocation(program, "uCenterShift"),
      uInvBaseHalf: gl.getUniformLocation(program, "uInvBaseHalf"),
      uInvHeight: gl.getUniformLocation(program, "uInvHeight"),
      uMinAxis: gl.getUniformLocation(program, "uMinAxis"),
      uPxScale: gl.getUniformLocation(program, "uPxScale"),
      uTimeScale: gl.getUniformLocation(program, "uTimeScale"),
    };

    var iResBuf = new Float32Array(2);
    var offsetPxBuf = new Float32Array(2);
    var rotBuf = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);

    function setMat3FromEuler(yawY, pitchX, rollZ, out) {
      var cy = Math.cos(yawY),
        sy = Math.sin(yawY);
      var cx = Math.cos(pitchX),
        sx = Math.sin(pitchX);
      var cz = Math.cos(rollZ),
        sz = Math.sin(rollZ);
      var r00 = cy * cz + sy * sx * sz;
      var r01 = -cy * sz + sy * sx * cz;
      var r02 = sy * cx;
      var r10 = cx * sz;
      var r11 = cx * cz;
      var r12 = -sx;
      var r20 = -sy * cz + cy * sx * sz;
      var r21 = sy * sz + cy * sx * cz;
      var r22 = cy * cx;
      out[0] = r00;
      out[1] = r10;
      out[2] = r20;
      out[3] = r01;
      out[4] = r11;
      out[5] = r21;
      out[6] = r02;
      out[7] = r12;
      out[8] = r22;
    }

    function rnd() {
      return Math.random();
    }
    var wX = (0.3 + rnd() * 0.6) * RSX;
    var wY = (0.2 + rnd() * 0.7) * RSY;
    var wZ = (0.1 + rnd() * 0.5) * RSZ;
    var phX = rnd() * Math.PI * 2;
    var phZ = rnd() * Math.PI * 2;

    var yaw = 0,
      pitch = 0,
      roll = 0;
    var targetYaw = 0,
      targetPitch = 0;
    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    var pointer = { x: 0, y: 0, inside: true };
    function onMove(e) {
      var ww = Math.max(1, w.innerWidth || 1);
      var wh = Math.max(1, w.innerHeight || 1);
      var cx = ww * 0.5;
      var cy = wh * 0.5;
      var nx = (e.clientX - cx) / (ww * 0.5);
      var ny = (e.clientY - cy) / (wh * 0.5);
      pointer.x = Math.max(-1, Math.min(1, nx));
      pointer.y = Math.max(-1, Math.min(1, ny));
      pointer.inside = true;
    }
    function onLeave() {
      pointer.inside = false;
    }
    function onBlur() {
      pointer.inside = false;
    }

    var onPointerMove = null;
    if (animationType === "hover") {
      onPointerMove = function (e) {
        onMove(e);
        startRAF();
      };
      w.addEventListener("pointermove", onPointerMove, { passive: true });
      w.addEventListener("mouseleave", onLeave);
      w.addEventListener("blur", onBlur);
    }

    var NOISE_IS_ZERO = NOISE < 1e-6;
    var t0 = w.performance && w.performance.now ? w.performance.now() : Date.now();
    var raf = 0;
    var destroyed = false;
    var ro = null;
    var resizeTimer = null;
    var io = null;

    function startRAF() {
      if (raf || destroyed) return;
      raf = w.requestAnimationFrame(render);
    }
    function stopRAF() {
      if (!raf) return;
      w.cancelAnimationFrame(raf);
      raf = 0;
    }

    function applyStaticUniforms() {
      gl.useProgram(program);
      if (u.uHeight) gl.uniform1f(u.uHeight, H);
      if (u.uBaseHalf) gl.uniform1f(u.uBaseHalf, BASE_HALF);
      if (u.uGlow) gl.uniform1f(u.uGlow, GLOW);
      if (u.uNoise) gl.uniform1f(u.uNoise, NOISE);
      if (u.uSaturation) gl.uniform1f(u.uSaturation, SAT);
      if (u.uScale) gl.uniform1f(u.uScale, SCALE);
      if (u.uHueShift) gl.uniform1f(u.uHueShift, HUE);
      if (u.uColorFreq) gl.uniform1f(u.uColorFreq, CFREQ);
      if (u.uBloom) gl.uniform1f(u.uBloom, BLOOM);
      if (u.uCenterShift) gl.uniform1f(u.uCenterShift, H * 0.25);
      if (u.uInvBaseHalf) gl.uniform1f(u.uInvBaseHalf, 1 / BASE_HALF);
      if (u.uInvHeight) gl.uniform1f(u.uInvHeight, 1 / H);
      if (u.uMinAxis) gl.uniform1f(u.uMinAxis, Math.min(BASE_HALF, H));
      if (u.uTimeScale) gl.uniform1f(u.uTimeScale, TS);
      if (animationType === "hover" || animationType === "3drotate") {
        if (u.uUseBaseWobble) gl.uniform1i(u.uUseBaseWobble, 0);
      } else {
        if (u.uUseBaseWobble) gl.uniform1i(u.uUseBaseWobble, 1);
      }
    }

    function doResize() {
      if (destroyed) return;
      var cssW = Math.max(1, host.clientWidth || host.offsetWidth || 1);
      var cssH = Math.max(1, host.clientHeight || host.offsetHeight || 1);
      canvas.width = (cssW * dpr) | 0;
      canvas.height = (cssH * dpr) | 0;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      gl.viewport(0, 0, canvas.width, canvas.height);
      iResBuf[0] = gl.drawingBufferWidth;
      iResBuf[1] = gl.drawingBufferHeight;
      offsetPxBuf[0] = offX * dpr;
      offsetPxBuf[1] = offY * dpr;
      gl.useProgram(program);
      if (u.iResolution) gl.uniform2fv(u.iResolution, iResBuf);
      if (u.uOffsetPx) gl.uniform2fv(u.uOffsetPx, offsetPxBuf);
      if (u.uPxScale) {
        gl.uniform1f(
          u.uPxScale,
          1 / ((gl.drawingBufferHeight || 1) * 0.1 * SCALE)
        );
      }
    }

    function scheduleResize() {
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = w.setTimeout(function () {
        resizeTimer = null;
        doResize();
      }, 50);
    }

    function render(t) {
      if (destroyed) return;
      var time = ((t != null ? t : w.performance.now ? w.performance.now() : Date.now()) - t0) * 0.001;
      gl.useProgram(program);
      if (u.iTime) gl.uniform1f(u.iTime, time);

      var continueRAF = true;
      if (animationType === "hover") {
        var maxPitch = 0.6 * HOVSTR;
        var maxYaw = 0.6 * HOVSTR;
        targetYaw = (pointer.inside ? -pointer.x : 0) * maxYaw;
        targetPitch = (pointer.inside ? pointer.y : 0) * maxPitch;
        yaw = lerp(yaw, targetYaw, INERT);
        pitch = lerp(pitch, targetPitch, INERT);
        roll = lerp(roll, 0, 0.1);
        setMat3FromEuler(yaw, pitch, roll, rotBuf);
        if (u.uRot) gl.uniformMatrix3fv(u.uRot, false, rotBuf);
        if (NOISE_IS_ZERO) {
          if (
            Math.abs(yaw - targetYaw) < 1e-4 &&
            Math.abs(pitch - targetPitch) < 1e-4 &&
            Math.abs(roll) < 1e-4
          ) {
            continueRAF = false;
          }
        }
      } else if (animationType === "3drotate") {
        var tScaled = time * TS;
        yaw = tScaled * wY;
        pitch = Math.sin(tScaled * wX + phX) * 0.6;
        roll = Math.sin(tScaled * wZ + phZ) * 0.5;
        setMat3FromEuler(yaw, pitch, roll, rotBuf);
        if (u.uRot) gl.uniformMatrix3fv(u.uRot, false, rotBuf);
        if (TS < 1e-6) continueRAF = false;
      } else {
        rotBuf[0] = 1;
        rotBuf[1] = 0;
        rotBuf[2] = 0;
        rotBuf[3] = 0;
        rotBuf[4] = 1;
        rotBuf[5] = 0;
        rotBuf[6] = 0;
        rotBuf[7] = 0;
        rotBuf[8] = 1;
        if (u.uRot) gl.uniformMatrix3fv(u.uRot, false, rotBuf);
        if (TS < 1e-6) continueRAF = false;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (continueRAF && !destroyed) {
        raf = w.requestAnimationFrame(render);
      } else {
        raf = 0;
      }
    }

    applyStaticUniforms();
    doResize();

    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        scheduleResize();
      });
      ro.observe(host);
    }
    w.addEventListener("resize", scheduleResize, false);

    if (suspendWhenOffscreen && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        function (entries) {
          var vis = entries.some(function (e) {
            return e.isIntersecting;
          });
          if (vis) startRAF();
          else stopRAF();
        },
        { threshold: 0 }
      );
      io.observe(host);
      startRAF();
    } else {
      startRAF();
    }

    return K(function () {
      destroyed = true;
      stopRAF();
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = null;
      w.removeEventListener("resize", scheduleResize, false);
      if (animationType === "hover") {
        if (onPointerMove) w.removeEventListener("pointermove", onPointerMove);
        w.removeEventListener("mouseleave", onLeave);
        w.removeEventListener("blur", onBlur);
      }
      if (io) {
        io.disconnect();
        io = null;
      }
      if (ro) {
        ro.disconnect();
        ro = null;
      }
      try {
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      } catch (e0) {}
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      gl.deleteBuffer(posBuf);
      gl.deleteProgram(program);
      host.innerHTML = "";
      host.style.cssText = "";
    });
  };

  /**
   * React Bits LineWaves — full-screen triangle + fragment shader (vanilla WebGL1).
   * Matches LineWaves.jsx shader; preview defaults: horizontal sky lines on #030014 (rotation 0°, blues).
   */
  DEMOS["line-waves"] = function (host, g, interactive) {
    void g;

    function hexToVec3(hex) {
      var h = String(hex || "#000000").replace("#", "");
      if (h.length === 3) {
        h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      }
      if (h.length !== 6) return [1, 1, 1];
      return [
        parseInt(h.slice(0, 2), 16) / 255,
        parseInt(h.slice(2, 4), 16) / 255,
        parseInt(h.slice(4, 6), 16) / 255,
      ];
    }

    var vertexShaderSrc =
      "attribute vec2 uv;\n" +
      "attribute vec2 position;\n" +
      "varying vec2 vUv;\n" +
      "void main() {\n" +
      "  vUv = uv;\n" +
      "  gl_Position = vec4(position, 0.0, 1.0);\n" +
      "}\n";

    var fragmentShaderSrc =
      "precision highp float;\n" +
      "uniform float uTime;\n" +
      "uniform vec3 uResolution;\n" +
      "uniform float uSpeed;\n" +
      "uniform float uInnerLines;\n" +
      "uniform float uOuterLines;\n" +
      "uniform float uWarpIntensity;\n" +
      "uniform float uRotation;\n" +
      "uniform float uEdgeFadeWidth;\n" +
      "uniform float uColorCycleSpeed;\n" +
      "uniform float uBrightness;\n" +
      "uniform vec3 uColor1;\n" +
      "uniform vec3 uColor2;\n" +
      "uniform vec3 uColor3;\n" +
      "uniform vec2 uMouse;\n" +
      "uniform float uMouseInfluence;\n" +
      "uniform bool uEnableMouse;\n" +
      "#define HALF_PI 1.5707963\n" +
      "float hashF(float n) {\n" +
      "  return fract(sin(n * 127.1) * 43758.5453123);\n" +
      "}\n" +
      "float smoothNoise(float x) {\n" +
      "  float i = floor(x);\n" +
      "  float f = fract(x);\n" +
      "  float u = f * f * (3.0 - 2.0 * f);\n" +
      "  return mix(hashF(i), hashF(i + 1.0), u);\n" +
      "}\n" +
      "float displaceA(float coord, float t) {\n" +
      "  float result = sin(coord * 2.123) * 0.2;\n" +
      "  result += sin(coord * 3.234 + t * 4.345) * 0.1;\n" +
      "  result += sin(coord * 0.589 + t * 0.934) * 0.5;\n" +
      "  return result;\n" +
      "}\n" +
      "float displaceB(float coord, float t) {\n" +
      "  float result = sin(coord * 1.345) * 0.3;\n" +
      "  result += sin(coord * 2.734 + t * 3.345) * 0.2;\n" +
      "  result += sin(coord * 0.189 + t * 0.934) * 0.3;\n" +
      "  return result;\n" +
      "}\n" +
      "vec2 rotate2D(vec2 p, float angle) {\n" +
      "  float c = cos(angle);\n" +
      "  float s = sin(angle);\n" +
      "  return vec2(p.x * c - p.y * s, p.x * s + p.y * c);\n" +
      "}\n" +
      "void main() {\n" +
      "  vec2 coords = gl_FragCoord.xy / uResolution.xy;\n" +
      "  coords = coords * 2.0 - 1.0;\n" +
      "  coords = rotate2D(coords, uRotation);\n" +
      "  float halfT = uTime * uSpeed * 0.5;\n" +
      "  float fullT = uTime * uSpeed;\n" +
      "  float mouseWarp = 0.0;\n" +
      "  if (uEnableMouse) {\n" +
      "    vec2 mPos = rotate2D(uMouse * 2.0 - 1.0, uRotation);\n" +
      "    float mDist = length(coords - mPos);\n" +
      "    mouseWarp = uMouseInfluence * exp(-mDist * mDist * 4.0);\n" +
      "  }\n" +
      "  float warpAx = coords.x + displaceA(coords.y, halfT) * uWarpIntensity + mouseWarp;\n" +
      "  float warpAy = coords.y - displaceA(coords.x * cos(fullT) * 1.235, halfT) * uWarpIntensity;\n" +
      "  float warpBx = coords.x + displaceB(coords.y, halfT) * uWarpIntensity + mouseWarp;\n" +
      "  float warpBy = coords.y - displaceB(coords.x * sin(fullT) * 1.235, halfT) * uWarpIntensity;\n" +
      "  vec2 fieldA = vec2(warpAx, warpAy);\n" +
      "  vec2 fieldB = vec2(warpBx, warpBy);\n" +
      "  vec2 blended = mix(fieldA, fieldB, mix(fieldA, fieldB, 0.5));\n" +
      "  float fadeTop = smoothstep(uEdgeFadeWidth, uEdgeFadeWidth + 0.4, blended.y);\n" +
      "  float fadeBottom = smoothstep(-uEdgeFadeWidth, -(uEdgeFadeWidth + 0.4), blended.y);\n" +
      "  float vMask = 1.0 - max(fadeTop, fadeBottom);\n" +
      "  float tileCount = mix(uOuterLines, uInnerLines, vMask);\n" +
      "  float scaledY = blended.y * tileCount;\n" +
      "  float nY = smoothNoise(abs(scaledY));\n" +
      "  float ridge = pow(\n" +
      "    step(abs(nY - blended.x) * 2.0, HALF_PI) * cos(2.0 * (nY - blended.x)),\n" +
      "    5.0\n" +
      "  );\n" +
      "  float fy = max(fract(scaledY), fract(-scaledY));\n" +
      "  float lines = pow(fy, 2.0) + pow(fy, 4.0);\n" +
      "  float pattern = vMask * lines;\n" +
      "  float cycleT = fullT * uColorCycleSpeed;\n" +
      "  float rChannel = (pattern + lines * ridge) * (cos(blended.y + cycleT * 0.234) * 0.5 + 1.0);\n" +
      "  float gChannel = (pattern + vMask * ridge) * (sin(blended.x + cycleT * 1.745) * 0.5 + 1.0);\n" +
      "  float bChannel = (pattern + lines * ridge) * (cos(blended.x + cycleT * 0.534) * 0.5 + 1.0);\n" +
      "  vec3 col = (rChannel * uColor1 + gChannel * uColor2 + bChannel * uColor3) * uBrightness;\n" +
      "  float alpha = clamp(length(col), 0.0, 1.0);\n" +
      "  gl_FragColor = vec4(col, alpha);\n" +
      "}\n";

    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#030014";

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none";

    var gl =
      canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
        preserveDrawingBuffer: false,
      }) ||
      canvas.getContext("experimental-webgl", {
        alpha: true,
        premultipliedAlpha: false,
      });
    if (!gl) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    host.appendChild(canvas);

    function compileShader(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    var vs = compileShader(gl.VERTEX_SHADER, vertexShaderSrc);
    var fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSrc);
    if (!vs || !fs) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Shader</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "position");
    gl.bindAttribLocation(program, 1, "uv");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Program</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var triPos = new Float32Array([-1, -1, 3, -1, -1, 3]);
    var triUv = new Float32Array([0, 0, 2, 0, 0, 2]);
    var posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triPos, gl.STATIC_DRAW);
    var uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triUv, gl.STATIC_DRAW);

    gl.useProgram(program);
    var loc = {
      position: 0,
      uv: 1,
      uTime: gl.getUniformLocation(program, "uTime"),
      uResolution: gl.getUniformLocation(program, "uResolution"),
      uSpeed: gl.getUniformLocation(program, "uSpeed"),
      uInnerLines: gl.getUniformLocation(program, "uInnerLines"),
      uOuterLines: gl.getUniformLocation(program, "uOuterLines"),
      uWarpIntensity: gl.getUniformLocation(program, "uWarpIntensity"),
      uRotation: gl.getUniformLocation(program, "uRotation"),
      uEdgeFadeWidth: gl.getUniformLocation(program, "uEdgeFadeWidth"),
      uColorCycleSpeed: gl.getUniformLocation(program, "uColorCycleSpeed"),
      uBrightness: gl.getUniformLocation(program, "uBrightness"),
      uColor1: gl.getUniformLocation(program, "uColor1"),
      uColor2: gl.getUniformLocation(program, "uColor2"),
      uColor3: gl.getUniformLocation(program, "uColor3"),
      uMouse: gl.getUniformLocation(program, "uMouse"),
      uMouseInfluence: gl.getUniformLocation(program, "uMouseInfluence"),
      uEnableMouse: gl.getUniformLocation(program, "uEnableMouse"),
    };

    var speed = 0.3;
    var innerLineCount = 14.0;
    var outerLineCount = 16.0;
    var warpIntensity = 1.0;
    var rotationDeg = 0.0;
    var edgeFadeWidth = 0.0;
    var colorCycleSpeed = 1.0;
    var brightness = 0.52;
    var c1 = hexToVec3("#7dd3fc");
    var c2 = hexToVec3("#38bdf8");
    var c3 = hexToVec3("#bae6fd");
    var mouseInfluence = 2.0;
    var enableMouse = !!interactive;
    var rotationRad = (rotationDeg * Math.PI) / 180;

    var currentMouseX = 0.5,
      currentMouseY = 0.5;
    var targetMouseX = 0.5,
      targetMouseY = 0.5;

    var destroyed = false;
    var rafId = 0;
    var ro = null;
    var resizeTimer = null;

    function doResize() {
      if (destroyed) return;
      var dpr = Math.min(w.devicePixelRatio || 1, 2);
      var rw = host.clientWidth || host.offsetWidth || 1;
      var rh = host.clientHeight || host.offsetHeight || 1;
      var W = Math.max(1, rw | 0);
      var H = Math.max(1, rh | 0);
      var cw = (W * dpr) | 0;
      var ch = (H * dpr) | 0;
      canvas.width = cw;
      canvas.height = ch;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      gl.viewport(0, 0, cw, ch);
      gl.useProgram(program);
      if (loc.uResolution) {
        gl.uniform3f(loc.uResolution, cw, ch, cw / Math.max(1, ch));
      }
    }

    function resize() {
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = w.setTimeout(function () {
        resizeTimer = null;
        doResize();
      }, 50);
    }

    function handleMouseMove(e) {
      var rect = canvas.getBoundingClientRect();
      var rw = rect.width || 1;
      var rh = rect.height || 1;
      targetMouseX = (e.clientX - rect.left) / rw;
      targetMouseY = 1.0 - (e.clientY - rect.top) / rh;
    }

    function handleMouseLeave() {
      targetMouseX = 0.5;
      targetMouseY = 0.5;
    }

    function update(timeMs) {
      if (destroyed) return;
      rafId = w.requestAnimationFrame(update);
      var t = timeMs * 0.001;
      gl.useProgram(program);
      if (loc.uTime) gl.uniform1f(loc.uTime, t);

      if (enableMouse) {
        currentMouseX += 0.05 * (targetMouseX - currentMouseX);
        currentMouseY += 0.05 * (targetMouseY - currentMouseY);
        if (loc.uMouse) gl.uniform2f(loc.uMouse, currentMouseX, currentMouseY);
      } else {
        if (loc.uMouse) gl.uniform2f(loc.uMouse, 0.5, 0.5);
      }

      if (loc.uSpeed) gl.uniform1f(loc.uSpeed, speed);
      if (loc.uInnerLines) gl.uniform1f(loc.uInnerLines, innerLineCount);
      if (loc.uOuterLines) gl.uniform1f(loc.uOuterLines, outerLineCount);
      if (loc.uWarpIntensity) gl.uniform1f(loc.uWarpIntensity, warpIntensity);
      if (loc.uRotation) gl.uniform1f(loc.uRotation, rotationRad);
      if (loc.uEdgeFadeWidth) gl.uniform1f(loc.uEdgeFadeWidth, edgeFadeWidth);
      if (loc.uColorCycleSpeed) gl.uniform1f(loc.uColorCycleSpeed, colorCycleSpeed);
      if (loc.uBrightness) gl.uniform1f(loc.uBrightness, brightness);
      if (loc.uColor1) gl.uniform3f(loc.uColor1, c1[0], c1[1], c1[2]);
      if (loc.uColor2) gl.uniform3f(loc.uColor2, c2[0], c2[1], c2[2]);
      if (loc.uColor3) gl.uniform3f(loc.uColor3, c3[0], c3[1], c3[2]);
      if (loc.uMouseInfluence) gl.uniform1f(loc.uMouseInfluence, mouseInfluence);
      if (loc.uEnableMouse) gl.uniform1i(loc.uEnableMouse, enableMouse ? 1 : 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(loc.position);
      gl.vertexAttribPointer(loc.position, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.enableVertexAttribArray(loc.uv);
      gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    doResize();
    w.requestAnimationFrame(function () {
      if (!destroyed) doResize();
    });
    w.addEventListener("resize", resize, false);
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        resize();
      });
      ro.observe(host);
    }

    if (enableMouse) {
      canvas.addEventListener("mousemove", handleMouseMove);
      canvas.addEventListener("mouseleave", handleMouseLeave);
    }

    rafId = w.requestAnimationFrame(update);

    return K(function () {
      destroyed = true;
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = null;
      w.removeEventListener("resize", resize, false);
      if (enableMouse) {
        canvas.removeEventListener("mousemove", handleMouseMove);
        canvas.removeEventListener("mouseleave", handleMouseLeave);
      }
      if (ro) ro.disconnect();
      ro = null;
      try {
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      } catch (e0) {}
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteProgram(program);
      host.innerHTML = "";
      host.style.cssText = "";
    });
  };

  /**
   * React Bits Soft Aurora — OGL triangle + fragment shader (vanilla WebGL1).
   * Matches SoftAurora.jsx: perlin bands, cosineGradient tints, mouse shift + lerp, alpha blend.
   */
  DEMOS["soft-aurora"] = function (host, g, interactive) {
    void g;

    function hexToVec3(hex) {
      var h = String(hex || "#000000").replace("#", "");
      if (h.length === 3) {
        h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      }
      if (h.length !== 6) return [1, 1, 1];
      return [
        parseInt(h.slice(0, 2), 16) / 255,
        parseInt(h.slice(2, 4), 16) / 255,
        parseInt(h.slice(4, 6), 16) / 255,
      ];
    }

    var vertexShaderSrc =
      "attribute vec2 uv;\n" +
      "attribute vec2 position;\n" +
      "varying vec2 vUv;\n" +
      "void main() {\n" +
      "  vUv = uv;\n" +
      "  gl_Position = vec4(position, 0.0, 1.0);\n" +
      "}\n";

    var fragmentShaderSrc =
      "precision highp float;\n" +
      "uniform float uTime;\n" +
      "uniform vec3 uResolution;\n" +
      "uniform float uSpeed;\n" +
      "uniform float uScale;\n" +
      "uniform float uBrightness;\n" +
      "uniform vec3 uColor1;\n" +
      "uniform vec3 uColor2;\n" +
      "uniform float uNoiseFreq;\n" +
      "uniform float uNoiseAmp;\n" +
      "uniform float uBandHeight;\n" +
      "uniform float uBandSpread;\n" +
      "uniform float uOctaveDecay;\n" +
      "uniform float uLayerOffset;\n" +
      "uniform float uColorSpeed;\n" +
      "uniform vec2 uMouse;\n" +
      "uniform float uMouseInfluence;\n" +
      "uniform bool uEnableMouse;\n" +
      "#define TAU 6.28318\n" +
      "vec3 gradientHash(vec3 p) {\n" +
      "  p = vec3(\n" +
      "    dot(p, vec3(127.1, 311.7, 234.6)),\n" +
      "    dot(p, vec3(269.5, 183.3, 198.3)),\n" +
      "    dot(p, vec3(169.5, 283.3, 156.9))\n" +
      "  );\n" +
      "  vec3 h = fract(sin(p) * 43758.5453123);\n" +
      "  float phi = acos(2.0 * h.x - 1.0);\n" +
      "  float theta = TAU * h.y;\n" +
      "  return vec3(cos(theta) * sin(phi), sin(theta) * cos(phi), cos(phi));\n" +
      "}\n" +
      "float quinticSmooth(float t) {\n" +
      "  float t2 = t * t;\n" +
      "  float t3 = t * t2;\n" +
      "  return 6.0 * t3 * t2 - 15.0 * t2 * t2 + 10.0 * t3;\n" +
      "}\n" +
      "vec3 cosineGradient(float t, vec3 a, vec3 b, vec3 c, vec3 d) {\n" +
      "  return a + b * cos(TAU * (c * t + d));\n" +
      "}\n" +
      "float perlin3D(float amplitude, float frequency, float px, float py, float pz) {\n" +
      "  float x = px * frequency;\n" +
      "  float y = py * frequency;\n" +
      "  float fx = floor(x); float fy = floor(y); float fz = floor(pz);\n" +
      "  float cx = ceil(x);  float cy = ceil(y);  float cz = ceil(pz);\n" +
      "  vec3 g000 = gradientHash(vec3(fx, fy, fz));\n" +
      "  vec3 g100 = gradientHash(vec3(cx, fy, fz));\n" +
      "  vec3 g010 = gradientHash(vec3(fx, cy, fz));\n" +
      "  vec3 g110 = gradientHash(vec3(cx, cy, fz));\n" +
      "  vec3 g001 = gradientHash(vec3(fx, fy, cz));\n" +
      "  vec3 g101 = gradientHash(vec3(cx, fy, cz));\n" +
      "  vec3 g011 = gradientHash(vec3(fx, cy, cz));\n" +
      "  vec3 g111 = gradientHash(vec3(cx, cy, cz));\n" +
      "  float d000 = dot(g000, vec3(x - fx, y - fy, pz - fz));\n" +
      "  float d100 = dot(g100, vec3(x - cx, y - fy, pz - fz));\n" +
      "  float d010 = dot(g010, vec3(x - fx, y - cy, pz - fz));\n" +
      "  float d110 = dot(g110, vec3(x - cx, y - cy, pz - fz));\n" +
      "  float d001 = dot(g001, vec3(x - fx, y - fy, pz - cz));\n" +
      "  float d101 = dot(g101, vec3(x - cx, y - fy, pz - cz));\n" +
      "  float d011 = dot(g011, vec3(x - fx, y - cy, pz - cz));\n" +
      "  float d111 = dot(g111, vec3(x - cx, y - cy, pz - cz));\n" +
      "  float sx = quinticSmooth(x - fx);\n" +
      "  float sy = quinticSmooth(y - fy);\n" +
      "  float sz = quinticSmooth(pz - fz);\n" +
      "  float lx00 = mix(d000, d100, sx);\n" +
      "  float lx10 = mix(d010, d110, sx);\n" +
      "  float lx01 = mix(d001, d101, sx);\n" +
      "  float lx11 = mix(d011, d111, sx);\n" +
      "  float ly0 = mix(lx00, lx10, sy);\n" +
      "  float ly1 = mix(lx01, lx11, sy);\n" +
      "  return amplitude * mix(ly0, ly1, sz);\n" +
      "}\n" +
      "float auroraGlow(float t, vec2 shift) {\n" +
      "  vec2 uv = gl_FragCoord.xy / uResolution.y;\n" +
      "  uv += shift;\n" +
      "  float noiseVal = 0.0;\n" +
      "  float freq = uNoiseFreq;\n" +
      "  float amp = uNoiseAmp;\n" +
      "  vec2 samplePos = uv * uScale;\n" +
      "  for (float i = 0.0; i < 3.0; i += 1.0) {\n" +
      "    noiseVal += perlin3D(amp, freq, samplePos.x, samplePos.y, t);\n" +
      "    amp *= uOctaveDecay;\n" +
      "    freq *= 2.0;\n" +
      "  }\n" +
      "  float yBand = uv.y * 10.0 - uBandHeight * 10.0;\n" +
      "  return 0.3 * max(exp(uBandSpread * (1.0 - 1.1 * abs(noiseVal + yBand))), 0.0);\n" +
      "}\n" +
      "void main() {\n" +
      "  vec2 uv = gl_FragCoord.xy / uResolution.xy;\n" +
      "  float t = uSpeed * 0.4 * uTime;\n" +
      "  vec2 shift = vec2(0.0);\n" +
      "  if (uEnableMouse) {\n" +
      "    shift = (uMouse - 0.5) * uMouseInfluence;\n" +
      "  }\n" +
      "  vec3 col = vec3(0.0);\n" +
      "  col += 0.99 * auroraGlow(t, shift) * cosineGradient(uv.x + uTime * uSpeed * 0.2 * uColorSpeed, vec3(0.5), vec3(0.5), vec3(1.0), vec3(0.3, 0.20, 0.20)) * uColor1;\n" +
      "  col += 0.99 * auroraGlow(t + uLayerOffset, shift) * cosineGradient(uv.x + uTime * uSpeed * 0.1 * uColorSpeed, vec3(0.5), vec3(0.5), vec3(2.0, 1.0, 0.0), vec3(0.5, 0.20, 0.25)) * uColor2;\n" +
      "  col *= uBrightness;\n" +
      "  float alpha = clamp(length(col), 0.0, 1.0);\n" +
      "  gl_FragColor = vec4(col, alpha);\n" +
      "}\n";

    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#030014";

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";

    var gl =
      canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
        preserveDrawingBuffer: false,
      }) ||
      canvas.getContext("experimental-webgl", {
        alpha: true,
        premultipliedAlpha: false,
      });
    if (!gl) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    host.appendChild(canvas);

    var speed = 0.6;
    var scale = 1.5;
    var brightness = 1.0;
    var color1 = hexToVec3("#f7f7f7");
    var color2 = hexToVec3("#e100ff");
    var noiseFrequency = 2.5;
    var noiseAmplitude = 1.0;
    var bandHeight = 0.5;
    var bandSpread = 1.0;
    var octaveDecay = 0.1;
    var layerOffset = 0;
    var colorSpeed = 1.0;
    var mouseInfluence = 0.25;
    var enableMouse = !!interactive;

    function compileShader(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    var vs = compileShader(gl.VERTEX_SHADER, vertexShaderSrc);
    var fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSrc);
    if (!vs || !fs) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Shader</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "position");
    gl.bindAttribLocation(program, 1, "uv");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Program</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var triPos = new Float32Array([-1, -1, 3, -1, -1, 3]);
    var triUv = new Float32Array([0, 0, 2, 0, 0, 2]);
    var posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triPos, gl.STATIC_DRAW);
    var uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triUv, gl.STATIC_DRAW);

    gl.useProgram(program);
    var loc = {
      position: 0,
      uv: 1,
      uTime: gl.getUniformLocation(program, "uTime"),
      uResolution: gl.getUniformLocation(program, "uResolution"),
      uSpeed: gl.getUniformLocation(program, "uSpeed"),
      uScale: gl.getUniformLocation(program, "uScale"),
      uBrightness: gl.getUniformLocation(program, "uBrightness"),
      uColor1: gl.getUniformLocation(program, "uColor1"),
      uColor2: gl.getUniformLocation(program, "uColor2"),
      uNoiseFreq: gl.getUniformLocation(program, "uNoiseFreq"),
      uNoiseAmp: gl.getUniformLocation(program, "uNoiseAmp"),
      uBandHeight: gl.getUniformLocation(program, "uBandHeight"),
      uBandSpread: gl.getUniformLocation(program, "uBandSpread"),
      uOctaveDecay: gl.getUniformLocation(program, "uOctaveDecay"),
      uLayerOffset: gl.getUniformLocation(program, "uLayerOffset"),
      uColorSpeed: gl.getUniformLocation(program, "uColorSpeed"),
      uMouse: gl.getUniformLocation(program, "uMouse"),
      uMouseInfluence: gl.getUniformLocation(program, "uMouseInfluence"),
      uEnableMouse: gl.getUniformLocation(program, "uEnableMouse"),
    };

    var currentMouseX = 0.5,
      currentMouseY = 0.5;
    var targetMouseX = 0.5,
      targetMouseY = 0.5;

    var destroyed = false;
    var rafId = 0;
    var ro = null;
    var resizeTimer = null;

    function doResize() {
      if (destroyed) return;
      var dpr = Math.min(w.devicePixelRatio || 1, 2);
      var rw = host.clientWidth || host.offsetWidth || 1;
      var rh = host.clientHeight || host.offsetHeight || 1;
      var W = Math.max(1, rw | 0);
      var H = Math.max(1, rh | 0);
      var cw = (W * dpr) | 0;
      var ch = (H * dpr) | 0;
      canvas.width = cw;
      canvas.height = ch;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      gl.viewport(0, 0, cw, ch);
      gl.useProgram(program);
      if (loc.uResolution) {
        gl.uniform3f(loc.uResolution, cw, ch, cw / Math.max(1, ch));
      }
    }

    function resize() {
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = w.setTimeout(function () {
        resizeTimer = null;
        doResize();
      }, 50);
    }

    function handleMouseMove(e) {
      var rect = canvas.getBoundingClientRect();
      var rw = rect.width || 1;
      var rh = rect.height || 1;
      targetMouseX = (e.clientX - rect.left) / rw;
      targetMouseY = 1.0 - (e.clientY - rect.top) / rh;
    }

    function handleMouseLeave() {
      targetMouseX = 0.5;
      targetMouseY = 0.5;
    }

    function update(timeMs) {
      if (destroyed) return;
      rafId = w.requestAnimationFrame(update);
      var t = timeMs * 0.001;
      gl.useProgram(program);
      if (loc.uTime) gl.uniform1f(loc.uTime, t);

      if (enableMouse) {
        currentMouseX += 0.05 * (targetMouseX - currentMouseX);
        currentMouseY += 0.05 * (targetMouseY - currentMouseY);
        if (loc.uMouse) gl.uniform2f(loc.uMouse, currentMouseX, currentMouseY);
      } else {
        if (loc.uMouse) gl.uniform2f(loc.uMouse, 0.5, 0.5);
      }

      if (loc.uSpeed) gl.uniform1f(loc.uSpeed, speed);
      if (loc.uScale) gl.uniform1f(loc.uScale, scale);
      if (loc.uBrightness) gl.uniform1f(loc.uBrightness, brightness);
      if (loc.uColor1) gl.uniform3f(loc.uColor1, color1[0], color1[1], color1[2]);
      if (loc.uColor2) gl.uniform3f(loc.uColor2, color2[0], color2[1], color2[2]);
      if (loc.uNoiseFreq) gl.uniform1f(loc.uNoiseFreq, noiseFrequency);
      if (loc.uNoiseAmp) gl.uniform1f(loc.uNoiseAmp, noiseAmplitude);
      if (loc.uBandHeight) gl.uniform1f(loc.uBandHeight, bandHeight);
      if (loc.uBandSpread) gl.uniform1f(loc.uBandSpread, bandSpread);
      if (loc.uOctaveDecay) gl.uniform1f(loc.uOctaveDecay, octaveDecay);
      if (loc.uLayerOffset) gl.uniform1f(loc.uLayerOffset, layerOffset);
      if (loc.uColorSpeed) gl.uniform1f(loc.uColorSpeed, colorSpeed);
      if (loc.uMouseInfluence) gl.uniform1f(loc.uMouseInfluence, mouseInfluence);
      if (loc.uEnableMouse) gl.uniform1i(loc.uEnableMouse, enableMouse ? 1 : 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(loc.position);
      gl.vertexAttribPointer(loc.position, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.enableVertexAttribArray(loc.uv);
      gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    doResize();
    w.addEventListener("resize", resize, false);
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        resize();
      });
      ro.observe(host);
    }

    if (enableMouse) {
      canvas.addEventListener("mousemove", handleMouseMove);
      canvas.addEventListener("mouseleave", handleMouseLeave);
    }

    rafId = w.requestAnimationFrame(update);

    return K(function () {
      destroyed = true;
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = null;
      w.removeEventListener("resize", resize, false);
      if (enableMouse) {
        canvas.removeEventListener("mousemove", handleMouseMove);
        canvas.removeEventListener("mouseleave", handleMouseLeave);
      }
      if (ro) ro.disconnect();
      ro = null;
      try {
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      } catch (e0) {}
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteProgram(program);
      host.innerHTML = "";
      host.style.cssText = "";
    });
  };

  /**
   * React Bits Gradient Blinds — vanilla WebGL1 port of OGL GradientBlinds.jsx (Triangle + same shaders).
   * mainImage must use vUv * iResolution.xy (not gl_FragCoord): Y convention matches OGL / reactbits.
   */
  DEMOS["gradient-blinds"] = function (host, g, interactive) {
    void g;
    void interactive;

    var MAX_COLORS = 8;

    function hexToRGB(hex) {
      var c = String(hex || "#000000").replace(/#/g, "");
      while (c.length < 6) c += "0";
      c = c.slice(0, 6);
      return [
        parseInt(c.slice(0, 2), 16) / 255,
        parseInt(c.slice(2, 4), 16) / 255,
        parseInt(c.slice(4, 6), 16) / 255,
      ];
    }

    function prepStops(stops) {
      var base = (stops && stops.length ? stops.slice(0, MAX_COLORS) : ["#FF9FFC", "#5227FF"]).slice(
        0,
        MAX_COLORS
      );
      if (base.length === 1) base.push(base[0]);
      while (base.length < MAX_COLORS) base.push(base[base.length - 1]);
      var arr = [];
      var i;
      for (i = 0; i < MAX_COLORS; i++) arr.push(hexToRGB(base[i]));
      var count = Math.max(2, Math.min(MAX_COLORS, stops && stops.length ? stops.length : 2));
      return { arr: arr, count: count };
    }

    var vertexSrc =
      "attribute vec2 position;\n" +
      "attribute vec2 uv;\n" +
      "varying vec2 vUv;\n" +
      "void main() {\n" +
      "  vUv = uv;\n" +
      "  gl_Position = vec4(position, 0.0, 1.0);\n" +
      "}\n";

    var fragmentSrc =
      "#ifdef GL_ES\nprecision mediump float;\n#endif\n\n" +
      "uniform vec3  iResolution;\n" +
      "uniform vec2  iMouse;\n" +
      "uniform float iTime;\n\n" +
      "uniform float uAngle;\n" +
      "uniform float uNoise;\n" +
      "uniform float uBlindCount;\n" +
      "uniform float uSpotlightRadius;\n" +
      "uniform float uSpotlightSoftness;\n" +
      "uniform float uSpotlightOpacity;\n" +
      "uniform float uMirror;\n" +
      "uniform float uDistort;\n" +
      "uniform float uShineFlip;\n" +
      "uniform vec3  uColor0;\n" +
      "uniform vec3  uColor1;\n" +
      "uniform vec3  uColor2;\n" +
      "uniform vec3  uColor3;\n" +
      "uniform vec3  uColor4;\n" +
      "uniform vec3  uColor5;\n" +
      "uniform vec3  uColor6;\n" +
      "uniform vec3  uColor7;\n" +
      "uniform int   uColorCount;\n\n" +
      "varying vec2 vUv;\n\n" +
      "float rand(vec2 co){\n" +
      "  return fract(sin(dot(co, vec2(12.9898,78.233))) * 43758.5453);\n" +
      "}\n\n" +
      "vec2 rotate2D(vec2 p, float a){\n" +
      "  float c = cos(a);\n" +
      "  float s = sin(a);\n" +
      "  return mat2(c, -s, s, c) * p;\n" +
      "}\n\n" +
      "vec3 getGradientColor(float t){\n" +
      "  float tt = clamp(t, 0.0, 1.0);\n" +
      "  int count = uColorCount;\n" +
      "  if (count < 2) count = 2;\n" +
      "  float scaled = tt * float(count - 1);\n" +
      "  float seg = floor(scaled);\n" +
      "  float f = fract(scaled);\n\n" +
      "  if (seg < 1.0) return mix(uColor0, uColor1, f);\n" +
      "  if (seg < 2.0 && count > 2) return mix(uColor1, uColor2, f);\n" +
      "  if (seg < 3.0 && count > 3) return mix(uColor2, uColor3, f);\n" +
      "  if (seg < 4.0 && count > 4) return mix(uColor3, uColor4, f);\n" +
      "  if (seg < 5.0 && count > 5) return mix(uColor4, uColor5, f);\n" +
      "  if (seg < 6.0 && count > 6) return mix(uColor5, uColor6, f);\n" +
      "  if (seg < 7.0 && count > 7) return mix(uColor6, uColor7, f);\n" +
      "  if (count > 7) return uColor7;\n" +
      "  if (count > 6) return uColor6;\n" +
      "  if (count > 5) return uColor5;\n" +
      "  if (count > 4) return uColor4;\n" +
      "  if (count > 3) return uColor3;\n" +
      "  if (count > 2) return uColor2;\n" +
      "  return uColor1;\n" +
      "}\n\n" +
      "void mainImage( out vec4 fragColor, in vec2 fragCoord )\n" +
      "{\n" +
      "    vec2 uv0 = fragCoord.xy / iResolution.xy;\n\n" +
      "    float aspect = iResolution.x / iResolution.y;\n" +
      "    vec2 p = uv0 * 2.0 - 1.0;\n" +
      "    p.x *= aspect;\n" +
      "    vec2 pr = rotate2D(p, uAngle);\n" +
      "    pr.x /= aspect;\n" +
      "    vec2 uv = pr * 0.5 + 0.5;\n\n" +
      "    vec2 uvMod = uv;\n" +
      "    if (uDistort > 0.0) {\n" +
      "      float a = uvMod.y * 6.0;\n" +
      "      float b = uvMod.x * 6.0;\n" +
      "      float w = 0.01 * uDistort;\n" +
      "      uvMod.x += sin(a) * w;\n" +
      "      uvMod.y += cos(b) * w;\n" +
      "    }\n" +
      "    float t = uvMod.x;\n" +
      "    if (uMirror > 0.5) {\n" +
      "      t = 1.0 - abs(1.0 - 2.0 * fract(t));\n" +
      "    }\n" +
      "    vec3 base = getGradientColor(t);\n\n" +
      "    vec2 offset = vec2(iMouse.x/iResolution.x, iMouse.y/iResolution.y);\n" +
      "  float d = length(uv0 - offset);\n" +
      "  float r = max(uSpotlightRadius, 1e-4);\n" +
      "  float dn = d / r;\n" +
      "  float spot = (1.0 - 2.0 * pow(dn, uSpotlightSoftness)) * uSpotlightOpacity;\n" +
      "  vec3 cir = vec3(spot);\n" +
      "  float stripe = fract(uvMod.x * max(uBlindCount, 1.0));\n" +
      "  if (uShineFlip > 0.5) stripe = 1.0 - stripe;\n" +
      "    vec3 ran = vec3(stripe);\n\n" +
      "    vec3 col = cir + base - ran;\n" +
      "    col += (rand(fragCoord.xy + iTime) - 0.5) * uNoise;\n\n" +
      "    fragColor = vec4(col, 1.0);\n" +
      "}\n\n" +
      "void main() {\n" +
      "    vec4 color;\n" +
      "    mainImage(color, vUv * iResolution.xy);\n" +
      "    gl_FragColor = color;\n" +
      "}\n";

    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#030014";

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";

    var gl =
      canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
      }) ||
      canvas.getContext("experimental-webgl", {
        alpha: true,
        premultipliedAlpha: false,
      });
    if (!gl) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    host.appendChild(canvas);

    var dpr = Math.min(w.devicePixelRatio || 1, 2);
    var paused = false;
    /* Preview tuning: React default angle is 0; diagonal + stops match reactbits.dev showcase. */
    var angle = 52;
    var noise = 0.22;
    var blindCount = 14;
    var blindMinWidth = 36;
    var mouseDampening = 0.15;
    var mirrorGradient = false;
    var spotlightRadius = 0.55;
    var spotlightSoftness = 1;
    var spotlightOpacity = 1;
    var distortAmount = 0;
    var shineDirection = "left";

    var prep = prepStops(["#0a0612", "#1a0a28", "#3b0764", "#5b21b6", "#7c3aed", "#a78bfa", "#ddd6fe"]);
    var colorArr = prep.arr;
    var colorCount = prep.count;

    function compileShader(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    var vs = compileShader(gl.VERTEX_SHADER, vertexSrc);
    var fs = compileShader(gl.FRAGMENT_SHADER, fragmentSrc);
    if (!vs || !fs) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Shader</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "position");
    gl.bindAttribLocation(program, 1, "uv");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Program</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var triPos = new Float32Array([-1, -1, 3, -1, -1, 3]);
    var triUv = new Float32Array([0, 0, 2, 0, 0, 2]);
    var posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triPos, gl.STATIC_DRAW);
    var uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triUv, gl.STATIC_DRAW);

    gl.useProgram(program);
    var loc = {
      position: 0,
      uv: 1,
      iResolution: gl.getUniformLocation(program, "iResolution"),
      iMouse: gl.getUniformLocation(program, "iMouse"),
      iTime: gl.getUniformLocation(program, "iTime"),
      uAngle: gl.getUniformLocation(program, "uAngle"),
      uNoise: gl.getUniformLocation(program, "uNoise"),
      uBlindCount: gl.getUniformLocation(program, "uBlindCount"),
      uSpotlightRadius: gl.getUniformLocation(program, "uSpotlightRadius"),
      uSpotlightSoftness: gl.getUniformLocation(program, "uSpotlightSoftness"),
      uSpotlightOpacity: gl.getUniformLocation(program, "uSpotlightOpacity"),
      uMirror: gl.getUniformLocation(program, "uMirror"),
      uDistort: gl.getUniformLocation(program, "uDistort"),
      uShineFlip: gl.getUniformLocation(program, "uShineFlip"),
      uColor0: gl.getUniformLocation(program, "uColor0"),
      uColor1: gl.getUniformLocation(program, "uColor1"),
      uColor2: gl.getUniformLocation(program, "uColor2"),
      uColor3: gl.getUniformLocation(program, "uColor3"),
      uColor4: gl.getUniformLocation(program, "uColor4"),
      uColor5: gl.getUniformLocation(program, "uColor5"),
      uColor6: gl.getUniformLocation(program, "uColor6"),
      uColor7: gl.getUniformLocation(program, "uColor7"),
      uColorCount: gl.getUniformLocation(program, "uColorCount"),
    };

    function setColors() {
      gl.useProgram(program);
      if (loc.uColor0) gl.uniform3fv(loc.uColor0, colorArr[0]);
      if (loc.uColor1) gl.uniform3fv(loc.uColor1, colorArr[1]);
      if (loc.uColor2) gl.uniform3fv(loc.uColor2, colorArr[2]);
      if (loc.uColor3) gl.uniform3fv(loc.uColor3, colorArr[3]);
      if (loc.uColor4) gl.uniform3fv(loc.uColor4, colorArr[4]);
      if (loc.uColor5) gl.uniform3fv(loc.uColor5, colorArr[5]);
      if (loc.uColor6) gl.uniform3fv(loc.uColor6, colorArr[6]);
      if (loc.uColor7) gl.uniform3fv(loc.uColor7, colorArr[7]);
      if (loc.uColorCount) gl.uniform1i(loc.uColorCount, colorCount);
    }

    setColors();

    var mouseTargetX = 0,
      mouseTargetY = 0;
    var curMouseX = 0,
      curMouseY = 0;
    var lastTime = 0;
    var firstResize = true;
    var destroyed = false;
    var rafId = 0;
    var ro = null;
    var dprUniform = dpr;

    function doResize() {
      if (destroyed) return;
      var rw = host.clientWidth || host.offsetWidth || 1;
      var rh = host.clientHeight || host.offsetHeight || 1;
      var W = Math.max(1, rw | 0);
      var H = Math.max(1, rh | 0);
      var cw = Math.max(1, (W * dpr) | 0);
      var ch = Math.max(1, (H * dpr) | 0);
      canvas.width = cw;
      canvas.height = ch;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      gl.viewport(0, 0, cw, ch);
      dprUniform = cw / Math.max(1, W);
      gl.useProgram(program);
      if (loc.iResolution) gl.uniform3f(loc.iResolution, cw, ch, 1);

      var effBlind;
      if (blindMinWidth > 0) {
        var maxByMinWidth = Math.max(1, Math.floor(W / blindMinWidth));
        effBlind = blindCount ? Math.min(blindCount, maxByMinWidth) : maxByMinWidth;
        effBlind = Math.max(1, effBlind);
      } else {
        effBlind = Math.max(1, blindCount);
      }
      if (loc.uBlindCount) gl.uniform1f(loc.uBlindCount, effBlind);

      if (firstResize) {
        firstResize = false;
        var cx = cw / 2;
        var cy = ch / 2;
        mouseTargetX = cx;
        mouseTargetY = cy;
        curMouseX = cx;
        curMouseY = cy;
        if (loc.iMouse) gl.uniform2f(loc.iMouse, cx, cy);
      }
    }

    function onPointerMove(e) {
      var rect = canvas.getBoundingClientRect();
      var scale = dprUniform || dpr;
      var x = (e.clientX - rect.left) * scale;
      var y = (rect.height - (e.clientY - rect.top)) * scale;
      mouseTargetX = x;
      mouseTargetY = y;
      if (mouseDampening <= 0 && loc.iMouse) {
        gl.useProgram(program);
        gl.uniform2f(loc.iMouse, x, y);
        curMouseX = x;
        curMouseY = y;
      }
    }

    function applyStaticUniforms() {
      gl.useProgram(program);
      if (loc.uAngle) gl.uniform1f(loc.uAngle, (angle * Math.PI) / 180);
      if (loc.uNoise) gl.uniform1f(loc.uNoise, noise);
      if (loc.uSpotlightRadius) gl.uniform1f(loc.uSpotlightRadius, spotlightRadius);
      if (loc.uSpotlightSoftness) gl.uniform1f(loc.uSpotlightSoftness, spotlightSoftness);
      if (loc.uSpotlightOpacity) gl.uniform1f(loc.uSpotlightOpacity, spotlightOpacity);
      if (loc.uMirror) gl.uniform1f(loc.uMirror, mirrorGradient ? 1 : 0);
      if (loc.uDistort) gl.uniform1f(loc.uDistort, distortAmount);
      if (loc.uShineFlip) gl.uniform1f(loc.uShineFlip, shineDirection === "right" ? 1 : 0);
    }

    applyStaticUniforms();
    doResize();

    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        doResize();
      });
      ro.observe(host);
    }

    canvas.addEventListener("pointermove", onPointerMove, { passive: true });

    function loop(t) {
      if (destroyed) return;
      rafId = w.requestAnimationFrame(loop);
      gl.useProgram(program);
      if (loc.iTime) gl.uniform1f(loc.iTime, t * 0.001);

      if (mouseDampening > 0 && loc.iMouse) {
        if (!lastTime) lastTime = t;
        var dt = (t - lastTime) / 1000;
        lastTime = t;
        var tau = Math.max(1e-4, mouseDampening);
        var factor = 1 - Math.exp(-dt / tau);
        if (factor > 1) factor = 1;
        curMouseX += (mouseTargetX - curMouseX) * factor;
        curMouseY += (mouseTargetY - curMouseY) * factor;
        gl.uniform2f(loc.iMouse, curMouseX, curMouseY);
      } else {
        lastTime = t;
      }

      if (!paused) {
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.enableVertexAttribArray(loc.position);
        gl.vertexAttribPointer(loc.position, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
        gl.enableVertexAttribArray(loc.uv);
        gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }

    rafId = w.requestAnimationFrame(loop);

    return K(function () {
      destroyed = true;
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      canvas.removeEventListener("pointermove", onPointerMove);
      if (ro) ro.disconnect();
      ro = null;
      try {
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      } catch (e0) {}
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteProgram(program);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      host.innerHTML = "";
      host.style.cssText = "";
    });
  };

  /**
   * React Bits Pixel Snow — Three.js ShaderMaterial (same raymarch + uint hash as PixelSnow.jsx).
   */
  DEMOS["pixel-snow"] = function (host, g) {
    void g;
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#030014";

    var destroyed = false;
    var rafId = 0;
    var resizeTimer = null;
    var ro = null;
    var io = null;
    var onWinResize = null;
    var renderer = null;
    var scene = null;
    var camera = null;
    var material = null;
    var mesh = null;
    var geometry = null;
    var startTime = 0;
    var isVisible = true;

    var vertexShader =
      "void main() {\n" +
      "  gl_Position = vec4(position, 1.0);\n" +
      "}\n";

    var fragmentShader = "precision mediump float;\n\nuniform float uTime;\nuniform vec2 uResolution;\nuniform float uFlakeSize;\nuniform float uMinFlakeSize;\nuniform float uPixelResolution;\nuniform float uSpeed;\nuniform float uDepthFade;\nuniform float uFarPlane;\nuniform vec3 uColor;\nuniform float uBrightness;\nuniform float uGamma;\nuniform float uDensity;\nuniform float uVariant;\nuniform float uDirection;\n\n// Precomputed constants\n#define PI 3.14159265\n#define PI_OVER_6 0.5235988\n#define PI_OVER_3 1.0471976\n#define INV_SQRT3 0.57735027\n#define M1 1597334677U\n#define M2 3812015801U\n#define M3 3299493293U\n#define F0 2.3283064e-10\n\n// Optimized hash - inline multiplication\n#define hash(n) (n * (n ^ (n >> 15)))\n#define coord3(p) (uvec3(p).x * M1 ^ uvec3(p).y * M2 ^ uvec3(p).z * M3)\n\n// Precomputed camera basis vectors (normalized vec3(1,1,1), vec3(1,0,-1))\nconst vec3 camK = vec3(0.57735027, 0.57735027, 0.57735027);\nconst vec3 camI = vec3(0.70710678, 0.0, -0.70710678);\nconst vec3 camJ = vec3(-0.40824829, 0.81649658, -0.40824829);\n\n// Precomputed branch direction\nconst vec2 b1d = vec2(0.574, 0.819);\n\nvec3 hash3(uint n) {\n  uvec3 hashed = hash(n) * uvec3(1U, 511U, 262143U);\n  return vec3(hashed) * F0;\n}\n\nfloat snowflakeDist(vec2 p) {\n  float r = length(p);\n  float a = atan(p.y, p.x);\n  a = abs(mod(a + PI_OVER_6, PI_OVER_3) - PI_OVER_6);\n  vec2 q = r * vec2(cos(a), sin(a));\n  float dMain = max(abs(q.y), max(-q.x, q.x - 1.0));\n  float b1t = clamp(dot(q - vec2(0.4, 0.0), b1d), 0.0, 0.4);\n  float dB1 = length(q - vec2(0.4, 0.0) - b1t * b1d);\n  float b2t = clamp(dot(q - vec2(0.7, 0.0), b1d), 0.0, 0.25);\n  float dB2 = length(q - vec2(0.7, 0.0) - b2t * b1d);\n  return min(dMain, min(dB1, dB2)) * 10.0;\n}\n\nvoid main() {\n  // Precompute reciprocals to avoid division\n  float invPixelRes = 1.0 / uPixelResolution;\n  float pixelSize = max(1.0, floor(0.5 + uResolution.x * invPixelRes));\n  float invPixelSize = 1.0 / pixelSize;\n  \n  vec2 fragCoord = floor(gl_FragCoord.xy * invPixelSize);\n  vec2 res = uResolution * invPixelSize;\n  float invResX = 1.0 / res.x;\n\n  vec3 ray = normalize(vec3((fragCoord - res * 0.5) * invResX, 1.0));\n  ray = ray.x * camI + ray.y * camJ + ray.z * camK;\n\n  // Precompute time-based values\n  float timeSpeed = uTime * uSpeed;\n  float windX = cos(uDirection) * 0.4;\n  float windY = sin(uDirection) * 0.4;\n  vec3 camPos = (windX * camI + windY * camJ + 0.1 * camK) * timeSpeed;\n  vec3 pos = camPos;\n\n  // Precompute ray reciprocal for strides\n  vec3 absRay = max(abs(ray), vec3(0.001));\n  vec3 strides = 1.0 / absRay;\n  vec3 raySign = step(ray, vec3(0.0));\n  vec3 phase = fract(pos) * strides;\n  phase = mix(strides - phase, phase, raySign);\n\n  // Precompute for intersection test\n  float rayDotCamK = dot(ray, camK);\n  float invRayDotCamK = 1.0 / rayDotCamK;\n  float invDepthFade = 1.0 / uDepthFade;\n  float halfInvResX = 0.5 * invResX;\n  vec3 timeAnim = timeSpeed * 0.1 * vec3(7.0, 8.0, 5.0);\n\n  float t = 0.0;\n  for (int i = 0; i < 128; i++) {\n    if (t >= uFarPlane) break;\n    \n    vec3 fpos = floor(pos);\n    uint cellCoord = coord3(fpos);\n    float cellHash = hash3(cellCoord).x;\n\n    if (cellHash < uDensity) {\n      vec3 h = hash3(cellCoord);\n      \n      // Optimized flake position calculation\n      vec3 sinArg1 = fpos.yzx * 0.073;\n      vec3 sinArg2 = fpos.zxy * 0.27;\n      vec3 flakePos = 0.5 - 0.5 * cos(4.0 * sin(sinArg1) + 4.0 * sin(sinArg2) + 2.0 * h + timeAnim);\n      flakePos = flakePos * 0.8 + 0.1 + fpos;\n\n      float toIntersection = dot(flakePos - pos, camK) * invRayDotCamK;\n      \n      if (toIntersection > 0.0) {\n        vec3 testPos = pos + ray * toIntersection - flakePos;\n        float testX = dot(testPos, camI);\n        float testY = dot(testPos, camJ);\n        vec2 testUV = abs(vec2(testX, testY));\n        \n        float depth = dot(flakePos - camPos, camK);\n        float flakeSize = max(uFlakeSize, uMinFlakeSize * depth * halfInvResX);\n        \n        // Avoid branching with step functions where possible\n        float dist;\n        if (uVariant < 0.5) {\n          dist = max(testUV.x, testUV.y);\n        } else if (uVariant < 1.5) {\n          dist = length(testUV);\n        } else {\n          float invFlakeSize = 1.0 / flakeSize;\n          dist = snowflakeDist(vec2(testX, testY) * invFlakeSize) * flakeSize;\n        }\n\n        if (dist < flakeSize) {\n          float flakeSizeRatio = uFlakeSize / flakeSize;\n          float intensity = exp2(-(t + toIntersection) * invDepthFade) *\n                           min(1.0, flakeSizeRatio * flakeSizeRatio) * uBrightness;\n          gl_FragColor = vec4(uColor * pow(vec3(intensity), vec3(uGamma)), 1.0);\n          return;\n        }\n      }\n    }\n\n    float nextStep = min(min(phase.x, phase.y), phase.z);\n    vec3 sel = step(phase, vec3(nextStep));\n    phase = phase - nextStep + strides * sel;\n    t += nextStep;\n    pos = mix(pos + ray * nextStep, floor(pos + ray * nextStep + 0.5), sel);\n  }\n\n  gl_FragColor = vec4(0.0);\n}\n";

    function hexToRgb01(hex) {
      var h = String(hex == null ? "" : hex).trim();
      if (h.charAt(0) === "#") h = h.slice(1);
      if (h.length === 3) {
        h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
      }
      var intVal = parseInt(h, 16);
      if (isNaN(intVal) || (h.length !== 6 && h.length !== 8)) return [1, 1, 1];
      return [
        ((intVal >> 16) & 255) / 255,
        ((intVal >> 8) & 255) / 255,
        (intVal & 255) / 255,
      ];
    }

    function disposeAll() {
      if (rafId) {
        w.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (resizeTimer) {
        w.clearTimeout(resizeTimer);
        resizeTimer = null;
      }
      if (ro) {
        ro.disconnect();
        ro = null;
      }
      if (io) {
        io.disconnect();
        io = null;
      }
      if (onWinResize) {
        w.removeEventListener("resize", onWinResize);
        onWinResize = null;
      }
      try {
        if (mesh && scene) scene.remove(mesh);
      } catch (eRm) {}
      mesh = null;
      if (geometry) {
        try {
          geometry.dispose();
        } catch (eG) {}
        geometry = null;
      }
      if (material) {
        try {
          material.dispose();
        } catch (eM) {}
        material = null;
      }
      if (renderer) {
        try {
          if (renderer.domElement && renderer.domElement.parentNode) {
            renderer.domElement.parentNode.removeChild(renderer.domElement);
          }
        } catch (eC) {}
        try {
          renderer.forceContextLoss();
        } catch (eL) {}
        try {
          renderer.dispose();
        } catch (eD) {}
        renderer = null;
      }
      scene = null;
      camera = null;
      host.innerHTML = "";
      host.style.cssText = "";
    }

    function scheduleResize() {
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = w.setTimeout(function () {
        resizeTimer = null;
        if (destroyed || !renderer || !material) return;
        var rw = host.clientWidth || host.offsetWidth || 1;
        var rh = host.clientHeight || host.offsetHeight || 1;
        renderer.setSize(rw, rh);
        material.uniforms.uResolution.value.set(rw, rh);
      }, 100);
    }

    function bootstrap() {
      if (destroyed) return;
      var THREE = w.THREE;
      if (!THREE || !THREE.WebGLRenderer) {
        host.innerHTML =
          '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
        return;
      }

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        premultipliedAlpha: false,
        powerPreference: "high-performance",
        stencil: false,
        depth: false,
      });
      renderer.setPixelRatio(Math.min(w.devicePixelRatio || 1, 2));
      var rw0 = host.clientWidth || host.offsetWidth || 1;
      var rh0 = host.clientHeight || host.offsetHeight || 1;
      renderer.setSize(rw0, rh0);
      renderer.setClearColor(0x000000, 0);
      var el = renderer.domElement;
      el.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
      host.appendChild(el);

      var rgb = hexToRgb01("#ffffff");
      var colorVec = new THREE.Vector3(rgb[0], rgb[1], rgb[2]);

      material = new THREE.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uResolution: { value: new THREE.Vector2(rw0, rh0) },
          uFlakeSize: { value: 0.01 },
          uMinFlakeSize: { value: 1.25 },
          uPixelResolution: { value: 200 },
          uSpeed: { value: 1.25 },
          uDepthFade: { value: 8 },
          uFarPlane: { value: 20 },
          uColor: { value: colorVec.clone() },
          uBrightness: { value: 1 },
          uGamma: { value: 0.4545 },
          uDensity: { value: 0.3 },
          uVariant: { value: 0.0 },
          uDirection: { value: (125 * Math.PI) / 180 },
        },
        transparent: true,
      });

      geometry = new THREE.PlaneGeometry(2, 2);
      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      startTime = w.performance && w.performance.now ? w.performance.now() : Date.now();

      function animate() {
        rafId = w.requestAnimationFrame(animate);
        if (destroyed || !material || !renderer) return;
        if (isVisible) {
          material.uniforms.uTime.value =
            ((w.performance && w.performance.now ? w.performance.now() : Date.now()) - startTime) *
            0.001;
          renderer.render(scene, camera);
        }
      }
      rafId = w.requestAnimationFrame(animate);

      onWinResize = function () {
        scheduleResize();
      };
      w.addEventListener("resize", onWinResize, false);

      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(function () {
          scheduleResize();
        });
        ro.observe(host);
      }

      if (typeof IntersectionObserver !== "undefined") {
        io = new IntersectionObserver(
          function (entries) {
            if (entries[0]) isVisible = entries[0].isIntersecting;
          },
          { threshold: 0 }
        );
        io.observe(host);
      }
    }

    ensureThreeForVanta()
      .then(bootstrap)
      .catch(function () {
        if (!destroyed) {
          host.innerHTML =
            '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Three.js</div>';
        }
      });

    return K(function () {
      destroyed = true;
      disposeAll();
    });
  };

  /**
   * React Bits Prismatic Burst — WebGL2 raymarch (matches PrismaticBurst.jsx + OGL shaders).
   */
  DEMOS["prismatic-burst"] = function (host, g, interactive) {
    void g;

    function hexToRgb01(hex) {
      var h = String(hex == null ? "" : hex).trim();
      if (h.charAt(0) === "#") h = h.slice(1);
      if (h.length === 3) {
        h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
      }
      var intVal = parseInt(h, 16);
      if (isNaN(intVal) || (h.length !== 6 && h.length !== 8)) return [1, 1, 1];
      var r = ((intVal >> 16) & 255) / 255;
      var g0 = ((intVal >> 8) & 255) / 255;
      var b = (intVal & 255) / 255;
      return [r, g0, b];
    }

    var fragSrc = "#version 300 es\nprecision highp float;\nprecision highp int;\n\nout vec4 fragColor;\n\nuniform vec2  uResolution;\nuniform float uTime;\n\nuniform float uIntensity;\nuniform float uSpeed;\nuniform int   uAnimType;\nuniform vec2  uMouse;\nuniform int   uColorCount;\nuniform float uDistort;\nuniform vec2  uOffset;\nuniform sampler2D uGradient;\nuniform float uNoiseAmount;\nuniform int   uRayCount;\n\nfloat hash21(vec2 p){\n    p = floor(p);\n    float f = 52.9829189 * fract(dot(p, vec2(0.065, 0.005)));\n    return fract(f);\n}\n\nmat2 rot30(){ return mat2(0.8, -0.5, 0.5, 0.8); }\n\nfloat layeredNoise(vec2 fragPx){\n    vec2 p = mod(fragPx + vec2(uTime * 30.0, -uTime * 21.0), 1024.0);\n    vec2 q = rot30() * p;\n    float n = 0.0;\n    n += 0.40 * hash21(q);\n    n += 0.25 * hash21(q * 2.0 + 17.0);\n    n += 0.20 * hash21(q * 4.0 + 47.0);\n    n += 0.10 * hash21(q * 8.0 + 113.0);\n    n += 0.05 * hash21(q * 16.0 + 191.0);\n    return n;\n}\n\nvec3 rayDir(vec2 frag, vec2 res, vec2 offset, float dist){\n    float focal = res.y * max(dist, 1e-3);\n    return normalize(vec3(2.0 * (frag - offset) - res, focal));\n}\n\nfloat edgeFade(vec2 frag, vec2 res, vec2 offset){\n    vec2 toC = frag - 0.5 * res - offset;\n    float r = length(toC) / (0.5 * min(res.x, res.y));\n    float x = clamp(r, 0.0, 1.0);\n    float q = x * x * x * (x * (x * 6.0 - 15.0) + 10.0);\n    float s = q * 0.5;\n    s = pow(s, 1.5);\n    float tail = 1.0 - pow(1.0 - s, 2.0);\n    s = mix(s, tail, 0.2);\n    float dn = (layeredNoise(frag * 0.15) - 0.5) * 0.0015 * s;\n    return clamp(s + dn, 0.0, 1.0);\n}\n\nmat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.0,0.0,0.0, 0.0,c,-s, 0.0,s,c); }\nmat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.0,s, 0.0,1.0,0.0, -s,0.0,c); }\nmat3 rotZ(float a){ float c = cos(a), s = sin(a); return mat3(c,-s,0.0, s,c,0.0, 0.0,0.0,1.0); }\n\nvec3 sampleGradient(float t){\n    t = clamp(t, 0.0, 1.0);\n    return texture(uGradient, vec2(t, 0.5)).rgb;\n}\n\nvec2 rot2(vec2 v, float a){\n    float s = sin(a), c = cos(a);\n    return mat2(c, -s, s, c) * v;\n}\n\nfloat bendAngle(vec3 q, float t){\n    float a = 0.8 * sin(q.x * 0.55 + t * 0.6)\n            + 0.7 * sin(q.y * 0.50 - t * 0.5)\n            + 0.6 * sin(q.z * 0.60 + t * 0.7);\n    return a;\n}\n\nvoid main(){\n    vec2 frag = gl_FragCoord.xy;\n    float t = uTime * uSpeed;\n    float jitterAmp = 0.1 * clamp(uNoiseAmount, 0.0, 1.0);\n    vec3 dir = rayDir(frag, uResolution, uOffset, 1.0);\n    float marchT = 0.0;\n    vec3 col = vec3(0.0);\n    float n = layeredNoise(frag);\n    vec4 c = cos(t * 0.2 + vec4(0.0, 33.0, 11.0, 0.0));\n    mat2 M2 = mat2(c.x, c.y, c.z, c.w);\n    float amp = clamp(uDistort, 0.0, 50.0) * 0.15;\n\n    mat3 rot3dMat = mat3(1.0);\n    if(uAnimType == 1){\n      vec3 ang = vec3(t * 0.31, t * 0.21, t * 0.17);\n      rot3dMat = rotZ(ang.z) * rotY(ang.y) * rotX(ang.x);\n    }\n    mat3 hoverMat = mat3(1.0);\n    if(uAnimType == 2){\n      vec2 m = uMouse * 2.0 - 1.0;\n      vec3 ang = vec3(m.y * 0.6, m.x * 0.6, 0.0);\n      hoverMat = rotY(ang.y) * rotX(ang.x);\n    }\n\n    for (int i = 0; i < 44; ++i) {\n        vec3 P = marchT * dir;\n        P.z -= 2.0;\n        float rad = length(P);\n        vec3 Pl = P * (10.0 / max(rad, 1e-6));\n\n        if(uAnimType == 0){\n            Pl.xz *= M2;\n        } else if(uAnimType == 1){\n      Pl = rot3dMat * Pl;\n        } else {\n      Pl = hoverMat * Pl;\n        }\n\n        float stepLen = min(rad - 0.3, n * jitterAmp) + 0.1;\n\n        float grow = smoothstep(0.35, 3.0, marchT);\n        float a1 = amp * grow * bendAngle(Pl * 0.6, t);\n        float a2 = 0.5 * amp * grow * bendAngle(Pl.zyx * 0.5 + 3.1, t * 0.9);\n        vec3 Pb = Pl;\n        Pb.xz = rot2(Pb.xz, a1);\n        Pb.xy = rot2(Pb.xy, a2);\n\n        float rayPattern = smoothstep(\n            0.5, 0.7,\n            sin(Pb.x + cos(Pb.y) * cos(Pb.z)) *\n            sin(Pb.z + sin(Pb.y) * cos(Pb.x + t))\n        );\n\n        if (uRayCount > 0) {\n            float ang = atan(Pb.y, Pb.x);\n            float comb = 0.5 + 0.5 * cos(float(uRayCount) * ang);\n            comb = pow(comb, 3.0);\n            rayPattern *= smoothstep(0.15, 0.95, comb);\n        }\n\n        vec3 spectralDefault = 1.0 + vec3(\n            cos(marchT * 3.0 + 0.0),\n            cos(marchT * 3.0 + 1.0),\n            cos(marchT * 3.0 + 2.0)\n        );\n\n        float saw = fract(marchT * 0.25);\n        float tRay = saw * saw * (3.0 - 2.0 * saw);\n        vec3 userGradient = 2.0 * sampleGradient(tRay);\n        vec3 spectral = (uColorCount > 0) ? userGradient : spectralDefault;\n        vec3 base = (0.05 / (0.4 + stepLen))\n                  * smoothstep(5.0, 0.0, rad)\n                  * spectral;\n\n        col += base * rayPattern;\n        marchT += stepLen;\n    }\n\n    col *= edgeFade(frag, uResolution, uOffset);\n    col *= uIntensity;\n\n    fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}\n";
    var vertSrc = "#version 300 es\nin vec2 position;\nin vec2 uv;\nout vec2 vUv;\nvoid main() {\n    vUv = uv;\n    gl_Position = vec4(position, 0.0, 1.0);\n}\n";

    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#030014";

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block;mix-blend-mode:lighten";

    var gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      premultipliedAlpha: false,
    });
    if (!gl) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL2</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    gl.clearColor(0, 0, 0, 1);
    host.appendChild(canvas);

    var dpr = Math.min(w.devicePixelRatio || 1, 2);
    var intensity = 2;
    var speed = 0.5;
    var animType = 1;
    var distort = 1.0;
    var paused = false;
    var offsetX = 0;
    var offsetY = 0;
    var hoverDampness = 0.25;
    var rayCount = 24;
    var noiseAmount = 0.8;
    var colors = ["#ff007a", "#4d3dff", "#ffffff"];

    function buildGradientTexture() {
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var count = 0;
      var data;
      if (colors && colors.length) {
        var capped = colors.slice(0, 64);
        count = capped.length;
        data = new Uint8Array(count * 4);
        var rgb;
        for (var ci = 0; ci < count; ci++) {
          rgb = hexToRgb01(capped[ci]);
          data[ci * 4 + 0] = Math.round(rgb[0] * 255);
          data[ci * 4 + 1] = Math.round(rgb[1] * 255);
          data[ci * 4 + 2] = Math.round(rgb[2] * 255);
          data[ci * 4 + 3] = 255;
        }
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, count, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      } else {
        data = new Uint8Array([255, 255, 255, 255]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
      return { tex: tex, colorCount: count };
    }

    function compileShader(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    var vs = compileShader(gl.VERTEX_SHADER, vertSrc);
    var fs = compileShader(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Shader</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "position");
    gl.bindAttribLocation(program, 1, "uv");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Program</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var grad = buildGradientTexture();
    var gradTex = grad.tex;
    var colorCount = grad.colorCount;

    var triPos = new Float32Array([-1, -1, 3, -1, -1, 3]);
    var triUv = new Float32Array([0, 0, 2, 0, 0, 2]);
    var posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triPos, gl.STATIC_DRAW);
    var uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triUv, gl.STATIC_DRAW);

    gl.useProgram(program);
    var loc = {
      uResolution: gl.getUniformLocation(program, "uResolution"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uIntensity: gl.getUniformLocation(program, "uIntensity"),
      uSpeed: gl.getUniformLocation(program, "uSpeed"),
      uAnimType: gl.getUniformLocation(program, "uAnimType"),
      uMouse: gl.getUniformLocation(program, "uMouse"),
      uColorCount: gl.getUniformLocation(program, "uColorCount"),
      uDistort: gl.getUniformLocation(program, "uDistort"),
      uOffset: gl.getUniformLocation(program, "uOffset"),
      uGradient: gl.getUniformLocation(program, "uGradient"),
      uNoiseAmount: gl.getUniformLocation(program, "uNoiseAmount"),
      uRayCount: gl.getUniformLocation(program, "uRayCount"),
    };

    var mouseTargetX = 0.5,
      mouseTargetY = 0.5;
    var mouseSmoothX = 0.5,
      mouseSmoothY = 0.5;
    var isVisible = true;
    var destroyed = false;
    var rafId = 0;
    var last = w.performance && w.performance.now ? w.performance.now() : Date.now();
    var accumTime = 0;
    var ro = null;
    var io = null;

    function doResize() {
      if (destroyed) return;
      var rw = host.clientWidth || host.offsetWidth || 1;
      var rh = host.clientHeight || host.offsetHeight || 1;
      var W = Math.max(1, rw | 0);
      var H = Math.max(1, rh | 0);
      var cw = Math.max(1, (W * dpr) | 0);
      var ch = Math.max(1, (H * dpr) | 0);
      canvas.width = cw;
      canvas.height = ch;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      gl.viewport(0, 0, cw, ch);
      gl.useProgram(program);
      if (loc.uResolution) gl.uniform2f(loc.uResolution, cw, ch);
    }

    function resize() {
      doResize();
    }

    function onPointer(e) {
      var rect = host.getBoundingClientRect();
      var rw = Math.max(rect.width, 1);
      var rh = Math.max(rect.height, 1);
      var x = (e.clientX - rect.left) / rw;
      var y = (e.clientY - rect.top) / rh;
      mouseTargetX = Math.min(Math.max(x, 0), 1);
      mouseTargetY = Math.min(Math.max(y, 0), 1);
    }

    function update(now) {
      if (destroyed) return;
      rafId = w.requestAnimationFrame(update);
      var dt = Math.max(0, now - last) * 0.001;
      last = now;
      var visible = isVisible && !document.hidden;
      if (!paused) accumTime += dt;
      if (!visible) return;

      var tau = 0.02 + Math.max(0, Math.min(1, hoverDampness)) * 0.5;
      var alpha = 1 - Math.exp(-dt / tau);
      mouseSmoothX += (mouseTargetX - mouseSmoothX) * alpha;
      mouseSmoothY += (mouseTargetY - mouseSmoothY) * alpha;

      gl.useProgram(program);
      if (loc.uTime) gl.uniform1f(loc.uTime, accumTime);
      if (loc.uMouse) gl.uniform2f(loc.uMouse, mouseSmoothX, mouseSmoothY);
      if (loc.uIntensity) gl.uniform1f(loc.uIntensity, intensity);
      if (loc.uSpeed) gl.uniform1f(loc.uSpeed, speed);
      if (loc.uAnimType) gl.uniform1i(loc.uAnimType, animType);
      if (loc.uColorCount) gl.uniform1i(loc.uColorCount, colorCount);
      if (loc.uDistort) gl.uniform1f(loc.uDistort, distort);
      if (loc.uOffset) gl.uniform2f(loc.uOffset, offsetX, offsetY);
      if (loc.uNoiseAmount) gl.uniform1f(loc.uNoiseAmount, noiseAmount);
      if (loc.uRayCount) gl.uniform1i(loc.uRayCount, Math.max(0, Math.floor(rayCount)));
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, gradTex);
      if (loc.uGradient) gl.uniform1i(loc.uGradient, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    resize();
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resize);
      ro.observe(host);
    } else {
      w.addEventListener("resize", resize, false);
    }

    if (interactive) {
      host.addEventListener("pointermove", onPointer, { passive: true });
    }

    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(function (entries) {
        if (entries[0]) isVisible = entries[0].isIntersecting;
      }, { root: null, threshold: 0.01 });
      io.observe(host);
    }

    rafId = w.requestAnimationFrame(update);

    return K(function () {
      destroyed = true;
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      if (interactive) host.removeEventListener("pointermove", onPointer);
      if (ro) ro.disconnect();
      else w.removeEventListener("resize", resize, false);
      if (io) io.disconnect();
      try {
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      } catch (e0) {}
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteTexture(gradTex);
      gl.deleteProgram(program);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      host.innerHTML = "";
      host.style.cssText = "";
    });
  };

  /**
   * React Bits Galaxy — OGL full-screen triangle + fragment shader (vanilla WebGL1).
   * Matches Galaxy.jsx: uTime, uStarSpeed, smoothed mouse + uMouseActiveFactor, resize, blend.
   */
  DEMOS.galaxy = function (host, g, interactive) {
    void g;

    var vertexShaderSrc =
      "attribute vec2 uv;\n" +
      "attribute vec2 position;\n" +
      "varying vec2 vUv;\n" +
      "void main() {\n" +
      "  vUv = uv;\n" +
      "  gl_Position = vec4(position, 0.0, 1.0);\n" +
      "}\n";

    var fragmentShaderSrc =
      "precision highp float;\n" +
      "uniform float uTime;\n" +
      "uniform vec3 uResolution;\n" +
      "uniform vec2 uFocal;\n" +
      "uniform vec2 uRotation;\n" +
      "uniform float uStarSpeed;\n" +
      "uniform float uDensity;\n" +
      "uniform float uHueShift;\n" +
      "uniform float uSpeed;\n" +
      "uniform vec2 uMouse;\n" +
      "uniform float uGlowIntensity;\n" +
      "uniform float uSaturation;\n" +
      "uniform bool uMouseRepulsion;\n" +
      "uniform float uTwinkleIntensity;\n" +
      "uniform float uRotationSpeed;\n" +
      "uniform float uRepulsionStrength;\n" +
      "uniform float uMouseActiveFactor;\n" +
      "uniform float uAutoCenterRepulsion;\n" +
      "uniform bool uTransparent;\n" +
      "varying vec2 vUv;\n" +
      "#define NUM_LAYER 4.0\n" +
      "#define STAR_COLOR_CUTOFF 0.2\n" +
      "#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)\n" +
      "#define PERIOD 3.0\n" +
      "float Hash21(vec2 p) {\n" +
      "  p = fract(p * vec2(123.34, 456.21));\n" +
      "  p += dot(p, p + 45.32);\n" +
      "  return fract(p.x * p.y);\n" +
      "}\n" +
      "float tri(float x) {\n" +
      "  return abs(fract(x) * 2.0 - 1.0);\n" +
      "}\n" +
      "float tris(float x) {\n" +
      "  float t = fract(x);\n" +
      "  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));\n" +
      "}\n" +
      "float trisn(float x) {\n" +
      "  float t = fract(x);\n" +
      "  return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;\n" +
      "}\n" +
      "vec3 hsv2rgb(vec3 c) {\n" +
      "  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);\n" +
      "  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);\n" +
      "  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);\n" +
      "}\n" +
      "float Star(vec2 uv, float flare) {\n" +
      "  float d = length(uv);\n" +
      "  float m = (0.05 * uGlowIntensity) / d;\n" +
      "  float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));\n" +
      "  m += rays * flare * uGlowIntensity;\n" +
      "  uv *= MAT45;\n" +
      "  rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));\n" +
      "  m += rays * 0.3 * flare * uGlowIntensity;\n" +
      "  m *= smoothstep(1.0, 0.2, d);\n" +
      "  return m;\n" +
      "}\n" +
      "vec3 StarLayer(vec2 uv) {\n" +
      "  vec3 col = vec3(0.0);\n" +
      "  vec2 gv = fract(uv) - 0.5;\n" +
      "  vec2 id = floor(uv);\n" +
      "  for (int y = -1; y <= 1; y++) {\n" +
      "    for (int x = -1; x <= 1; x++) {\n" +
      "      vec2 offset = vec2(float(x), float(y));\n" +
      "      vec2 si = id + vec2(float(x), float(y));\n" +
      "      float seed = Hash21(si);\n" +
      "      float size = fract(seed * 345.32);\n" +
      "      float glossLocal = tri(uStarSpeed / (PERIOD * seed + 1.0));\n" +
      "      float flareSize = smoothstep(0.9, 1.0, size) * glossLocal;\n" +
      "      float red = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 1.0)) + STAR_COLOR_CUTOFF;\n" +
      "      float blu = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 3.0)) + STAR_COLOR_CUTOFF;\n" +
      "      float grn = min(red, blu) * seed;\n" +
      "      vec3 base = vec3(red, grn, blu);\n" +
      "      float hue = atan(base.g - base.r, base.b - base.r) / (2.0 * 3.14159) + 0.5;\n" +
      "      hue = fract(hue + uHueShift / 360.0);\n" +
      "      float sat = length(base - vec3(dot(base, vec3(0.299, 0.587, 0.114)))) * uSaturation;\n" +
      "      float val = max(max(base.r, base.g), base.b);\n" +
      "      base = hsv2rgb(vec3(hue, sat, val));\n" +
      "      vec2 pad = vec2(tris(seed * 34.0 + uTime * uSpeed / 10.0), tris(seed * 38.0 + uTime * uSpeed / 30.0)) - 0.5;\n" +
      "      float star = Star(gv - offset - pad, flareSize);\n" +
      "      vec3 color = base;\n" +
      "      float twinkle = trisn(uTime * uSpeed + seed * 6.2831) * 0.5 + 1.0;\n" +
      "      twinkle = mix(1.0, twinkle, uTwinkleIntensity);\n" +
      "      star *= twinkle;\n" +
      "      col += star * size * color;\n" +
      "    }\n" +
      "  }\n" +
      "  return col;\n" +
      "}\n" +
      "void main() {\n" +
      "  vec2 focalPx = uFocal * uResolution.xy;\n" +
      "  vec2 uv = (vUv * uResolution.xy - focalPx) / uResolution.y;\n" +
      "  vec2 mouseNorm = uMouse - vec2(0.5);\n" +
      "  if (uAutoCenterRepulsion > 0.0) {\n" +
      "    vec2 centerUV = vec2(0.0, 0.0);\n" +
      "    float centerDist = length(uv - centerUV);\n" +
      "    vec2 repulsion = normalize(uv - centerUV) * (uAutoCenterRepulsion / (centerDist + 0.1));\n" +
      "    uv += repulsion * 0.05;\n" +
      "  } else if (uMouseRepulsion) {\n" +
      "    vec2 mousePosUV = (uMouse * uResolution.xy - focalPx) / uResolution.y;\n" +
      "    float mouseDist = length(uv - mousePosUV);\n" +
      "    vec2 repulsion = normalize(uv - mousePosUV) * (uRepulsionStrength / (mouseDist + 0.1));\n" +
      "    uv += repulsion * 0.05 * uMouseActiveFactor;\n" +
      "  } else {\n" +
      "    vec2 mouseOffset = mouseNorm * 0.1 * uMouseActiveFactor;\n" +
      "    uv += mouseOffset;\n" +
      "  }\n" +
      "  float autoRotAngle = uTime * uRotationSpeed;\n" +
      "  mat2 autoRot = mat2(cos(autoRotAngle), -sin(autoRotAngle), sin(autoRotAngle), cos(autoRotAngle));\n" +
      "  uv = autoRot * uv;\n" +
      "  uv = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * uv;\n" +
      "  vec3 col = vec3(0.0);\n" +
      "  for (float i = 0.0; i < 1.0; i += 1.0 / NUM_LAYER) {\n" +
      "    float depth = fract(i + uStarSpeed * uSpeed);\n" +
      "    float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);\n" +
      "    float fade = depth * smoothstep(1.0, 0.9, depth);\n" +
      "    col += StarLayer(uv * scale + i * 453.32) * fade;\n" +
      "  }\n" +
      "  if (uTransparent) {\n" +
      "    float alpha = length(col);\n" +
      "    alpha = smoothstep(0.0, 0.3, alpha);\n" +
      "    alpha = min(alpha, 1.0);\n" +
      "    gl_FragColor = vec4(col, alpha);\n" +
      "  } else {\n" +
      "    gl_FragColor = vec4(col, 1.0);\n" +
      "  }\n" +
      "}\n";

    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#030014";

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";

    var gl =
      canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
        preserveDrawingBuffer: false,
      }) ||
      canvas.getContext("experimental-webgl", {
        alpha: true,
        premultipliedAlpha: false,
      });
    if (!gl) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">WebGL</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    host.appendChild(canvas);

    var focalX = 0.5,
      focalY = 0.5;
    var rotA = 1.0,
      rotB = 0.0;
    var starSpeed = 0.5;
    var density = 1;
    var hueShift = 140;
    var disableAnimation = false;
    var speed = 1.0;
    var mouseInteraction = !!interactive;
    var glowIntensity = 0.3;
    var saturation = 0.0;
    var mouseRepulsion = true;
    var repulsionStrength = 2;
    var twinkleIntensity = 0.3;
    var rotationSpeed = 0.1;
    var autoCenterRepulsion = 0;
    var transparent = true;

    if (transparent) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
    } else {
      gl.clearColor(0, 0, 0, 1);
    }

    function compileShader(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        return null;
      }
      return sh;
    }

    var vs = compileShader(gl.VERTEX_SHADER, vertexShaderSrc);
    var fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSrc);
    if (!vs || !fs) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Shader</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "position");
    gl.bindAttribLocation(program, 1, "uv");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Program</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var triPos = new Float32Array([-1, -1, 3, -1, -1, 3]);
    var triUv = new Float32Array([0, 0, 2, 0, 0, 2]);
    var posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triPos, gl.STATIC_DRAW);
    var uvBuf = gl.createBuffer();

    function getLocs() {
      gl.useProgram(program);
      return {
        position: 0,
        uv: 1,
        uTime: gl.getUniformLocation(program, "uTime"),
        uResolution: gl.getUniformLocation(program, "uResolution"),
        uFocal: gl.getUniformLocation(program, "uFocal"),
        uRotation: gl.getUniformLocation(program, "uRotation"),
        uStarSpeed: gl.getUniformLocation(program, "uStarSpeed"),
        uDensity: gl.getUniformLocation(program, "uDensity"),
        uHueShift: gl.getUniformLocation(program, "uHueShift"),
        uSpeed: gl.getUniformLocation(program, "uSpeed"),
        uMouse: gl.getUniformLocation(program, "uMouse"),
        uGlowIntensity: gl.getUniformLocation(program, "uGlowIntensity"),
        uSaturation: gl.getUniformLocation(program, "uSaturation"),
        uMouseRepulsion: gl.getUniformLocation(program, "uMouseRepulsion"),
        uTwinkleIntensity: gl.getUniformLocation(program, "uTwinkleIntensity"),
        uRotationSpeed: gl.getUniformLocation(program, "uRotationSpeed"),
        uRepulsionStrength: gl.getUniformLocation(program, "uRepulsionStrength"),
        uMouseActiveFactor: gl.getUniformLocation(program, "uMouseActiveFactor"),
        uAutoCenterRepulsion: gl.getUniformLocation(program, "uAutoCenterRepulsion"),
        uTransparent: gl.getUniformLocation(program, "uTransparent"),
      };
    }

    var loc = getLocs();

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, triUv, gl.STATIC_DRAW);

    var targetMouseX = 0.5,
      targetMouseY = 0.5;
    var smoothMouseX = 0.5,
      smoothMouseY = 0.5;
    var targetMouseActive = 0;
    var smoothMouseActive = 0;

    var destroyed = false;
    var rafId = 0;
    var ro = null;
    var resizeTimer = null;

    function doResize() {
      if (destroyed) return;
      var dpr = Math.min(w.devicePixelRatio || 1, 2);
      var rw = host.clientWidth || host.offsetWidth || 1;
      var rh = host.clientHeight || host.offsetHeight || 1;
      var W = Math.max(1, rw | 0);
      var H = Math.max(1, rh | 0);
      var cw = (W * dpr) | 0;
      var ch = (H * dpr) | 0;
      canvas.width = cw;
      canvas.height = ch;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      gl.viewport(0, 0, cw, ch);
      gl.useProgram(program);
      if (loc.uResolution) {
        gl.uniform3f(loc.uResolution, cw, ch, cw / Math.max(1, ch));
      }
    }

    function resize() {
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = w.setTimeout(function () {
        resizeTimer = null;
        doResize();
      }, 50);
    }

    function handleMouseMove(e) {
      var rect = host.getBoundingClientRect();
      var rw = rect.width || 1;
      var rh = rect.height || 1;
      targetMouseX = (e.clientX - rect.left) / rw;
      targetMouseY = 1.0 - (e.clientY - rect.top) / rh;
      targetMouseActive = 1.0;
    }

    function handleMouseLeave() {
      targetMouseActive = 0.0;
    }

    function update(tMs) {
      if (destroyed) return;
      rafId = w.requestAnimationFrame(update);
      var t = tMs * 0.001;
      gl.useProgram(program);

      if (!disableAnimation) {
        if (loc.uTime) gl.uniform1f(loc.uTime, t);
        if (loc.uStarSpeed) gl.uniform1f(loc.uStarSpeed, (t * starSpeed) / 10.0);
      } else {
        if (loc.uTime) gl.uniform1f(loc.uTime, 0);
        if (loc.uStarSpeed) gl.uniform1f(loc.uStarSpeed, 0);
      }

      var lerpFactor = 0.05;
      smoothMouseX += (targetMouseX - smoothMouseX) * lerpFactor;
      smoothMouseY += (targetMouseY - smoothMouseY) * lerpFactor;
      smoothMouseActive += (targetMouseActive - smoothMouseActive) * lerpFactor;

      if (loc.uMouse) gl.uniform2f(loc.uMouse, smoothMouseX, smoothMouseY);
      if (loc.uMouseActiveFactor) gl.uniform1f(loc.uMouseActiveFactor, smoothMouseActive);

      if (loc.uFocal) gl.uniform2f(loc.uFocal, focalX, focalY);
      if (loc.uRotation) gl.uniform2f(loc.uRotation, rotA, rotB);
      if (loc.uDensity) gl.uniform1f(loc.uDensity, density);
      if (loc.uHueShift) gl.uniform1f(loc.uHueShift, hueShift);
      if (loc.uSpeed) gl.uniform1f(loc.uSpeed, speed);
      if (loc.uGlowIntensity) gl.uniform1f(loc.uGlowIntensity, glowIntensity);
      if (loc.uSaturation) gl.uniform1f(loc.uSaturation, saturation);
      if (loc.uMouseRepulsion) gl.uniform1i(loc.uMouseRepulsion, mouseRepulsion ? 1 : 0);
      if (loc.uTwinkleIntensity) gl.uniform1f(loc.uTwinkleIntensity, twinkleIntensity);
      if (loc.uRotationSpeed) gl.uniform1f(loc.uRotationSpeed, rotationSpeed);
      if (loc.uRepulsionStrength) gl.uniform1f(loc.uRepulsionStrength, repulsionStrength);
      if (loc.uAutoCenterRepulsion) gl.uniform1f(loc.uAutoCenterRepulsion, autoCenterRepulsion);
      if (loc.uTransparent) gl.uniform1i(loc.uTransparent, transparent ? 1 : 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(loc.position);
      gl.vertexAttribPointer(loc.position, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.enableVertexAttribArray(loc.uv);
      gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    doResize();
    w.addEventListener("resize", resize, false);
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        resize();
      });
      ro.observe(host);
    }

    if (mouseInteraction) {
      host.addEventListener("mousemove", handleMouseMove);
      host.addEventListener("mouseleave", handleMouseLeave);
    }

    rafId = w.requestAnimationFrame(update);

    return K(function () {
      destroyed = true;
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = null;
      w.removeEventListener("resize", resize, false);
      if (mouseInteraction) {
        host.removeEventListener("mousemove", handleMouseMove);
        host.removeEventListener("mouseleave", handleMouseLeave);
      }
      if (ro) ro.disconnect();
      ro = null;
      try {
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      } catch (e0) {}
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteProgram(program);
      host.innerHTML = "";
      host.style.cssText = "";
    });
  };

  /**
   * React Bits Dot Field — canvas dots + SVG radial glow (bulge / engagement); matches registry logic.
   */
  DEMOS["dot-field"] = function (host, g, interactive) {
    void g;
    var TWO_PI = Math.PI * 2;

    var dotRadius = 1.5;
    var dotSpacing = 12;
    var cursorRadius = 600;
    var cursorForce = 0.17;
    var bulgeOnly = true;
    var bulgeStrength = 96;
    var glowRadius = 180;
    var sparkle = false;
    var waveAmplitude = 0;
    var gradientFrom = "rgba(255, 255, 255, 0.55)";
    var gradientTo = "rgba(73, 73, 73, 0.45)";
    var glowColor = "#000000";
    var dotFill = "rgba(255, 255, 255, 0.32)";

    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#0a0a0c";

    var root = document.createElement("div");
    root.style.cssText = "position:absolute;inset:0;width:100%;height:100%";

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";

    var glowId = "df-glow-" + (((1e9 * Math.random()) | 0).toString(36) + ((1e9 * Math.random()) | 0).toString(36)).slice(0, 12);
    var defs = document.createElementNS(svg.namespaceURI, "defs");
    var radGrad = document.createElementNS(svg.namespaceURI, "radialGradient");
    radGrad.setAttribute("id", glowId);
    var stop0 = document.createElementNS(svg.namespaceURI, "stop");
    stop0.setAttribute("offset", "0%");
    stop0.setAttribute("stop-color", glowColor);
    var stop1 = document.createElementNS(svg.namespaceURI, "stop");
    stop1.setAttribute("offset", "100%");
    stop1.setAttribute("stop-color", "transparent");
    radGrad.appendChild(stop0);
    radGrad.appendChild(stop1);
    defs.appendChild(radGrad);
    svg.appendChild(defs);

    var glowEl = document.createElementNS(svg.namespaceURI, "circle");
    glowEl.setAttribute("cx", "-9999");
    glowEl.setAttribute("cy", "-9999");
    glowEl.setAttribute("r", String(glowRadius));
    glowEl.setAttribute("fill", "url(#" + glowId + ")");
    glowEl.style.opacity = "0";
    glowEl.style.willChange = "opacity";
    svg.appendChild(glowEl);

    root.appendChild(canvas);
    root.appendChild(svg);
    host.appendChild(root);

    var ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      host.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Canvas</div>';
      return K(function () {
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    var dpr = Math.min(w.devicePixelRatio || 1, 2);
    var dotsRef = [];
    var mouseRef = { x: -9999, y: -9999, prevX: -9999, prevY: -9999, speed: 0 };
    var rafId = 0;
    var sizeRef = { w: 0, h: 0, offsetX: 0, offsetY: 0 };
    var glowOpacity = { v: 0 };
    var engagement = { v: 0 };
    var resizeTimer = null;
    var speedInterval = null;
    var frameCount = 0;
    var destroyed = false;

    var p = {
      dotRadius: dotRadius,
      dotSpacing: dotSpacing,
      cursorRadius: cursorRadius,
      cursorForce: cursorForce,
      bulgeOnly: bulgeOnly,
      bulgeStrength: bulgeStrength,
      sparkle: sparkle,
      waveAmplitude: waveAmplitude,
      gradientFrom: gradientFrom,
      gradientTo: gradientTo,
    };

    function buildDots(w0, h0) {
      var step = p.dotRadius + p.dotSpacing;
      var cols = Math.max(1, Math.floor(w0 / step));
      var rows = Math.max(1, Math.floor(h0 / step));
      var usedW = cols * step;
      var usedH = rows * step;
      var padX = (w0 - usedW) / 2;
      var padY = (h0 - usedH) / 2;
      var dots = new Array(rows * cols);
      var idx = 0;
      var row, col, ax, ay;
      for (row = 0; row < rows; row++) {
        for (col = 0; col < cols; col++) {
          ax = padX + col * step + step / 2;
          ay = padY + row * step + step / 2;
          dots[idx++] = { ax: ax, ay: ay, sx: ax, sy: ay, vx: 0, vy: 0, x: ax, y: ay };
        }
      }
      dotsRef = dots;
    }

    function doResize() {
      if (destroyed || !host) return;
      dpr = Math.min(w.devicePixelRatio || 1, 2);
      var rect = host.getBoundingClientRect();
      var w0 = Math.max(32, Math.round(host.clientWidth || rect.width || 1));
      var h0 = Math.max(32, Math.round(host.clientHeight || rect.height || 1));
      canvas.width = (w0 * dpr) | 0;
      canvas.height = (h0 * dpr) | 0;
      canvas.style.width = w0 + "px";
      canvas.style.height = h0 + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.w = w0;
      sizeRef.h = h0;
      buildDots(w0, h0);
    }

    function resize() {
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = w.setTimeout(function () {
        resizeTimer = null;
        doResize();
      }, 100);
    }

    function onHostPointerMove(e) {
      if (!interactive) return;
      var r = host.getBoundingClientRect();
      mouseRef.x = e.clientX - r.left;
      mouseRef.y = e.clientY - r.top;
    }

    function updateMouseSpeed() {
      var m = mouseRef;
      var dx = m.prevX - m.x;
      var dy = m.prevY - m.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      m.speed += (dist - m.speed) * 0.5;
      if (m.speed < 0.001) m.speed = 0;
      m.prevX = m.x;
      m.prevY = m.y;
    }

    function tick() {
      if (destroyed) return;
      frameCount++;
      var dots = dotsRef;
      var m = mouseRef;
      var w0 = sizeRef.w;
      var h0 = sizeRef.h;
      var len = dots.length;
      var t = frameCount * 0.02;
      var pr = p;

      var targetEngagement = Math.min(m.speed / 5, 1);
      engagement.v += (targetEngagement - engagement.v) * 0.06;
      if (engagement.v < 0.001) engagement.v = 0;
      var eng = engagement.v;

      glowOpacity.v += (eng - glowOpacity.v) * 0.08;

      glowEl.setAttribute("cx", String(m.x));
      glowEl.setAttribute("cy", String(m.y));
      glowEl.style.opacity = String(glowOpacity.v);

      ctx.clearRect(0, 0, w0, h0);

      var grad = ctx.createLinearGradient(0, 0, w0, h0);
      grad.addColorStop(0, pr.gradientFrom);
      grad.addColorStop(1, pr.gradientTo);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w0, h0);

      var cr = pr.cursorRadius;
      var crSq = cr * cr;
      var rad = pr.dotRadius;
      var isBulge = pr.bulgeOnly;

      ctx.fillStyle = dotFill;

      var i,
        d,
        dx,
        dy,
        distSq,
        dist,
        t0,
        angle,
        push,
        move,
        drawX,
        drawY,
        hash,
        rr;
      for (i = 0; i < len; i++) {
        d = dots[i];
        dx = m.x - d.ax;
        dy = m.y - d.ay;
        distSq = dx * dx + dy * dy;

        if (distSq < crSq && eng > 0.01) {
          dist = Math.sqrt(distSq);
          if (isBulge) {
            t0 = 1 - dist / cr;
            push = t0 * t0 * pr.bulgeStrength * eng;
            angle = Math.atan2(dy, dx);
            d.sx += (d.ax - Math.cos(angle) * push - d.sx) * 0.15;
            d.sy += (d.ay - Math.sin(angle) * push - d.sy) * 0.15;
          } else {
            angle = Math.atan2(dy, dx);
            move = (500 / dist) * (m.speed * pr.cursorForce);
            d.vx += Math.cos(angle) * -move;
            d.vy += Math.sin(angle) * -move;
          }
        } else if (isBulge) {
          d.sx += (d.ax - d.sx) * 0.1;
          d.sy += (d.ay - d.sy) * 0.1;
        }

        if (!isBulge) {
          d.vx *= 0.9;
          d.vy *= 0.9;
          d.x = d.ax + d.vx;
          d.y = d.ay + d.vy;
          d.sx += (d.x - d.sx) * 0.1;
          d.sy += (d.y - d.sy) * 0.1;
        }

        drawX = d.sx;
        drawY = d.sy;
        if (pr.waveAmplitude > 0) {
          drawY += Math.sin(d.ax * 0.03 + t) * pr.waveAmplitude;
          drawX += Math.cos(d.ay * 0.03 + t * 0.7) * pr.waveAmplitude * 0.5;
        }

        rr = rad;
        if (pr.sparkle) {
          hash = ((i * 2654435761) ^ (frameCount >> 3)) >>> 0;
          if (hash % 100 < 3) rr = rad * 1.8;
        }
        ctx.beginPath();
        ctx.arc(drawX, drawY, rr, 0, TWO_PI);
        ctx.fill();
      }

      if (!destroyed) rafId = w.requestAnimationFrame(tick);
    }

    doResize();
    w.requestAnimationFrame(function () {
      if (!destroyed) doResize();
    });
    w.addEventListener("resize", resize);
    if (interactive) {
      host.addEventListener("pointermove", onHostPointerMove, { passive: true });
    }
    speedInterval = w.setInterval(updateMouseSpeed, 20);
    rafId = w.requestAnimationFrame(tick);

    var ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        resize();
      });
      ro.observe(host);
    }

    return K(function () {
      destroyed = true;
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      if (speedInterval) w.clearInterval(speedInterval);
      speedInterval = null;
      if (resizeTimer) w.clearTimeout(resizeTimer);
      resizeTimer = null;
      w.removeEventListener("resize", resize);
      host.removeEventListener("pointermove", onHostPointerMove);
      if (ro) ro.disconnect();
      host.innerHTML = "";
      host.style.cssText = "";
    });
  };

  /**
   * React Bits Dot Grid — canvas + Path2D circles, proximity tint, fast-move + click “shock”
   * (GSAP tweens; InertiaPlugin is not on public CDN — push uses power3.out + elastic return, matching feel).
   */
  DEMOS["dot-grid"] = function (host, g, interactive) {
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#0a0a0c";

    var wrap = document.createElement("div");
    wrap.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;padding:0.65rem;box-sizing:border-box;display:flex;align-items:center;justify-content:center";
    var inner = document.createElement("div");
    inner.style.cssText = "position:relative;width:100%;height:100%";
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    inner.appendChild(canvas);
    wrap.appendChild(inner);
    host.appendChild(wrap);

    var dotSize = 5;
    var gap = 15;
    var baseColor = "#2F293A";
    var activeColor = "#5227FF";
    var proximity = 120;
    var speedTrigger = 100;
    var shockRadius = 250;
    var shockStrength = 5;
    var maxSpeed = 5000;
    var resistance = 750;
    var returnDuration = 1.5;

    function hexToRgb(hex) {
      var m = String(hex).match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
      if (!m) return { r: 0, g: 0, b: 0 };
      return {
        r: parseInt(m[1], 16),
        g: parseInt(m[2], 16),
        b: parseInt(m[3], 16),
      };
    }

    var baseRgb = hexToRgb(baseColor);
    var activeRgb = hexToRgb(activeColor);
    var proxSq = proximity * proximity;

    var dotsRef = [];
    var pointerRef = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      speed: 0,
      lastTime: 0,
      lastX: 0,
      lastY: 0,
      seeded: false,
    };

    var circlePath = null;
    if (typeof Path2D !== "undefined") {
      circlePath = new Path2D();
      circlePath.arc(0, 0, dotSize / 2, 0, Math.PI * 2);
    }

    var cssW = 1;
    var cssH = 1;
    var rafId = 0;
    var ro = null;

    function throttle(func, limit) {
      var lastCall = 0;
      return function () {
        var args = arguments;
        var now = w.performance && w.performance.now ? w.performance.now() : Date.now();
        if (now - lastCall >= limit) {
          lastCall = now;
          func.apply(null, args);
        }
      };
    }

    function centerPointer() {
      pointerRef.x = cssW * 0.5;
      pointerRef.y = cssH * 0.5;
      pointerRef.seeded = false;
      pointerRef.speed = 0;
    }

    function buildGrid() {
      if (!inner || !canvas) return;
      var rect = inner.getBoundingClientRect();
      var width = Math.max(1, rect.width);
      var height = Math.max(1, rect.height);
      cssW = width;
      cssH = height;
      centerPointer();

      var dpr = Math.min(2, w.devicePixelRatio || 1);
      canvas.width = (width * dpr) | 0;
      canvas.height = (height * dpr) | 0;
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";

      var ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      var cols = Math.floor((width + gap) / (dotSize + gap));
      var rows = Math.floor((height + gap) / (dotSize + gap));
      var cell = dotSize + gap;
      var gridW = cell * cols - gap;
      var gridH = cell * rows - gap;
      var extraX = width - gridW;
      var extraY = height - gridH;
      var startX = extraX / 2 + dotSize / 2;
      var startY = extraY / 2 + dotSize / 2;

      var dots = [];
      var y, x;
      for (y = 0; y < rows; y++) {
        for (x = 0; x < cols; x++) {
          dots.push({
            cx: startX + x * cell,
            cy: startY + y * cell,
            xOffset: 0,
            yOffset: 0,
            _inertiaApplied: false,
          });
        }
      }
      var i;
      for (i = 0; i < dotsRef.length; i++) {
        g.killTweensOf(dotsRef[i]);
      }
      dotsRef = dots;
    }

    function pushDot(dot, pushX, pushY) {
      g.killTweensOf(dot);
      dot._inertiaApplied = true;
      var dur = 0.2 + resistance / 8000;
      if (dur > 0.55) dur = 0.55;
      g.to(dot, {
        xOffset: pushX,
        yOffset: pushY,
        duration: dur,
        ease: "power3.out",
        overwrite: "auto",
        onComplete: function () {
          g.to(dot, {
            xOffset: 0,
            yOffset: 0,
            duration: returnDuration,
            ease: "elastic.out(1,0.75)",
            overwrite: "auto",
            onComplete: function () {
              dot._inertiaApplied = false;
            },
          });
        },
      });
    }

    function draw() {
      if (!circlePath) return;
      var ctx = canvas.getContext("2d");
      if (!ctx) return;
      var dpr = Math.min(2, w.devicePixelRatio || 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      var px = pointerRef.x;
      var py = pointerRef.y;
      var i,
        dot,
        ox,
        oy,
        dx,
        dy,
        dsq,
        dist,
        t0,
        rr,
        gv,
        bb,
        style;

      for (i = 0; i < dotsRef.length; i++) {
        dot = dotsRef[i];
        ox = dot.cx + dot.xOffset;
        oy = dot.cy + dot.yOffset;
        dx = dot.cx - px;
        dy = dot.cy - py;
        dsq = dx * dx + dy * dy;
        style = baseColor;
        if (dsq <= proxSq) {
          dist = Math.sqrt(dsq);
          t0 = 1 - dist / proximity;
          rr = Math.round(baseRgb.r + (activeRgb.r - baseRgb.r) * t0);
          gv = Math.round(baseRgb.g + (activeRgb.g - baseRgb.g) * t0);
          bb = Math.round(baseRgb.b + (activeRgb.b - baseRgb.b) * t0);
          style = "rgb(" + rr + "," + gv + "," + bb + ")";
        }
        ctx.save();
        ctx.translate(ox, oy);
        ctx.fillStyle = style;
        ctx.fill(circlePath);
        ctx.restore();
      }
      rafId = w.requestAnimationFrame(draw);
    }

    function onMove(e) {
      var now = w.performance && w.performance.now ? w.performance.now() : Date.now();
      var pr = pointerRef;
      if (!pr.seeded) {
        pr.lastTime = now;
        pr.lastX = e.clientX;
        pr.lastY = e.clientY;
        pr.seeded = true;
      }
      var dt = Math.max(1, now - pr.lastTime);
      var dx = e.clientX - pr.lastX;
      var dy = e.clientY - pr.lastY;
      var vx = (dx / dt) * 1000;
      var vy = (dy / dt) * 1000;
      var speed = Math.hypot(vx, vy);
      if (speed > maxSpeed) {
        var sc = maxSpeed / speed;
        vx *= sc;
        vy *= sc;
        speed = maxSpeed;
      }
      pr.lastTime = now;
      pr.lastX = e.clientX;
      pr.lastY = e.clientY;
      pr.vx = vx;
      pr.vy = vy;
      pr.speed = speed;

      var crect = canvas.getBoundingClientRect();
      pr.x = e.clientX - crect.left;
      pr.y = e.clientY - crect.top;

      if (!interactive) return;

      var j, dot, dist;
      for (j = 0; j < dotsRef.length; j++) {
        dot = dotsRef[j];
        dist = Math.hypot(dot.cx - pr.x, dot.cy - pr.y);
        if (speed > speedTrigger && dist < proximity && !dot._inertiaApplied) {
          var pushX = dot.cx - pr.x + vx * 0.005;
          var pushY = dot.cy - pr.y + vy * 0.005;
          pushDot(dot, pushX, pushY);
        }
      }
    }

    function onClick(e) {
      if (!interactive) return;
      var crect = canvas.getBoundingClientRect();
      var cx = e.clientX - crect.left;
      var cy = e.clientY - crect.top;
      var j, dot, dist, falloff, pushX, pushY;
      for (j = 0; j < dotsRef.length; j++) {
        dot = dotsRef[j];
        dist = Math.hypot(dot.cx - cx, dot.cy - cy);
        if (dist < shockRadius && !dot._inertiaApplied) {
          falloff = Math.max(0, 1 - dist / shockRadius);
          pushX = (dot.cx - cx) * shockStrength * falloff;
          pushY = (dot.cy - cy) * shockStrength * falloff;
          pushDot(dot, pushX, pushY);
        }
      }
    }

    var throttledMove = throttle(onMove, 50);

    buildGrid();
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(buildGrid);
      ro.observe(inner);
    } else {
      w.addEventListener("resize", buildGrid);
    }

    if (interactive) {
      host.addEventListener("pointermove", throttledMove, { passive: true });
      host.addEventListener("pointerleave", centerPointer);
      host.addEventListener("click", onClick);
    }

    if (!circlePath) {
      inner.innerHTML =
        '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Path2D</div>';
      return K(function () {
        if (ro) ro.disconnect();
        else w.removeEventListener("resize", buildGrid);
        if (interactive) {
          host.removeEventListener("pointermove", throttledMove);
          host.removeEventListener("pointerleave", centerPointer);
          host.removeEventListener("click", onClick);
        }
        host.innerHTML = "";
        host.style.cssText = "";
      });
    }

    draw();

    return K(function () {
      if (rafId) w.cancelAnimationFrame(rafId);
      rafId = 0;
      if (ro) ro.disconnect();
      else w.removeEventListener("resize", buildGrid);
      if (interactive) {
        host.removeEventListener("pointermove", throttledMove);
        host.removeEventListener("pointerleave", centerPointer);
        host.removeEventListener("click", onClick);
      }
      var i;
      for (i = 0; i < dotsRef.length; i++) {
        g.killTweensOf(dotsRef[i]);
      }
      host.innerHTML = "";
      host.style.cssText = "";
    });
  };

  /**
   * React Bits Threads — OGL fullscreen triangle + fragment shader (white flowing lines on dark).
   * Defaults match catalog (amplitude 2.6, distance 0.7); pointer smoothing when interactive.
   */
  DEMOS.threads = function (host, g, interactive) {
    void g;
    var destroyed = false;
    var runCleanups = [];
    function addCleanup(fn) {
      runCleanups.push(fn);
    }
    function cleanupAll() {
      var i;
      for (i = 0; i < runCleanups.length; i++) {
        try {
          runCleanups[i]();
        } catch (e0) {}
      }
      runCleanups.length = 0;
    }

    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#09090b";

    var ctn = document.createElement("div");
    ctn.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;touch-action:none" +
      (interactive !== false ? ";cursor:crosshair" : "");
    host.appendChild(ctn);

    var amplitude = 2.6;
    var distance = 0.7;
    var enablePointer = interactive !== false;

    var vert =
      "attribute vec2 position;\nattribute vec2 uv;\nvarying vec2 vUv;\nvoid main() {\n  vUv = uv;\n  gl_Position = vec4(position, 0.0, 1.0);\n}\n";

    var frag =
      [
        "precision highp float;",
        "uniform float iTime;",
        "uniform vec3 iResolution;",
        "uniform vec3 uColor;",
        "uniform float uAmplitude;",
        "uniform float uDistance;",
        "uniform vec2 uMouse;",
        "#define PI 3.1415926538",
        "const int u_line_count = 40;",
        "const float u_line_width = 7.0;",
        "const float u_line_blur = 10.0;",
        "float Perlin2D(vec2 P) {",
        "    vec2 Pi = floor(P);",
        "    vec4 Pf_Pfmin1 = P.xyxy - vec4(Pi, Pi + 1.0);",
        "    vec4 Pt = vec4(Pi.xy, Pi.xy + 1.0);",
        "    Pt = Pt - floor(Pt * (1.0 / 71.0)) * 71.0;",
        "    Pt += vec2(26.0, 161.0).xyxy;",
        "    Pt *= Pt;",
        "    Pt = Pt.xzxz * Pt.yyww;",
        "    vec4 hash_x = fract(Pt * (1.0 / 951.135664));",
        "    vec4 hash_y = fract(Pt * (1.0 / 642.949883));",
        "    vec4 grad_x = hash_x - 0.49999;",
        "    vec4 grad_y = hash_y - 0.49999;",
        "    vec4 grad_results = inversesqrt(grad_x * grad_x + grad_y * grad_y)",
        "        * (grad_x * Pf_Pfmin1.xzxz + grad_y * Pf_Pfmin1.yyww);",
        "    grad_results *= 1.4142135623730950;",
        "    vec2 blend = Pf_Pfmin1.xy * Pf_Pfmin1.xy * Pf_Pfmin1.xy",
        "               * (Pf_Pfmin1.xy * (Pf_Pfmin1.xy * 6.0 - 15.0) + 10.0);",
        "    vec4 blend2 = vec4(blend, vec2(1.0 - blend));",
        "    return dot(grad_results, blend2.zxzx * blend2.wwyy);",
        "}",
        "float pixel(float count, vec2 resolution) {",
        "    return (1.0 / max(resolution.x, resolution.y)) * count;",
        "}",
        "float lineFn(vec2 st, float width, float perc, float offset, vec2 mouse, float time, float amplitude, float distance) {",
        "    float split_offset = (perc * 0.4);",
        "    float split_point = 0.1 + split_offset;",
        "    float amplitude_normal = smoothstep(split_point, 0.7, st.x);",
        "    float amplitude_strength = 0.5;",
        "    float finalAmplitude = amplitude_normal * amplitude_strength",
        "                           * amplitude * (1.0 + (mouse.y - 0.5) * 0.2);",
        "    float time_scaled = time / 10.0 + (mouse.x - 0.5) * 1.0;",
        "    float blur = smoothstep(split_point, split_point + 0.05, st.x) * perc;",
        "    float xnoise = mix(",
        "        Perlin2D(vec2(time_scaled, st.x + perc) * 2.5),",
        "        Perlin2D(vec2(time_scaled, st.x + time_scaled) * 3.5) / 1.5,",
        "        st.x * 0.3",
        "    );",
        "    float y = 0.5 + (perc - 0.5) * distance + xnoise / 2.0 * finalAmplitude;",
        "    float line_start = smoothstep(",
        "        y + (width / 2.0) + (u_line_blur * pixel(1.0, iResolution.xy) * blur),",
        "        y,",
        "        st.y",
        "    );",
        "    float line_end = smoothstep(",
        "        y,",
        "        y - (width / 2.0) - (u_line_blur * pixel(1.0, iResolution.xy) * blur),",
        "        st.y",
        "    );",
        "    return clamp(",
        "        (line_start - line_end) * (1.0 - smoothstep(0.0, 1.0, pow(perc, 0.3))),",
        "        0.0,",
        "        1.0",
        "    );",
        "}",
        "void mainImage(out vec4 fragColor, in vec2 fragCoord) {",
        "    vec2 uv = fragCoord / iResolution.xy;",
        "    float line_strength = 1.0;",
        "    for (int i = 0; i < u_line_count; i++) {",
        "        float p = float(i) / float(u_line_count);",
        "        line_strength *= (1.0 - lineFn(",
        "            uv,",
        "            u_line_width * pixel(1.0, iResolution.xy) * (1.0 - p),",
        "            p,",
        "            (PI * 1.0) * p,",
        "            uMouse,",
        "            iTime,",
        "            uAmplitude,",
        "            uDistance",
        "        ));",
        "    }",
        "    float colorVal = 1.0 - line_strength;",
        "    fragColor = vec4(uColor * colorVal, colorVal);",
        "}",
        "void main() {",
        "    mainImage(gl_FragColor, gl_FragCoord.xy);",
        "}",
      ].join("\n");

    var importUrl = "https://cdn.jsdelivr.net/npm/ogl@1.0.9/+esm";
    import(importUrl)
      .then(function (O) {
        if (destroyed || !ctn.parentNode) return;
        var Renderer = O.Renderer;
        var Mesh = O.Mesh;
        var Program = O.Program;
        var Triangle = O.Triangle;
        var Color = O.Color;
        var Vec3 = O.Vec3;

        var renderer = new Renderer({ alpha: true, antialias: true });
        var gl = renderer.gl;
        gl.clearColor(0, 0, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        ctn.appendChild(gl.canvas);
        gl.canvas.style.cssText = "display:block;width:100%;height:100%;vertical-align:top";

        var geometry = new Triangle(gl);
        var program = new Program(gl, {
          vertex: vert,
          fragment: frag,
          uniforms: {
            iTime: { value: 0 },
            iResolution: { value: new Vec3(1, 1, 1) },
            uColor: { value: new Color(1, 1, 1) },
            uAmplitude: { value: amplitude },
            uDistance: { value: distance },
            uMouse: { value: new Float32Array([0.5, 0.5]) },
          },
        });
        var mesh = new Mesh(gl, { geometry: geometry, program: program });

        var currentMouse = [0.5, 0.5];
        var targetMouse = [0.5, 0.5];
        var rafId = 0;
        var lastT = 0;

        function resize() {
          if (destroyed || !ctn) return;
          var dpr = Math.min(2, w.devicePixelRatio || 1);
          var cw = Math.max(40, ctn.clientWidth || 0);
          var ch = Math.max(40, ctn.clientHeight || 0);
          renderer.setSize(cw * dpr, ch * dpr);
          gl.canvas.style.width = cw + "px";
          gl.canvas.style.height = ch + "px";
          program.uniforms.iResolution.value.set(
            gl.canvas.width,
            gl.canvas.height,
            gl.canvas.width / Math.max(1, gl.canvas.height)
          );
        }

        function handlePointerMove(e) {
          if (!enablePointer) return;
          var rect = ctn.getBoundingClientRect();
          var x = (e.clientX - rect.left) / Math.max(1, rect.width);
          var y = 1.0 - (e.clientY - rect.top) / Math.max(1, rect.height);
          targetMouse[0] = x;
          targetMouse[1] = y;
        }

        function handlePointerLeave() {
          targetMouse[0] = 0.5;
          targetMouse[1] = 0.5;
        }

        function onWinResize() {
          resize();
        }

        var ro = null;
        resize();
        w.addEventListener("resize", onWinResize);
        if (typeof ResizeObserver !== "undefined") {
          ro = new ResizeObserver(resize);
          ro.observe(ctn);
        }
        if (enablePointer) {
          ctn.addEventListener("pointermove", handlePointerMove);
          ctn.addEventListener("pointerleave", handlePointerLeave);
        }

        addCleanup(function () {
          if (rafId) w.cancelAnimationFrame(rafId);
          rafId = 0;
          w.removeEventListener("resize", onWinResize);
          if (ro) ro.disconnect();
          if (enablePointer) {
            ctn.removeEventListener("pointermove", handlePointerMove);
            ctn.removeEventListener("pointerleave", handlePointerLeave);
          }
          try {
            if (gl.canvas && gl.canvas.parentNode === ctn) ctn.removeChild(gl.canvas);
          } catch (e1) {}
          var lose = gl.getExtension("WEBGL_lose_context");
          if (lose && lose.loseContext) lose.loseContext();
        });

        function update(t) {
          if (destroyed) {
            rafId = 0;
            return;
          }
          rafId = w.requestAnimationFrame(update);
          if (enablePointer) {
            var smoothing = 0.05;
            currentMouse[0] += smoothing * (targetMouse[0] - currentMouse[0]);
            currentMouse[1] += smoothing * (targetMouse[1] - currentMouse[1]);
            program.uniforms.uMouse.value[0] = currentMouse[0];
            program.uniforms.uMouse.value[1] = currentMouse[1];
          } else {
            program.uniforms.uMouse.value[0] = 0.5;
            program.uniforms.uMouse.value[1] = 0.5;
          }
          program.uniforms.iTime.value = t * 0.001;
          program.uniforms.uAmplitude.value = amplitude;
          program.uniforms.uDistance.value = distance;
          renderer.render({ scene: mesh });
        }
        rafId = w.requestAnimationFrame(update);
      })
      .catch(function () {
        if (!destroyed) {
          ctn.innerHTML =
            '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Threads needs WebGL + ogl</div>';
        }
      });

    return K(function () {
      destroyed = true;
      cleanupAll();
      host.style.cssText = "";
      host.innerHTML = "";
    });
  };

  /**
   * React Bits Hyperspeed — Three.js + postprocessing (see hyperspeed-webgl.mjs). Hover speeds up (pointerenter).
   */
  DEMOS.hyperspeed = function (host, g, interactive) {
    void g;
    var destroyed = false;
    var disposer = null;
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#000;touch-action:none;cursor:crosshair";

    var modUrl;
    try {
      modUrl = new URL("./hyperspeed-webgl.mjs", document.baseURI || w.location.href).href;
    } catch (eUrl) {
      modUrl = new URL("hyperspeed-webgl.mjs", w.location.href).href;
    }

    import(modUrl)
      .then(function (mod) {
        if (destroyed || !host.parentNode) return;
        if (!mod || typeof mod.mountHyperspeed !== "function") {
          host.innerHTML =
            '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Hyperspeed module</div>';
          return;
        }
        disposer = mod.mountHyperspeed(host, { hoverBoost: interactive !== false });
      })
      .catch(function () {
        if (!destroyed) {
          host.innerHTML =
            '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Could not load Hyperspeed (Three.js + postprocessing, needs network)</div>';
        }
      });

    return K(function () {
      destroyed = true;
      if (typeof disposer === "function") {
        try {
          disposer();
        } catch (eDis) {}
      }
      disposer = null;
      host.innerHTML = "";
    });
  };

  /** Canvas ballpit — black field, glossy white/grey/purple spheres, gravity + collisions + cursor push (no iframe / no Three). */
  DEMOS.ballpit = function (host, g, interactive) {
    host.innerHTML = "";
    var c = document.createElement("canvas");
    c.style.cssText = "position:absolute;inset:0;display:block";
    host.appendChild(c);
    var mx = 0,
      my = 0,
      W = 200,
      H = 200;
    var n = 90;
    var palette = [
      { hi: "rgba(255,255,255,0.98)", mid: "#f4f4f5", dark: "#a1a1aa", rim: "rgba(255,255,255,0.24)" },
      { hi: "rgba(255,255,255,0.78)", mid: "#d4d4d8", dark: "#71717a", rim: "rgba(230,230,240,0.16)" },
      { hi: "rgba(100,100,110,0.7)", mid: "#52525b", dark: "#18181b", rim: "rgba(0,0,0,0.32)" },
      { hi: "rgba(95,70,185,0.96)", mid: "#5b21b6", dark: "#2e1065", rim: "rgba(196,181,253,0.38)" },
      { hi: "rgba(145,115,255,0.92)", mid: "#7c3aed", dark: "#4c1d95", rim: "rgba(167,139,250,0.42)" },
      { hi: "rgba(28,28,32,0.92)", mid: "#27272a", dark: "#09090b", rim: "rgba(90,90,110,0.22)" },
    ];
    var balls = [];
    function initBalls() {
      balls.length = 0;
      W = Math.max(host.clientWidth || 200, 80);
      H = Math.max(host.clientHeight || 200, 80);
      var i, z, r, pal;
      for (i = 0; i < n; i++) {
        pal = palette[i % palette.length];
        z = 0.22 + Math.random() * 0.78;
        r = (5.2 + 21 * z) * (Math.min(W, H) / 260);
        balls.push({
          x: r + Math.random() * (W - 2 * r),
          y: r + Math.random() * (H * 0.55),
          vx: (Math.random() - 0.5) * 5,
          vy: (Math.random() - 0.5) * 2.5,
          r: r,
          z: z,
          pal: pal,
        });
      }
    }
    initBalls();
    var lastRw = 0,
      lastRh = 0;
    var ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(function () {
            var nw = host.clientWidth | 0,
              nh = host.clientHeight | 0;
            if (nw < 48 || nh < 48) return;
            if (!lastRw || Math.abs(nw - lastRw) > 28 || Math.abs(nh - lastRh) > 28) {
              lastRw = nw;
              lastRh = nh;
              initBalls();
            }
          })
        : null;
    if (ro) ro.observe(host);
    function mv(ev) {
      var b = host.getBoundingClientRect();
      mx = ev.clientX - b.left;
      my = ev.clientY - b.top;
    }
    if (interactive) host.addEventListener("pointermove", mv);

    function drawBall(ctx, bx, by, br, pal) {
      var gx = bx - br * 0.42;
      var gy = by - br * 0.45;
      var rg = ctx.createRadialGradient(gx, gy, Math.max(0.5, br * 0.07), bx, by, br);
      rg.addColorStop(0, pal.hi);
      rg.addColorStop(0.28, pal.mid);
      rg.addColorStop(0.74, pal.dark);
      rg.addColorStop(1, "#030303");
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = Math.max(0.35, br * 0.034);
      ctx.stroke();
    }

    var id = g.ticker.add(function () {
      var fit = canvasFit(host, c);
      var ctx = fit.ctx;
      if (!ctx) return;
      W = host.clientWidth;
      H = host.clientHeight;
      var dr = (g.ticker.deltaRatio && g.ticker.deltaRatio()) || 1;
      var grav = 0.4 * (H / 480) * dr;
      var fric = Math.pow(0.989, dr);
      var i,
        j,
        pass,
        b,
        o,
        dx,
        dy,
        d,
        f,
        minD,
        overlap,
        nx,
        ny;

      for (i = 0; i < balls.length; i++) {
        b = balls[i];
        b.vy += grav;
        b.vx *= fric;
        b.vy *= fric;
        if (interactive) {
          dx = b.x - mx;
          dy = b.y - my;
          d = Math.sqrt(dx * dx + dy * dy) + 0.01;
          f = 125 + b.r * 2.8;
          if (d < f) {
            var s = ((f - d) / f) * 4.2 * dr;
            b.vx += (dx / d) * s;
            b.vy += (dy / d) * s;
          }
        }
      }

      for (pass = 0; pass < 2; pass++) {
        for (i = 0; i < balls.length; i++) {
          b = balls[i];
          for (j = i + 1; j < balls.length; j++) {
            o = balls[j];
            dx = o.x - b.x;
            dy = o.y - b.y;
            d = Math.sqrt(dx * dx + dy * dy) || 0.001;
            minD = b.r + o.r;
            if (d < minD * 0.98) {
              overlap = (minD - d) * 0.5;
              nx = dx / d;
              ny = dy / d;
              b.x -= nx * overlap;
              b.y -= ny * overlap;
              o.x += nx * overlap;
              o.y += ny * overlap;
              var imp = 0.52 * dr;
              b.vx -= nx * imp;
              b.vy -= ny * imp;
              o.vx += nx * imp;
              o.vy += ny * imp;
            }
          }
        }
      }

      var step = 0.17 * dr;
      for (i = 0; i < balls.length; i++) {
        b = balls[i];
        b.x += b.vx * step;
        b.y += b.vy * step;
        if (b.x < b.r) {
          b.x = b.r;
          b.vx *= -0.9;
        }
        if (b.x > W - b.r) {
          b.x = W - b.r;
          b.vx *= -0.9;
        }
        if (b.y < b.r) {
          b.y = b.r;
          b.vy *= -0.86;
        }
        if (b.y > H - b.r) {
          b.y = H - b.r;
          b.vy *= -0.82;
        }
      }

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, H);

      var sorted = balls.slice().sort(function (a, b2) {
        return a.z - b2.z;
      });
      for (i = 0; i < sorted.length; i++) {
        b = sorted[i];
        drawBall(ctx, b.x, b.y, b.r, b.pal);
      }
    });
    return K(function () {
      g.ticker.remove(id);
      if (ro) ro.disconnect();
      if (interactive) host.removeEventListener("pointermove", mv);
      host.innerHTML = "";
    });
  };

  /**
   * React Bits Orb — OGL + fragment shader (same logic as registry); no overlay copy. Loads ogl from CDN (+esm).
   */
  DEMOS.orb = function (host, g, interactive) {
    var destroyed = false;
    var runCleanups = [];
    function addCleanup(fn) {
      runCleanups.push(fn);
    }
    function cleanupAll() {
      var i;
      for (i = 0; i < runCleanups.length; i++) {
        try {
          runCleanups[i]();
        } catch (e0) {}
      }
      runCleanups.length = 0;
    }

    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:radial-gradient(ellipse 85% 70% at 50% 42%,#12122a 0%,#030014 72%)";

    var ctn = document.createElement("div");
    ctn.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair";
    host.appendChild(ctn);

    var hue = 0;
    var hoverIntensity = 0.2;
    var rotateOnHover = true;
    var forceHoverState = false;
    var backgroundColor = "#000000";
    var enablePointer = true;

    function hslToRgb(h, s, l) {
      var r,
        g0,
        b,
        hue2rgb,
        q,
        p;
      if (s === 0) {
        r = g0 = b = l;
      } else {
        hue2rgb = function (p0, q0, t) {
          if (t < 0) t += 1;
          if (t > 1) t -= 1;
          if (t < 1 / 6) return p0 + (q0 - p0) * 6 * t;
          if (t < 1 / 2) return q0;
          if (t < 2 / 3) return p0 + (q0 - p0) * (2 / 3 - t) * 6;
          return p0;
        };
        q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g0 = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
      }
      return { x: r, y: g0, z: b };
    }

    function hexToVec3(Vec3Ctor, color) {
      var r,
        g0,
        b,
        rgbMatch,
        hslMatch,
        hh,
        ss,
        ll,
        v;
      if (color.charAt(0) === "#") {
        r = parseInt(color.slice(1, 3), 16) / 255;
        g0 = parseInt(color.slice(3, 5), 16) / 255;
        b = parseInt(color.slice(5, 7), 16) / 255;
        return new Vec3Ctor(r, g0, b);
      }
      rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (rgbMatch) {
        return new Vec3Ctor(parseInt(rgbMatch[1], 10) / 255, parseInt(rgbMatch[2], 10) / 255, parseInt(rgbMatch[3], 10) / 255);
      }
      hslMatch = color.match(/hsla?\((\d+),\s*(\d+)%,\s*(\d+)%/);
      if (hslMatch) {
        hh = parseInt(hslMatch[1], 10) / 360;
        ss = parseInt(hslMatch[2], 10) / 100;
        ll = parseInt(hslMatch[3], 10) / 100;
        v = hslToRgb(hh, ss, ll);
        return new Vec3Ctor(v.x, v.y, v.z);
      }
      return new Vec3Ctor(0, 0, 0);
    }

    var vert =
      "precision highp float;\nattribute vec2 position;\nattribute vec2 uv;\nvarying vec2 vUv;\nvoid main() {\n  vUv = uv;\n  gl_Position = vec4(position, 0.0, 1.0);\n}\n";

    var frag =
      [
        "precision highp float;",
        "uniform float iTime;",
        "uniform vec3 iResolution;",
        "uniform float hue;",
        "uniform float hover;",
        "uniform float rot;",
        "uniform float hoverIntensity;",
        "uniform vec3 backgroundColor;",
        "varying vec2 vUv;",
        "vec3 rgb2yiq(vec3 c) {",
        "  float y = dot(c, vec3(0.299, 0.587, 0.114));",
        "  float i = dot(c, vec3(0.596, -0.274, -0.322));",
        "  float q = dot(c, vec3(0.211, -0.523, 0.312));",
        "  return vec3(y, i, q);",
        "}",
        "vec3 yiq2rgb(vec3 c) {",
        "  float r = c.x + 0.956 * c.y + 0.621 * c.z;",
        "  float g = c.x - 0.272 * c.y - 0.647 * c.z;",
        "  float b = c.x - 1.106 * c.y + 1.703 * c.z;",
        "  return vec3(r, g, b);",
        "}",
        "vec3 adjustHue(vec3 color, float hueDeg) {",
        "  float hueRad = hueDeg * 3.14159265 / 180.0;",
        "  vec3 yiq = rgb2yiq(color);",
        "  float cosA = cos(hueRad);",
        "  float sinA = sin(hueRad);",
        "  float i = yiq.y * cosA - yiq.z * sinA;",
        "  float q = yiq.y * sinA + yiq.z * cosA;",
        "  yiq.y = i;",
        "  yiq.z = q;",
        "  return yiq2rgb(yiq);",
        "}",
        "vec3 hash33(vec3 p3) {",
        "  p3 = fract(p3 * vec3(0.1031, 0.11369, 0.13787));",
        "  p3 += dot(p3, p3.yxz + 19.19);",
        "  return -1.0 + 2.0 * fract(vec3(",
        "    p3.x + p3.y,",
        "    p3.x + p3.z,",
        "    p3.y + p3.z",
        "  ) * p3.zyx);",
        "}",
        "float snoise3(vec3 p) {",
        "  const float K1 = 0.333333333;",
        "  const float K2 = 0.166666667;",
        "  vec3 i = floor(p + (p.x + p.y + p.z) * K1);",
        "  vec3 d0 = p - (i - (i.x + i.y + i.z) * K2);",
        "  vec3 e = step(vec3(0.0), d0 - d0.yzx);",
        "  vec3 i1 = e * (1.0 - e.zxy);",
        "  vec3 i2 = 1.0 - e.zxy * (1.0 - e);",
        "  vec3 d1 = d0 - (i1 - K2);",
        "  vec3 d2 = d0 - (i2 - K1);",
        "  vec3 d3 = d0 - 0.5;",
        "  vec4 h = max(0.6 - vec4(",
        "    dot(d0, d0),",
        "    dot(d1, d1),",
        "    dot(d2, d2),",
        "    dot(d3, d3)",
        "  ), 0.0);",
        "  vec4 n = h * h * h * h * vec4(",
        "    dot(d0, hash33(i)),",
        "    dot(d1, hash33(i + i1)),",
        "    dot(d2, hash33(i + i2)),",
        "    dot(d3, hash33(i + 1.0))",
        "  );",
        "  return dot(vec4(31.316), n);",
        "}",
        "vec4 extractAlpha(vec3 colorIn) {",
        "  float a = max(max(colorIn.r, colorIn.g), colorIn.b);",
        "  return vec4(colorIn.rgb / (a + 1e-5), a);",
        "}",
        "const vec3 baseColor1 = vec3(0.611765, 0.262745, 0.996078);",
        "const vec3 baseColor2 = vec3(0.298039, 0.760784, 0.913725);",
        "const vec3 baseColor3 = vec3(0.062745, 0.078431, 0.600000);",
        "const float innerRadius = 0.6;",
        "const float noiseScale = 0.65;",
        "float light1(float intensity, float attenuation, float dist) {",
        "  return intensity / (1.0 + dist * attenuation);",
        "}",
        "float light2(float intensity, float attenuation, float dist) {",
        "  return intensity / (1.0 + dist * dist * attenuation);",
        "}",
        "vec4 draw(vec2 uv) {",
        "  vec3 color1 = adjustHue(baseColor1, hue);",
        "  vec3 color2 = adjustHue(baseColor2, hue);",
        "  vec3 color3 = adjustHue(baseColor3, hue);",
        "  float ang = atan(uv.y, uv.x);",
        "  float len = length(uv);",
        "  float invLen = len > 0.0 ? 1.0 / len : 0.0;",
        "  float bgLuminance = dot(backgroundColor, vec3(0.299, 0.587, 0.114));",
        "  float n0 = snoise3(vec3(uv * noiseScale, iTime * 0.5)) * 0.5 + 0.5;",
        "  float r0 = mix(mix(innerRadius, 1.0, 0.4), mix(innerRadius, 1.0, 0.6), n0);",
        "  float d0 = distance(uv, (r0 * invLen) * uv);",
        "  float v0 = light1(1.0, 10.0, d0);",
        "  v0 *= smoothstep(r0 * 1.05, r0, len);",
        "  float innerFade = smoothstep(r0 * 0.8, r0 * 0.95, len);",
        "  v0 *= mix(innerFade, 1.0, bgLuminance * 0.7);",
        "  float cl = cos(ang + iTime * 2.0) * 0.5 + 0.5;",
        "  float a = iTime * -1.0;",
        "  vec2 pos = vec2(cos(a), sin(a)) * r0;",
        "  float d = distance(uv, pos);",
        "  float v1 = light2(1.5, 5.0, d);",
        "  v1 *= light1(1.0, 50.0, d0);",
        "  float v2 = smoothstep(1.0, mix(innerRadius, 1.0, n0 * 0.5), len);",
        "  float v3 = smoothstep(innerRadius, mix(innerRadius, 1.0, 0.5), len);",
        "  vec3 colBase = mix(color1, color2, cl);",
        "  float fadeAmount = mix(1.0, 0.1, bgLuminance);",
        "  vec3 darkCol = mix(color3, colBase, v0);",
        "  darkCol = (darkCol + v1) * v2 * v3;",
        "  darkCol = clamp(darkCol, 0.0, 1.0);",
        "  vec3 lightCol = (colBase + v1) * mix(1.0, v2 * v3, fadeAmount);",
        "  lightCol = mix(backgroundColor, lightCol, v0);",
        "  lightCol = clamp(lightCol, 0.0, 1.0);",
        "  vec3 finalCol = mix(darkCol, lightCol, bgLuminance);",
        "  return extractAlpha(finalCol);",
        "}",
        "vec4 mainImage(vec2 fragCoord) {",
        "  vec2 center = iResolution.xy * 0.5;",
        "  float size = min(iResolution.x, iResolution.y);",
        "  vec2 uv = (fragCoord - center) / size * 2.0;",
        "  float angle = rot;",
        "  float s = sin(angle);",
        "  float c = cos(angle);",
        "  uv = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);",
        "  uv.x += hover * hoverIntensity * 0.1 * sin(uv.y * 10.0 + iTime);",
        "  uv.y += hover * hoverIntensity * 0.1 * sin(uv.x * 10.0 + iTime);",
        "  return draw(uv);",
        "}",
        "void main() {",
        "  vec2 fragCoord = vUv * iResolution.xy;",
        "  vec4 col = mainImage(fragCoord);",
        "  gl_FragColor = vec4(col.rgb * col.a, col.a);",
        "}",
      ].join("\n");

    var importUrl = "https://cdn.jsdelivr.net/npm/ogl@1.0.9/+esm";
    import(importUrl)
      .then(function (O) {
        if (destroyed || !ctn.parentNode) return;
        var Renderer = O.Renderer;
        var Mesh = O.Mesh;
        var Program = O.Program;
        var Triangle = O.Triangle;
        var Vec3 = O.Vec3;

        var renderer = new Renderer({ alpha: true, premultipliedAlpha: false });
        var gl = renderer.gl;
        gl.clearColor(0, 0, 0, 0);
        ctn.appendChild(gl.canvas);
        gl.canvas.style.cssText = "display:block;width:100%;height:100%;vertical-align:top";

        var geometry = new Triangle(gl);
        var program = new Program(gl, {
          vertex: vert,
          fragment: frag,
          uniforms: {
            iTime: { value: 0 },
            iResolution: { value: new Vec3(1, 1, 1) },
            hue: { value: hue },
            hover: { value: 0 },
            rot: { value: 0 },
            hoverIntensity: { value: hoverIntensity },
            backgroundColor: { value: hexToVec3(Vec3, backgroundColor) },
          },
        });
        var mesh = new Mesh(gl, { geometry: geometry, program: program });

        var targetHover = 0;
        var lastTime = 0;
        var currentRot = 0;
        var rotationSpeed = 0.3;
        var rafId = 0;

        function resize() {
          if (destroyed || !ctn) return;
          var dpr = Math.min(2, w.devicePixelRatio || 1);
          var width = Math.max(40, ctn.clientWidth || 0);
          var height = Math.max(40, ctn.clientHeight || 0);
          renderer.setSize(width * dpr, height * dpr);
          gl.canvas.style.width = width + "px";
          gl.canvas.style.height = height + "px";
          program.uniforms.iResolution.value.set(gl.canvas.width, gl.canvas.height, gl.canvas.width / Math.max(1, gl.canvas.height));
        }

        function handlePointerMove(e) {
          if (!enablePointer) return;
          var rect = ctn.getBoundingClientRect();
          var x = e.clientX - rect.left;
          var y = e.clientY - rect.top;
          var width = rect.width;
          var height = rect.height;
          var size = Math.min(width, height);
          var centerX = width * 0.5;
          var centerY = height * 0.5;
          var uvX = ((x - centerX) / size) * 2.0;
          var uvY = ((y - centerY) / size) * 2.0;
          if (Math.sqrt(uvX * uvX + uvY * uvY) < 0.8) {
            targetHover = 1;
          } else {
            targetHover = 0;
          }
        }

        function handlePointerLeave() {
          targetHover = 0;
        }

        function onWinResize() {
          resize();
        }

        var ro = null;
        resize();
        w.addEventListener("resize", onWinResize);
        if (typeof ResizeObserver !== "undefined") {
          ro = new ResizeObserver(resize);
          ro.observe(ctn);
        }
        if (enablePointer) {
          ctn.addEventListener("pointermove", handlePointerMove);
          ctn.addEventListener("pointerleave", handlePointerLeave);
        }

        addCleanup(function () {
          if (rafId) w.cancelAnimationFrame(rafId);
          rafId = 0;
          w.removeEventListener("resize", onWinResize);
          if (ro) ro.disconnect();
          if (enablePointer) {
            ctn.removeEventListener("pointermove", handlePointerMove);
            ctn.removeEventListener("pointerleave", handlePointerLeave);
          }
          try {
            if (gl.canvas && gl.canvas.parentNode === ctn) ctn.removeChild(gl.canvas);
          } catch (e1) {}
          var lose = gl.getExtension("WEBGL_lose_context");
          if (lose && lose.loseContext) lose.loseContext();
        });

        function update(t) {
          if (destroyed) {
            rafId = 0;
            return;
          }
          rafId = w.requestAnimationFrame(update);
          var dt = lastTime ? (t - lastTime) * 0.001 : 0;
          lastTime = t;
          program.uniforms.iTime.value = t * 0.001;
          program.uniforms.hue.value = hue;
          program.uniforms.hoverIntensity.value = hoverIntensity;
          program.uniforms.backgroundColor.value = hexToVec3(Vec3, backgroundColor);
          var effectiveHover = forceHoverState ? 1 : targetHover;
          program.uniforms.hover.value += (effectiveHover - program.uniforms.hover.value) * 0.1;
          if (rotateOnHover && effectiveHover > 0.5) {
            currentRot += dt * rotationSpeed;
          }
          program.uniforms.rot.value = currentRot;
          renderer.render({ scene: mesh });
        }
        lastTime = w.performance && w.performance.now ? w.performance.now() : 0;
        rafId = w.requestAnimationFrame(update);
      })
      .catch(function () {
        if (!destroyed) {
          ctn.innerHTML =
            '<div style="padding:10px;font-size:0.65rem;color:#889;text-align:center">Orb needs WebGL + ogl</div>';
        }
      });

    return K(function () {
      destroyed = true;
      cleanupAll();
      host.innerHTML = "";
    });
  };

  /**
   * Magic UI Retro Grid — same idea as registry fallback: perspective + rotateX + tiled gradients + vertical scroll
   * (CSS only; avoids GSAP on multi-layer backgroundPosition, which can paint blank in some engines).
   */
  DEMOS["retro-grid"] = function (host, g) {
    void g;
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:hsl(0 0% 100%)";

    var uid = "rg_" + (((1e9 * Math.random()) | 0).toString(36) + ((1e9 * Math.random()) | 0).toString(36));
    var kfScroll = uid + "_scroll";

    var styleEl = document.createElement("style");
    styleEl.setAttribute("data-retro-grid", "1");
    styleEl.textContent =
      "@keyframes " +
      kfScroll +
      " { from { transform: translate3d(0,-50%,0); } to { transform: translate3d(0,0,0); } }\n" +
      "." +
      uid +
      "_grid { animation: " +
      kfScroll +
      " 15s linear infinite; will-change: transform; }\n" +
      "@media (prefers-reduced-motion: reduce) {\n" +
      "  ." +
      uid +
      "_grid { animation: none !important; transform: translate3d(0,-25%,0) !important; }\n" +
      "}";

    var wrap = document.createElement("div");
    wrap.style.cssText =
      "position:absolute;inset:0;pointer-events:none;overflow:hidden;perspective:200px;perspective-origin:50% 0%";

    var tilt = document.createElement("div");
    tilt.style.cssText =
      "position:absolute;inset:0;transform-style:preserve-3d;transform-origin:50% 0%;transform:rotateX(65deg)";

    var grid = document.createElement("div");
    grid.className = uid + "_grid";
    grid.style.cssText =
      "position:absolute;left:-120%;width:340%;top:-55%;height:220%;opacity:0.5;" +
      "background-image:" +
      "linear-gradient(to right,rgba(71,85,105,0.55) 1px,transparent 1px)," +
      "linear-gradient(to bottom,rgba(71,85,105,0.55) 1px,transparent 1px);" +
      "background-size:60px 60px;background-repeat:repeat;background-position:0 0;" +
      "backface-visibility:hidden;-webkit-backface-visibility:hidden";

    var fade = document.createElement("div");
    fade.style.cssText =
      "position:absolute;inset:0;pointer-events:none;" +
      "background:linear-gradient(to bottom,hsla(0,0%,100%,0.92) 0%,transparent 18%,transparent 72%,hsla(0,0%,100%,0.88) 100%)";

    host.appendChild(styleEl);
    tilt.appendChild(grid);
    wrap.appendChild(tilt);
    wrap.appendChild(fade);
    host.appendChild(wrap);

    var ro = null;
    function nudgeLayout() {
      var h = host.clientHeight;
      if (h < 8) return;
      grid.style.opacity = String(0.45 + Math.min(0.2, h / 2000));
    }
    nudgeLayout();
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(nudgeLayout);
      ro.observe(host);
    }

    return K(function () {
      if (ro) ro.disconnect();
      host.innerHTML = "";
    });
  };

  /** Magic UI Ripple — concentric rings + mask (no label); mirrors @magicui/ripple defaults. */
  DEMOS.ripple = function (host, g) {
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#030303";

    var wrap = document.createElement("div");
    wrap.setAttribute("aria-hidden", "true");
    wrap.style.cssText =
      "pointer-events:none;position:absolute;inset:0;user-select:none;-webkit-mask-image:linear-gradient(to bottom,#000 42%,transparent);mask-image:linear-gradient(to bottom,#000 42%,transparent)";

    host.appendChild(wrap);

    var tweens = [];
    var ro = null;
    var resizeT = null;
    var numCircles = 8;
    var mainCircleSize = 210;
    var circleStep = 70;
    var mainCircleOpacity = 0.24;

    function layout() {
      var W = Math.max(60, host.clientWidth || 0);
      var H = Math.max(60, host.clientHeight || 0);
      var ref = Math.min(500, Math.max(W, H));
      var scale = ref / 500;
      var i;
      for (i = 0; i < tweens.length; i++) {
        if (tweens[i] && tweens[i].kill) tweens[i].kill();
      }
      tweens.length = 0;
      wrap.innerHTML = "";
      for (i = 0; i < numCircles; i++) {
        var size = (mainCircleSize + i * circleStep) * scale;
        var opacity = Math.max(0.035, mainCircleOpacity - i * 0.03);
        var el = document.createElement("div");
        el.style.cssText =
          "position:absolute;left:50%;top:50%;box-sizing:border-box;width:" +
          size +
          "px;height:" +
          size +
          "px;margin-left:" +
          -size * 0.5 +
          "px;margin-top:" +
          -size * 0.5 +
          "px;border-radius:9999px;border:1px solid rgba(226,232,240,0.4);background:rgba(255,255,255,0.08);box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);opacity:" +
          opacity +
          ";will-change:transform";
        wrap.appendChild(el);
        g.set(el, { scale: 1, transformOrigin: "50% 50%" });
        tweens.push(
          g.to(el, {
            scale: 0.9,
            duration: 1,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: i * 0.06,
          })
        );
      }
    }

    layout();
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        if (resizeT) clearTimeout(resizeT);
        resizeT = setTimeout(function () {
          resizeT = null;
          layout();
        }, 80);
      });
      ro.observe(host);
    }

    return K(function () {
      if (resizeT) clearTimeout(resizeT);
      if (ro) ro.disconnect();
      var i;
      for (i = 0; i < tweens.length; i++) {
        if (tweens[i] && tweens[i].kill) tweens[i].kill();
      }
      host.innerHTML = "";
    });
  };

  /**
   * Kokonut UI Beams Background — vanilla port of @kokonutui/beams-background (light / bg-neutral-100 only,
   * same hsla + blur + veil as the docs default when `dark` is not on <html>).
   */
  DEMOS["beams-background"] = function (host, g) {
    host.innerHTML = "";
    host.style.position = "relative";
    host.style.overflow = "hidden";

    var back = document.createElement("div");
    back.style.cssText = "position:absolute;inset:0;pointer-events:none;background:#f5f5f5";
    var c = document.createElement("canvas");
    c.style.cssText =
      "position:absolute;inset:0;display:block;width:100%;height:100%;filter:blur(15px);pointer-events:none";
    var veil = document.createElement("div");
    veil.style.cssText =
      "position:absolute;inset:0;pointer-events:none;background:rgba(24,24,27,0.05);backdrop-filter:blur(50px);-webkit-backdrop-filter:blur(50px)";
    host.appendChild(back);
    host.appendChild(c);
    host.appendChild(veil);

    var MINIMUM_BEAMS = 20;
    var intensity = "strong";
    var opacityMap = { subtle: 0.7, medium: 0.85, strong: 1 };
    var beams = [];
    var lastW = 0;
    var lastH = 0;

    function createBeam(W, H) {
      var angle = -35 + Math.random() * 10;
      var hueBase = 210;
      var hueRange = 50;
      return {
        x: Math.random() * W * 1.5 - W * 0.25,
        y: Math.random() * H * 1.5 - H * 0.25,
        width: 30 + Math.random() * 60,
        length: H * 2.5,
        angle: angle,
        speed: 0.6 + Math.random() * 1.2,
        opacity: 0.12 + Math.random() * 0.16,
        hue: hueBase + Math.random() * hueRange,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.03,
      };
    }

    function resetBeam(beam, index, totalBeams, W, H) {
      var column = index % 3;
      var spacing = W / 3;
      var hueBase = 210;
      var hueRange = 50;
      beam.y = H + 100;
      beam.x = column * spacing + spacing / 2 + (Math.random() - 0.5) * spacing * 0.5;
      beam.width = 100 + Math.random() * 100;
      beam.speed = 0.5 + Math.random() * 0.4;
      beam.hue = hueBase + (index * hueRange) / totalBeams;
      beam.opacity = 0.2 + Math.random() * 0.1;
    }

    function initBeams(W, H) {
      var total = (MINIMUM_BEAMS * 1.5) | 0;
      var i;
      beams = [];
      for (i = 0; i < total; i++) {
        beams.push(createBeam(W, H));
      }
    }

    function drawBeam(ctx, beam) {
      ctx.save();
      ctx.translate(beam.x, beam.y);
      ctx.rotate((beam.angle * Math.PI) / 180);
      var pulsingOpacity =
        beam.opacity * (0.8 + Math.sin(beam.pulse) * 0.2) * opacityMap[intensity];
      var grad = ctx.createLinearGradient(0, 0, 0, beam.length);
      var saturation = "75%";
      var lightness = "45%";
      grad.addColorStop(0, "hsla(" + beam.hue + ", " + saturation + ", " + lightness + ", 0)");
      grad.addColorStop(0.1, "hsla(" + beam.hue + ", " + saturation + ", " + lightness + ", " + pulsingOpacity * 0.5 + ")");
      grad.addColorStop(0.4, "hsla(" + beam.hue + ", " + saturation + ", " + lightness + ", " + pulsingOpacity + ")");
      grad.addColorStop(0.6, "hsla(" + beam.hue + ", " + saturation + ", " + lightness + ", " + pulsingOpacity + ")");
      grad.addColorStop(0.9, "hsla(" + beam.hue + ", " + saturation + ", " + lightness + ", " + pulsingOpacity * 0.5 + ")");
      grad.addColorStop(1, "hsla(" + beam.hue + ", " + saturation + ", " + lightness + ", 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(-beam.width / 2, 0, beam.width, beam.length);
      ctx.restore();
    }

    var twVeil = g.fromTo(
      veil,
      { opacity: 0.05 },
      { opacity: 0.15, duration: 10, repeat: -1, yoyo: true, ease: "sine.inOut" }
    );

    var id = g.ticker.add(function () {
      var fit = canvasFit(host, c);
      var ctx = fit.ctx;
      if (!ctx) return;
      var W = Math.max(40, host.clientWidth || 0);
      var H = Math.max(40, host.clientHeight || 0);
      if (Math.abs(W - lastW) > 1 || Math.abs(H - lastH) > 1) {
        lastW = W;
        lastH = H;
        initBeams(W, H);
      }
      ctx.clearRect(0, 0, W, H);
      ctx.filter = "blur(35px)";
      var bi;
      if (!beams.length) initBeams(W, H);
      for (bi = 0; bi < beams.length; bi++) {
        var beam = beams[bi];
        beam.y -= beam.speed;
        beam.pulse += beam.pulseSpeed;
        if (beam.y + beam.length < -100) {
          resetBeam(beam, bi, beams.length, W, H);
        }
        drawBeam(ctx, beam);
      }
      ctx.filter = "none";
    });

    return K(function () {
      if (twVeil && twVeil.kill) twVeil.kill();
      g.ticker.remove(id);
      host.innerHTML = "";
    });
  };

  /**
   * Kokonut UI Shape Hero — light layout + ElegantShapes; every shape draggable with mutual elastic separation.
   */
  DEMOS["shape-hero"] = function (host, g) {
    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:#fff;touch-action:none";

    function pxRef(n, ref) {
      var r = Math.max(104, ref);
      var raw = (n * r * 0.52) / 380;
      return Math.max(20, Math.round(raw));
    }

    var ambient = document.createElement("div");
    ambient.style.cssText =
      "position:absolute;inset:0;pointer-events:none;z-index:0;background:linear-gradient(to bottom right,rgba(99,102,241,0.02),transparent,rgba(244,63,94,0.02));filter:blur(48px)";

    var shapesWrap = document.createElement("div");
    shapesWrap.style.cssText =
      "position:absolute;inset:0;overflow:hidden;z-index:1;pointer-events:auto;touch-action:none;isolation:isolate;contain:layout paint";

    var vignette = document.createElement("div");
    vignette.style.cssText =
      "position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(to top,#fff,transparent,rgba(255,255,255,0.8))";

    host.appendChild(ambient);
    host.appendChild(shapesWrap);
    host.appendChild(vignette);

    var shapeSpecs = [
      { top: "6%", left: "6%", w: 130, h: 175, rotate: -10, delay: 0.3, br: 14, rgb: "99,102,241", kind: "rect" },
      { right: "10%", bottom: "14%", w: 155, h: 88, rotate: 14, delay: 0.5, br: 8, rgb: "244,63,94", kind: "square" },
      { top: "36%", left: "4%", w: 100, h: 100, rotate: -16, delay: 0.4, br: 50, rgb: "139,92,246", kind: "round" },
      { top: "10%", right: "20%", w: 105, h: 105, rotate: 22, delay: 0.6, br: 0, rgb: "245,158,11", kind: "star" },
      { top: "40%", right: "8%", w: 112, h: 102, rotate: 26, delay: 0.7, br: 0, rgb: "16,185,129", kind: "heart" },
      { bottom: "16%", left: "20%", w: 92, h: 92, rotate: -20, delay: 0.2, br: 50, rgb: "59,130,246", kind: "round" },
      { top: "14%", left: "44%", w: 96, h: 96, rotate: 36, delay: 0.8, br: 0, rgb: "168,85,247", kind: "diamond" },
      { top: "56%", left: "30%", w: 150, h: 72, rotate: -8, delay: 0.9, br: 12, rgb: "20,184,166", kind: "rect" },
    ];

    var shapeTweens = [];
    var ro = null;
    var resizeT = null;
    var physics = {
      bodies: [],
      dragIdx: -1,
      grabDX: 0,
      grabDY: 0,
      ready: false,
      tickId: null,
      onMove: null,
      onUp: null,
      armTween: null,
    };

    function killShapeTweens() {
      var i;
      for (i = 0; i < shapeTweens.length; i++) {
        if (shapeTweens[i] && shapeTweens[i].kill) shapeTweens[i].kill();
      }
      shapeTweens.length = 0;
    }

    function stopPhysics() {
      physics.ready = false;
      physics.dragIdx = -1;
      if (physics.tickId != null) {
        g.ticker.remove(physics.tickId);
        physics.tickId = null;
      }
      if (physics.armTween && physics.armTween.kill) {
        physics.armTween.kill();
        physics.armTween = null;
      }
      if (physics.onMove) {
        w.removeEventListener("pointermove", physics.onMove);
        physics.onMove = null;
      }
      if (physics.onUp) {
        w.removeEventListener("pointerup", physics.onUp);
        w.removeEventListener("pointercancel", physics.onUp);
        physics.onUp = null;
      }
      physics.bodies.length = 0;
    }

    function syncBodyTransforms() {
      var j;
      for (j = 0; j < physics.bodies.length; j++) {
        var bb = physics.bodies[j];
        g.set(bb.drag, { x: bb.offX, y: bb.offY });
      }
    }

    function measureRest() {
      var br = shapesWrap.getBoundingClientRect();
      var j;
      for (j = 0; j < physics.bodies.length; j++) {
        var bb = physics.bodies[j];
        var r = bb.drag.getBoundingClientRect();
        bb.rx = r.left + r.width * 0.5 - br.left;
        bb.ry = r.top + r.height * 0.5 - br.top;
      }
    }

    function startPhysicsLoop() {
      if (physics.tickId != null) return;
      var spring = 72;
      var damp = 9.5;
      var sepK = 58;
      var gap = 4;
      var maxVel = 420;
      physics.tickId = g.ticker.add(function () {
        if (!physics.ready || !physics.bodies.length) return;
        var dt = Math.min(0.035, ((g.ticker.deltaTime && g.ticker.deltaTime()) || 16) / 1000);
        dt *= dratio(g);
        var n = physics.bodies.length;
        var ax = new Array(n);
        var ay = new Array(n);
        var i,
          j,
          b,
          bj,
          cix,
          ciy,
          cjx,
          cjy,
          dx,
          dy,
          dist,
          minD,
          pen,
          nx,
          ny,
          f;
        for (i = 0; i < n; i++) {
          ax[i] = 0;
          ay[i] = 0;
        }
        for (i = 0; i < n; i++) {
          if (i === physics.dragIdx) continue;
          b = physics.bodies[i];
          ax[i] += -spring * b.offX - damp * b.vx;
          ay[i] += -spring * b.offY - damp * b.vy;
        }
        for (i = 0; i < n; i++) {
          if (i === physics.dragIdx) continue;
          b = physics.bodies[i];
          cix = b.rx + b.offX;
          ciy = b.ry + b.offY;
          for (j = 0; j < n; j++) {
            if (j === i) continue;
            bj = physics.bodies[j];
            cjx = bj.rx + bj.offX;
            cjy = bj.ry + bj.offY;
            dx = cjx - cix;
            dy = cjy - ciy;
            dist = Math.sqrt(dx * dx + dy * dy) + 0.001;
            minD = b.rad + bj.rad + gap;
            if (dist < minD) {
              pen = minD - dist;
              nx = dx / dist;
              ny = dy / dist;
              f = sepK * pen;
              ax[i] += nx * f;
              ay[i] += ny * f;
            }
          }
        }
        for (i = 0; i < n; i++) {
          if (i === physics.dragIdx) continue;
          b = physics.bodies[i];
          b.vx += ax[i] * dt;
          b.vy += ay[i] * dt;
          var vm = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
          if (vm > maxVel) {
            b.vx = (b.vx / vm) * maxVel;
            b.vy = (b.vy / vm) * maxVel;
          }
          b.offX += b.vx * dt;
          b.offY += b.vy * dt;
        }
        syncBodyTransforms();
      });
    }

    function armPhysics() {
      physics.dragIdx = -1;
      if (physics.tickId != null) {
        g.ticker.remove(physics.tickId);
        physics.tickId = null;
      }
      measureRest();
      physics.ready = true;
      startPhysicsLoop();
    }

    function bindDrag(dragNode, outer, idx) {
      dragNode.style.cursor = "grab";
      dragNode.style.touchAction = "none";
      dragNode.addEventListener("pointerdown", function (e) {
        if (!physics.ready || e.button !== 0) return;
        e.preventDefault();
        var br = shapesWrap.getBoundingClientRect();
        var ex = e.clientX - br.left;
        var ey = e.clientY - br.top;
        var b = physics.bodies[idx];
        physics.dragIdx = idx;
        physics.grabDX = b.rx + b.offX - ex;
        physics.grabDY = b.ry + b.offY - ey;
        b.vx = 0;
        b.vy = 0;
        outer.style.zIndex = "80";
        dragNode.style.cursor = "grabbing";
        try {
          dragNode.setPointerCapture(e.pointerId);
        } catch (e2) {}
        if (!physics.onMove) {
          physics.onMove = function (ev) {
            if (physics.dragIdx < 0) return;
            var br2 = shapesWrap.getBoundingClientRect();
            var bx = ev.clientX - br2.left;
            var by = ev.clientY - br2.top;
            var bd = physics.bodies[physics.dragIdx];
            bd.offX = bx + physics.grabDX - bd.rx;
            bd.offY = by + physics.grabDY - bd.ry;
            bd.vx = 0;
            bd.vy = 0;
            syncBodyTransforms();
          };
          physics.onUp = function () {
            var zi, bd;
            if (physics.dragIdx >= 0) {
              bd = physics.bodies[physics.dragIdx];
              if (bd && bd.drag) bd.drag.style.cursor = "grab";
            }
            for (zi = 0; zi < physics.bodies.length; zi++) {
              if (physics.bodies[zi].outer) physics.bodies[zi].outer.style.zIndex = String(3 + zi);
            }
            physics.dragIdx = -1;
          };
          w.addEventListener("pointermove", physics.onMove);
          w.addEventListener("pointerup", physics.onUp);
          w.addEventListener("pointercancel", physics.onUp);
        }
      });
    }

    function buildShapes() {
      var W = Math.max(80, host.clientWidth || 0);
      var H = Math.max(80, host.clientHeight || 0);
      var ref = Math.min(W, H);
      var i;
      stopPhysics();
      killShapeTweens();
      shapesWrap.innerHTML = "";

      for (i = 0; i < shapeSpecs.length; i++) {
        var sp = shapeSpecs[i];
        var outer = document.createElement("div");
        var sw = pxRef(sp.w, ref);
        var sh = pxRef(sp.h, ref);
        if (sp.kind === "round") {
          var s = Math.min(sw, sh);
          sw = s;
          sh = s;
        }
        outer.style.cssText =
          "position:absolute;z-index:" +
          (3 + i) +
          ";isolation:isolate;" +
          (sp.top != null ? "top:" + sp.top + ";" : "") +
          (sp.left != null ? "left:" + sp.left + ";" : "") +
          (sp.right != null ? "right:" + sp.right + ";" : "") +
          (sp.bottom != null ? "bottom:" + sp.bottom + ";" : "") +
          "width:" +
          sw +
          "px;height:" +
          sh +
          "px;will-change:transform,opacity;backface-visibility:hidden";

        var dragNode = document.createElement("div");
        dragNode.style.cssText =
          "position:relative;width:100%;height:100%;will-change:transform;z-index:2;isolation:isolate";

        var flo = document.createElement("div");
        flo.style.cssText =
          "position:relative;width:100%;height:100%;will-change:transform";

        var kind = sp.kind || "rect";
        var borderR = pxRef(sp.br, ref) + "px";
        var clip = "";
        if (kind === "round") {
          borderR = "50%";
        } else if (kind === "square") {
          borderR = Math.max(6, Math.round(Math.min(sw, sh) * 0.1)) + "px";
        } else if (kind === "star") {
          borderR = "0";
          clip =
            "polygon(50% 0%,61% 38%,98% 38%,68% 62%,79% 100%,50% 78%,21% 100%,32% 62%,2% 38%,39% 38%)";
        } else if (kind === "heart") {
          borderR = "0";
          clip = "polygon(50% 92%,6% 32%,26% 10%,50% 30%,74% 10%,94% 32%)";
        } else if (kind === "diamond") {
          borderR = "0";
          clip = "polygon(50% 0%,100% 50%,50% 100%,0% 50%)";
        }

        var clipCss = clip ? "clip-path:" + clip + ";-webkit-clip-path:" + clip + ";" : "";

        var face = document.createElement("div");
        face.style.cssText =
          "position:absolute;inset:0;border-radius:" +
          borderR +
          ";overflow:hidden;" +
          clipCss +
          "background:linear-gradient(135deg,rgba(" +
          sp.rgb +
          ",0.34),rgba(" +
          sp.rgb +
          ",0.08));" +
          "box-shadow:0 2px 12px rgba(0,0,0,0.07);" +
          "border:1px solid rgba(255,255,255,0.2);" +
          "transform:translateZ(0);backface-visibility:hidden";

        var gloss = document.createElement("div");
        gloss.style.cssText =
          "position:absolute;inset:0;border-radius:" +
          borderR +
          ";" +
          clipCss +
          "pointer-events:none;" +
          "background:radial-gradient(circle at 38% 32%,rgba(255,255,255,0.2),transparent 65%);" +
          "transform:translateZ(0);backface-visibility:hidden";

        flo.appendChild(face);
        flo.appendChild(gloss);
        dragNode.appendChild(flo);
        outer.appendChild(dragNode);
        shapesWrap.appendChild(outer);

        g.set(dragNode, { x: 0, y: 0, force3D: true });
        var enterY = -Math.max(32, Math.min(120, ref * 0.32));
        g.set(outer, { opacity: 0, y: enterY, rotation: sp.rotate - 15, force3D: true });
        shapeTweens.push(
          g.to(outer, {
            opacity: 1,
            duration: 1.2,
            delay: sp.delay,
            ease: "power2.out",
          })
        );
        shapeTweens.push(
          g.to(outer, {
            y: 0,
            rotation: sp.rotate,
            duration: 2.4,
            delay: sp.delay,
            ease: "power3.out",
          })
        );
        shapeTweens.push(
          g.to(flo, {
            y: pxRef(8, ref),
            duration: 12,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          })
        );

        var radBase = Math.max(sw, sh) * 0.46;
        if (kind === "round" || kind === "square") {
          radBase = (Math.min(sw, sh) || 1) * 0.5;
        } else if (kind === "star" || kind === "heart" || kind === "diamond") {
          radBase = Math.max(sw, sh) * 0.42;
        }
        physics.bodies.push({
          outer: outer,
          drag: dragNode,
          rad: radBase,
          offX: 0,
          offY: 0,
          vx: 0,
          vy: 0,
          rx: 0,
          ry: 0,
        });
        bindDrag(dragNode, outer, i);
      }

      physics.armTween = g.delayedCall(2.55, armPhysics);
      shapeTweens.push(physics.armTween);
    }

    w.requestAnimationFrame(function () {
      buildShapes();
    });
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        if (resizeT) clearTimeout(resizeT);
        resizeT = setTimeout(function () {
          resizeT = null;
          buildShapes();
        }, 120);
      });
      ro.observe(host);
    }

    return K(function () {
      if (resizeT) clearTimeout(resizeT);
      if (ro) ro.disconnect();
      stopPhysics();
      killShapeTweens();
      host.innerHTML = "";
    });
  };

  /**
   * Kokonut UI FlowField — vanilla port (particle trails + fieldAngle + THEMES + vignette/fades).
   */
  DEMOS["flow-field"] = function (host, g) {
    var theme = "aurora";
    var density = "medium";
    var PARTICLE_COUNTS = { sparse: 600, medium: 1200, dense: 2000 };
    var THEMES = {
      aurora: {
        hueStart: 120,
        hueRange: 200,
        saturation: 90,
        lightness: 62,
        bg: "5, 5, 8",
        trailAlpha: 0.06,
      },
      ember: {
        hueStart: 0,
        hueRange: 55,
        saturation: 95,
        lightness: 58,
        bg: "8, 4, 2",
        trailAlpha: 0.07,
      },
      ocean: {
        hueStart: 180,
        hueRange: 90,
        saturation: 88,
        lightness: 60,
        bg: "2, 6, 10",
        trailAlpha: 0.06,
      },
    };

    function fieldAngle(x, y, t) {
      var s = 0.0025;
      return (
        Math.sin(x * s + t * 0.0007) * Math.PI +
        Math.cos(y * s + t * 0.0005) * Math.PI +
        Math.sin((x + y) * s * 0.6 + t * 0.0009) * Math.PI * 0.6 +
        Math.cos((x - y) * s * 0.4 + t * 0.0006) * Math.PI * 0.4
      );
    }

    var cfg = THEMES[theme] || THEMES.aurora;
    var baseCount = PARTICLE_COUNTS[density] || PARTICLE_COUNTS.medium;

    host.innerHTML = "";
    host.style.cssText =
      "position:relative;overflow:hidden;width:100%;height:100%;min-height:0;background:rgb(" +
      cfg.bg +
      ")";

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none";

    var vignette = document.createElement("div");
    vignette.setAttribute("aria-hidden", "true");
    vignette.style.cssText =
      "position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 65% 60% at 50% 50%,transparent 20%,rgba(" +
      cfg.bg +
      ",0.92) 100%)";

    var topFade = document.createElement("div");
    topFade.setAttribute("aria-hidden", "true");
    topFade.style.cssText =
      "position:absolute;left:0;right:0;top:0;height:40%;max-height:160px;pointer-events:none;background:linear-gradient(to bottom,rgb(" +
      cfg.bg +
      "),transparent)";

    var botFade = document.createElement("div");
    botFade.setAttribute("aria-hidden", "true");
    botFade.style.cssText =
      "position:absolute;left:0;right:0;bottom:0;height:40%;max-height:160px;pointer-events:none;background:linear-gradient(to top,rgb(" +
      cfg.bg +
      "),transparent)";

    host.appendChild(canvas);
    host.appendChild(vignette);
    host.appendChild(topFade);
    host.appendChild(botFade);

    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var time = 0;
    var particles = [];
    var animId = 0;
    var destroyed = false;
    var ro = null;

    function particleCount(W, H) {
      var area = W * H;
      var ref = 1280 * 720;
      return Math.max(280, Math.min(baseCount, Math.round(baseCount * (area / ref))));
    }

    function spawnParticle() {
      var maxLife = 200 + Math.floor(Math.random() * 300);
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 1.1 + Math.random() * 1.8,
        hue: cfg.hueStart + Math.random() * cfg.hueRange,
        life: Math.floor(Math.random() * maxLife),
        maxLife: maxLife,
      };
    }

    function resize() {
      if (destroyed || !ctx) return;
      var fit = canvasFit(host, canvas);
      ctx = fit.ctx;
      if (!ctx) return;
      width = Math.max(40, host.clientWidth || 0);
      height = Math.max(40, host.clientHeight || 0);
      var count = particleCount(width, height);
      ctx.fillStyle = "rgb(" + cfg.bg + ")";
      ctx.fillRect(0, 0, width, height);
      var i;
      particles = [];
      for (i = 0; i < count; i++) {
        particles.push(spawnParticle());
      }
    }

    function render() {
      if (destroyed || !ctx) return;
      time++;
      ctx.fillStyle = "rgba(" + cfg.bg + ", " + cfg.trailAlpha + ")";
      ctx.fillRect(0, 0, width, height);
      var pi,
        p,
        angle,
        progress,
        fadeIn,
        fadeOut,
        alpha,
        hueMod;
      for (pi = 0; pi < particles.length; pi++) {
        p = particles[pi];
        angle = fieldAngle(p.x, p.y, time);
        p.x += Math.cos(angle) * p.speed;
        p.y += Math.sin(angle) * p.speed;
        p.life++;
        if (p.life > p.maxLife) {
          p.x = Math.random() * width;
          p.y = Math.random() * height;
          p.life = 0;
          p.hue = cfg.hueStart + Math.random() * cfg.hueRange;
          continue;
        }
        if (p.x < 0) p.x += width;
        else if (p.x > width) p.x -= width;
        if (p.y < 0) p.y += height;
        else if (p.y > height) p.y -= height;
        progress = p.life / p.maxLife;
        fadeIn = Math.min(progress * 8, 1);
        fadeOut = Math.min((1 - progress) * 6, 1);
        alpha = fadeIn * fadeOut * 0.9;
        hueMod = (p.hue + (angle / (Math.PI * 2)) * 70 + 360) % 360;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
        ctx.fillStyle =
          "hsla(" +
          hueMod +
          ", " +
          cfg.saturation +
          "%, " +
          cfg.lightness +
          "%, " +
          alpha +
          ")";
        ctx.fill();
      }
      animId = w.requestAnimationFrame(render);
    }

    resize();
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        resize();
      });
      ro.observe(host);
    }

    render();

    return K(function () {
      destroyed = true;
      if (animId) w.cancelAnimationFrame(animId);
      animId = 0;
      if (ro) ro.disconnect();
      host.innerHTML = "";
    });
  };

  /** Vanta HALO — https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.halo.min.js */
  DEMOS["vanta-halo"] = function (host, g, interactive) {
    return mountVanta(host, VANTA_URL_HALO, "HALO", interactive);
  };

  /** Vanta DOTS — https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.dots.min.js */
  DEMOS["vanta-dots"] = function (host, g, interactive) {
    return mountVanta(host, VANTA_URL_DOTS, "DOTS", interactive);
  };

  /** Vanta CLOUDS2 — https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.clouds2.min.js (requires texturePath → vanta-noise.png) */
  DEMOS["vanta-clouds2"] = function (host, g) {
    return mountVanta(host, VANTA_URL_CLOUDS2, "CLOUDS2", false, {
      texturePath: vantaClouds2TextureUrl(),
      scale: 1,
    });
  };

  /** Vanta CLOUDS (cloud 1) — https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.clouds.min.js */
  DEMOS["vanta-clouds"] = function (host, g, interactive) {
    return mountVanta(host, VANTA_URL_CLOUDS, "CLOUDS", interactive);
  };

  DEMOS._fallback = function (host) {
    host.innerHTML =
      '<div style="padding:12px;font-size:0.68rem;color:var(--muted);text-align:center">Unknown background slug</div>';
    return K();
  };

  w.mountBgCsvDemo = function (host, slug, interactive) {
    var g = needG(host);
    if (!g) return K();
    var key = String(slug || "").trim();
    var fn = DEMOS[key] || DEMOS._fallback;
    try {
      return fn(host, g, !!interactive);
    } catch (e) {
      host.innerHTML =
        '<div style="padding:12px;font-size:0.68rem;color:var(--muted);text-align:center">Preview error</div>';
      return K();
    }
  };
})(typeof window !== "undefined" ? window : this);
