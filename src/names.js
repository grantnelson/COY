/* CRIMES OF YORE: v0.42. What people are called.
   Three wells, and most names in the game are drawn from one of them:
     - the English of the shires and the Norman halls (Godfrey, Maud, Wat);
     - the older English that was here before them (Wulfstan, Eadgyth, Leofric);
     - the names that came up the spice road with the physicians and the astronomers (Harun, Zubayda, Idris).
   D.NAMES holds them, by sex. D.personName(rng, gender, well) draws one. The hero's random name, the named ones among the uncommon
   creatures, the Gaol Master and the brethren of the lodges all come from here. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;
  var N = D.NAMES = {
    british: {
      m: ['Aldous', 'Ambrose', 'Barnaby', 'Bertram', 'Cedric', 'Crispin', 'Edmund', 'Fulk', 'Geoffrey', 'Gervase', 'Giles', 'Godfrey', 'Hamo', 'Hob', 'Hugh', 'Jocelin', 'Lambert', 'Lucan', 'Miles', 'Osbert', 'Piers', 'Rafe', 'Roger', 'Tobias', 'Wat', 'Walter', 'Wymond', 'Thurstan'],
      f: ['Agnes', 'Alys', 'Avice', 'Beatrice', 'Cecily', 'Edith', 'Eleanor', 'Emma', 'Esme', 'Griselda', 'Isolde', 'Joan', 'Mabel', 'Margery', 'Maud', 'Millicent', 'Morwen', 'Petronilla', 'Rohese', 'Sybil', 'Wenna', 'Yseult', 'Clemence', 'Sabeline']
    },
    olde: {
      m: ['Aelfric', 'Aethelred', 'Aldhelm', 'Beorn', 'Cenric', 'Cuthbert', 'Cynric', 'Dunstan', 'Eadric', 'Ealdred', 'Godric', 'Godwin', 'Leofric', 'Osric', 'Oswin', 'Sigeric', 'Ulric', 'Wiglaf', 'Wulfric', 'Wulfstan', 'Wystan', 'Hereward', 'Offa', 'Penda'],
      f: ['Aelfgifu', 'Aethelflaed', 'Cwen', 'Eadburh', 'Eadgyth', 'Ealhswith', 'Godgifu', 'Hild', 'Hildeburh', 'Leofrun', 'Mildrith', 'Osthryth', 'Wulfrun', 'Wynflaed', 'Aelfwyn', 'Frideswide', 'Saewara', 'Wihtburh']
    },
    arabic: {
      m: ['Harun', 'Idris', 'Qasim', 'Zahir', 'Rashid', 'Tariq', 'Malik', 'Jabir', 'Faris', 'Nasir', 'Khalid', 'Salim', 'Hakim', 'Azim', 'Bashir', 'Farouk', 'Ghazi', 'Jafar', 'Karim', 'Mansur', 'Sabir', 'Tahir', 'Ziyad', 'Marwan', 'Nizar', 'Qutuz'],
      f: ['Layla', 'Zaynab', 'Samira', 'Nadira', 'Yasmin', 'Zahra', 'Amira', 'Farah', 'Halima', 'Jamila', 'Maysun', 'Noor', 'Rania', 'Safiya', 'Shirin', 'Soraya', 'Zubayda', 'Dunya', 'Qamar', 'Scheherazade']
    },
    wells: ['british', 'british', 'olde', 'olde', 'arabic', 'arabic']   /* drawn evenly */
  };
  function at(a, r) { return a[Math.min(a.length - 1, Math.floor(r * a.length))]; }
  /* gender: 1 a woman, 0 a man, anything else either. rng is a function that returns a number below one. */
  D.personName = function (rng, gender, well) { var r1 = rng(), r3 = rng(), w = N[well] || N[at(N.wells, r1)], fem = gender === 1 ? true : gender === 0 ? false : ((r1 * N.wells.length) % 1) < 0.5; return at(fem ? w.f : w.m, r3); };   /* two draws, always */

  /* the hero's random name: a given name from the three wells, and what the gaol calls them */
  var EP = D.NAME_C;
  ['of the Seven Locks', 'the Unshriven', 'Nobody\u2019s Son', 'the Late', 'of the Wrong Door', 'the Unpardoned'].forEach(function (e) { if (EP.indexOf(e) < 0) EP.push(e); });
  D.randName = function (rng, gender) { var nm = D.personName(function () { return rng(); }, gender), ep = rng.pick(EP); if (gender === 1 && ep === 'Nobody\u2019s Son') ep = 'Nobody\u2019s Daughter'; return nm + ' ' + ep; };

  /* the named ones among the uncommon creatures (src/elites.js keeps one list, of either sex) */
  var F = D.ELITE_NAMES && D.ELITE_NAMES.first;
  if (F) { F.length = 0; ['british', 'olde', 'arabic'].forEach(function (k) { N[k].m.concat(N[k].f).forEach(function (n, i) { if (i % 2 === 0) F.push(n); }); }); }

  /* v0.42: a creature with a name of its own is not "the Godric". Whatever the game writes, "The Gaol Master Godric" is put right here. */
  g.properNames = g.properNames || {};
  g.proper = function (name) { if (name) g.properNames[name] = 1; return name; };
  var log0 = g.log; g.log = function (t) { if (typeof t === 'string' && t.indexOf('he ') >= 0) { for (var k in g.properNames) { if (t.indexOf(k) < 0) continue; t = t.split('The ' + k).join(k).split('the ' + k).join(k); } arguments[0] = t; } return log0.apply(g, arguments); };
  var die0 = g.die; if (die0) g.die = function (cause) { if (typeof cause === 'string') { for (var k in g.properNames) { if (cause.indexOf(k) < 0) continue; cause = cause.split('an ' + k).join(k).split('a ' + k).join(k).split('the ' + k).join(k); } arguments[0] = cause; } return die0.apply(g, arguments); };
})(this);
