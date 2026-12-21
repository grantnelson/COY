/* CRIMES OF YORE — bootstrap: canvas, input events, main loop. */
(function (root) {
  'use strict';
  var COY = root.COY, G = COY.gfx, UI = COY.ui, A = COY.audio, ctx = null, canvas = null, last = 0, fpsT = 0, fpsN = 0, fps = 0;

  COY.frame = function (ms) {
    var dt = Math.min(0.05, Math.max(0, (ms - last) / 1000)); last = ms; COY.dt = dt;
    UI.begin();
    COY.state.update(dt);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; if (ctx.setTransform) ctx.setTransform(COY.SCALE, 0, 0, COY.SCALE, 0, 0); ctx.imageSmoothingEnabled = true; if (COY.r3) { COY.r3.budget = 3; COY.r3.fms = 5; COY.r3.slow = undefined; }
    COY.state.draw(ctx);
    G.post(ctx);
    fpsT += dt; fpsN++; if (fpsT >= 0.5) { fps = Math.round(fpsN / fpsT); fpsT = 0; fpsN = 0; }
    if (COY.settings.fps) G.text(ctx, fps + ' fps', COY.W - 6, COY.H - 14, { size: 9, kind: 'mono', align: 'right', color: '#40ff90' });
    UI.end();
  };

  function pos(e) {
    var r = canvas.getBoundingClientRect();
    UI.mx = (e.clientX - r.left) / r.width * COY.W; UI.my = (e.clientY - r.top) / r.height * COY.H;
  }
  function fit() {
    var s = Math.min(root.innerWidth / COY.W, root.innerHeight / COY.H);
    canvas.style.width = Math.floor(COY.W * s) + 'px'; canvas.style.height = Math.floor(COY.H * s) + 'px';
  }

  COY.boot = function (cv, opts) {
    opts = opts || {};
    canvas = cv; COY.SCALE = opts.scale || COY.SCALE || 2; canvas.width = COY.W * COY.SCALE; canvas.height = COY.H * COY.SCALE; ctx = canvas.getContext('2d'); COY.ctx = ctx;
    if (!opts.headless) {
      fit(); root.addEventListener('resize', fit);
      canvas.addEventListener('mousemove', pos);
      canvas.addEventListener('mousedown', function (e) { pos(e); A.init(); if (e.button === 2) { UI.rdown = true; UI.rclicked = true; } else { UI.down = true; UI.clicked = true; } e.preventDefault(); });
      root.addEventListener('mouseup', function (e) { if (e.button === 2) UI.rdown = false; else UI.down = false; });
      canvas.addEventListener('wheel', function (e) { COY.wheel = (COY.wheel || 0) + (e.deltaY > 0 ? 1 : -1); e.preventDefault(); }, { passive: false });
      canvas.addEventListener('mousemove', function () { if (COY.game) COY.game.mouseMoved = true; });
      canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      canvas.addEventListener('touchstart', function (e) { var t = e.changedTouches[0]; pos(t); A.init(); UI.down = true; UI.clicked = true; e.preventDefault(); }, { passive: false });
      canvas.addEventListener('touchmove', function (e) { pos(e.changedTouches[0]); e.preventDefault(); }, { passive: false });
      canvas.addEventListener('touchend', function (e) { UI.down = false; e.preventDefault(); }, { passive: false });
      root.addEventListener('keydown', function (e) {
        var k = e.key.toLowerCase(); A.init();
        if (!e.repeat || k === 'backspace') COY.pressed[k] = true;
        COY.keys[k] = true;
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) COY.typed += e.key;
        if (k === 'tab' || k === ' ' || k === 'backspace' || k.indexOf('arrow') === 0) e.preventDefault();
      });
      root.addEventListener('keyup', function (e) { COY.keys[e.key.toLowerCase()] = false; if (e.key === 'Shift') COY.keys.shift = false; });
      root.addEventListener('blur', function () { COY.keys = {}; UI.down = UI.rdown = false; });
    }
    COY.setState(opts.state || 'boot');
    if (!opts.headless) { var loop = function (ms) { try { COY.frame(ms); } catch (err) { COY.lastError = err; if (root.console) root.console.error(err); } root.requestAnimationFrame(loop); }; root.requestAnimationFrame(loop); }
  };

  if (typeof document !== 'undefined' && !root.COY_NO_AUTOSTART) {
    var go = function () { var c = document.getElementById('game'); if (c) COY.boot(c); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})(typeof window !== 'undefined' ? window : globalThis);
