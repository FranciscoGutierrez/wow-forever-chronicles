(() => {
  const { React, createRoot, ConfigProvider, Tabs, Tag, Progress, Select, theme } = window.ChronicleUI;
  const { useState, useEffect } = React;
  const words = (en, es) => [en, es];
  const both = (x) => typeof x === "string" ? [x, x] : x;
  const glyphs = {
    bow: "M4 3q15 1 17 17L4 3Zm0 0 3 15 14 2M4 21 17 8m-4 0h4v4",
    shield: "M12 2 21 6v6c0 5-6 9-9 10-3-1-9-5-9-10V6Z M12 5v14",
    sword: "m4 20 4-4m-4-2 6 6m-3-5L18 4l3-1-1 5L10 18",
    knives: "m3 3 4 1 9 11-2 2-9-10Zm18 0-4 1-5 6m-2 4-3 3m-3-2 5 5m6-5 5 5m-3-4 4 5m-14-4-4 4",
    star: "m12 2 2 7 7 3-7 2-2 8-2-8-7-2 7-3Z",
    cloak: "m8 5 4-3 4 3 4 16-8-3-8 3Z M8 5l4 3 4-3",
    helm: "M4 18V11a8 8 0 0 1 16 0v7l-5 3v-6l4-3H5l4 3v6Z",
    legs: "M6 3h12l2 18h-6l-2-10-2 10H4Z M6 6h12",
    tree: "M12 3v8m0 0H5v7m7-7h7v7 M10 2h4v4h-4z M3 18h4v4H3z M17 18h4v4h-4z",
    map: "M12 22s8-8 8-13a8 8 0 0 0-16 0c0 5 8 13 8 13Zm0-16a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z",
    book: "M12 6C9 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2Zm0 0v15",
    sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2 M12 7a5 5 0 1 0 .1 0Z"
  };
  function Icon({ name }) {
    return /* @__PURE__ */ React.createElement("svg", { "aria-hidden": "true", className: "sigil", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.55", strokeLinecap: "round", strokeLinejoin: "round" }, /* @__PURE__ */ React.createElement("path", { d: glyphs[name] || glyphs.star }));
  }
  const n = (name, rank = "") => ({ name, rank });
  const branch = (title, points, nodes) => ({ title, points, nodes });
  const item = (slot, name, detail, icon, level) => ({ slot, name, detail, icon, level });
  const gearUnknown = words("Individual armor pieces await identification.", "Falta identificar las piezas de armadura.");
  const info = {
    rowan: { role: words("Marksman", "Tirador"), icon: "bow", level: 25, focus: words("Precision at range, with Ghostfang as a situational companion.", "Precisi\xF3n a distancia, con Ghostfang como compa\xF1ero situacional."), state: words("Recorded talents", "Talentos registrados"), trees: [branch("Marksmanship", null, [n("Lethal Attacks", "5/5"), n("Careful Aim", "2/5"), n("Efficiency"), n("Rapid Killing"), n("Trueshot", "Lv. 25")]), branch("Legacy", null, [n("Well Rested", "1/5")])], note: words("Ranks reflect their last recorded values. The level 60 allocation is still open.", "Los rangos corresponden al \xFAltimo registro. La distribuci\xF3n al nivel 60 sigue abierta."), items: [item(words("Ranged", "A distancia"), words("Bow", "Arco"), words("Weapon type recorded. Item name pending.", "Tipo de arma registrado. Falta el nombre del objeto."), "bow")], armor: gearUnknown },
    aveline: { role: words("Vanguard", "Vanguardia"), icon: "shield", level: 25, focus: words("Solo Protection. Build the shield core first, then invest in Arms and Fury.", "Protecci\xF3n en solitario. Primero el n\xFAcleo de escudo, despu\xE9s Armas y Furia."), state: words("Level 60 plan", "Plan al nivel 60"), trees: [branch("Protection", 31, [n("Shield Specialization", "5/5"), n("Improved Revenge", "3/3"), n("Improved Thunder Clap", "3/3"), n("Master of Defense", "2/2"), n("Anticipation"), n("Vanguard", "1/1"), n("Improved Shield Bash", "2/2"), n("Improved Sunder Armor"), n("Focused Rage", "3/3"), n("Concussion Blow", "1/1"), n("Improved Shield Wall"), n("Bastion", "5/5"), n("Shield Slam", "1/1")]), branch("Arms", 7, [n("Deflection", "5/5"), n("Improved Charge", "2/2")]), branch("Fury", 13, [n("Cruelty", "5/5"), n("Unbridled Wrath", "5/5"), n("Enrage", "3/5")])], milestones: [["10\u201314", "Shield Specialization"], ["15\u201317", "Improved Revenge"], ["18\u201319", "Improved Thunder Clap"], ["20\u201321", "Master of Defense 2/2"], ["22\u201324", "Anticipation \xB7 Improved Thunder Clap"], ["25", "Vanguard"], ["26\u201333", "Improved Shield Bash \xB7 Improved Sunder Armor \xB7 Focused Rage \xB7 Concussion Blow"], ["34", "Improved Shield Wall"], ["35\u201339", "Bastion"], ["40", "Shield Slam"], ["41\u201345", "Deflection"], ["46\u201347", "Improved Charge"], ["48\u201352", "Cruelty"], ["53\u201357", "Unbridled Wrath"], ["58\u201360", "Enrage 3/5"]], items: [item(words("Main hand", "Mano principal"), "Smite\u2019s Reaver", words("One-handed weapon, recorded equipped in November.", "Arma de una mano equipada seg\xFAn el registro de noviembre."), "sword"), item(words("Shield", "Escudo"), "Repurposed Rack", words("661 armor \xB7 14 block value \xB7 +6 Strength \xB7 +7 spell power. Recorded upgrade from Furen\u2019s Favor.", "661 armadura \xB7 14 valor de bloqueo \xB7 +6 Fuerza \xB7 +7 poder con hechizos. Mejora registrada sobre Furen\u2019s Favor."), "shield"), item(words("Back", "Espalda"), "Lambent Scale Cloak", words("Considered upgrade \xB7 19 armor \xB7 +4 Strength \xB7 +2 Spirit. Equip status unconfirmed.", "Mejora considerada \xB7 19 armadura \xB7 +4 Fuerza \xB7 +2 Esp\xEDritu. Equipamiento sin confirmar."), "cloak")], armor: words("901 armor on the level 17 sheet. Later item records are listed separately.", "901 de armadura en la ficha de nivel 17. Las piezas posteriores aparecen por separado.") },
    rosaline: { role: words("Lightbringer", "Portadora de la Luz"), icon: "sword", level: 25, focus: words("Two-handed solo damage with enough Holy investment to heal a dungeon group.", "Da\xF1o en solitario a dos manos y talentos de Sagrado para curar en mazmorras."), state: words("Level 60 plan", "Plan al nivel 60"), trees: [branch("Holy", 21, ["Divine Strength", "Improved Seals", "Reverence", "Illumination", "Divine Favor", "Oath of Light", "Holy Conduit", "Holy Shock"].map((x) => n(x))), branch("Retribution", 30, ["Benediction", "Sanctified Judgement", "Improved Judgement", "Seal of Command", "Pursuit of Justice", "Conviction", "Sacred Arbiter", "Two-Handed Weapon Specialization", "Vengeance", "Repentance", "Vindication", "Champion of the Light"].map((x) => n(x))), branch("Protection", 0, [])], items: [item(words("Two-handed sword", "Espada de dos manos"), "Cavalier Two-hander of the Gorilla", words("44\u201366 damage \xB7 19.0 DPS \xB7 2.90 speed \xB7 +7 Strength \xB7 +7 Intellect", "44\u201366 da\xF1o \xB7 19.0 DPS \xB7 velocidad 2.90 \xB7 +7 Fuerza \xB7 +7 Intelecto"), "sword", 23)], armor: words("1,151 armor at level 23. Individual armor pieces await identification.", "1,151 de armadura al nivel 23. Falta identificar las piezas individuales.") },
    rayven: { role: words("Shadowblade", "Hoja de sombras"), icon: "knives", level: 25, focus: words("Stealth and bleeds for solo play. Garrote is the opening move under test.", "Sigilo y sangrados en solitario. Garrote es la apertura en prueba."), state: words("Recorded level 25 talents","Talentos registrados al nivel 25"), trees: [branch("Assassination",0,[]),branch("Combat",0,[]),branch("Subtlety",16,[n("Opportunity","5/5"),n("Dirty Deeds","2/2"),n("Camouflage","3/3"),n("Initiative","1/3"),n("Premeditation","1/1"),n("Serrated Blades","3/3"),n("Ghostly Strike","1/1")])], note: words("Export 2026-12-15. Level 60 target: 15/5/31; Setup versus Elusiveness remains open.","Exportación 2026-12-15. Objetivo al 60: 15/5/31; Setup frente a Elusiveness sigue pendiente."), milestones: [["10\u201314", "Opportunity \xB7 Garrote"], ["15\u201319", "Camouflage \xB7 Dirty Deeds"], ["20", words("Premeditation \xB7 Poisons", "Premeditation \xB7 Venenos")], ["21\u201323", "Serrated Blades"], ["24", "Initiative \xB7 Shank"], ["25", "Ghostly Strike"], ["30", "Hemorrhage"]], items: [item(words("Head","Cabeza"),"Hooded Cowl","ilvl 30 · 33 Armor","helm",25),item(words("Neck","Cuello"),"Roadwatcher's Confidence","ilvl 20 · +3 Spirit","star",25),item(words("Shoulder","Hombros"),"Hillman's Shoulders","ilvl 26 · 65 Armor · +5 Stamina · +3 Spirit","shield",25),item(words("Back","Espalda"),"Scaled Cloak of the Falcon","ilvl 29 · 21 Armor · +4 Agility · +4 Intellect","cloak",25),item(words("Chest","Pecho"),"Heckler's Hide","ilvl 19 · 76 Armor · +5 Agility · +3 Spirit · Enchant: +2 Stamina, +16 Armor","shield",25),item(words("Wrist","Muñecas"),"Wolf Bracers","ilvl 25 · 37 Armor · +4 Agility · +2 Stamina","shield",25),item(words("Hands","Manos"),"Ceremonial Leather Gloves","ilvl 15 · 43 Armor · +2 Strength · +2 Agility","shield",25),item(words("Waist","Cintura"),"Bandit Cinch of Agility","ilvl 19 · 43 Armor · +4 Agility","shield",25),item(words("Legs","Piernas"),"Bard's Trousers of the Tiger","ilvl 18 · 65 Armor · +3 Strength · +3 Agility","legs",25),item(words("Feet","Pies"),"Stomping Boots","ilvl 24 · 58 Armor · +4 Strength · +4 Agility","shield",25),item(words("Finger 1","Anillo 1"),"Slain Baron's Signet","ilvl 23 · +3 Stamina · +1 Defense","star",25),item(words("Finger 2","Anillo 2"),"Loop of Sacrifice","ilvl 28 · +3 Strength · +5 Intellect","star",25),item(words("Main hand","Mano principal"),"Meathook Slicer","Rare · ilvl 20 · 17–32 · 1.80s · 13.6 DPS · +5 Stamina","knives",25),item(words("Off hand","Mano secundaria"),"Chanting Blade","Rare · ilvl 18 · 12–24 · 1.50s · 12.0 DPS · +2 Agility · +3 Stamina","knives",25),item(words("Ranged","A distancia"),"Deadly Blunderbuss","ilvl 21 · 15–28 · 2.60s · 8.3 DPS · +2 Agility","bow",25)], armor: words("Two empty trinket slots. Equipment recorded 15 Dec 2026.","Dos ranuras de abalorio vacías. Equipo registrado el 15 dic 2026.") }
  };
  const { createPortal } = window.ChronicleUI;
  const profileData = [];
  const classTitle = [words("Marksmanship Hunter", "Cazador Punter\xEDa"), words("Protection Warrior", "Guerrera Protecci\xF3n"), words("Holy Shockadin", "Paladina Shockadin"), words("Subtlety in exploration", "Sutileza en exploraci\xF3n")];
  const coreSigils = { Strength: 2, Agility: 12, Stamina: 1, Intellect: 8, Spirit: 6 };
  const defensive = /* @__PURE__ */ new Set(["Armor", "Defense", "Block", "Parry", "Dodge"]);
  const practical = /* @__PURE__ */ new Set(["Movement speed", "Two-handed swords", "Skinning"]);
  function readSheet(elements, hero, index) {
    const stats = elements.find((el) => el.tagName === "DL");
    const records = stats ? [...stats.children].map((row) => {
      const term = row.querySelector("dt");
      return { key: term.querySelector("[lang=en]").textContent, label: [...term.querySelectorAll("span")].map((s) => s.textContent), value: row.querySelector("dd").textContent };
    }) : [];
    const past = elements.findIndex((el) => el.tagName === "H3");
    const caption = elements.find((el) => el.classList.contains("label"));
    return {
      records,
      past: past < 0 ? "" : elements.slice(past + 1).map((el) => el.outerHTML).join(""),
      caption: caption ? [...caption.querySelectorAll("span")].map((s) => s.textContent) : null,
      name: hero.querySelector("img").alt,
      src: hero.querySelector("img").src,
      role: classTitle[index]
    };
  }
  function StatSheet({ id, sheet, T }) {
    const { records, caption, name, src, role, past } = sheet;
    const resources = records.filter((r) => ["Health", "Energy", "Mana"].includes(r.key));
    const groups = [
      [words("Offense", "Ataque"), "sword", records.filter((r) => !(r.key in coreSigils) && !resources.includes(r) && !defensive.has(r.key) && !practical.has(r.key))],
      [words("Defense", "Defensa"), "shield", records.filter((r) => defensive.has(r.key))],
      [words("Skills & movement", "Habilidades y movimiento"), "map", records.filter((r) => practical.has(r.key))]
    ];
    return /* @__PURE__ */ React.createElement("section", { className: "rpg-sheet" }, /* @__PURE__ */ React.createElement("figure", { className: "rpg-portrait" }, /* @__PURE__ */ React.createElement("img", { src, alt: name }), /* @__PURE__ */ React.createElement("figcaption", null, /* @__PURE__ */ React.createElement("span", { className: "rpg-crest" }, /* @__PURE__ */ React.createElement(Icon, { name: info[id].icon })), /* @__PURE__ */ React.createElement("small", null, T(role)), /* @__PURE__ */ React.createElement("h2", null, name), /* @__PURE__ */ React.createElement("span", null, T(words("Current level", "Nivel actual")), " ", /* @__PURE__ */ React.createElement("b", null, info[id].level)))), /* @__PURE__ */ React.createElement("div", { className: "rpg-lead" }, /* @__PURE__ */ React.createElement("div", { className: "rpg-heading" }, /* @__PURE__ */ React.createElement("small", null, T(words("Character dossier", "Ficha de personaje"))), /* @__PURE__ */ React.createElement("h2", null, T(words("Vital statistics", "Estad\xEDsticas vitales"))), caption && /* @__PURE__ */ React.createElement("span", null, T(caption))), resources.map((r) => /* @__PURE__ */ React.createElement("div", { className: "resource resource-" + r.key.toLowerCase(), key: r.key }, /* @__PURE__ */ React.createElement("span", null, T(r.label)), /* @__PURE__ */ React.createElement("strong", null, r.value))), !records.length && /* @__PURE__ */ React.createElement("p", null, T(words("Awaiting the first attribute snapshot.", "A la espera de la primera captura de atributos.")))), !!records.length && /* @__PURE__ */ React.createElement("div", { className: "rpg-detail" }, /* @__PURE__ */ React.createElement("h3", null, T(words("Primary attributes", "Atributos principales"))), /* @__PURE__ */ React.createElement("div", { className: "rpg-cores" }, Object.entries(coreSigils).map(([key, tile]) => {
      const r = records.find((r2) => r2.key === key);
      return r && /* @__PURE__ */ React.createElement("div", { key }, /* @__PURE__ */ React.createElement("i", { className: "atlas-art", "aria-hidden": "true", style: { backgroundPosition: tile % 4 * 100 / 3 + "% " + Math.floor(tile / 4) * 100 / 3 + "%" } }), /* @__PURE__ */ React.createElement("strong", null, r.value), /* @__PURE__ */ React.createElement("span", null, T(r.label)));
    })), /* @__PURE__ */ React.createElement("div", { className: "rpg-groups" }, groups.filter((g) => g[2].length).map(([title, icon, rows]) => /* @__PURE__ */ React.createElement("section", { key: title[0] }, /* @__PURE__ */ React.createElement("h3", null, /* @__PURE__ */ React.createElement(Icon, { name: icon }), T(title)), /* @__PURE__ */ React.createElement("dl", null, rows.map((r) => /* @__PURE__ */ React.createElement("div", { key: r.key }, /* @__PURE__ */ React.createElement("dt", null, T(r.label)), /* @__PURE__ */ React.createElement("dd", null, r.value), r.value.endsWith("%") && /* @__PURE__ */ React.createElement("i", { className: "ratio", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("i", { style: { width: Math.min(100, parseFloat(r.value)) + "%" } })))))))), past && /* @__PURE__ */ React.createElement("details", { className: "rpg-history" }, /* @__PURE__ */ React.createElement("summary", null, T(words("Earlier character sheets", "Fichas de niveles anteriores"))), /* @__PURE__ */ React.createElement("div", { className: "record", dangerouslySetInnerHTML: { __html: past } }))));
  }
  Object.entries(info).forEach(([id, d], i) => {
    const section = document.getElementById(id), hero = section.querySelector(".reporthead");
    section.dataset.hero = id;
    const biography = hero.nextElementSibling;
    const hasBiography = biography?.tagName === "P";
    const original = [...section.children].slice(2).filter(el => !hasBiography || el !== biography);
    const statsIndex = original.findIndex((el) => el.tagName === "H2");
    const relatedIndex = original.findIndex((el) => el.tagName === "H3" && el.textContent.includes("In the chronicles"));
    const copy = (nodes) => nodes.map((el) => el.outerHTML).join("");
    const overview = copy(original.slice(0, statsIndex)) + copy(original.slice(relatedIndex));
    const attributes = readSheet(original.slice(statsIndex + 1, relatedIndex), hero, i);
    const holder = document.createElement("div");
    hero.after(holder);
    if (hasBiography) {
      const card = document.createElement("section");
      const heading = document.createElement("h2");
      heading.id = id + "-story-title";
      heading.innerHTML = '<span lang="en">Character story</span><span lang="es">Historia del personaje</span>';
      card.setAttribute("aria-labelledby", heading.id);
      card.style.cssText = "margin:1.2rem 0;padding:clamp(1rem,3vw,2rem);border:1px solid var(--rule);border-inline-start:4px solid var(--gold);border-radius:5px;background:color-mix(in srgb,var(--gold) 6%,transparent)";
      heading.style.cssText = "font-size:clamp(1.55rem,3vw,2rem);margin:0 0 .6rem";
      biography.style.cssText = "max-width:76ch;margin:0;line-height:1.65";
      card.append(heading, biography);
      holder.before(card);
    }
    profileData.push({ id, d, holder, overview, attributes, original });
    document.querySelectorAll('.card[href="#' + id + '"]').forEach((card) => {
      card.classList.add("folio");
      card.dataset.hero = id;
      const badge = document.createElement("div");
      badge.className = "folio-mark";
      badge.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="' + glyphs[d.icon] + '"/></svg>';
      card.prepend(badge);
      const caption = document.createElement("div");
      caption.className = "folio-type";
      for (const [j, lang] of ["en", "es"].entries()) {
        const s = document.createElement("span");
        s.lang = lang;
        s.textContent = classTitle[i][j];
        caption.append(s);
      }
      card.insertBefore(caption, card.querySelector("h3"));
    });
  });
  function themeChoice() {
    try {
      return localStorage.getItem("chronicles-theme") || "forest";
    } catch {
      return "forest";
    }
  }
  function App() {
    const [lang, setLang] = useState(document.documentElement.lang);
    const [mode, setMode] = useState(themeChoice);
    const [tabs, setTabs] = useState({});
    const T = (x) => both(x)[lang === "es" ? 1 : 0];
    useEffect(() => {
      const watch = new MutationObserver(() => setLang(document.documentElement.lang));
      watch.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      return () => watch.disconnect();
    }, []);
    useEffect(() => {
      document.documentElement.dataset.theme = mode;
      try {
        localStorage.setItem("chronicles-theme", mode);
      } catch {
      }
    }, [mode]);
    useEffect(() => {
      profileData.forEach((p) => p.original.forEach((el) => el.remove()));
    }, []);
    const tokens = { forest: ["#dbc08b", "#15211c", "#1e3027", "#f2ecd9"], midnight: ["#bdc6ff", "#121524", "#202538", "#f0f1ff"], parchment: ["#775523", "#fcf7eb", "#f1e8d4", "#332b22"] };
    const [accent, bg, surface, ink] = tokens[mode] || tokens.forest;
    function build(d) {
      return /* @__PURE__ */ React.createElement("div", { className: "build" }, /* @__PURE__ */ React.createElement(window.ChroniclePlanner, { hero: Object.keys(info).find((k) => info[k] === d), lang }), /* @__PURE__ */ React.createElement("details", { className: "char-plan" }, /* @__PURE__ */ React.createElement("summary", null, T(words("Character build notes", "Notas de la build del personaje"))), /* @__PURE__ */ React.createElement("div", { className: "panel-title" }, /* @__PURE__ */ React.createElement(Icon, { name: "tree" }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("small", null, T(d.state)), /* @__PURE__ */ React.createElement("h2", null, T(words("Talent trees", "\xC1rboles de talentos"))))), /* @__PURE__ */ React.createElement("p", null, T(d.focus)), /* @__PURE__ */ React.createElement("div", { className: "branches" }, d.trees.map((b) => /* @__PURE__ */ React.createElement("article", { key: b.title, className: "branch" }, /* @__PURE__ */ React.createElement("div", { className: "branch-title" }, /* @__PURE__ */ React.createElement("h3", null, b.title), b.points !== null && /* @__PURE__ */ React.createElement("b", null, b.points, " ", /* @__PURE__ */ React.createElement("small", null, "pts"))), b.points !== null && /* @__PURE__ */ React.createElement(Progress, { "aria-label": b.title, percent: 100 * b.points / 51, showInfo: false, size: "small", strokeColor: accent }), b.nodes.length > 0 ? /* @__PURE__ */ React.createElement("ul", { className: "talent-nodes" }, b.nodes.map((v) => /* @__PURE__ */ React.createElement("li", { key: v.name }, /* @__PURE__ */ React.createElement(Icon, { name: "star" }), /* @__PURE__ */ React.createElement("span", null, v.name), v.rank && /* @__PURE__ */ React.createElement(Tag, null, v.rank)))) : b.points > 0 ? /* @__PURE__ */ React.createElement("p", { className: "sub" }, T(words("Individual ranks pending.", "Rangos individuales pendientes."))) : null))), d.note && /* @__PURE__ */ React.createElement("p", { className: "sub" }, T(d.note)), d.milestones && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h3", null, T(words("Leveling milestones", "Hitos por nivel"))), /* @__PURE__ */ React.createElement("ol", { className: "steps" }, d.milestones.map(([level, name]) => /* @__PURE__ */ React.createElement("li", { key: level }, /* @__PURE__ */ React.createElement("b", null, T(words("Lv.", "Nv.")), " ", level), T(name)))))));
    }
    function gear(d) {
      return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "panel-title" }, /* @__PURE__ */ React.createElement(Icon, { name: "shield" }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("small", null, T(words("Equipment records", "Registros de equipo"))), /* @__PURE__ */ React.createElement("h2", null, T(words("Armory", "Armer\xEDa"))))), /* @__PURE__ */ React.createElement("div", { className: "slots" }, d.items.map((v) => /* @__PURE__ */ React.createElement("article", { className: "slot", key: T(v.name) }, /* @__PURE__ */ React.createElement("div", { className: "slot-icon" }, v.icon === "legs" ? /* @__PURE__ */ React.createElement("img", { width: "40", height: "40", alt: "", src: "data:image/webp;base64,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" }) : /* @__PURE__ */ React.createElement(Icon, { name: v.icon })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("small", null, T(v.slot), " ", v.level && " \xB7 " + T(words("Lv.", "Nv.")) + " " + v.level), /* @__PURE__ */ React.createElement("h3", null, T(v.name)), /* @__PURE__ */ React.createElement("p", null, T(v.detail)))))), /* @__PURE__ */ React.createElement("p", { className: "sub" }, T(d.armor)));
    }
    const panel = (markup) => /* @__PURE__ */ React.createElement("div", { className: "record", dangerouslySetInnerHTML: { __html: markup } });
    return /* @__PURE__ */ React.createElement(ConfigProvider, { theme: { algorithm: mode === "parchment" ? theme.defaultAlgorithm : theme.darkAlgorithm, token: { colorPrimary: accent, colorBgContainer: surface, colorBgElevated: surface, colorText: ink, fontFamily: "system-ui,sans-serif", borderRadius: 5, fontSize: 15 }, components: { Tabs: { inkBarColor: accent, itemSelectedColor: accent } } } }, React.createElement(window.ComicViewPicker, { lang }), createPortal(/* @__PURE__ */ React.createElement(Select, { "aria-label": T(words("Site theme", "Tema del sitio")), value: mode, onChange: setMode, popupMatchSelectWidth: false, options: Object.entries({ forest: words("Forest", "Bosque"), midnight: words("Midnight", "Medianoche"), parchment: words("Parchment", "Pergamino") }).map(([value, title]) => ({ value, label: /* @__PURE__ */ React.createElement("span", { className: "theme-option" }, /* @__PURE__ */ React.createElement(Icon, { name: "sun" }), T(title)) })) }), document.getElementById("theme-picker")), createPortal(/* @__PURE__ */ React.createElement(window.ChroniclePlanner, { shared: true, lang }), document.getElementById("atlas-host")), profileData.map(({ id, d, holder, overview, attributes }) => createPortal(/* @__PURE__ */ React.createElement(Tabs, { className: "arm-tabs", size: "large", activeKey: tabs[id] || "0", onChange: (k) => setTabs((prev) => ({ ...prev, [id]: k })), items: [[words("Overview", "Perfil"), /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "atlas-preview", onClick: () => setTabs((prev) => ({ ...prev, [id]: "1" })) }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("small", null, T(words("Talent Tree", "Árbol de talentos"))), /* @__PURE__ */ React.createElement("strong", null, T(words("Explore the build", "Explorar la build")))), /* @__PURE__ */ React.createElement("span", { className: "preview-icons", "aria-hidden": "true" }, { rowan: [3, 13, 11], aveline: [1, 0, 2], rosaline: [6, 0, 9], rayven: [4, 5, 12] }[id].map((i) => /* @__PURE__ */ React.createElement("i", { key: i, className: "atlas-art", style: { backgroundPosition: i % 4 * 100 / 3 + "% " + Math.floor(i / 4) * 100 / 3 + "%" } })))), panel(overview))], [words("Talents", "Talentos"), build(d)], [words("Equipment", "Equipo"), gear(d)], [words("Attributes", "Atributos"), /* @__PURE__ */ React.createElement(StatSheet, { id, sheet: attributes, T })]].map(([label, children], i) => ({ key: String(i), label: T(label), children })) }), holder, id)));
  }
  createRoot(document.getElementById("armory-root")).render(/* @__PURE__ */ React.createElement(App, null));
})();
