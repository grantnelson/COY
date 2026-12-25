/* CRIMES OF YORE — immediate-mode UI + input state. Buttons register their rects each frame
   (COY.ui.regs) so the headless test can find and click them by label. */
(function (root) {
  'use strict';
  var COY = root.COY, G = COY.gfx;
  COY.keys = {}; COY.pressed = {}; COY.typed = '';
  var UI = COY.ui = {
    mx: 0, my: 0, down: false, rdown: false, clicked: false, rclicked: false, regs: {},
    begin: function () { this.regs = {}; },
    end: function () { this.clicked = false; this.rclicked = false; COY.pressed = {}; COY.typed = ''; },
    over: function (x, y, w, h) { return this.mx >= x && this.my >= y && this.mx < x + w && this.my < y + h; },
    button: function (ctx, x, y, w, h, label, o) {
      o = o || {};
      var id = o.id || label, hov = !o.off && this.over(x, y, w, h);
      this.regs[id] = { x: x, y: y, w: w, h: h, off: !!o.off };
      G.panel(ctx, x, y, w, h, { dark: o.off ? 0.55 : hov ? 0 : 0.25, inset: o.sel });
      /* v0.49: a button stands proud of the panel it is set in: lit along its top, shaded at its foot. One that is chosen is pressed in and glows; one under the hand takes a gold line. */
      if (o.sel) { ctx.fillStyle = 'rgba(200,150,40,0.2)'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4); ctx.strokeStyle = 'rgba(214,178,90,0.75)'; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); }
      else if (!o.off && ctx.createLinearGradient) { var bg = ctx.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, hov ? 'rgba(255,226,150,0.2)' : 'rgba(255,236,190,0.1)'); bg.addColorStop(0.45, 'rgba(255,236,190,0.02)'); bg.addColorStop(1, 'rgba(0,0,0,0.3)'); ctx.fillStyle = bg; ctx.fillRect(x + 2, y + 2, w - 4, h - 4); }
      if (hov) { ctx.strokeStyle = '#e8c860'; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); }
      var size = o.size || 13, subW = 0; if (o.sub) { ctx.font = G.font(9); subW = ctx.measureText(o.sub).width + 12; } var room = w - (o.align === 'left' ? 14 : 8) - subW; ctx.font = G.font(size, o.kind || 'serif'); while (size > 6 && ctx.measureText(label).width > room) { size -= 0.5; ctx.font = G.font(size, o.kind || 'serif'); }   // long loot names shrink to stay inside their row
      G.text(ctx, label, o.align === 'left' ? x + 10 : x + w / 2, y + (h - size) / 2 - 1, { size: size, kind: o.kind || 'serif', align: o.align === 'left' ? 'left' : 'center', color: o.off ? '#6e6657' : o.color || (hov || o.sel ? '#ffe9a0' : '#d8c890') });
      if (o.sub) G.text(ctx, o.sub, x + w - 8, y + (h - 9) / 2, { size: 9, align: 'right', color: o.subColor || '#958c78' });
      var hit = (hov && this.clicked) || (!o.off && o.key && COY.pressed[o.key]);
      if (hit) { this.clicked = false; if (o.key) COY.pressed[o.key] = false; COY.audio.sfx('click'); return true; }
      return false;
    },
    slider: function (ctx, x, y, w, label, val, id) {
      G.text(ctx, label, x, y + 3, { size: 12, kind: 'serif', color: '#d8c890' });
      var bx = x + 170, bw = w - 170 - 46;
      this.regs[id || label] = { x: bx, y: y, w: bw, h: 18 };
      G.panel(ctx, bx, y + 5, bw, 8, { inset: true, dark: 0.5 });
      ctx.fillStyle = '#b88a30'; ctx.fillRect(bx + 2, y + 7, (bw - 4) * val, 4);
      G.panel(ctx, bx + (bw - 10) * val, y, 10, 18, {});
      G.text(ctx, Math.round(val * 100) + '%', x + w, y + 3, { size: 11, kind: 'mono', align: 'right' });
      if (this.down && this.over(bx - 6, y - 4, bw + 12, 26)) return COY.clamp((this.mx - bx) / bw, 0, 1);
      return val;
    },
    toggle: function (ctx, x, y, w, label, val) {
      if (this.button(ctx, x, y, w, 24, label, { align: 'left', sub: val ? 'ON' : 'OFF', subColor: val ? '#e8c860' : '#6e6657', id: label })) return !val;   /* v0.49: said plainly, lit when on; it was '[ ON ]' in brackets like a terminal */
      return val;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
