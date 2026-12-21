/* CRIMES OF YORE: v0.25. A thrown potion breaks where it lands, and what it would have done to the one who drank it, it does to whatever
   it splashes: every creature within D.SPLASH.r of the place, the one it struck most of all, and the thrower too if he is standing in it.
   Each potion has a row in D.SPLASH.fx: foe(f, m, buc, tier) does it to a creature (m is 1 for the one struck, less for those splashed)
   and returns the words for the log, or nothing if there was nothing to see; self(buc) does the breathed-in version to the hero.
   A splash whose effect is seen names the potion, as drinking it would. */
(function (root) {
  'use strict';
  var COY = root.COY, g = COY.game, D = COY.data, A = COY.audio;
  function undead(f) { return /undead|demon/.test(f.def.tags || ''); }
  function label(f, s, c) { if (g.canSee(f)) g.text(f, s, c || '#c0e0ff'); }
  function dur(buc) { return buc > 0 ? 1.3 : buc < 0 ? 0.7 : 1; }
  D.SPLASH = { r: 1.6, self: 1.0, splash: 0.7, noise: 7,
    fx: {
      healing: { foe: function (f, m) { var w = f.hp; f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.45 * m); if (f.hp - w < 1) return null; label(f, '+' + Math.round(f.hp - w), '#60e060'); return 'is mended'; }, self: function () { g.heal(g.p.d.maxHp * 0.12); return 'You breathe it in, and feel a little better.'; } },
      exheal: { foe: function (f, m) { var w = f.hp; f.hp = Math.min(f.maxHp, f.hp + f.maxHp * m); if (f.hp - w < 1) return null; label(f, '+' + Math.round(f.hp - w), '#60e060'); return 'is made whole'; }, self: function () { g.heal(g.p.d.maxHp * 0.2); return 'You breathe it in, and feel better.'; } },
      speed: { foe: function (f, m, b) { g.status(f, 'haste', 12 * m * dur(b), 0.4); delete f.st.slow; label(f, 'quickened', '#ffd060'); return 'quickens'; }, self: function () { g.status(g.p, 'haste', 8, 0.4); return 'The fumes set your heart racing.'; } },
      might: { foe: function (f) { if (f.mighty) return null; f.mighty = 1; f.dmgMul = (f.dmgMul || 1) * 1.25; label(f, 'stronger', '#ff9060'); return 'swells with strength'; }, self: function () { return null; } },
      focusp: { foe: function (f) { var had = f.st.sleep || f.st.stun || f.st.fear || f.st.slow || f.st.blind; delete f.st.sleep; delete f.st.stun; delete f.st.fear; delete f.st.slow; delete f.st.blind; if (!had) return null; label(f, 'clear-eyed'); return 'shakes its head clear'; }, self: function () { var p = g.p; p.fp = Math.min(p.d.maxFp, p.fp + p.d.maxFp * 0.15); g.cure('confuse'); return 'The fumes clear your head.'; } },
      sight: { foe: function (f) { delete f.st.blind; label(f, 'sees you', '#ffe090'); return 'turns, and sees you plainly'; }, self: function () { g.status(g.p, 'sight', 20); g.cure('blind'); return 'For a while you see what is hidden.'; } },
      invis: { foe: function (f, m, b) { g.status(f, 'invis', 20 * m * dur(b)); label(f, 'fades'); return 'fades from sight'; }, self: function () { g.status(g.p, 'invis', 8); return 'Your hands flicker out of sight.'; } },
      levit: { foe: function (f, m, b) { if (f.def.boss || /fly|ghost|phantom/.test(f.def.tags || '')) return null; g.status(f, 'held', 5 * m * dur(b)); label(f, 'floats'); return 'floats off the floor and hangs there, helpless'; }, self: function () { g.status(g.p, 'levit', 5); return 'Your feet leave the floor for a moment.'; } },
      sickness: { foe: function (f, m, b, t) { if (/undead|construct/.test(f.def.tags || '')) return null; g.status(f, 'poison', 10 * m * dur(b), 4 + t * 0.4); label(f, 'sickened', '#90c040'); return 'retches'; }, self: function () { if (g.wearing('a_poison')) return null; g.status(g.p, 'poison', 4, g.p.d.maxHp * 0.015); return 'The stench of it turns your stomach.'; } },
      confuse: { foe: function (f, m, b) { g.status(f, 'stun', 4 * m * dur(b)); label(f, 'confused'); return 'staggers, not knowing where it is'; }, self: function () { g.status(g.p, 'confuse', 6); return 'The fumes muddle you.'; } },
      blind: { foe: function (f, m, b) { if (/ooze|eyeless/.test(f.def.tags || '') || (g.natureOf && g.natureOf(f).eyeless)) return null; g.status(f, 'blind', 12 * m * dur(b)); f.aware = 0; f.lost = 0; label(f, 'blinded'); return 'claws at its eyes'; }, self: function () { g.status(g.p, 'blind', 8); return 'The cloud of it stings your eyes shut.'; } },
      halluc: { foe: function (f, m, b) { g.status(f, 'fear', 6 * m * dur(b)); if (!f.st.fear) return null; label(f, 'raving', '#e080ff'); return 'shrieks at something that is not there'; }, self: function () { g.status(g.p, 'halluc', 15); return 'The colours of it get into your head.'; } },
      sleep: { foe: function (f, m, b) { g.status(f, 'sleep', 15 * m * dur(b)); if (!f.st.sleep) return null; f.aware = 0; label(f, 'asleep'); return 'falls asleep where it stands'; }, self: function () { if (g.wearing('r_free')) return null; g.status(g.p, 'sleep', 3); return 'You breathe it in, and your eyes close.'; } },
      booze: { foe: function (f, m, b) { if (/undead|construct|ooze/.test(f.def.tags || '')) return null; g.status(f, 'slow', 10 * m * dur(b)); label(f, 'drunk', '#ffd060'); return 'sways, drunk'; }, self: function () { return 'It reeks of spirits.'; } },
      water: { foe: function (f, m, b) { var burning = !!f.st.burn; delete f.st.burn; if (undead(f)) { if (b < 0) { f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.2); label(f, 'fed', '#b060ff'); return 'drinks the malice in it'; } g.hit(f, (b > 0 ? 20 : 8) * m, 'holy'); return b > 0 ? 'smokes and screams' : 'hisses where the water touches it'; } if (burning) { label(f, 'doused'); return 'is put out'; } return null; }, self: function () { if (g.p.st.burn) { g.cure('burn'); return 'It puts you out.'; } return null; } },
      venom: { foe: function (f, m, b, t) { if (/undead|construct/.test(f.def.tags || '')) return null; g.status(f, 'poison', 10 * m * dur(b), 6 + t * 0.6); label(f, 'envenomed', '#90c040'); return 'is spattered with venom'; }, self: function () { g.status(g.p, 'poison', 3, g.p.d.maxHp * 0.02); return 'Some of it spatters you.'; } },
      /* these two burst: the burst does the work on creatures; the thrower standing in it is caught as well */
      oil: { burst: function (x, y, t) { g.burstAt(x, y, g.flag('anarchist') ? 3.5 : 2.5, (10 + t) * (g.flag('anarchist') ? 1.6 : 1), 'fire'); return 'bursts into flame'; }, self: function () { if (g.wearing('r_fire')) return null; g.hurt(4 + g.area.tier * 0.3, 'Burned by his own flask of oil', 'fire'); g.status(g.p, 'burn', 3, 2); return 'The fire catches you too.'; } },
      acid: { burst: function (x, y, t) { g.burstAt(x, y, 1.5, 12 + t, 'acid'); return 'hisses and eats at everything it touches'; }, self: function () { g.hurt(3 + g.rng.int(0, 3), 'Burned by his own flask of acid', 'acid'); return 'It spits back at you.'; } }
    } };
  var SP = D.SPLASH;

  g.potionHit = function (e, k, x, y, it) {
    var p = g.p, row = SP.fx[k], tier = g.area ? g.area.tier : 0, buc = it ? it.buc || 0 : 0, app = g.run.app && g.run.app[k], col = (app && app.col) || '#80c0ff', lines = [], seenFx = false, hitN = 0, first = null, firstVerb = null;
    x = e ? e.x : x; y = e ? e.y : y;
    var seenBreak = g.F.sees(x, y), nm = g.itemName ? g.itemName({ k: k, q: 1, buc: buc, bknown: false, id: it && it.id }, true) : 'flask';
    /* it breaks */
    if (A.fx) A.fx('shatter'); g.burst(x, y, '#eef4fa', 7); g.burst(x, y, col, 11); g.fx.push({ k: 'splash', x: x, y: y, r: SP.r, c: col, t: 0.45, T: 0.45 }); g.noise(SP.noise);
    if (seenBreak) lines.push('The ' + nm + ' shatters' + (e ? ' on the ' + e.def.n : '') + '.');
    if (!row) { if (lines.length) g.log(lines.join(' '), '#c0d8f0'); return; }
    if (row.burst) { var bw = row.burst(x, y, tier); if (seenBreak) { lines.push('It ' + bw + '.'); seenFx = true; } }
    else g.foes.forEach(function (f) { if (f.dead || f.tame || Math.hypot(f.x - x, f.y - y) > SP.r + (f.def.big ? 0.5 : 0)) return; var wasAware = f.aware; if (f.aware < 2) f.aware = 2;   /* a flask breaking on it or beside it is noticed, unless what was in the flask says otherwise */
      var verb = row.foe(f, f === e ? 1 : SP.splash, buc, tier); if (f.aware >= 2 && wasAware < 2 && g.notice) g.notice(f, true); if (!verb || f.dead && !verb) return; hitN++; if (g.canSee(f) || f.st.invis) { seenFx = true; if (!first) { first = f; firstVerb = verb; } } });
    if (first) lines.push('The ' + first.def.n + ' ' + firstVerb + (hitN > 1 ? ', and ' + (hitN - 1 === 1 ? 'another' : (hitN - 1) + ' more') + ' with it' : '') + '.');
    /* the thrower, if he is standing in it */
    if (Math.hypot(p.x - x, p.y - y) < SP.self && row.self && !g.run.over) { var mine = row.self(buc); if (mine) { lines.push(mine); seenFx = true; } }
    if (seenBreak && !seenFx && !row.burst) lines.push('The ' + (app && app.n ? app.n.replace(/ potion$/, '') + ' ' : '') + 'liquid runs away between the stones.');
    if (lines.length) g.log(lines.join(' '), '#c0d8f0');
    if (seenFx && g.learn) g.learn({ k: k });
  };

  /* what the new states mean for a creature. Unseen: it is drawn, aimed at and reckoned with only from close to, or with true sight. */
  var cs0 = g.canSee; g.canSee = function (e) { if (e && e.st && e.st.invis && !e.isHero && e !== g.p && !(g.p.st.sight) && !(g.p.d && g.p.d.seeinv) && g.dist(e, g.p) > 2.2) return false;   /* v0.28: or a third eye */ return cs0.apply(g, arguments); };
  /* the ring of it on the floor, spreading and sinking in */
  D.SPLASH.draw = function (ctx, q, sx, sy, dz) { var ff = 1 - q.t / q.T, i; ctx.save(); ctx.globalAlpha = (1 - ff) * 0.55; ctx.fillStyle = q.c; ctx.beginPath(); ctx.ellipse(sx, sy, q.r * 30 * dz * (0.35 + ff * 0.65), q.r * 15 * dz * (0.35 + ff * 0.65), 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = (1 - ff) * 0.9; ctx.strokeStyle = '#f4f8ff'; ctx.lineWidth = 1.2 * dz; for (i = 0; i < 7; i++) { var a = i * 0.898 + 0.3, r0 = q.r * 30 * dz * ff * 0.5, r1 = r0 + 5 * dz; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0 * 0.5 - ff * 6 * dz * Math.abs(Math.sin(i * 2.1))); ctx.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1 * 0.5 - ff * 6 * dz * Math.abs(Math.sin(i * 2.1))); ctx.stroke(); } ctx.restore(); };
})(typeof window !== 'undefined' ? window : globalThis);
