/* Crimes of Yore: airs (v0.21). The weather matters.

   Every air, indoors or out, now does something you have to play round, and says what in one line when it changes.
   The first line of each entry below is what the player is told; the rest is how.
     hush    how far your noise carries (1 is normal)
     seen    how far creatures notice you from
     dmg     what it does to fire, frost and lightning: yours and theirs
     sleep   how likely sleep is to be broken;  rest: how well you mend asleep
     tick    what it does to you over time
   Out of doors: rain, storm, snow, blizzard, fog, ashfall.  Under stone: still air, dripping, a cold draft, foul fumes, spores. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, R3 = COY.r3, fl = Math.floor;
  D.AIRS = {
    clear:    { say: 'Clear. Nothing helps you and nothing hinders.', tag: '' },
    rain:     { say: 'Rain. It covers the sound of you, puts out fires, and you can drink it. Fire bites less; lightning bites more.', tag: 'quiet \u00b7 fire weak \u00b7 lightning strong', hush: 0.75, seen: 0.88, dmg: { fire: 0.75, shock: 1.3 }, sleep: 0.8, rest: 0.5, wet: 1, douse: [12, 0.5], drink: 1.5 },
    storm:    { say: 'A thunderstorm. Nothing can hear you over it. Fires die, lightning hunts for iron, and sleep is no use in it.', tag: 'very quiet \u00b7 lightning seeks iron', hush: 0.5, seen: 0.8, dmg: { fire: 0.65, shock: 1.45 }, sleep: 0.6, rest: 0.35, wet: 1.6, douse: [7, 0.7], drink: 2.5, iron: 0.03 },
    snow:     { say: 'Snow. It deadens sound and shows nothing of you at a distance. Frost bites harder.', tag: 'quiet \u00b7 frost strong', hush: 0.8, seen: 0.85, dmg: { frost: 1.2, fire: 0.9 }, sleep: 0.85, rest: 0.6 },
    blizzard: { say: 'A blizzard. You cannot see, be seen, or be heard. Frost is deadly and arrows go where the wind sends them.', tag: 'blind \u00b7 unseen \u00b7 frost deadly', hush: 0.55, seen: 0.6, dmg: { frost: 1.4, fire: 0.75 }, sleep: 0.7, rest: 0.3 },
    fog:      { say: 'Fog. They cannot see you until you are close. Neither can you.', tag: 'unseen \u00b7 blind', hush: 1, seen: 0.6, sleep: 0.8 },
    ashfall:  { say: 'Ash is falling. It is hard to see through and it gets in your chest: you will cough, and be heard. Fire burns hotter.', tag: 'you cough \u00b7 fire strong', hush: 0.9, seen: 0.8, dmg: { fire: 1.15 }, cough: [24, 5, 0.02], cap: 0.85, rest: 0.7 },
    radstorm: { say: 'A rad-storm. Get under something.', tag: 'poison in the wind', hush: 0.8, seen: 0.9, rest: 0.5 },
    still:    { say: 'Still air. Every sound you make carries.', tag: 'sound carries', hush: 1.2, sleep: 1.15 },
    drip:     { say: 'Dripping. The wet covers your steps a little, and lightning runs through it.', tag: 'a little quiet \u00b7 lightning strong', hush: 0.88, dmg: { shock: 1.25, fire: 0.9 }, sleep: 0.9 },
    draft:    { say: 'A cold draft. It carries your scent to anything with a nose, pushes arrows aside, and blows out torches.', tag: 'beasts smell you \u00b7 torches gutter', hush: 1, dmg: { frost: 1.15 }, scent: 1.35, drift: 0.6, gutter: [22, 0.4] },
    fumes:    { say: 'Foul fumes. You will cough, and be heard, and you cannot get your breath: your Focus will not fill. A rag over your mouth helps. Fire catches in it.', tag: 'you cough \u00b7 fire strong', hush: 1, seen: 0.9, dmg: { fire: 1.3 }, cough: [11, 7, 0.04, 4], cap: 0.7, sleep: 1.2, rest: 0.6 },
    spores:   { say: 'Spores on the air. Breathe enough and you will see things that are not there. A rag over your mouth helps.', tag: 'breathe it and see things', hush: 1, seen: 0.9, spore: [18, 0.35], sleep: 1.3, rest: 0.7 } };
  var NONE = D.AIRS.clear, IRON = /chain|plate|scale|splint|mail|helm/;
  function air() { return (g.run && g.area && D.AIRS[g.weather()]) || NONE; }
  g.air = air;
  function masked() { var p = g.p; return !!(p && p.inv.some(function (it) { return it.k === 'rag'; })); }
  g.airs = {
    seen: function (e) { var a = air(), r = a.seen || 1, p = g.p; if (a.scent && e && /beast/.test(e.def.tags || '')) { var w = g.run.clim.wind; if ((e.x - p.x) * Math.cos(w.a) + (e.y - p.y) * Math.sin(w.a) > 0) r *= a.scent; } return r; },
    drift: function () { var a = air(); return g.area.def.out ? 1 : (a.drift || 0); },
    rest: function () { var a = air(), p = g.p; if (!g.area.def.out || !a.rest) return a.rest && !g.area.def.out ? a.rest : 1; return p.warm ? Math.min(1, a.rest + 0.3) : a.rest; },   /* a fire beside you takes some of the weather off */
    masked: masked };

  // ------------------------------------------------------------------ sound, damage, sleep
  var nz0 = g.noise; g.noise = function (r) { var a = air(); if (a.hush && r > 0) arguments[0] = r * a.hush; return nz0.apply(g, arguments); };
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { var a = air(); if (a.dmg && a.dmg[dt] && dmg > 0) arguments[1] = dmg * a.dmg[dt]; return hit0.apply(g, arguments); };
  var hurt0 = g.hurt; g.hurt = function (dmg, src, dt) { var a = air(); if (a.dmg && a.dmg[dt] && dmg > 0) arguments[0] = dmg * a.dmg[dt]; return hurt0.apply(g, arguments); };
  if (g.sleepRisk) { var sr0 = g.sleepRisk; g.sleepRisk = function () { return sr0.apply(g, arguments) * (air().sleep || 1); }; }
  var tp0 = g.temp; g.temp = function (raw) { var t = tp0.apply(g, arguments), p = g.p; return raw || !p ? t : t - (p.soak || 0) * 6; };   /* soaked through, the cold gets in */

  // ------------------------------------------------------------------ what the air does to you while it lasts
  function torches(rad) { var p = g.p; return g.F.props.filter(function (q) { return q.id === 'torch' && !q.broken && g.dist(q, p) < rad; }); }
  /* put out the same way a hand would: the light is kept on the prop, so it can be lit again */
  g.gutter = function (pr) { var F = g.F, ix = -1; F.lights.forEach(function (l, i) { if (Math.abs(l.x - pr.x) < 0.1 && Math.abs(l.y - pr.y) < 0.1) ix = i; }); if (ix >= 0) pr.ltOff = F.lights.splice(ix, 1)[0]; pr.id = 'torchout'; if (g.look) g.look(); return true; };
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), p = g.p; if (!p || !g.run || g.run.over || !(dt > 0) || !g.area) return r; var a = air(), id = g.weather(), c = g.run.clim, out = g.area.def.out, T = c.air || (c.air = { id: '', cough: 0, spore: 0, douse: 0, n: 0 });
    if (T.id !== id) { T.id = id; T.cough = a.cough ? a.cough[0] * (0.5 + g.rng() * 0.5) : 0; T.spore = a.spore ? a.spore[0] : 0; T.douse = (a.douse || a.gutter || [0])[0]; T.t0 = g.run.time; if (a.say && a !== NONE && T.said !== id) { T.said = id; g.log(a.say, '#90b0c8'); } }
    // soaked: builds in rain, dries by a fire or under a roof
    var wet = out && a.wet ? a.wet : 0; p.soak = Math.max(0, Math.min(1, (p.soak || 0) + (wet ? wet * dt / 40 : -dt / (p.warm ? 12 : 60)))); if (wet && a.drink && p.water !== undefined && p.water < 600) p.water = Math.min(600, p.water + a.drink * dt);
    if (p.soak >= 1 && !T.soaked) { T.soaked = 1; g.log('You are soaked through. The cold will find you faster now.', '#90b0c8'); } else if (p.soak < 0.3) T.soaked = 0;
    // coughing: fumes and ash. Heard by anything near; a rag over the mouth makes it rarer and stops the harm.
    if (a.cough) { T.cough -= dt; if (T.cough <= 0) { var m = masked(); T.cough = a.cough[0] * (m ? 2.5 : 1) * (0.7 + g.rng() * 0.6); T.n++; if (!p.slp) { nz0.call(g, a.cough[1]); if (A.fx) A.fx('cough'); g.text(p, 'cough', '#b8b090'); } p.fp = Math.max(0, p.fp - p.d.maxFp * a.cough[2] * (m ? 0.3 : 1)); if (!T.coughSaid) { T.coughSaid = 1; g.log(m ? 'You cough into the rag over your mouth. It helps.' : 'You cough. Anything near heard that.' + (id === 'fumes' ? ' A rag over your mouth would help.' : ''), '#c8b890'); } if (a.cough[3] && !m && T.n % a.cough[3] === 0) { hurt0.call(g, 1 + (g.area.tier || 0) * 0.15, 'Choked on foul air', 'dot'); if (g.run.over) return r; } } }
    if (a.cap && !masked() && p.fp > p.d.maxFp * a.cap) p.fp = p.d.maxFp * a.cap;   /* short of breath: Focus will not fill past this */
    // spores: now and then, what is not there
    if (a.spore) { T.spore -= dt; if (T.spore <= 0) { T.spore = a.spore[0] * (0.7 + g.rng() * 0.6); if (g.rng() < a.spore[1] * (masked() ? 0.4 : 1)) { if (g.rng() < 0.45) g.status(p, 'halluc', 7); else g.status(p, 'confuse', 3);   /* v0.60: hallucination a bit rarer everywhere. Spores were 0.7 and nine seconds */ if (!T.sporeSaid) { T.sporeSaid = 1; g.log('The spores are in you. Not everything you see now is there.', '#a0d090'); } } } }
    // fires: rain puts them out, a draft takes the odd torch
    var dz = out ? a.douse : a.gutter; if (dz) { T.douse -= dt; if (T.douse <= 0) { T.douse = dz[0] * (0.6 + g.rng() * 0.8); if (g.rng() < dz[1]) { var ts = torches(14); if (ts.length) { var t = ts[fl(g.rng() * ts.length)]; g.gutter(t); if (g.F.sees(t.x, t.y)) g.log(out ? 'The rain puts a fire out.' : 'The draft takes a torch. It is darker.', '#90b0c8'); if (A.fx) A.fx('hiss'); } } } }
    // lightning looks for iron
    if (out && a.iron && p.eq.body && IRON.test(p.eq.body.k) && g.rng() < a.iron * dt) { g.zones.push({ x: p.x + (g.rng() - 0.5) * 3, y: p.y + (g.rng() - 0.5) * 3, r: 1.6, t: 0.9, T: 0.9, dmg: 12 + (g.area.tier || 0), dt: 'shock', c: '#e0e0ff', all: 1, cause: 'Struck by lightning', bolt: 1 }); if (!T.ironSaid) { T.ironSaid = 1; g.log('The hair on your arms stands up. You are wearing iron in a thunderstorm.', '#ffe080'); } }
    return r; };

  // ------------------------------------------------------------------ what you are told
  var hooked = false;
  function tagText() { var a = air(); return a.tag ? a.tag + (g.p.soak >= 1 ? ' \u00b7 soaked' : '') + ((a.cough || a.spore) && masked() ? ' \u00b7 rag over your mouth' : '') : ''; }
  D.AIRS.tagAt = [954, 158];   /* right edge and baseline: its own line under the corner map, clear of the message log */
  function install() { var dr0 = g.draw; g.draw = function (ctx) { var r = dr0.apply(g, arguments); try { var t = g.p && !g.run.over && !g.overlay && !g.dialog && !g.shop && !(g.auto && g.auto.open) ? tagText() : ''; if (ctx && ctx.fillText && t) { ctx.save(); ctx.font = '500 10px ' + (COY.gfx && COY.gfx.FACE ? COY.gfx.FACE.text : 'Georgia, serif'); ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; var tw = ctx.measureText(t).width || t.length * 5, X = D.AIRS.tagAt[0], Y = D.AIRS.tagAt[1] + ((g.hudMapY || 28) - 28);   /* v0.54: it sits under the corner map, wherever that is */ ctx.fillStyle = 'rgba(8,7,6,0.72)'; ctx.fillRect(X - tw - 8, Y - 10, tw + 12, 14); ctx.fillStyle = 'rgba(120,96,52,0.55)'; ctx.fillRect(X - tw - 8, Y + 4, tw + 12, 1); ctx.fillStyle = '#9fb0bc'; ctx.fillText(t, X - 2, Y); ctx.restore(); } } catch (e) { COY.airsError = COY.airsError || e; } return r; }; }
  var jh0 = COY.jailHook; COY.jailHook = function () { if (jh0) jh0(); if (!hooked) { hooked = true; install(); } };
})(typeof window !== 'undefined' ? window : globalThis);
