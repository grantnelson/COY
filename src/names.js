/* CRIMES OF YORE: what people and things are called. v0.42 (the three wells); v0.50 (the grammar).

   Three wells, and almost every personal name in the game is drawn from one of them:
     - the English of the shires and the Norman halls (Godfrey, Maud, Wat);
     - the older English that was here before them (Wulfstan, Eadgyth, Leofric);
     - the names that came up the spice road with the physicians and the astronomers (Harun, Zubayda, Idris).
   D.NAMES holds them, by sex. D.personName(rng, gender, well) draws one.

   v0.50. A name is no longer one word from a list and another from a second list. It is built, and the same one should all but never
   be met twice. What was taken from other games, and how it is used here:
     - Diablo II builds a rare monster's name from three pools laid end to end (a prefix, a suffix joined to it, an appellation), so
       three short lists multiply into thousands. Here: a creature's kenning is FRONT + REAR (Sorrowfang, Rot-Tooth), and more parts
       are laid after it.
     - Shadow of Mordor gives an orc a name and a title that says something true of it. Here: a rare creature's epithet is drawn from
       what it can actually do (one that heals by its blows may be "the Thirsting"), and a prisoner's byname may come from the crime.
     - Dwarf Fortress marks each word for where it may stand in a compound (front, rear, after "the", after "of"), and gives a culture
       the words it favours. Here: every pool is a position; a rear only takes the fronts that make sense with it; and each well has
       its own way of making a second name (FitzHugh and Tanner; Leofricson and "of Ashwick"; ibn Jabir and al-Qasri).
     - Crusader Kings and the sagas: people carry a father's name, a place, a trade and a byname, in that order, and drop what is
       not needed. Here: a prisoner's name is the given name, then at most one name of kin, place or trade, then at most one byname.
   A prisoner's name is never wider than the line it is shown on (D.nameWidth, D.NAME_ROOM), so it is never cut short.
   A creature's name always ends in what it is, so nobody has to guess what "Sorrowfang" might be. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;
  var N = D.NAMES = {
    british: {
      m: [
      'Aldous', 'Ambrose', 'Barnaby', 'Bertram', 'Cedric', 'Crispin', 'Edmund', 'Fulk', 'Geoffrey', 'Gervase', 'Giles', 'Godfrey', 'Hamo', 'Hob', 'Hugh', 'Jocelin',
      'Lambert', 'Lucan', 'Miles', 'Osbert', 'Piers', 'Rafe', 'Roger', 'Tobias', 'Wat', 'Walter', 'Wymond', 'Thurstan', 'Adam', 'Alaric', 'Anselm', 'Augustine',
      'Baldwin', 'Bartholomew', 'Benedict', 'Blaise', 'Clement', 'Conan', 'Dickon', 'Diggory', 'Drogo', 'Elias', 'Eustace', 'Everard', 'Fabian', 'Gawain', 'Gilbert', 'Gregory',
      'Guy', 'Hamlyn', 'Hodge', 'Humphrey', 'Ingram', 'Ivo', 'Jankin', 'Jasper', 'Jordan', 'Lancelin', 'Laurence', 'Lionel', 'Martin', 'Nicholas', 'Odo', 'Oliver',
      'Payn', 'Perkin', 'Philip', 'Ranulf', 'Reynard', 'Reginald', 'Robin', 'Rollo', 'Simon', 'Tancred', 'Theobald', 'Tristram', 'Urian', 'Warin'],
      f: [
      'Agnes', 'Alys', 'Avice', 'Beatrice', 'Cecily', 'Edith', 'Eleanor', 'Emma', 'Esme', 'Griselda', 'Isolde', 'Joan', 'Mabel', 'Margery', 'Maud', 'Millicent',
      'Morwen', 'Petronilla', 'Rohese', 'Sybil', 'Wenna', 'Yseult', 'Clemence', 'Sabeline', 'Ada', 'Adela', 'Aldith', 'Amabel', 'Amice', 'Annora', 'Anstice', 'Aveline',
      'Barbary', 'Blanche', 'Bridget', 'Christiana', 'Claricia', 'Constance', 'Denise', 'Dionisia', 'Dowsabel', 'Ela', 'Emeline', 'Ermengarde', 'Eglentyne', 'Felicia', 'Florence', 'Gillian',
      'Gunnora', 'Hawise', 'Helewise', 'Idonea', 'Isabeau', 'Ismenia', 'Jacquetta', 'Jennet', 'Joyce', 'Juliana', 'Katherine', 'Lettice', 'Linnet', 'Loveday', 'Lucy', 'Mariota',
      'Marion', 'Matilda', 'Melisende', 'Muriel', 'Nest', 'Oriel', 'Parnell', 'Philippa', 'Rosamund', 'Thomasin', 'Ursula', 'Winifred']
    },
    olde: {
      m: [
      'Aelfric', 'Aethelred', 'Aldhelm', 'Beorn', 'Cenric', 'Cuthbert', 'Cynric', 'Dunstan', 'Eadric', 'Ealdred', 'Godric', 'Godwin', 'Leofric', 'Osric', 'Oswin', 'Sigeric',
      'Ulric', 'Wiglaf', 'Wulfric', 'Wulfstan', 'Wystan', 'Hereward', 'Offa', 'Penda', 'Aelfheah', 'Aelfwine', 'Aelfred', 'Aescwine', 'Aethelbald', 'Aethelstan', 'Aethelwine', 'Aethelwulf',
      'Aldfrith', 'Beorhtric', 'Beornwulf', 'Brihtwold', 'Byrhtnoth', 'Ceadda', 'Cenwulf', 'Ceolred', 'Ceolwulf', 'Coenred', 'Cynehelm', 'Cynewulf', 'Deorwine', 'Eadweard', 'Eadwig', 'Eadwine',
      'Eadwulf', 'Ealdwulf', 'Ecgberht', 'Ecgfrith', 'Eorpwald', 'Garmund', 'Guthlac', 'Hengest', 'Hrothgar', 'Hunfrith', 'Ine', 'Leofstan', 'Leofwine', 'Morcar', 'Ordgar', 'Osgar',
      'Oswald', 'Oswiu', 'Raedwald', 'Saebert', 'Sigebert', 'Sigewulf', 'Tostig', 'Uhtred', 'Wigmund', 'Wihtred', 'Wilfrid', 'Wulfgar', 'Wulfhere', 'Wulfnoth', 'Wynsige'],
      f: [
      'Aelfgifu', 'Aethelflaed', 'Cwen', 'Eadburh', 'Eadgyth', 'Ealhswith', 'Godgifu', 'Hild', 'Hildeburh', 'Leofrun', 'Mildrith', 'Osthryth', 'Wulfrun', 'Wynflaed', 'Aelfwyn', 'Frideswide',
      'Saewara', 'Wihtburh', 'Aebbe', 'Aelfflaed', 'Aelfthryth', 'Aelfswith', 'Aethelburh', 'Aethelgifu', 'Aethelswith', 'Aethelthryth', 'Aethelwyn', 'Beorhtgifu', 'Beorhtwyn', 'Bebbe', 'Bucge', 'Burghild',
      'Ceolburh', 'Coenburh', 'Cuthburh', 'Cyneburh', 'Cynethryth', 'Cyneswith', 'Deorwyn', 'Eadflaed', 'Eadgifu', 'Eadhild', 'Eadwyn', 'Ealdgyth', 'Eanflaed', 'Ecgwyn', 'Eormenhild', 'Eormenburh',
      'Godgyth', 'Godwyn', 'Heahburh', 'Hereswith', 'Hildegyth', 'Hildelith', 'Leofflaed', 'Leofgifu', 'Leofwyn', 'Mildburh', 'Mildgyth', 'Osburh', 'Oswyn', 'Raedburh', 'Saethryth', 'Seaxburh',
      'Sigeflaed', 'Sigeburh', 'Tetta', 'Werburh', 'Wulfgifu', 'Wulfhild', 'Wulfthryth', 'Wulfwyn', 'Wynburh', 'Wyngifu']
    },
    arabic: {
      m: [
      'Harun', 'Idris', 'Qasim', 'Zahir', 'Rashid', 'Tariq', 'Malik', 'Jabir', 'Faris', 'Nasir', 'Khalid', 'Salim', 'Hakim', 'Azim', 'Bashir', 'Farouk',
      'Ghazi', 'Jafar', 'Karim', 'Mansur', 'Sabir', 'Tahir', 'Ziyad', 'Marwan', 'Nizar', 'Qutuz', 'Abbas', 'Adnan', 'Akram', 'Amin', 'Anwar', 'Asad',
      'Aziz', 'Badr', 'Fadl', 'Fahd', 'Faisal', 'Fakhr', 'Ghalib', 'Habib', 'Hisham', 'Husam', 'Imad', 'Jalal', 'Jamal', 'Junayd', 'Kamal', 'Labib',
      'Luqman', 'Mahir', 'Majid', 'Mazin', 'Munir', 'Nabil', 'Nadim', 'Najm', 'Numan', 'Qays', 'Rafiq', 'Rayhan', 'Sadiq', 'Safwan', 'Sahl', 'Sakhr',
      'Salah', 'Shihab', 'Sinan', 'Talal', 'Thabit', 'Usama', 'Wahid', 'Walid', 'Zayd', 'Zuhayr', 'Antar', 'Baybars', 'Dirar', 'Ghassan', 'Hatim', 'Kinan',
      'Muthanna', 'Nawfal', 'Shaddad', 'Tamim'],
      f: [
      'Layla', 'Zaynab', 'Samira', 'Nadira', 'Yasmin', 'Zahra', 'Amira', 'Farah', 'Halima', 'Jamila', 'Maysun', 'Noor', 'Rania', 'Safiya', 'Shirin', 'Soraya',
      'Zubayda', 'Dunya', 'Qamar', 'Scheherazade', 'Abla', 'Adila', 'Afra', 'Alya', 'Amal', 'Anbar', 'Arwa', 'Asma', 'Azza', 'Badia', 'Bahija', 'Basma',
      'Buthayna', 'Dalal', 'Dananir', 'Durra', 'Fadila', 'Fairuz', 'Ghada', 'Ghaliya', 'Hababa', 'Hala', 'Hanan', 'Hind', 'Huda', 'Inan', 'Jawhara', 'Jumana',
      'Karima', 'Khawla', 'Lamis', 'Lubna', 'Mahasin', 'Malak', 'Maha', 'Marjana', 'Munira', 'Nahla', 'Naila', 'Najwa', 'Nawar', 'Nuzha', 'Rabab', 'Rima',
      'Sabiha', 'Sahar', 'Salma', 'Shadha', 'Suad', 'Tarub', 'Thurayya', 'Wallada', 'Warda', 'Widad', 'Zarqa', 'Zumurrud']
    },
    wells: ['british', 'british', 'olde', 'olde', 'arabic', 'arabic']   /* drawn evenly */
  };
  D.NAMES_BEFORE = 140;   /* how many given names there were before v0.50, for the test that counts what was added */
  function at(a, r) { return a[Math.min(a.length - 1, Math.floor(r * a.length))]; }
  /* gender: 1 a woman, 0 a man, anything else either. rng is a function that returns a number below one. */
  D.personName = function (rng, gender, well) { var r1 = rng(), r3 = rng(), w = N[well] || N[at(N.wells, r1)], fem = gender === 1 ? true : gender === 0 ? false : ((r1 * N.wells.length) % 1) < 0.5; return at(fem ? w.f : w.m, r3); };   /* two draws, always */
  /* which well a given name came from, and whose it is: [well, 1 for a woman's] */
  D.nameWell = function (nm) { var k, W = ['british', 'olde', 'arabic']; for (k = 0; k < 3; k++) { if (N[W[k]].m.indexOf(nm) >= 0) return [W[k], 0]; if (N[W[k]].f.indexOf(nm) >= 0) return [W[k], 1]; } return ['british', 0]; };

  /* ------------------------------------------------------------------ the pools a second name is made from */
  /* what the gaol calls them. The first sixteen are as they were; v0.50 adds the rest. */
  var EP = D.NAME_C;
  ['of the Seven Locks', 'the Unshriven', 'Nobody\u2019s Son', 'the Late', 'of the Wrong Door', 'the Unpardoned'].forEach(function (e) { if (EP.indexOf(e) < 0) EP.push(e); });
  D.NAME_C_BEFORE = EP.length;
  [
    'the Unforgiven', 'the Unmourned', 'the Unburied', 'the Unbowed', 'the Unbroken', 'the Unclean', 'the Unlamented', 'the Unconfessed', 'the Unabsolved',
    'the Unredeemed', 'the Unransomed', 'the Unwanted', 'the Unnamed', 'the Unlettered', 'the Unblessed', 'the Unquiet', 'the Unseen', 'the Unkind',
    'the Unlucky', 'the Unhanged', 'the Unbranded', 'the Unkept', 'the Unclaimed', 'the Unbelieving', 'the Undeserving', 'the Unsleeping', 'the Unheard',
    'the Unmissed', 'the Unwept', 'the Condemned', 'the Accused', 'the Forsworn', 'the Forgotten', 'the Forsaken', 'the Fallen', 'the Damned',
    'the Doomed', 'the Disgraced', 'the Disowned', 'the Dispossessed', 'the Defrocked', 'the Denounced', 'the Outcast', 'the Outlawed', 'the Attainted',
    'the Banished', 'the Branded', 'the Shackled', 'the Fettered', 'the Manacled', 'the Pilloried', 'the Flogged', 'the Scourged', 'the Racked',
    'the Starved', 'the Shorn', 'the Hooded', 'the Gagged', 'the Sentenced', 'the Arraigned', 'the Reprieved', 'the Remanded', 'the Penitent',
    'the Impenitent', 'the Contrite', 'the Shameless', 'the Faithless', 'the Graceless', 'the Godless', 'the Lawless', 'the Luckless', 'the Friendless',
    'the Nameless', 'the Penniless', 'the Landless', 'the Fatherless', 'the Motherless', 'the Sleepless', 'the Bloodless', 'the Kinless', 'the Hopeless',
    'the Masterless', 'the Wretched', 'the Wicked', 'the Wanton', 'the Wayward', 'the Wilful', 'the Vexed', 'the Bitter', 'the Broken',
    'the Bold', 'the Brazen', 'the Bloody', 'the Black-Hearted', 'the Cold', 'the Crooked', 'the Cruel', 'the Cunning', 'the Craven',
    'the Quiet', 'the Silent', 'the Sly', 'the Sullen', 'the Sour', 'the Meek', 'the Mad', 'the Lame', 'the Lean',
    'the Gaunt', 'the Grey', 'the Pale', 'the Hollow', 'the Hungry', 'the Thin', 'the Ragged', 'the Barefoot', 'the Lousy',
    'the Scabbed', 'the Pocked', 'the Scarred', 'the Maimed', 'the One-Eared', 'the One-Eyed', 'the Nine-Fingered', 'the Lash-Marked', 'the Rope-Burned',
    'the Crop-Eared', 'the Slit-Nosed', 'the Hard-Handed', 'the Soft-Spoken', 'the Long-Suffering', 'the Liar', 'the Thief', 'the Turncoat', 'the Oathbreaker',
    'the Poisoner', 'the Poacher', 'the Pretender', 'the Heretic', 'the Apostate', 'the Blasphemer', 'the Perjurer', 'the Informer', 'the Deserter',
    'the Debtor', 'the Drunkard', 'the Vagabond', 'the Trespasser', 'the Usurer', 'the Forger', 'the Coiner', 'the Cutpurse', 'the Footpad',
    'the Bawd', 'the Adulterer', 'the Scapegoat', 'the Stranger', 'the Foundling', 'the Runaway', 'the Recusant', 'the Malingerer', 'the Innocent',
    'the Mistaken', 'the Blameless', 'the Last', 'the Least', 'the Lesser', 'the Elder', 'the Younger', 'the Thrice-Flogged', 'the Twice-Hanged',
    'the Once-Pardoned', 'the Half-Hanged', 'the Ill-Starred', 'the Soon-Forgotten', 'the Seldom-Sober', 'the Never-Tried', 'the Yet-Unhanged', 'the Late-Repenting', 'the Long-Remembered',
    'the Twice-Sold', 'the Often-Caught', 'of the Deep Cells', 'of the Long Stair', 'of the Dry Well', 'of the Ninth Tier', 'of the Black Ledger', 'of the Short Rope', 'of the Long Drop',
    'of the Last Row', 'of the Cold Floor', 'of the Rack', 'of the Stocks', 'of the Pillory', 'of the Oubliette', 'of the Gibbet', 'of the Low Door', 'of the Barred Window',
    'of the Iron Ring', 'of the Rusted Key', 'of the Broken Seal', 'of the Burnt Mill', 'of the Drowned Parish', 'of the Salt Road', 'of the Spice Road', 'of the Fen', 'of the Marches',
    'of the Shambles', 'of the Rookery', 'of the Stews', 'of the Potter’s Field', 'of the Thieves’ Quarter', 'of the Tanners’ Row', 'of the Charnel Lane', 'of the Hangman’s Acre', 'of the Bishop’s Cellar',
    'of the King’s Mercy', 'of the King’s Displeasure', 'of the Empty Purse', 'of the Heavy Chain', 'of the Light Fingers', 'of the Loose Tongue', 'of the False Oath', 'of the Bad Debt', 'of the Second Offence',
    'of the Forty Lashes', 'of the Nine Stripes', 'of the Third Watch', 'of the Old Wing', 'of the Flooded Tier', 'of the Chapel Yard', 'of the Lime Pit', 'of Ill Repute', 'of Ill Fame',
    'of Evil Memory', 'of Unsound Mind', 'of Doubtful Birth', 'of Low Company', 'of Many Names', 'of No Account', 'of No Parish', 'of No Known Kin', 'of No Great Loss',
    'of Small Mercy', 'of Little Faith', 'of Late Regret', 'of Borrowed Time', 'of Sorrowful Mien', 'of Bad Blood', 'of Short Shrift', 'of Hard Usage', 'of Cold Comfort',
    'Gallowsbird', 'Gibbetmeat', 'Ropedancer', 'Ropeneck', 'Crowbait', 'Crowfeeder', 'Wormfeast', 'Ratcatcher', 'Rat-Eater',
    'Lockbreaker', 'Keythief', 'Chainrattler', 'Chaindragger', 'Stonebreaker', 'Hangdog', 'Scapegrace', 'Lackpenny', 'Lackland',
    'Lackwit', 'Turnkey’s Friend', 'Hangman’s Due', 'King’s Guest', 'Gaolbird', 'Cellborn', 'Straw-Sleeper', 'Bread-and-Water', 'Redhand',
    'Quickfingers', 'Lightfinger', 'Forktongue', 'Silvertongue', 'Blacktongue', 'Broken-Nose', 'Splitlip', 'Nine-Lives', 'Thrice-Caught',
    'Half-Shrift', 'Short-Shrift', 'Nobody’s Fool', 'Nobody’s Heir', 'Somebody’s Mistake', 'the Bishop’s Mistake', 'the Reeve’s Bastard', 'the Sheriff’s Regret', 'the Wrong Man',
    'called the Wren', 'called the Crow', 'called the Eel', 'called the Stoat', 'called the Magpie', 'called the Moth', 'called the Leech', 'called the Hare', 'called the Adder',
    'called the Rook'].forEach(function (e) { if (EP.indexOf(e) < 0) EP.push(e); });
  var SWAP = { 'Nobody\u2019s Son': 'Nobody\u2019s Daughter', 'the Wrong Man': 'the Wrong Woman', 'the Reeve\u2019s Bastard': 'the Reeve\u2019s Natural Daughter' };   /* said of a woman */
  /* bynames the spice road brought: each is a plain word (the stranger, the captive, the wronged). Only after a name from that well. */
  var EP_AR = ['al-Gharib', 'al-Majnun', 'al-Tarid', 'al-Sajin', 'al-Mansi', 'al-Asir', 'al-Yatim', 'al-Hazin', 'al-Mahbus', 'al-Mazlum', 'al-Faqir', 'al-Sakit', 'al-Aqra', 'al-Araj', 'al-Ahdab', 'al-Atrash'],
    EP_AR_F = ['al-Ghariba', 'al-Majnuna', 'al-Tarida', 'al-Sajina', 'al-Mansiyya', 'al-Asira', 'al-Yatima', 'al-Hazina', 'al-Mahbusa', 'al-Mazluma', 'al-Faqira', 'al-Sakita', 'al-Arja', 'al-Hadba', 'al-Tarsha'];   /* the same words, said of a woman */
  /* by the crime on the warrant (Mordor's lesson: a title that is true). Keys are the six classes of crime. */
  var EP_CRIME = {
    traitor: ['the Turncoat', 'the Forsworn', 'the False', 'Twice-Sworn', 'the King\u2019s Enemy', 'of the Broken Oath', 'the Sold', 'Judas-Hand', 'the Attainted', 'of Two Masters'],
    smuggler: ['the Runner', 'of the Night Tide', 'False-Bottom', 'the Unstamped', 'of the Back Road', 'the Free Trader', 'Moonless', 'of the Hollow Cask', 'the Untaxed', 'Lantern-Shy'],
    bandit: ['the Footpad', 'of the High Road', 'Stand-and-Deliver', 'the Reaver', 'Purse-Lightener', 'of the Greenwood', 'the Outlaw', 'Wolfshead', 'of the Crossroads', 'the Waylayer'],
    sinner: ['the Wanton', 'the Unchaste', 'of the Warm Bed', 'the Shameless', 'the Excommunicate', 'Hell-Bound', 'the Tempter', 'of the Other Bed', 'the Unrepenting', 'Bell-Book-and-Candle'],
    murderer: ['Red-Handed', 'the Bloody', 'the Knife', 'of the Shallow Grave', 'Widow-Maker', 'the Quiet Hand', 'the Butcher', 'Blood-Guilty', 'of the Dark Lane', 'the Unmourning'],
    idiot: ['the Fool', 'the Simple', 'the Sot', 'the Witless', 'Lackwit', 'of the Empty Cup', 'the Addled', 'Moon-Touched', 'the Harmless', 'Seldom-Sober'] };
  D.NAME_EP = { ar: EP_AR, arF: EP_AR_F, crime: EP_CRIME };
  /* trades, as a second name: Tanner, or the Tanner */
  var TRADE = ['Tanner', 'Fuller', 'Chandler', 'Cooper', 'Fletcher', 'Wainwright', 'Reeve', 'Thatcher', 'Sawyer', 'Webster', 'Barker', 'Collier', 'Turner', 'Mercer', 'Salter', 'Spicer', 'Carter', 'Hayward', 'Parker', 'Faulkner', 'Lorimer', 'Latimer', 'Pardoner', 'Sumner', 'Chapman', 'Cordwainer', 'Skinner', 'Slater', 'Tiler', 'Glover', 'Dyer', 'Baxter', 'Brewster', 'Shepherd', 'Ostler', 'Tapster', 'Cutler', 'Bowyer', 'Farrier', 'Mason', 'Miller', 'Wright', 'Potter', 'Fowler', 'Fisher', 'Hooper', 'Roper', 'Delver', 'Ratcatcher', 'Leech', 'Limner', 'Scrivener', 'Almoner', 'Beadle', 'Sexton', 'Verger'];
  var TRADE_AR = ['al-Haddad', 'al-Najjar', 'al-Khayyat', 'al-Attar', 'al-Warraq', 'al-Saffar', 'al-Hajjam', 'al-Sayyad', 'al-Falaki', 'al-Tabib', 'al-Khabbaz', 'al-Qassab', 'al-Dabbagh', 'al-Sarraj', 'al-Zayyat', 'al-Hammal', 'al-Saqqa', 'al-Naqqash', 'al-Sabbagh', 'al-Jarrah', 'al-Munajjim', 'al-Kahhal', 'al-Simsar', 'al-Bawwab', 'al-Hattab'];
  /* places. An English place is a FRONT and a REAR (Ashwick, Crowmere, Deadford); a Norman-English one may be "atte Well"; one from the
     spice road is a word for the kind of country (of the fort, of the salt, of the dungeon). No real town is named. */
  var PL_A = ['Ash', 'Black', 'Crow', 'Dun', 'Elm', 'Fen', 'Grim', 'Hag', 'Long', 'Marl', 'Mire', 'Nether', 'Raven', 'Red', 'Rook', 'Salt', 'Stan', 'Thorn', 'Wolf', 'Worm', 'Wych', 'Alder', 'Barrow', 'Bleak', 'Bram', 'Cold', 'Dead', 'Deep', 'Dry', 'Foul', 'Gallow', 'Hang', 'Hart', 'Hollow', 'Hound', 'Low', 'Marsh', 'Mort', 'Murk', 'Old', 'Stark', 'Sour', 'Swine', 'White', 'Winter', 'Wither', 'Wode', 'Bitter', 'Cinder', 'Dusk', 'Flint', 'Gore', 'Hunger', 'Lich', 'Rime', 'Sorrow', 'Tallow', 'Weeping'],
    PL_B = ['wick', 'ford', 'ham', 'ley', 'ton', 'mere', 'by', 'thorpe', 'stead', 'stow', 'worth', 'combe', 'dene', 'hurst', 'holt', 'field', 'bridge', 'burn', 'bury', 'well', 'wold', 'cross', 'gate', 'hithe', 'minster', 'moor', 'mouth', 'den', 'fleet', 'garth', 'shaw', 'croft', 'cot'],
    ATTE = ['Well', 'Mill', 'Ford', 'Stile', 'Gate', 'Wood', 'Hill', 'Lane', 'Bridge', 'Cross', 'Marsh', 'Ditch', 'Green', 'Hedge', 'Brook', 'Barrow', 'Gallows', 'Pound', 'Quarry', 'Kiln'],
    NISBA = ['al-Qasri', 'al-Bahri', 'al-Jabali', 'al-Sahrawi', 'al-Nahri', 'al-Wadi', 'al-Suqi', 'al-Mashriqi', 'al-Maghribi', 'al-Badawi', 'al-Hadari', 'al-Gharbi', 'al-Sharqi', 'al-Shimali', 'al-Janubi', 'al-Rifi', 'al-Sahili', 'al-Jaziri', 'al-Khandaqi', 'al-Burji', 'al-Hisni', 'al-Zindani', 'al-Sijni', 'al-Tariqi', 'al-Bustani', 'al-Maqbari', 'al-Milhi', 'al-Ramli', 'al-Tilali', 'al-Wahi'];
  /* a prisoner's kenning: a REAR takes only the FRONTS listed with it, so every one of them means something (Ropedancer, Lash-Wise) */
  var KEN = [['bait', ['Gallows', 'Gibbet', 'Rope', 'Noose', 'Crow', 'Rat', 'Worm', 'Raven', 'Maggot', 'Rack', 'Lash']],
    ['bane', ['Rat', 'Louse', 'Flea', 'Lock', 'Chain', 'Crow', 'Worm', 'Shackle']],
    ['breaker', ['Chain', 'Lock', 'Shackle', 'Fetter', 'Oath', 'Rack', 'Stone', 'Bolt', 'Bar', 'Bone', 'Manacle']],
    ['biter', ['Coin', 'Penny', 'Chain', 'Louse', 'Flea', 'Rat', 'Crust', 'Iron', 'Stone', 'Bolt']],
    ['feeder', ['Crow', 'Rat', 'Worm', 'Raven', 'Maggot', 'Louse', 'Flea', 'Fly']],
    ['dancer', ['Rope', 'Gallows', 'Gibbet', 'Noose', 'Hemp', 'Scaffold', 'Lash']],
    ['rattler', ['Chain', 'Shackle', 'Fetter', 'Bone', 'Dice', 'Bar', 'Key', 'Manacle']],
    ['dragger', ['Chain', 'Stone', 'Shackle', 'Fetter', 'Corpse', 'Iron']],
    ['eater', ['Rat', 'Crust', 'Gruel', 'Straw', 'Louse', 'Worm', 'Tallow', 'Candle', 'Crow', 'Slop']],
    ['picker', ['Lock', 'Purse', 'Louse', 'Rag', 'Bone', 'Flea']],
    ['thief', ['Key', 'Candle', 'Crust', 'Shroud', 'Bone', 'Grave', 'Purse', 'Coin', 'Tithe', 'Corpse', 'Tallow']],
    ['catcher', ['Rat', 'Louse', 'Flea', 'Crow', 'Fly']],
    ['kisser', ['Gallows', 'Rope', 'Iron', 'Grave', 'Lash', 'Brand', 'Stone', 'Rack', 'Block']],
    ['warmer', ['Straw', 'Stone', 'Rack', 'Ditch', 'Gutter']],
    ['dodger', ['Rope', 'Gallows', 'Noose', 'Gibbet', 'Lash', 'Debt', 'Tithe', 'Brand']],
    ['cheater', ['Gallows', 'Rope', 'Grave', 'Dice', 'Gibbet', 'Noose']],
    ['robber', ['Grave', 'Corpse', 'Tomb', 'Coffin', 'Shroud']],
    ['counter', ['Penny', 'Louse', 'Stone', 'Straw', 'Flea', 'Coin', 'Bar']],
    ['sleeper', ['Straw', 'Stone', 'Ditch', 'Gutter', 'Midden', 'Mud']],
    ['Born', ['Gallows', 'Gibbet', 'Cell', 'Ditch', 'Gutter', 'Midden', 'Straw', 'Chain', 'Grave', 'Mire', 'Rope', 'Ash'], 1],
    ['Bred', ['Rat', 'Gutter', 'Ditch', 'Midden', 'Louse', 'Cell', 'Straw', 'Mire'], 1],
    ['Fed', ['Gruel', 'Crust', 'Rat', 'Straw', 'Slop', 'Crow', 'Worm', 'Tallow'], 1],
    ['Bound', ['Chain', 'Iron', 'Rope', 'Oath', 'Grave', 'Gallows', 'Shackle', 'Fetter', 'Debt', 'Gibbet'], 1],
    ['Marked', ['Lash', 'Brand', 'Rope', 'Chain', 'Iron', 'Rack', 'Shackle', 'Noose'], 1],
    ['Sworn', ['Blood', 'Grave', 'Coin', 'Ale', 'Bone'], 1],
    ['Shy', ['Rope', 'Gallows', 'Lash', 'Rack', 'Noose', 'Brand', 'Bell'], 1],
    ['Wise', ['Rope', 'Lash', 'Rack', 'Lock', 'Rat', 'Dice', 'Gallows', 'Chain', 'Gutter'], 1],
    ['Taught', ['Rack', 'Lash', 'Rope', 'Brand', 'Gutter', 'Rat'], 1],
    ['Bitten', ['Rat', 'Louse', 'Flea', 'Chain', 'Iron', 'Lash', 'Shackle'], 1],
    ['Kissed', ['Lash', 'Brand', 'Rope', 'Iron', 'Rack', 'Noose', 'Grave'], 1],
    ['Wed', ['Iron', 'Chain', 'Gallows', 'Grave', 'Rope', 'Shackle'], 1],
    ['Sick', ['Gruel', 'Cell', 'Straw', 'Chain', 'Damp', 'Slop'], 1],
    ['Blind', ['Soot', 'Cinder', 'Cell', 'Candle', 'Ash'], 1],
    ['Cursed', ['Grave', 'Oath', 'Dice', 'Coin', 'Bell', 'Blood', 'Bone'], 1]];
  D.NAME_PARTS = { trade: TRADE, tradeAr: TRADE_AR, placeA: PL_A, placeB: PL_B, atte: ATTE, nisba: NISBA, ken: KEN };
  /* How long a prisoner's name may be: what the line beside the portrait holds without cutting it. Measured, not counted: each
     letter's width in the game's own text face, in thousandths of the letter's height (an m is three times an l). The same sum on
     every machine and in the tests, so a seed gives the same name everywhere. */
  var CW = { A: 603, B: 611, C: 621, D: 699, E: 593, F: 521, G: 661, H: 751, I: 363, J: 329, K: 641, L: 517, M: 844, N: 723, O: 684, P: 562, Q: 689, R: 625, S: 534, T: 556, U: 670, V: 616, W: 946, X: 667, Y: 564, Z: 573,
    a: 474, b: 510, c: 427, d: 537, e: 454, f: 335, g: 505, h: 538, i: 287, j: 260, k: 506, l: 253, m: 835, n: 554, o: 506, p: 532, q: 516, r: 396, s: 405, t: 331, u: 543, v: 455, w: 720, x: 484, y: 454, z: 459, ' ': 187, '-': 368, '\u2019': 194 };
  D.nameWidth = function (nm) { var w = 0, i; for (i = 0; i < nm.length; i++) w += CW[nm.charAt(i)] || 520; return w * 13 / 1000; };   /* in the screen's own measure, at the size the name is shown */
  D.NAME_ROOM = 170; D.NAME_MAX = 31;   /* the room on that line beside "LEVEL 30"; and no name is longer than this many letters whatever their width */

  function pk(s, a) { return a[Math.min(a.length - 1, Math.floor(s() * a.length))]; }
  function join(a, b) { var la = a.charAt(a.length - 1).toLowerCase(), fb = b.charAt(0).toLowerCase(); return la === fb || /^[aeiou]/i.test(b) ? a + '-' + b.charAt(0).toUpperCase() + b.slice(1) : a + b.toLowerCase(); }   /* Rot + tooth is Rot-Tooth and Rat + eater is Rat-Eater: never Rottooth, never Rateater */
  function place(s) { var a = pk(s, PL_A), b = pk(s, PL_B), guard = 0; while ((a.charAt(a.length - 1).toLowerCase() === b.charAt(0) || a.toLowerCase() === b) && guard++ < 8) b = pk(s, PL_B); return a + b; }
  function kenning(s) { var k = pk(s, KEN), f = pk(s, k[1]); return k[2] ? f + '-' + k[0] : join(f, k[0]); }
  function epithet(s, well, fem, o) { var c = o && o.crime && D.crimeClassOf ? D.crimeClassOf(o.crime) : null, e;
    if (c && EP_CRIME[c] && s() < 0.3) e = pk(s, EP_CRIME[c]); else if (well === 'arabic' && s() < 0.3) e = pk(s, fem ? EP_AR_F : EP_AR); else e = pk(s, EP);
    return fem && SWAP[e] ? SWAP[e] : e; }
  function kin(s, well, fem) { var W = N[well] || N.british, f = pk(s, W.m);
    if (well === 'arabic') return (fem ? 'bint ' : 'ibn ') + f;
    if (well === 'british' && s() < 0.6) return 'Fitz' + f;
    return !fem && f.length <= 9 && !/s$/.test(f) ? f + 'son' : f + '\u2019s ' + (fem ? 'Daughter' : 'Son'); }   /* Leofricson; a woman is Leofric's Daughter */
  function nisba(s, fem) { var n = pk(s, NISBA); return fem ? n + 'yya' : n; }   /* al-Qasri; of a woman, al-Qasriyya */
  function locative(s, well, fem) { return well === 'arabic' ? nisba(s, fem) : well === 'british' && s() < 0.3 ? 'atte ' + pk(s, ATTE) : 'of ' + place(s); }
  function trade(s, well, bare, fem) { return well === 'arabic' ? (fem ? 'bint ' : s() < 0.5 ? 'ibn ' : '') + pk(s, TRADE_AR) :   /* the smith, or the smith's son; a woman is the smith's daughter */ (bare || s() < 0.5 ? '' : 'the ') + pk(s, TRADE); }
  /* what follows the given name. One part, or a name of kin, place or trade and then a byname. */
  function rest(s, well, fem, o) { var r = s(), a, b;
    if (r < 0.20) return epithet(s, well, fem, o);
    if (r < 0.27) return well === 'arabic' ? kin(s, well, fem) + ' ' + nisba(s, fem) : locative(s, well, fem);
    if (r < 0.33) return kin(s, well, fem);
    if (r < 0.42) return kenning(s);
    if (r < 0.45) return trade(s, well, false, fem);
    r = s(); a = well === 'arabic' ? kin(s, well, fem) : r < 0.5 ? kin(s, well, fem) : r < 0.8 ? trade(s, well, true) : place(s);
    r = s(); b = well === 'arabic' ? (r < 0.35 ? nisba(s, fem) : r < 0.5 ? pk(s, TRADE_AR).replace(/^al-/, fem ? 'bint al-' : 'ibn al-').replace(/^(ibn|bint) /, '') : epithet(s, well, fem, o)) : r < 0.6 ? epithet(s, well, fem, o) : kenning(s);
    return a + ' ' + b; }
  D.crimeClassOf = function (leaf) { var i, j, k, C = D.CRIMES || []; for (i = 0; i < C.length; i++) for (j = 0; j < C[i].groups.length; j++) for (k = 0; k < C[i].groups[j].subs.length; k++) if (C[i].groups[j].subs[k].id === leaf) return C[i].id; return null; };
  /* the whole name, from a given name and a stream of its own */
  D.nameFrom = function (given, s, o) { var w = D.nameWell(given), i, nm; for (i = 0; i < 14; i++) { nm = given + ' ' + rest(s, w[0], !!w[1], o); if (nm.length <= D.NAME_MAX && D.nameWidth(nm) <= D.NAME_ROOM && !(o && o.not && o.not[nm])) return nm; } nm = given + ' ' + pk(s, ['the Late', 'the Guilty', 'the Unshriven', 'Gallowsbait', 'Ratbane']); return nm; };
  /* the hero's random name. Three draws from the stream it is given, as ever (so nothing rolled after it moves); everything else
     comes from a stream of the name's own. o.crime: the crime on the warrant, which may colour the byname. Names already in the
     Hall of Records are not given again. */
  D.randName = function (rng, gender, o) { var nm = D.personName(function () { return rng(); }, gender), third = rng(), s = COY.RNG(COY.hashStr('name|' + nm + '|' + third)), not = {}, oo = { crime: o && o.crime, not: not };
    try { (COY.store.get('coy_records') || []).forEach(function (r) { if (r && r.name) not[r.name] = 1; }); } catch (e) { /* no tally to consult */ }
    return D.nameFrom(nm, s, oo); };

  /* ------------------------------------------------------------------ creatures that are more than their kind */
  /* a kenning for a thing with teeth: any FRONT with any REAR (Diablo's way), from two long lists chosen so that any pair reads */
  var CF = ['Ash', 'Blood', 'Bone', 'Carrion', 'Dread', 'Gallows', 'Gloom', 'Grave', 'Hollow', 'Iron', 'Mire', 'Night', 'Pale', 'Rot', 'Ruin', 'Sorrow', 'Thorn', 'Wrath', 'Vile', 'Black', 'Candle', 'Bile', 'Blight', 'Bitter', 'Bleak', 'Brine', 'Char', 'Cinder', 'Clot', 'Cold', 'Crow', 'Dusk', 'Dust', 'Ember', 'Fen', 'Filth', 'Flint', 'Frost', 'Gall', 'Gore', 'Grey', 'Grim', 'Grit', 'Hag', 'Hate', 'Hex', 'Hunger', 'Husk', 'Ichor', 'Lash', 'Lead', 'Leech', 'Marrow', 'Maggot', 'Midden', 'Mildew', 'Mould', 'Moon', 'Moss', 'Murk', 'Nail', 'Nettle', 'Pitch', 'Plague', 'Pox', 'Rag', 'Rat', 'Raven', 'Red', 'Rime', 'Rope', 'Rust', 'Salt', 'Scab', 'Scar', 'Shade', 'Shroud', 'Sin', 'Slag', 'Smoke', 'Soot', 'Sour', 'Spite', 'Stone', 'Sump', 'Tallow', 'Tar', 'Tomb', 'Venom', 'Wax', 'Widow', 'Wight', 'Winter', 'Wither', 'Woe', 'Worm', 'Wound', 'Fever', 'Famine', 'Gibbet', 'Cellar', 'Oubliette', 'Vesper', 'Tithe', 'Drowned', 'Barrow', 'Blister', 'Bog', 'Bruise', 'Chain', 'Chalk', 'Crypt', 'Dirge', 'Ditch', 'Dregs', 'Fester', 'Fetter', 'Gangrene', 'Gnarl', 'Gutter', 'Harrow', 'Knell', 'Loam', 'Mange', 'Mourn', 'Offal', 'Pall', 'Quag', 'Rack', 'Rancour', 'Reek', 'Sallow', 'Scourge', 'Sewer', 'Shackle', 'Silt', 'Sinew', 'Slaughter', 'Sludge', 'Stench', 'Thirst', 'Ulcer', 'Vermin', 'Vigil', 'Welt', 'Wrack'],
    CR = ['maw', 'claw', 'fang', 'eye', 'hand', 'heart', 'tongue', 'gut', 'skull', 'weeper', 'flayer', 'render', 'biter', 'stalker', 'warden', 'keeper', 'lash', 'back', 'belly', 'bone', 'brow', 'breath', 'crown', 'face', 'finger', 'fist', 'foot', 'gullet', 'heel', 'jaw', 'knuckle', 'limb', 'lip', 'mouth', 'nail', 'neck', 'rib', 'shank', 'shin', 'spine', 'throat', 'thumb', 'tooth', 'breaker', 'bringer', 'carver', 'chewer', 'creeper', 'crawler', 'drinker', 'eater', 'feaster', 'gnawer', 'grinder', 'hunter', 'lurker', 'mauler', 'picker', 'reaver', 'ripper', 'shrieker', 'singer', 'skinner', 'snatcher', 'spitter', 'strangler', 'taker', 'twister', 'walker', 'watcher', 'wringer', 'shadow', 'grin', 'wail', 'howl', 'hunger', 'bite', 'brood', 'coil', 'cough', 'curse', 'gasp', 'gaze', 'grasp', 'grip', 'groan', 'hook', 'hush', 'knot', 'leer', 'moan', 'mourner', 'rattle', 'scream', 'scratch', 'sob', 'song', 'sore', 'stain', 'stare', 'sting', 'stitch', 'tread', 'wake', 'bane', 'reek'],
    CR_BEAST = ['tail', 'mane', 'pelt', 'tusk', 'horn', 'talon', 'scale', 'hide', 'snout', 'paw'], CR_WING = ['wing', 'pinion'],
    /* the soft words, for women only: silk over the knife. Either half of a kenning may be one of these, or both. */
    CF_SOFT = ['Silk', 'Velvet', 'Wine', 'Honey', 'Musk', 'Lace', 'Satin', 'Sweet', 'Rouge', 'Pearl', 'Rose', 'Sigh', 'Garter', 'Ribbon', 'Perfume', 'Candle'], CR_SOFT = ['kiss', 'whisper', 'bride', 'widow', 'maiden', 'mistress', 'lover', 'caress', 'cradle', 'mother', 'daughter', 'sister', 'sigh', 'embrace'];
  /* what goes before a rare one's name */
  var HON = { any: ['Old', 'Black', 'Red', 'Blind', 'Mad', 'Grey', 'Pale', 'Lean', 'Long', 'Lame', 'Hungry', 'Cold', 'Silent', 'Patient', 'Deaf', 'Crooked', 'Gentle', 'Laughing', 'Weeping', 'Sweet', 'Little', 'Great', 'Scabbed', 'Bald', 'Sour', 'Merry', 'Holy', 'Poor', 'Honest', 'Dirty', 'Fat', 'Young', 'One-Eyed', 'Twice-Dead', 'Barefoot', 'Ragged'],
    m: ['Brother', 'Father', 'Gaffer', 'Master', 'Uncle', 'Goodman', 'Friar', 'Cousin', 'Sergeant', 'Deacon'], f: ['Sister', 'Mother', 'Gammer', 'Mistress', 'Dame', 'Goodwife', 'Aunt', 'Widow', 'Cousin', 'Abbess'], beast: ['Mother', 'Father', 'Grandmother', 'Grandfather', 'King', 'Queen', 'Saint', 'Lord', 'Lady', 'Bishop'] };
  /* what a rare one is called for what it does: a title that is true */
  var MOD_EP = {
    hasted: ['Quick', 'Fleet', 'Sudden', 'Restless', 'Hare-Footed', 'Swift', 'Unresting', 'Wind-Shod'], hulking: ['Great', 'Vast', 'Ox-Backed', 'Mountainous', 'Twice-Sized', 'Heavy', 'Broad', 'Towering'],
    savage: ['Savage', 'Red-Handed', 'Merciless', 'Wrathful', 'Butchering', 'Rabid', 'Cruel', 'Flaying'], ironhide: ['Iron-Skinned', 'Plated', 'Unpierced', 'Anvil-Backed', 'Hard-Shelled', 'Thick-Hided', 'Riveted', 'Unbruised'],
    venomous: ['Venomous', 'Adder-Toothed', 'Poison-Spitting', 'Bitter-Fanged', 'Green-Blooded', 'Festering', 'Blighting', 'Viper-Tongued'], burning: ['Burning', 'Ember-Eyed', 'Cinder-Clawed', 'Scorching', 'Smouldering', 'Kiln-Hearted', 'Ash-Breathing', 'Pyre-Born'],
    chilling: ['Chilling', 'Rime-Clad', 'Frost-Fingered', 'Winter-Blooded', 'Cold-Handed', 'Numbing', 'Hoar-Skinned', 'Ice-Veined'], vampiric: ['Blood-Drinking', 'Thirsting', 'Leech-Mouthed', 'Red-Lipped', 'Vein-Opening', 'Unsated', 'Bloodfed', 'Marrow-Supping'],
    thorned: ['Thorned', 'Bramble-Backed', 'Barbed', 'Briar-Skinned', 'Quill-Coated', 'Nettled', 'Spined', 'Hook-Hided'], warded: ['Warded', 'Sigil-Bound', 'Charm-Wrapped', 'Spell-Sheathed', 'Hexed-About', 'Circle-Kept', 'Rune-Girt', 'Veiled'],
    mending: ['Mending', 'Self-Knitting', 'Unwounded', 'Flesh-Closing', 'Ever-Healing', 'Scarless', 'Regrowing', 'Stitchless'], volatile: ['Volatile', 'Bursting', 'Swollen', 'Gas-Bellied', 'Short-Fused', 'Bloat-Ripe', 'Fuming', 'Overripe'],
    shrieking: ['Shrieking', 'Bell-Throated', 'Howling', 'Wailing', 'Alarm-Tongued', 'Keening', 'Loud-Mouthed', 'Screeching'] };
  /* a lord of its kind: "Name, Title of the Place". One word each, as before; many more of them, and a woman is not called Hangman. */
  var TITLE = { any: ['Keeper', 'Tyrant', 'Butcher', 'Saint', 'Confessor', 'Seneschal', 'Devourer', 'Whisperer', 'Lash', 'Warden', 'Reeve', 'Beadle', 'Bailiff', 'Sexton', 'Verger', 'Provost', 'Steward', 'Chamberlain', 'Cupbearer', 'Falconer', 'Flayer', 'Gaoler', 'Ransomer', 'Shepherd', 'Mourner', 'Paramour', 'Consort', 'Regent', 'Pretender', 'Usurper', 'Heir', 'Bastard', 'Leper', 'Penitent', 'Flagellant', 'Martyr', 'Oracle', 'Augur', 'Poisoner', 'Embalmer', 'Gravedigger', 'Ratcatcher', 'Lamplighter', 'Bellringer', 'Harrower', 'Reaper', 'Gleaner', 'Glutton', 'Miser', 'Almoner'],
    m: ['Hangman', 'Headsman', 'Huntsman', 'Ferryman', 'Abbot', 'Prior', 'Widower', 'Bridegroom'], f: ['Widow', 'Bride', 'Mother', 'Mistress', 'Siren', 'Abbess', 'Anchoress', 'Chatelaine', 'Matron', 'Midwife', 'Dowager', 'Courtesan', 'Sibyl'] };
  D.FOE_NAMES = { front: CF, rear: CR, rearBeast: CR_BEAST, rearWing: CR_WING, frontSoft: CF_SOFT, rearSoft: CR_SOFT, hon: HON, modEp: MOD_EP, title: TITLE };

  /* is it a person (a name from the wells) or a thing (a kenning)? */
  D.foeIsFolk = function (def) { var t = String(def && def.tags || ''); return !!def && def.rig === 'human' && /human|guard|elf|dwarf|gnome|roman|vendor|lodgekin/.test(t) && !/undead|construct|phantom|beast|demon|ooze|plant/.test(t); };
  function foeKen(s, def, folk, fem) { var rears = CR, fronts = CF, a, b, guard = 0; if (folk && fem) { if (s() < 0.3) fronts = CF_SOFT; if (s() < 0.3) rears = CR_SOFT; } if (!folk && def && (def.rig === 'quad' || /beast|dragon/.test(String(def.tags || '')))) rears = CR.concat(CR_BEAST); if (def && def.rig === 'fly') rears = CR.concat(CR_WING, CR_WING);
    do { a = pk(s, fronts); b = pk(s, rears); } while (a.toLowerCase() === b && guard++ < 6); return join(a, b); }
  /* D.foeName(def, rank, mods, kind, s, o): def the creature's kind; rank magic | rare | unique; mods its modifiers; kind the words for
     what it is ("legionary", "Charred skeleton"); s a stream of its own; o.place where a unique rules; o.not names already used. */
  D.foeName = function (def, rank, mods, kind, s, o) { o = o || {}; var folk = D.foeIsFolk(def), fem = !!(def && def.P && def.P.fem), i, nm = '', X, r, ep, hon, M = D.ELITE_MODS || {};
    for (i = 0; i < 10; i++) {
      var given = folk ? pk(s, N[pk(s, ['british', 'olde', 'arabic'])][fem ? 'f' : 'm']) : null, ken = foeKen(s, def, folk, fem);
      if (rank === 'unique') { var first = folk ? given : pk(s, N[pk(s, ['british', 'olde', 'arabic'])][s() < 0.5 ? 'f' : 'm']), wf = folk ? fem : !!D.nameWell(first)[1]; nm = first + ', ' + pk(s, TITLE.any.concat(wf ? TITLE.f : TITLE.m, wf ? TITLE.f : TITLE.m)) + ' of the ' + (o.place || 'Deep'); }
      else if (rank === 'magic') { r = s(); X = !folk ? ken : r < 0.62 && i < 6 ? given + ' ' + ken : r < 0.95 ? pk(s, s() < 0.6 ? HON.any : fem ? HON.f : HON.m) + ' ' + given : given; nm = X + ' the ' + (M[mods[0]] ? M[mods[0]].n : 'Strange') + ' ' + kind; }
      else { r = s(); ep = pk(s, MOD_EP[pk(s, mods)] || ['Strange']); hon = pk(s, s() < 0.55 ? HON.any : folk ? (fem ? HON.f : HON.m) : HON.beast);
        if (r < 0.4) nm = (folk ? (s() < 0.35 && i < 6 ? given + ' ' + ken : given) : ken) + ' the ' + ep + ' ' + kind;
        else if (r < 0.7) nm = hon + ' ' + (folk ? given : ken) + ' the ' + kind;
        else nm = folk ? given + ' ' + ken + ' the ' + kind : hon + ' ' + ken + ' the ' + ep + ' ' + kind; }
      if (nm.length <= (D.FOE_NAME_MAX || 46) + (i > 7 ? 30 : 0) && !(o.not && o.not[nm])) break; }
    return nm; };
  D.FOE_NAME_MAX = 46;

  /* the named ones among the unique creatures once had a list of their own (src/elites.js); it is kept filled from the wells */
  var F = D.ELITE_NAMES && D.ELITE_NAMES.first;
  if (F) { F.length = 0; ['british', 'olde', 'arabic'].forEach(function (k) { N[k].m.concat(N[k].f).forEach(function (n, i) { if (i % 2 === 0) F.push(n); }); }); }

  /* v0.42: a creature with a name of its own is not "the Godric". Whatever the game writes, "The Gaol Master Godric" is put right here. */
  g.properNames = g.properNames || {};
  g.proper = function (name) { if (name) g.properNames[name] = 1; return name; };
  /* v0.50: the named among the uncommon and rare come and go by the hundred. The newest four hundred are remembered as proper names. */
  var ring = [];
  g.properFoe = function (name) { if (!name || g.properNames[name]) return name; g.properNames[name] = 1; ring.push(name); if (ring.length > 400) delete g.properNames[ring.shift()]; return name; };
  var log0 = g.log; g.log = function (t) { if (typeof t === 'string' && t.indexOf('he ') >= 0) { for (var k in g.properNames) { if (t.indexOf(k) < 0) continue; t = t.split('The ' + k).join(k).split('the ' + k).join(k); } arguments[0] = t; } return log0.apply(g, arguments); };
  var die0 = g.die; if (die0) g.die = function (cause) { if (typeof cause === 'string') { for (var k in g.properNames) { if (cause.indexOf(k) < 0) continue; cause = cause.split('an ' + k).join(k).split('a ' + k).join(k).split('the ' + k).join(k); } arguments[0] = cause; } return die0.apply(g, arguments); };
  /* those already on a floor when it is come back to, or when a sentence is taken up again, are known by name as before */
  function known() { try { (g.foes || []).forEach(function (e) { if (e && e.elite && e.elite.named && e.n) g.properFoe(e.n); }); } catch (x) { /* nothing to name */ } }
  var ef0 = g.enterFloor; if (ef0) g.enterFloor = function () { var r = ef0.apply(g, arguments); known(); return r; };
  (COY.saveHooks = COY.saveHooks || {}).names = { get: function () { return 1; }, set: function () { known(); } };
})(this);
