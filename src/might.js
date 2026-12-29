/* Crimes of Yore: the might of the few (v0.61.1).

   Bosses and special enemies hit 45% harder. "Special" is:
     - every boss (the Overseer, the Castellan, the Marshal of Iron, the Imperator, the Goblin King, the Guildmaster of Coin, the Deep Mother,
       the Moat Serpent, the Lord Executioner)
     - every one-of-a-kind creature (the Vintner)
     - rare and unique elites (the gold and the orange names), including the last one out of a breach
     - the Jail Master, the champion the gong calls out, and the stalker
   Uncommon elites (blue), tainted creatures and ordinary creatures are unchanged.

   It is done on the creature's own damage multiplier, so it holds for everything that multiplier feeds: blows on you and on your followers,
   missiles, ground blasts, spit and pounces. A creature promoted after it was made (an elite rank given later) gets it from that moment.
   The multiplier is kept as a hidden accessor over a saved base value, so a save and load never applies it twice. D.MIGHT holds the number. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;
  if (!g) return;
  var MG = D.MIGHT = { dmg: 1.45, ranks: { rare: 1, unique: 1 } };
  function special(e) { if (!e || e.tame || e.ally) return false; var d = e.def; return !!((d && (d.boss || d.unique)) || (e.elite && MG.ranks[e.elite.r]) || e.champ || e.stalker || e.jailer); }
  g.isSpecial = special;
  g.specialMul = function (e) { return special(e) ? MG.dmg : 1; };
  function arm(e) { if (!e || typeof e !== 'object') return e; var ds = Object.getOwnPropertyDescriptor(e, 'dmgMul'); if (ds && ds.get) return e;
    var base = ds ? ds.value : e._dm; if (!(typeof base === 'number' && isFinite(base))) base = 1; if (ds) delete e.dmgMul; e._dm = base;
    Object.defineProperty(e, 'dmgMul', { configurable: true, enumerable: false, get: function () { return this._dm * (special(this) ? MG.dmg : 1); }, set: function (v) { this._dm = v / (special(this) ? MG.dmg : 1); } });
    return e; }
  g.armMight = arm;
  var sp0 = g.spawnFoe; g.spawnFoe = function () { return arm(sp0.apply(g, arguments)); };
  /* anything made some other way, or read back from a save, is armed the first time it moves */
  var uf0 = g.updateFoes; g.updateFoes = function () { var L = g.foes, i; if (L) for (i = 0; i < L.length; i++) if (!L[i].dead) arm(L[i]); return uf0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
