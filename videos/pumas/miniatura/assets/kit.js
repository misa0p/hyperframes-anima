/* Cartoon kit for the Almeyda short: fans, the coach, trophies and backdrops.
 * Everything is drawn from fixed parameters (no randomness at render time),
 * so every frame is reproducible. */
(function () {
  "use strict";
  var uid = 0;
  var TEAMS = {
    chivas: {
      base: "#ffffff",
      stripe: "#d6001c",
      shorts: "#1c3f94",
      num: "#1c3f94",
      jacket: "#d6001c",
      trim: "#ffffff",
      crest: "assets/escudos/chivas.svg",
    },
    mty: {
      base: "#ffffff",
      stripe: "#13294b",
      shorts: "#13294b",
      num: "#13294b",
      jacket: "#13294b",
      trim: "#9fb7d9",
      crest: "assets/escudos/monterrey.svg",
    },
    cruzazul: {
      base: "#1650c4",
      stripe: "#2a63d8",
      shorts: "#0d2f7a",
      num: "#ffffff",
      numStroke: "#0d2f7a",
      jacket: "#1650c4",
      trim: "#ffffff",
      crest: "assets/escudos/cruzazul.svg",
    },
    toluca: {
      base: "#d0021b",
      stripe: "#e0182f",
      shorts: "#ffffff",
      num: "#ffffff",
      numStroke: "#7a0010",
      jacket: "#b10016",
      trim: "#ffffff",
      crest: "assets/escudos/toluca.svg",
    },
    pumas: {
      base: "#0b2a5b",
      stripe: "#123a78",
      shorts: "#0b2a5b",
      num: "#d4af37",
      numStroke: "#06173a",
      jacket: "#0b2a5b",
      trim: "#d4af37",
      crest: "assets/escudos/pumas.svg",
    },
    america: {
      base: "#ffd23f",
      stripe: "#ffdc5e",
      shorts: "#0b2a5b",
      num: "#0b2a5b",
      numStroke: "#ffffff",
      jacket: "#ffd23f",
      trim: "#0b2a5b",
      crest: "assets/escudos/america.svg",
    },
    realmadrid: {
      base: "#ffffff",
      stripe: "#f1f1f1",
      shorts: "#ffffff",
      num: "#c9a227",
      numStroke: "#1b2a5b",
      jacket: "#ffffff",
      trim: "#c9a227",
      crest: "assets/escudos/realmadrid.svg",
    },
    neutral: {
      base: "#ffffff",
      stripe: "#444444",
      shorts: "#222222",
      num: "#222222",
      jacket: "#26262b",
      trim: "#8a8a92",
      crest: "",
    },
  };
  var SKINS = ["#f2c7a5", "#d9a17a", "#b9794f", "#8d5a3b"];
  var HAIRS = ["#2b1b12", "#3d2614", "#151515", "#6b3e1f"];

  function eyes(mood) {
    if (mood === "happy" || mood === "cheer")
      return '<path d="M70 104 q10 -12 20 0" stroke="#1d1d1d" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M110 104 q10 -12 20 0" stroke="#1d1d1d" stroke-width="6" fill="none" stroke-linecap="round"/>';
    if (mood === "worried" || mood === "shock")
      return '<circle cx="80" cy="102" r="13" fill="#fff" stroke="#1d1d1d" stroke-width="3"/><circle cx="120" cy="102" r="13" fill="#fff" stroke="#1d1d1d" stroke-width="3"/><circle cx="82" cy="104" r="5" fill="#1d1d1d"/><circle cx="118" cy="104" r="5" fill="#1d1d1d"/>';
    if (mood === "sad")
      return '<circle cx="80" cy="104" r="6" fill="#1d1d1d"/><circle cx="120" cy="104" r="6" fill="#1d1d1d"/><path d="M68 90 l20 6 M132 90 l-20 6" stroke="#1d1d1d" stroke-width="4" stroke-linecap="round"/>';
    if (mood === "smug")
      return '<path d="M70 102 h20" stroke="#1d1d1d" stroke-width="6" stroke-linecap="round"/><path d="M110 102 h20" stroke="#1d1d1d" stroke-width="6" stroke-linecap="round"/>';
    return '<circle cx="80" cy="104" r="7" fill="#1d1d1d"/><circle cx="120" cy="104" r="7" fill="#1d1d1d"/>';
  }
  function mouth(mood) {
    if (mood === "happy")
      return '<path d="M84 124 q16 20 32 0 z" fill="#8a1c1c"/><path d="M92 132 q8 6 16 0" fill="#e86a6a"/>';
    if (mood === "cheer")
      return '<ellipse cx="100" cy="132" rx="15" ry="16" fill="#8a1c1c"/><ellipse cx="100" cy="140" rx="9" ry="6" fill="#e86a6a"/>';
    if (mood === "worried")
      return '<path d="M86 134 q7 -6 14 0 q7 6 14 0" stroke="#1d1d1d" stroke-width="4" fill="none" stroke-linecap="round"/>';
    if (mood === "shock") return '<ellipse cx="100" cy="134" rx="8" ry="10" fill="#8a1c1c"/>';
    if (mood === "sad")
      return '<path d="M86 138 q14 -14 28 0" stroke="#1d1d1d" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if (mood === "smug")
      return '<path d="M88 130 q14 8 26 -4" stroke="#1d1d1d" stroke-width="5" fill="none" stroke-linecap="round"/>';
    return '<path d="M88 128 q12 10 24 0" stroke="#1d1d1d" stroke-width="5" fill="none" stroke-linecap="round"/>';
  }
  function hair(style, color) {
    if (style === "long")
      return {
        back:
          '<path d="M40 100 q0 -70 60 -70 q60 0 60 70 v70 q-12 10 -24 0 v-60 h-72 v60 q-12 10 -24 0 z" fill="' +
          color +
          '"/>',
        front:
          '<path d="M42 96 q4 -62 58 -62 q54 0 58 62 q-20 -26 -58 -26 q-38 0 -58 26 z" fill="' +
          color +
          '"/>',
      };
    if (style === "bun")
      return {
        back: '<circle cx="100" cy="34" r="22" fill="' + color + '"/>',
        front:
          '<path d="M40 100 q2 -64 60 -64 q58 0 60 64 q-14 -30 -40 -34 q-6 14 -24 16 q-22 2 -56 18 z" fill="' +
          color +
          '"/>',
      };
    return {
      back: "",
      front:
        '<path d="M40 98 q0 -66 60 -66 q60 0 60 66 q-8 -14 -18 -20 l-6 12 l-8 -16 l-8 14 l-8 -16 l-8 14 l-8 -14 l-8 14 l-8 -14 q-18 8 -28 26 z" fill="' +
        color +
        '"/>',
    };
  }

  // A fan in the club's striped shirt. opts: team, num, mood, arms ("down"|"up"|"cross"), skin, hair, style, sweat
  function fan(opts) {
    var t = TEAMS[opts.team || "chivas"];
    var id = "k" + uid++;
    var skin = SKINS[opts.skin || 0];
    var hc = HAIRS[opts.hair || 0];
    var h = hair(opts.style, hc);
    var arms = opts.arms || "down";
    var armL, armR;
    if (arms === "up") {
      armL =
        '<g transform="rotate(150 64 184)"><rect x="52" y="180" width="24" height="70" rx="12" fill="url(#' +
        id +
        's)"/><circle cx="64" cy="254" r="13" fill="' +
        skin +
        '"/></g>';
      armR =
        '<g transform="rotate(-150 136 184)"><rect x="124" y="180" width="24" height="70" rx="12" fill="url(#' +
        id +
        's)"/><circle cx="136" cy="254" r="13" fill="' +
        skin +
        '"/></g>';
    } else if (arms === "cross") {
      armL =
        '<rect x="62" y="214" width="76" height="24" rx="12" fill="url(#' +
        id +
        's)" stroke="rgba(0,0,0,0.55)" stroke-width="4"/>';
      armR =
        '<circle cx="136" cy="226" r="12" fill="' +
        skin +
        '"/><circle cx="64" cy="226" r="12" fill="' +
        skin +
        '"/>';
    } else {
      armL =
        '<g transform="rotate(14 60 184)"><rect x="48" y="180" width="24" height="76" rx="12" fill="url(#' +
        id +
        's)"/><circle cx="60" cy="260" r="13" fill="' +
        skin +
        '"/></g>';
      armR =
        '<g transform="rotate(-14 140 184)"><rect x="128" y="180" width="24" height="76" rx="12" fill="url(#' +
        id +
        's)"/><circle cx="140" cy="260" r="13" fill="' +
        skin +
        '"/></g>';
    }
    var sweat =
      opts.mood === "worried" || opts.sweat
        ? '<path d="M150 70 q10 16 0 24 q-10 -8 0 -24 z" fill="#7fd3ff" stroke="#3a9ad9" stroke-width="2"/>'
        : "";
    return (
      '<svg viewBox="0 0 200 360" xmlns="http://www.w3.org/2000/svg">' +
      "<defs>" +
      '<pattern id="' +
      id +
      's" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="' +
      t.base +
      '"/><rect x="0" width="12" height="28" fill="' +
      t.stripe +
      '"/></pattern>' +
      "</defs>" +
      '<ellipse cx="100" cy="350" rx="56" ry="8" fill="rgba(0,0,0,0.25)"/>' +
      '<rect x="78" y="288" width="18" height="56" rx="6" fill="#20232e"/><rect x="104" y="288" width="18" height="56" rx="6" fill="#20232e"/>' +
      '<ellipse cx="86" cy="346" rx="16" ry="7" fill="#f2f2f2"/><ellipse cx="114" cy="346" rx="16" ry="7" fill="#f2f2f2"/>' +
      '<rect x="64" y="258" width="72" height="40" rx="8" fill="' +
      t.shorts +
      '"/>' +
      (arms === "up" ? armL + armR : "") +
      '<rect x="58" y="168" width="84" height="102" rx="24" fill="url(#' +
      id +
      's)" stroke="rgba(0,0,0,0.12)" stroke-width="2"/>' +
      '<path d="M86 170 q14 14 28 0" fill="none" stroke="' +
      t.stripe +
      '" stroke-width="5"/>' +
      '<text x="100" y="236" text-anchor="middle" font-family="Archivo Black" font-size="34" fill="' +
      t.num +
      '" stroke="' +
      (t.numStroke || "#ffffff") +
      '" stroke-width="3" paint-order="stroke">' +
      (opts.num || 10) +
      "</text>" +
      (arms !== "up" ? armL + armR : "") +
      h.back +
      '<circle cx="40" cy="108" r="12" fill="' +
      skin +
      '"/><circle cx="160" cy="108" r="12" fill="' +
      skin +
      '"/>' +
      '<circle cx="100" cy="104" r="62" fill="' +
      skin +
      '"/>' +
      h.front +
      '<circle cx="66" cy="124" r="8" fill="#f08a8a" opacity="0.45"/><circle cx="134" cy="124" r="8" fill="#f08a8a" opacity="0.45"/>' +
      eyes(opts.mood) +
      mouth(opts.mood) +
      sweat +
      "</svg>"
    );
  }

  // The coach: a tracksuit in the club's colours, long hair and a beard. opts: team, mood, arms
  function coach(opts) {
    var t = TEAMS[opts.team || "chivas"];
    // looks: defaults are Almeyda's (long dark hair, beard); hair "short", beard false, glasses true for others
    var skin = SKINS[opts.skin == null ? 1 : opts.skin];
    var hc = opts.hairColor || "#2a1a10";
    var bc = opts.beardColor || hc;
    var long = opts.hair !== "short";
    var beard = opts.beard !== false;
    var arms = opts.arms || "down";
    var sleeve = t.jacket;
    var armSvg;
    if (arms === "up") {
      armSvg =
        '<g transform="rotate(150 64 184)"><rect x="52" y="180" width="24" height="72" rx="12" fill="' +
        sleeve +
        '"/><rect x="52" y="180" width="6" height="72" fill="' +
        t.trim +
        '"/><circle cx="64" cy="256" r="13" fill="' +
        skin +
        '"/></g>' +
        '<g transform="rotate(-150 136 184)"><rect x="124" y="180" width="24" height="72" rx="12" fill="' +
        sleeve +
        '"/><rect x="142" y="180" width="6" height="72" fill="' +
        t.trim +
        '"/><circle cx="136" cy="256" r="13" fill="' +
        skin +
        '"/></g>';
    } else if (arms === "point") {
      armSvg =
        '<g transform="rotate(14 60 184)"><rect x="48" y="180" width="24" height="76" rx="12" fill="' +
        sleeve +
        '"/><circle cx="60" cy="260" r="13" fill="' +
        skin +
        '"/></g>' +
        '<g transform="rotate(-100 140 184)"><rect x="128" y="180" width="24" height="80" rx="12" fill="' +
        sleeve +
        '"/><rect x="146" y="180" width="6" height="80" fill="' +
        t.trim +
        '"/><circle cx="140" cy="264" r="13" fill="' +
        skin +
        '"/></g>';
    } else {
      armSvg =
        '<g transform="rotate(12 60 184)"><rect x="48" y="180" width="24" height="78" rx="12" fill="' +
        sleeve +
        '"/><rect x="48" y="180" width="6" height="78" fill="' +
        t.trim +
        '"/><circle cx="60" cy="262" r="13" fill="' +
        skin +
        '"/></g>' +
        '<g transform="rotate(-12 140 184)"><rect x="128" y="180" width="24" height="78" rx="12" fill="' +
        sleeve +
        '"/><rect x="146" y="180" width="6" height="78" fill="' +
        t.trim +
        '"/><circle cx="140" cy="262" r="13" fill="' +
        skin +
        '"/></g>';
    }
    var mood = opts.mood || "happy";
    return (
      '<svg viewBox="0 0 200 360" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="100" cy="350" rx="56" ry="8" fill="rgba(0,0,0,0.25)"/>' +
      '<rect x="76" y="270" width="22" height="76" rx="8" fill="' +
      t.jacket +
      '"/><rect x="102" y="270" width="22" height="76" rx="8" fill="' +
      t.jacket +
      '"/>' +
      '<rect x="92" y="272" width="4" height="70" fill="' +
      t.trim +
      '"/><rect x="104" y="272" width="4" height="70" fill="' +
      t.trim +
      '"/>' +
      '<ellipse cx="86" cy="346" rx="17" ry="7" fill="#111"/><ellipse cx="114" cy="346" rx="17" ry="7" fill="#111"/>' +
      (arms === "up" ? armSvg : "") +
      '<rect x="56" y="166" width="88" height="114" rx="24" fill="' +
      t.jacket +
      '"/>' +
      '<rect x="98" y="172" width="4" height="104" fill="' +
      t.trim +
      '"/>' +
      '<path d="M80 168 l20 18 l20 -18" fill="none" stroke="' +
      t.trim +
      '" stroke-width="5"/>' +
      (t.crest ? '<image href="' + t.crest + '" x="108" y="192" width="30" height="30"/>' : "") +
      (arms !== "up" ? armSvg : "") +
      (long
        ? '<path d="M40 104 q0 -76 60 -76 q60 0 60 76 v80 q-14 12 -26 0 v-72 h-68 v72 q-12 12 -26 0 z" fill="' +
          hc +
          '"/>'
        : "") +
      '<circle cx="40" cy="108" r="12" fill="' +
      skin +
      '"/><circle cx="160" cy="108" r="12" fill="' +
      skin +
      '"/>' +
      '<circle cx="100" cy="104" r="60" fill="' +
      skin +
      '"/>' +
      (long
        ? '<path d="M44 98 q2 -62 56 -62 q54 0 56 62 q-10 -30 -56 -34 q-46 4 -56 34 z" fill="' +
          hc +
          '"/>'
        : '<path d="M42 92 q4 -58 58 -58 q54 0 58 58 q-6 -22 -22 -28 q-18 10 -36 8 q-18 -2 -30 -10 q-20 8 -28 30 z" fill="' +
          hc +
          '"/>') +
      (beard
        ? '<path d="M50 116 q4 52 50 54 q46 -2 50 -54 q-10 22 -24 24 q-14 -12 -26 -12 q-12 0 -26 12 q-14 -2 -24 -24 z" fill="' +
          bc +
          '"/>'
        : "") +
      eyes(mood === "happy" ? "normal" : mood) +
      (opts.glasses
        ? '<g fill="none" stroke="#1d1d1d" stroke-width="5"><rect x="62" y="88" width="34" height="28" rx="10"/><rect x="104" y="88" width="34" height="28" rx="10"/><path d="M96 100 h8"/></g>'
        : "") +
      (beard
        ? '<path d="M88 136 q12 ' +
          (mood === "smug" ? "6" : "8") +
          " 24 0" +
          '" stroke="#f6d7c4" stroke-width="4" fill="none" stroke-linecap="round"/>'
        : mouth(mood)) +
      "</svg>"
    );
  }

  var TROPHY =
    '<svg viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg"><path d="M50 10 H150 V70 C150 110 125 135 100 138 C75 135 50 110 50 70 Z" fill="#f5c542"/><path d="M50 24 H22 C18 60 30 88 58 96" fill="none" stroke="#f5c542" stroke-width="12"/><path d="M150 24 H178 C182 60 170 88 142 96" fill="none" stroke="#f5c542" stroke-width="12"/><path d="M70 22 V64 C70 92 84 108 96 112" fill="none" stroke="#fff3c4" stroke-width="8" stroke-linecap="round" opacity="0.7"/><rect x="90" y="136" width="20" height="40" fill="#d9a92c"/><rect x="62" y="176" width="76" height="22" rx="4" fill="#f5c542"/><rect x="50" y="198" width="100" height="24" rx="4" fill="#b98a1f"/></svg>';

  // deterministic pseudo-random sequence for crowd colours
  function lcg(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Stadium: stands in the club colours above a striped pitch. el gets the drawing.
  function stadium(el, palette, seed) {
    var r = lcg(seed || 7);
    var h =
      '<svg viewBox="0 0 1080 1920" width="1080" height="1920" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">';
    h += '<rect width="1080" height="1920" fill="#0d1424"/>';
    for (var row = 0; row < 18; row++) {
      var y = 40 + row * 54;
      h += '<rect x="0" y="' + (y + 34) + '" width="1080" height="14" fill="rgba(0,0,0,0.35)"/>';
      for (var c = 0; c < 20; c++) {
        var col = palette[Math.floor(r() * palette.length)];
        var x = c * 56 + (row % 2 ? 28 : 0) - 20;
        h +=
          '<rect x="' + x + '" y="' + y + '" width="40" height="34" rx="10" fill="' + col + '"/>';
      }
    }
    h += '<rect x="0" y="0" width="1080" height="1020" fill="url(#vig)" />';
    h +=
      '<defs><linearGradient id="vig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="0.5" stop-color="#000" stop-opacity="0.15"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></linearGradient></defs>';
    h += '<rect x="0" y="1010" width="1080" height="24" fill="#e9e9e9"/>';
    for (var b = 0; b < 7; b++) {
      h +=
        '<rect x="0" y="' +
        (1034 + b * 130) +
        '" width="1080" height="130" fill="' +
        (b % 2 ? "#2f9e44" : "#37b24d") +
        '"/>';
    }
    h +=
      '<ellipse cx="540" cy="1560" rx="300" ry="110" fill="none" stroke="#ffffff" stroke-opacity="0.75" stroke-width="8"/>';
    h +=
      '<line x1="0" y1="1560" x2="1080" y2="1560" stroke="#ffffff" stroke-opacity="0.75" stroke-width="8"/>';
    h += "</svg>";
    el.innerHTML = h;
  }

  // Locker room: wooden lockers, a bench and the floor.
  function lockers(el, accent) {
    var h =
      '<svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">';
    h += '<rect width="1080" height="1920" fill="#2a2f3a"/>';
    h += '<rect x="0" y="0" width="1080" height="1180" fill="#5a3b22"/>';
    for (var i = 0; i < 6; i++) {
      var x = 10 + i * 180;
      h +=
        '<rect x="' +
        x +
        '" y="40" width="160" height="1100" rx="10" fill="#7a5130" stroke="#3d2614" stroke-width="6"/>';
      h +=
        '<rect x="' + (x + 50) + '" y="90" width="60" height="44" rx="6" fill="' + accent + '"/>';
      for (var v = 0; v < 4; v++)
        h +=
          '<rect x="' +
          (x + 40) +
          '" y="' +
          (170 + v * 22) +
          '" width="80" height="8" rx="4" fill="#3d2614"/>';
      h += '<circle cx="' + (x + 140) + '" cy="640" r="9" fill="#d8b47a"/>';
    }
    h += '<rect x="0" y="1140" width="1080" height="40" fill="#3d2614"/>';
    h +=
      '<rect x="60" y="1300" width="960" height="40" rx="10" fill="#8a5a33"/><rect x="100" y="1340" width="24" height="90" fill="#5a3b22"/><rect x="956" y="1340" width="24" height="90" fill="#5a3b22"/>';
    h += "</svg>";
    el.innerHTML = h;
  }

  window.KIT = {
    fan: fan,
    coach: coach,
    trophy: TROPHY,
    stadium: stadium,
    lockers: lockers,
    teams: TEAMS,
  };
})();
