/**
 * LæseLeg Reading Engine (0. klasse -> 3. klasse+)
 * Silent-first Danish reading decoding:
 *   L1: Short phonetic 2-3 letter words -> pick matching picture
 *   L2: 4-5 letter words with same-initial-letter distractors ("drille-brikker")
 *   L3: Compound & longer words with syllable breakdown hint
 *   L4: Reverse reading (Picture -> read 6 written Danish words with look-alike traps)
 *   L5: Short visual sentences (colors & counts: "To gule bananer", "En blå bil")
 *   L6+: Reading comprehension riddles ("Jeg siger vov og logrer")
 */
(function (globalScope) {
  "use strict";

  const LEVEL_INFO = [
    { level: 1, title: "Niveau 1", grade: "0. klasse", desc: "Korte lydrette ord (2–3 bogstaver)" },
    { level: 2, title: "Niveau 2", grade: "0.–1. kl.", desc: "4–5 bogstaver med drille-brikker" },
    { level: 3, title: "Niveau 3", grade: "1. klasse", desc: "Længere & sammensatte ord" },
    { level: 4, title: "Niveau 4", grade: "1.–2. kl.", desc: "Se billedet og læs 6 ord" },
    { level: 5, title: "Niveau 5", grade: "2. klasse", desc: "Korte sætninger med farver & antal" },
    { level: 6, title: "Niveau 6+", grade: "2.–3. kl.", desc: "Sjove læse-gåder (læseforståelse)" }
  ];

  // Every emoji below has been carefully audited for unmistakable clarity for a 6-year-old
  const WORDS_T1 = [
    { w: "is", syl: ["is"], e: "🍦" },
    { w: "sol", syl: ["sol"], e: "☀️" },
    { w: "kat", syl: ["kat"], e: "🐱" },
    { w: "bil", syl: ["bil"], e: "🚗" },
    { w: "ko", syl: ["ko"], e: "🐄" },
    { w: "bi", syl: ["bi"], e: "🐝" },
    { w: "bog", syl: ["bog"], e: "📖" },
    { w: "bus", syl: ["bus"], e: "🚌" },
    { w: "hat", syl: ["hat"], e: "🎩" },
    { w: "hus", syl: ["hus"], e: "🏠" },
    { w: "kop", syl: ["kop"], e: "☕️" },
    { w: "mus", syl: ["mus"], e: "🐭" },
    { w: "æg", syl: ["æg"], e: "🥚" },
    { w: "øre", syl: ["ø", "re"], e: "👂" },
    { w: "øje", syl: ["ø", "je"], e: "👁️" },
    { w: "ræv", syl: ["ræv"], e: "🦊" },
    { w: "ulv", syl: ["ulv"], e: "🐺" },
    { w: "sok", syl: ["sok"], e: "🧦" },
    { w: "tog", syl: ["tog"], e: "🚂" },
    { w: "ur", syl: ["ur"], e: "🕒" },
    { w: "båd", syl: ["båd"], e: "⛵️" },
    { w: "mål", syl: ["mål"], e: "🥅" },
    { w: "ben", syl: ["ben"], e: "🦵" },
    { w: "tå", syl: ["tå"], e: "🦶" },
    { w: "lys", syl: ["lys"], e: "🕯️" },
    { w: "sko", syl: ["sko"], e: "👟" },
    { w: "sky", syl: ["sky"], e: "☁️" },
    { w: "sne", syl: ["sne"], e: "❄️" },
    { w: "and", syl: ["and"], e: "🦆" },
    { w: "frø", syl: ["frø"], e: "🐸" },
    { w: "haj", syl: ["haj"], e: "🦈" },
    { w: "bål", syl: ["bål"], e: "🔥" }
  ];

  const WORDS_T2 = [
    { w: "hund", syl: ["hund"], e: "🐶" },
    { w: "hest", syl: ["hest"], e: "🐴" },
    { w: "gris", syl: ["gris"], e: "🐷" },
    { w: "fisk", syl: ["fisk"], e: "🐟" },
    { w: "fugl", syl: ["fugl"], e: "🐦" },
    { w: "løve", syl: ["lø", "ve"], e: "🦁" },
    { w: "bjørn", syl: ["bjørn"], e: "🐻" },
    { w: "ugle", syl: ["ug", "le"], e: "🦉" },
    { w: "abe", syl: ["a", "be"], e: "🐵" },
    { w: "bold", syl: ["bold"], e: "⚽️" },
    { w: "gave", syl: ["ga", "ve"], e: "🎁" },
    { w: "gran", syl: ["gran"], e: "🌲" },
    { w: "kage", syl: ["ka", "ge"], e: "🎂" },
    { w: "krone", syl: ["kro", "ne"], e: "👑" },
    { w: "konge", syl: ["kon", "ge"], e: "🤴" },
    { w: "lampe", syl: ["lam", "pe"], e: "💡" },
    { w: "måne", syl: ["må", "ne"], e: "🌙" },
    { w: "nøgle", syl: ["nøg", "le"], e: "🔑" },
    { w: "nisse", syl: ["nis", "se"], e: "🎅" },
    { w: "pære", syl: ["pæ", "re"], e: "🍐" },
    { w: "pizza", syl: ["piz", "za"], e: "🍕" },
    { w: "seng", syl: ["seng"], e: "🛏️" },
    { w: "stol", syl: ["stol"], e: "🪑" },
    { w: "stige", syl: ["sti", "ge"], e: "🪜" },
    { w: "æble", syl: ["æb", "le"], e: "🍎" },
    { w: "banan", syl: ["ba", "nan"], e: "🍌" },
    { w: "flag", syl: ["flag"], e: "🇩🇰" },
    { w: "hjul", syl: ["hjul"], e: "🛞" },
    { w: "cykel", syl: ["cy", "kel"], e: "🚲" },
    { w: "raket", syl: ["ra", "ket"], e: "🚀" },
    { w: "telt", syl: ["telt"], e: "⛺️" },
    { w: "skib", syl: ["skib"], e: "🚢" },
    { w: "slik", syl: ["slik"], e: "🍬" },
    { w: "brød", syl: ["brød"], e: "🍞" },
    { w: "ost", syl: ["ost"], e: "🧀" },
    { w: "ring", syl: ["ring"], e: "💍" }
  ];

  const WORDS_T3 = [
    { w: "fodbold", syl: ["fod", "bold"], e: "⚽️" },
    { w: "juletræ", syl: ["ju", "le", "træ"], e: "🎄" },
    { w: "basketball", syl: ["bas", "ket", "ball"], e: "🏀" },
    { w: "skoletaske", syl: ["sko", "le", "tas", "ke"], e: "🎒" },
    { w: "isbjørn", syl: ["is", "bjørn"], e: "🐻‍❄️" },
    { w: "brandbil", syl: ["brand", "bil"], e: "🚒" },
    { w: "solbriller", syl: ["sol", "bril", "ler"], e: "🕶️" },
    { w: "snemand", syl: ["sne", "mand"], e: "⛄️" },
    { w: "julemand", syl: ["ju", "le", "mand"], e: "🎅" },
    { w: "regnbue", syl: ["regn", "bu", "e"], e: "🌈" },
    { w: "sommerfugl", syl: ["som", "mer", "fugl"], e: "🦋" },
    { w: "skildpadde", syl: ["skild", "pad", "de"], e: "🐢" },
    { w: "krokodille", syl: ["kro", "ko", "dil", "le"], e: "🐊" },
    { w: "elefant", syl: ["e", "le", "fant"], e: "🐘" },
    { w: "giraf", syl: ["gi", "raf"], e: "🦒" },
    { w: "pingvin", syl: ["ping", "vin"], e: "🐧" },
    { w: "dinosaur", syl: ["di", "no", "saur"], e: "🦖" },
    { w: "traktor", syl: ["trak", "tor"], e: "🚜" },
    { w: "flyver", syl: ["fly", "ver"], e: "✈️" },
    { w: "helikopter", syl: ["he", "li", "kop", "ter"], e: "🚁" },
    { w: "gulerod", syl: ["gu", "le", "rod"], e: "🥕" },
    { w: "jordbær", syl: ["jord", "bær"], e: "🍓" },
    { w: "vandmelon", syl: ["vand", "me", "lon"], e: "🍉" },
    { w: "pandekage", syl: ["pan", "de", "ka", "ge"], e: "🥞" },
    { w: "popcorn", syl: ["pop", "corn"], e: "🍿" },
    { w: "guitar", syl: ["gui", "tar"], e: "🎸" },
    { w: "tromme", syl: ["trom", "me"], e: "🥁" },
    { w: "stjerne", syl: ["stjer", "ne"], e: "⭐️" },
    { w: "ballon", syl: ["bal", "lon"], e: "🎈" },
    { w: "blyant", syl: ["bly", "ant"], e: "✏️" }
  ];

  // Level 5: Unambiguous short reading sentences (each tile has distinct visual count/color/icon)
  const SENTENCE_TASKS = [
    {
      text: "En rød bil",
      sylText: "En · rød · bil",
      correct: { visual: "🚗", tint: "#FEE2E2", label: "rød bil" },
      wrongs: [
        { visual: "🚙", tint: "#DBEAFE", label: "blå bil" },
        { visual: "🚕", tint: "#FEF3C7", label: "gul bil" },
        { visual: "🚌", tint: "#FEE2E2", label: "bus" }
      ]
    },
    {
      text: "En blå bil",
      sylText: "En · blå · bil",
      correct: { visual: "🚙", tint: "#DBEAFE", label: "blå bil" },
      wrongs: [
        { visual: "🚗", tint: "#FEE2E2", label: "rød bil" },
        { visual: "🚕", tint: "#FEF3C7", label: "gul bil" },
        { visual: "🚲", tint: "#DBEAFE", label: "cykel" }
      ]
    },
    {
      text: "To gule bananer",
      sylText: "To · gu·le · ba·na·ner",
      correct: { visual: "🍌🍌", tint: "#FEF9C3", label: "to bananer" },
      wrongs: [
        { visual: "🍌", tint: "#FEF9C3", label: "en banan" },
        { visual: "🍌🍌🍌", tint: "#FEF9C3", label: "tre bananer" },
        { visual: "🍎🍎", tint: "#FEE2E2", label: "to æbler" }
      ]
    },
    {
      text: "Tre røde æbler",
      sylText: "Tre · rø·de · æb·ler",
      correct: { visual: "🍎🍎🍎", tint: "#FEE2E2", label: "tre røde æbler" },
      wrongs: [
        { visual: "🍎🍎", tint: "#FEE2E2", label: "to æbler" },
        { visual: "🍏🍏🍏", tint: "#DCFCE7", label: "tre grønne æbler" },
        { visual: "🍓🍓🍓", tint: "#FEE2E2", label: "tre jordbær" }
      ]
    },
    {
      text: "To grønne æbler",
      sylText: "To · grøn·ne · æb·ler",
      correct: { visual: "🍏🍏", tint: "#DCFCE7", label: "to grønne æbler" },
      wrongs: [
        { visual: "🍎🍎", tint: "#FEE2E2", label: "to røde æbler" },
        { visual: "🍏🍏🍏", tint: "#DCFCE7", label: "tre grønne æbler" },
        { visual: "🍐🍐", tint: "#DCFCE7", label: "to pærer" }
      ]
    },
    {
      text: "Tre små stjerner",
      sylText: "Tre · små · stjer·ner",
      correct: { visual: "⭐️⭐️⭐️", tint: "#FEF9C3", label: "tre stjerner" },
      wrongs: [
        { visual: "⭐️", tint: "#FEF9C3", label: "en stjerne" },
        { visual: "⭐️⭐️", tint: "#FEF9C3", label: "to stjerner" },
        { visual: "🌙🌙🌙", tint: "#E0E7FF", label: "tre måner" }
      ]
    },
    {
      text: "To røde hjerter",
      sylText: "To · rø·de · hjer·ter",
      correct: { visual: "❤️❤️", tint: "#FFE4E6", label: "to røde hjerter" },
      wrongs: [
        { visual: "💙💙", tint: "#DBEAFE", label: "to blå hjerter" },
        { visual: "❤️❤️❤️", tint: "#FFE4E6", label: "tre røde hjerter" },
        { visual: "💚💚", tint: "#DCFCE7", label: "to grønne hjerter" }
      ]
    },
    {
      text: "Et blåt hjerte",
      sylText: "Et · blåt · hjer·te",
      correct: { visual: "💙", tint: "#DBEAFE", label: "blåt hjerte" },
      wrongs: [
        { visual: "❤️", tint: "#FFE4E6", label: "rødt hjerte" },
        { visual: "💙💙", tint: "#DBEAFE", label: "to blå hjerter" },
        { visual: "💚", tint: "#DCFCE7", label: "grønt hjerte" }
      ]
    },
    {
      text: "En grøn frø",
      sylText: "En · grøn · frø",
      correct: { visual: "🐸", tint: "#DCFCE7", label: "en grøn frø" },
      wrongs: [
        { visual: "🐸🐸", tint: "#DCFCE7", label: "to frøer" },
        { visual: "🐊", tint: "#DCFCE7", label: "en krokodille" },
        { visual: "🐱", tint: "#FEF3C7", label: "en kat" }
      ]
    },
    {
      text: "To søde hunde",
      sylText: "To · sø·de · hun·de",
      correct: { visual: "🐶🐶", tint: "#FEF3C7", label: "to hunde" },
      wrongs: [
        { visual: "🐶", tint: "#FEF3C7", label: "en hund" },
        { visual: "🐱🐱", tint: "#FEF3C7", label: "to katte" },
        { visual: "🐶🐶🐶", tint: "#FEF3C7", label: "tre hunde" }
      ]
    },
    {
      text: "Tre store gaver",
      sylText: "Tre · sto·re · ga·ver",
      correct: { visual: "🎁🎁🎁", tint: "#FCE7F3", label: "tre gaver" },
      wrongs: [
        { visual: "🎁", tint: "#FCE7F3", label: "en gave" },
        { visual: "🎁🎁", tint: "#FCE7F3", label: "to gaver" },
        { visual: "🎈🎈🎈", tint: "#FEE2E2", label: "tre balloner" }
      ]
    },
    {
      text: "En gul sol",
      sylText: "En · gul · sol",
      correct: { visual: "☀️", tint: "#FEF9C3", label: "en gul sol" },
      wrongs: [
        { visual: "🌙", tint: "#E0E7FF", label: "en måne" },
        { visual: "☁️", tint: "#F1F5F9", label: "en sky" },
        { visual: "❄️", tint: "#E0F2FE", label: "sne" }
      ]
    },
    {
      text: "To kolde is",
      sylText: "To · kol·de · is",
      correct: { visual: "🍦🍦", tint: "#FCE7F3", label: "to is" },
      wrongs: [
        { visual: "🍦", tint: "#FCE7F3", label: "en is" },
        { visual: "🍦🍦🍦", tint: "#FCE7F3", label: "tre is" },
        { visual: "🎂🎂", tint: "#FEF3C7", label: "to kager" }
      ]
    },
    {
      text: "To runde fodbolde",
      sylText: "To · run·de · fod·bol·de",
      correct: { visual: "⚽️⚽️", tint: "#DCFCE7", label: "to fodbolde" },
      wrongs: [
        { visual: "⚽️", tint: "#DCFCE7", label: "en fodbold" },
        { visual: "🏀🏀", tint: "#FFEDD5", label: "to basketballs" },
        { visual: "⚽️⚽️⚽️", tint: "#DCFCE7", label: "tre fodbolde" }
      ]
    }
  ];

  // Level 6+: Reading comprehension riddles
  const RIDDLES = [
    { q: "Jeg siger vov og logrer med halen.", ans: "🐶", ansWord: "hund", wrongs: ["🐱", "🐄", "🐸"] },
    { q: "Jeg siger miav og elsker mælk.", ans: "🐱", ansWord: "kat", wrongs: ["🐶", "🐷", "🦆"] },
    { q: "Jeg lyser højt på himlen om dagen.", ans: "☀️", ansWord: "sol", wrongs: ["🌙", "☁️", "❄️"] },
    { q: "Jeg er kold og smelter i solen.", ans: "🍦", ansWord: "is", wrongs: ["🍕", "🍎", "🎂"] },
    { q: "Jeg deler gaver ud til jul.", ans: "🎅", ansWord: "julemand", wrongs: ["⛄️", "🤴", "🐻"] },
    { q: "Man sparker til mig på en græsbane.", ans: "⚽️", ansWord: "fodbold", wrongs: ["🏀", "🎈", "🎁"] },
    { q: "Jeg er rød og slukker ildebrand.", ans: "🚒", ansWord: "brandbil", wrongs: ["🚕", "🚌", "🚜"] },
    { q: "Jeg har en meget lang hals.", ans: "🦒", ansWord: "giraf", wrongs: ["🐘", "🦁", "🐧"] },
    { q: "Jeg bor i havet og har skarpe tænder.", ans: "🦈", ansWord: "haj", wrongs: ["🐸", "🐦", "🐱"] },
    { q: "Jeg flyver helt ud i rummet.", ans: "🚀", ansWord: "raket", wrongs: ["🚲", "⛵️", "🚂"] },
    { q: "Jeg har en lang snabel og store ører.", ans: "🐘", ansWord: "elefant", wrongs: ["🦒", "🐵", "🦊"] },
    { q: "Man sover i mig om natten.", ans: "🛏️", ansWord: "seng", wrongs: ["🪑", "🚗", "🎒"] },
    { q: "Jeg har to hjul og pedaler.", ans: "🚲", ansWord: "cykel", wrongs: ["🚗", "✈️", "⛵️"] },
    { q: "Jeg er gul, buet og man skræller mig.", ans: "🍌", ansWord: "banan", wrongs: ["🍎", "🍓", "🥕"] },
    { q: "Jeg har syv farver efter regnvejr.", ans: "🌈", ansWord: "regnbue", wrongs: ["☀️", "⛄️", "🔥"] },
    { q: "Man sætter mig på fødderne før man går ud.", ans: "👟", ansWord: "sko", wrongs: ["🎩", "🕶️", "🎒"] },
    { q: "Jeg er lavet af sne og har gulerodsnæse.", ans: "⛄️", ansWord: "snemand", wrongs: ["🎅", "🐻‍❄️", "🎄"] },
    { q: "Man tager mig på ryggen til skole.", ans: "🎒", ansWord: "skoletaske", wrongs: ["🛏️", "🚗", "🎸"] }
  ];

  const ALL_WORDS = [...WORDS_T1, ...WORDS_T2, ...WORDS_T3];

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickWordDistractors(target, pool, count, preferSameFirstLetter) {
    const usedEmoji = new Set([target.e]);
    const usedWord = new Set([target.w]);
    const chosen = [];

    const firstCh = target.w.charAt(0).toLowerCase();
    const sameStart = shuffle(pool.filter(x => x.w !== target.w && x.e !== target.e && x.w.charAt(0).toLowerCase() === firstCh));
    const others = shuffle(pool.filter(x => x.w !== target.w && x.e !== target.e && x.w.charAt(0).toLowerCase() !== firstCh));

    const ordered = preferSameFirstLetter
      ? [...sameStart.slice(0, 2), ...others, ...sameStart.slice(2)]
      : [...others, ...sameStart];

    for (const item of ordered) {
      if (chosen.length >= count) break;
      if (usedEmoji.has(item.e) || usedWord.has(item.w)) continue;
      usedEmoji.add(item.e);
      usedWord.add(item.w);
      chosen.push(item);
    }
    return chosen;
  }

  function makeTile(display, isCorrect, extra = {}) {
    return {
      id: `rd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      display,
      isCorrect,
      eliminated: false,
      ...extra
    };
  }

  function genLevel1() {
    const target = pick(WORDS_T1);
    const wrongs = pickWordDistractors(target, WORDS_T1, 3, false);
    const choices = shuffle([
      makeTile(target.e, true, { label: target.w }),
      ...wrongs.map(w => makeTile(w.e, false, { label: w.w }))
    ]);
    return {
      key: `l1:${target.w}`,
      level: 1,
      mode: "word-to-pic",
      word: target.w,
      syllables: target.syl,
      spokenHint: target.w,
      answerEmoji: target.e,
      choices
    };
  }

  function genLevel2() {
    const target = pick(WORDS_T2);
    const pool = [...WORDS_T1, ...WORDS_T2];
    // Intentionally include same-initial-letter traps ("drille-brikker")!
    const wrongs = pickWordDistractors(target, pool, 3, true);
    const choices = shuffle([
      makeTile(target.e, true, { label: target.w }),
      ...wrongs.map(w => makeTile(w.e, false, { label: w.w }))
    ]);
    return {
      key: `l2:${target.w}`,
      level: 2,
      mode: "word-to-pic",
      word: target.w,
      syllables: target.syl,
      spokenHint: target.w,
      answerEmoji: target.e,
      choices
    };
  }

  function genLevel3() {
    const target = pick(WORDS_T3);
    const pool = [...WORDS_T2, ...WORDS_T3];
    const wrongs = pickWordDistractors(target, pool, 5, true);
    const choices = shuffle([
      makeTile(target.e, true, { label: target.w }),
      ...wrongs.map(w => makeTile(w.e, false, { label: w.w }))
    ]);
    return {
      key: `l3:${target.w}`,
      level: 3,
      mode: "word-to-pic",
      word: target.w,
      syllables: target.syl,
      spokenHint: target.w,
      answerEmoji: target.e,
      choices
    };
  }

  function genLevel4() {
    // Reverse reading: Picture -> read 6 Danish written words (with same-first-letter look-alikes)
    const pool = [...WORDS_T1, ...WORDS_T2, ...WORDS_T3];
    const target = pick(pool);
    const wrongs = pickWordDistractors(target, pool, 5, true);
    const choices = shuffle([
      makeTile(target.w.toUpperCase(), true, { label: target.w }),
      ...wrongs.map(w => makeTile(w.w.toUpperCase(), false, { label: w.w }))
    ]);
    return {
      key: `l4:${target.w}`,
      level: 4,
      mode: "pic-to-word",
      emoji: target.e,
      word: target.w,
      syllables: target.syl,
      spokenHint: target.w,
      answerEmoji: target.e,
      choices
    };
  }

  function genLevel5() {
    const item = pick(SENTENCE_TASKS);
    const choices = shuffle([
      makeTile(item.correct.visual, true, { tint: item.correct.tint, label: item.correct.label }),
      ...item.wrongs.map(w => makeTile(w.visual, false, { tint: w.tint, label: w.label }))
    ]);
    return {
      key: `l5:${item.text}`,
      level: 5,
      mode: "sentence-to-pic",
      sentence: item.text,
      hintSentence: item.sylText,
      spokenHint: item.text,
      answerEmoji: item.correct.visual,
      choices
    };
  }

  function genLevel6Plus(level) {
    const r = pick(RIDDLES);
    const choices = shuffle([
      makeTile(r.ans, true, { label: r.ansWord }),
      ...r.wrongs.map(e => makeTile(e, false, { label: "" }))
    ]);
    return {
      key: `l6:${r.ansWord}`,
      level,
      mode: "riddle-to-pic",
      sentence: r.q,
      hintSentence: `Læs langsomt: "${r.q}"`,
      spokenHint: r.q,
      answerEmoji: r.ans,
      answerWord: r.ansWord,
      choices
    };
  }

  function generateTask(level, recentKeys) {
    const lvl = Math.max(1, level);
    const makeOne = () => {
      switch (lvl) {
        case 1: return genLevel1();
        case 2: return genLevel2();
        case 3: return genLevel3();
        case 4: return genLevel4();
        case 5: return genLevel5();
        default: return genLevel6Plus(lvl);
      }
    };

    let task = makeOne();
    if (recentKeys && recentKeys.size > 0) {
      for (let tries = 0; tries < 14; tries++) {
        if (!recentKeys.has(task.key)) break;
        task = makeOne();
      }
    }
    return task;
  }

  globalScope.LaeseLegEngine = {
    LEVEL_INFO,
    WORD_COUNT: ALL_WORDS.length,
    SENTENCE_COUNT: SENTENCE_TASKS.length,
    RIDDLE_COUNT: RIDDLES.length,
    generateTask
  };
})(typeof window !== "undefined" ? window : globalThis);
