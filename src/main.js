/* CRIMES OF YORE — bootstrap: canvas, input events, main loop. */
(function (root) {
  'use strict';
  var COY = root.COY, G = COY.gfx, UI = COY.ui, A = COY.audio, ctx = null, canvas = null, last = 0, fpsT = 0, fpsN = 0, fps = 0;

  COY.FRAME_GAP = 13.5;
  COY.frame = function (ms) {
    var dt = Math.min(0.05, Math.max(0, (ms - last) / 1000)); last = ms; COY.dt = dt;
    UI.begin();
    COY.state.update(dt);
    if (COY.save && COY.save.tick && COY.stateName === 'play') COY.save.tick();   /* v0.60: the save at every floor is written here, whether or not time is moving (src/save.js) */
    /* v0.60: a frame starts from a clean slate, whatever the last one left. A fault part way through a frame used to leave whatever was half done (a clip, most of all) on the canvas for good: everything outside it, the whole panel, stopped being drawn and never came back. Now anything left saved is unwound first; and after a fault, or when asked (Settings: Refresh the screen), the canvas is wiped back to new */
    if (COY.needReset) { COY.needReset = false; if (ctx.reset) { try { ctx.reset(); } catch (e0) { /* an old browser: the unwinding below is what there is */ } } COY.resets = (COY.resets || 0) + 1; }
    if (ctx.restore) for (var ri = 0; ri < 24; ri++) ctx.restore();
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
  /* v0.39: the picture is made at the size it is shown. It used to be made at 1920 by 1080 whatever the window, and the browser shrank it:
     a window of 1366 by 768 was painting two and a half times the pixels it could show, every frame, in every layer. Now the canvas holds
     what the window holds (never less than the 960 by 540 the game is laid out in, never more than the old full size). COY.fixedScale keeps it fixed. */
  COY.scaleFor = function (w, h, dpr) { var s = Math.min(w / COY.W, h / COY.H) * (dpr || 1); return Math.max(1, Math.min(2, Math.ceil(s * 16 - 1e-6) / 16)); };
  /* what went wrong last, kept so that it can be read off the settings page and told to somebody */
  COY.fault = function (err) { COY.needReset = true; COY.faults = (COY.faults || 0) + 1; var where = String((err && err.stack) || '').split('\n').slice(1, 3).map(function (l) { var m = /([a-z0-9_]+\.js):(\d+)/i.exec(l); return m ? m[1] + ':' + m[2] : ''; }).filter(Boolean).join(' < '); COY.faultLine = String((err && err.message) || err).slice(0, 90) + (where ? '  (' + where + ')' : ''); };
  COY.refreshScreen = function () { COY.needReset = true; try { fit(); } catch (e) { /* no window to fit */ } COY.pressed = {}; if (COY.ui) { COY.ui.clicked = false; COY.ui.rclicked = false; } var gm = COY.game; try { if (gm && gm.run && gm.p) { if (gm.repaint) gm.repaint(); gm.recalc(); if (gm.relook) gm.relook(); if (gm.overlay === 'aim' || gm.overlay === 'lob') { gm.overlay = null; gm.aim = null; gm.lob = null; } } } catch (e2) { COY.lastError = COY.lastError || e2; } return true; };
  function fit() {
    if (!(root.innerWidth > 0) || !(root.innerHeight > 0)) return;   /* v0.60: no window to measure (a test, a tab not yet laid out): leave the scale as it is, do not make it nothing */
    var s = Math.min(root.innerWidth / COY.W, root.innerHeight / COY.H);
    canvas.style.width = Math.floor(COY.W * s) + 'px'; canvas.style.height = Math.floor(COY.H * s) + 'px';
    if (COY.fixedScale) return; var want = COY.scaleFor(root.innerWidth, root.innerHeight, root.devicePixelRatio || 1);
    if (want !== COY.SCALE || canvas.width !== Math.round(COY.W * want)) { COY.SCALE = want; canvas.width = Math.round(COY.W * want); canvas.height = Math.round(COY.H * want); if (COY.rescale) COY.rescale(); }
  }

  COY.boot = function (cv, opts) {
    opts = opts || {};
    canvas = cv; if (opts.scale) COY.fixedScale = true; COY.SCALE = opts.scale || COY.SCALE || 2; canvas.width = COY.W * COY.SCALE; canvas.height = COY.H * COY.SCALE; ctx = canvas.getContext('2d'); COY.ctx = ctx;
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
    /* v0.39: on a screen that refreshes faster than sixty times a second the game drew every one of those frames, and a machine that could not keep that up
       gave an uneven picture. With the setting on (it is, unless turned off) a frame is drawn no sooner than 13.5 thousandths of a second after the last:
       sixty a second on a 60 or 120 screen, seventy-two on a 144. COY.framesDrawn and COY.framesSkipped keep count. */
    if (!opts.headless) { var lastDraw = -1e9, loop = function (ms) { root.requestAnimationFrame(loop); if (COY.settings.steady !== false && ms - lastDraw < COY.FRAME_GAP) { COY.framesSkipped = (COY.framesSkipped || 0) + 1; return; } lastDraw = ms; COY.framesDrawn = (COY.framesDrawn || 0) + 1; try { COY.frame(ms); } catch (err) { COY.lastError = err; COY.fault(err); if (root.console) root.console.error(err); } }; root.requestAnimationFrame(loop); }
  };

  if (typeof document !== 'undefined' && !root.COY_NO_AUTOSTART) {
    var go = function () { var c = document.getElementById('game'); if (c) COY.boot(c); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})(typeof window !== 'undefined' ? window : globalThis);
