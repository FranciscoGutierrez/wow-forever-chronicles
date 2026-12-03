(() => {
  const { React } = window.ChronicleUI, { useState, useEffect } = React;
  const DB = window.ChronicleTalents, Class = { rowan: "hunter", aveline: "warrior", rosaline: "paladin", rayven: "rogue" };
  const classes = Object.keys(DB), all = (c) => Object.values(DB[c]).flat(), sum = (a) => a.reduce((s, x) => s + x, 0), cap = (n) => Math.max(0, n - 9);
  const classES = { hunter: "Cazador", warrior: "Guerrero", rogue: "P\xEDcaro", paladin: "Palad\xEDn", druid: "Druida", mage: "Mago", priest: "Sacerdote", shaman: "Cham\xE1n", warlock: "Brujo" };
  const branchES = { "Beast Mastery": "Dominio de bestias", Marksmanship: "Punter\xEDa", Survival: "Supervivencia", Arms: "Armas", Fury: "Furia", Protection: "Protecci\xF3n", Holy: "Sagrado", Retribution: "Reprensi\xF3n", Assassination: "Asesinato", Combat: "Combate", Subtlety: "Sutileza", Balance: "Equilibrio", "Feral Combat": "Combate feral", Restoration: "Restauraci\xF3n", Arcane: "Arcano", Fire: "Fuego", Frost: "Escarcha", Discipline: "Disciplina", Shadow: "Sombra", Elemental: "Elemental", Enhancement: "Mejora", Affliction: "Aflicci\xF3n", Demonology: "Demonolog\xEDa", Destruction: "Destrucci\xF3n" };
  const leveling = [["Shield Specialization", 5], ["Improved Revenge", 3], ["Improved Thunder Clap", 2], ["Master of Defense", 2], ["Anticipation", 1], ["Improved Thunder Clap", 1], ["Anticipation", 1], ["Vanguard", 1], ["Improved Shield Bash", 2], ["Improved Sunder Armor", 2], ["Focused Rage", 3], ["Concussion Blow", 1], ["Improved Shield Wall", 1], ["Bastion", 5], ["Shield Slam", 1], ["Deflection", 5], ["Improved Charge", 2], ["Cruelty", 5], ["Unbridled Wrath", 5], ["Enrage", 3]].flatMap(([n, k]) => Array(k).fill(n));
  const paths = {
    aveline: leveling,
    rowan: [["Lethal Attacks", 5], ["Careful Aim", 2], ["Efficiency", 3], ["Rapid Killing", 2], ["Lone Wolf", 1], ["Efficiency", 2], ["Trueshot Aura", 1], ["Careful Aim", 3], ["Mortal Shots", 1], ["Rapid Recuperation", 2], ["Mortal Shots", 3], ["Ranged Weapon Specialization", 5], ["Sniper Shot", 1], ["Improved Tracking", 5], ["Survivalist", 5], ["Surefooted", 3], ["Clever Traps", 2], ["Predator's Edge", 5]],
    rosaline: [["Divine Strength", 5], ["Improved Seals", 5], ["Holy Conduit", 2], ["Reverence", 2], ["Divine Favor", 1], ["Divine Precision", 2], ["Oath of Light", 1], ["Illumination", 2], ["Holy Shock", 1], ["Benediction", 5], ["Sanctified Judgement", 3], ["Improved Judgement", 2], ["Seal of Command", 1], ["Pursuit of Justice", 2], ["Conviction", 3], ["Sacred Arbiter", 1], ["Two-Handed Weapon Specialization", 3], ["Repentance", 1], ["Vengeance", 3], ["Vindication", 1], ["Champion of the Light", 5]],
    rayven: [["Opportunity", 5], ["Camouflage", 3], ["Dirty Deeds", 2], ["Premeditation", 1], ["Serrated Blades", 3], ["Initiative", 1], ["Ghostly Strike", 1], ["Initiative", 2], ["Elusiveness", 2], ["Hemorrhage", 1], ["Preparation", 1], ["Heightened Senses", 2], ["Dirty Tricks", 1], ["Boot Knife", 5], ["Death Mark", 1], ["Malice", 5], ["Ruthlessness", 3], ["Improved Slice and Dice", 2], ["Blood Splatter", 1], ["Lethality", 2], ["Vigor", 2], ["Lightning Reflexes", 5]]
  };
  for (const id of ["rowan", "rosaline", "rayven"]) paths[id] = paths[id].flatMap(([name, count]) => Array(count).fill(name));
  const notes = {
    aveline: ["Planned route", "Ruta planeada"],
    rowan: ["Suggested solo route, anchored on Trueshot Aura at 25. Unrecorded ranks are proposed.", "Ruta sugerida en solitario con Trueshot Aura al 25. Los rangos sin registro son propuestas."],
    rosaline: ["Confirmed 21 Holy / 30 Retribution target. Intermediate ranks are a leveling plan.", "Objetivo confirmado de 21 Sagrado / 30 Reprensi\xF3n. Los rangos intermedios son un plan de leveo."],
    rayven: ["Proposed stealth and bleed route. Actual points spent at level 15 are unconfirmed.", "Propuesta de sigilo y sangrados. Falta confirmar los puntos invertidos al nivel 15."]
  };
  function allowedRows(b, n, a) {
    return sum(b.filter((x) => x.row < n.row).map((x) => a[x.i])) >= 5 * (n.row - 1) && (n.parents || []).every((i) => a[i] === a.maxima[i]);
  }
  function valid(c, a, lv) {
    const ns = all(c);
    if (!Number.isInteger(lv) || lv < 10 || lv > 60 || !Array.isArray(a) || a.length !== ns.length || a.some((v, i) => !Number.isInteger(v) || v < 0 || v > ns[i].max) || sum(a) > cap(lv)) return false;
    const temp = Object.assign([...a], { maxima: ns.map((n) => n.max) });
    return Object.values(DB[c]).every((b) => b.every((n) => !a[n.i] || allowedRows(b, n, temp)));
  }
  function seed(c, hero, lv) {
    const ns = all(c), a = ns.map(() => 0);
    const order = (paths[hero] || []).slice(0, cap(lv));
    for (const name of order) {
      const n = ns.find((n2) => n2.name === name);
      if (n) a[n.i]++;
    }
    return { lv, a: valid(c, a, lv) ? a : ns.map(() => 0) };
  }
  function qs() {
    return new URLSearchParams(location.hash.split("?")[1] || "");
  }
  function saved(c, hero, shared) {
    if (shared) {
      const p = qs(), a = (p.get("r") || "").split("").map(Number), lv = Number(p.get("l"));
      if (p.get("c") === c && valid(c, a, lv)) return { lv, a };
    }
    try {
      const v = JSON.parse(localStorage.getItem("talent-atlas-v1-" + (hero || c)));
      if (v && valid(c, v.a, v.lv)) return v;
    } catch {
    }
    return seed(c, hero, hero ? hero === "rayven" ? 15 : 25 : 60);
  }
  const colors = ["#79c6a0", "#c3a0fa", "#f2b675"];
  const artRules = [[/shield|block|bastion|defen|forti|armor|ward|protect|deflect/i, 1], [/arrow|shot|aim|quiver|hawk|sting|barrage|ranged/i, 3], [/bleed|blood|rupture|rend|hemorrhage|leech/i, 5], [/fire|flame|burn|pyro|ignite|sear|lava/i, 14], [/frost|cold|ice|chill|blizzard/i, 7], [/holy|light|heal|bless|divine|grace|faith|prayer|sanct/i, 6], [/shadow|curse|death|demon|soul|corrupt|afflict/i, 15], [/thunder|lightning|shock|storm|electric/i, 9], [/wolf|beast|pet|feral|claw|fang|bear|cat/i, 11], [/nature|growth|wild|earth|root|thorn|restor/i, 10], [/speed|charge|sprint|quick|pursuit|camouflage|step/i, 12], [/dagger|stab|poison|ambush|stealth|garrote|blade/i, 4], [/strike|sword|weapon|slam|sunder|parry/i, 0], [/rage|fury|axe|revenge|wrath/i, 2], [/mind|vision|focus|percep|sense/i, 13], [/arcane|magic|mana|spell|spirit/i, 8]];
  function sig(n) {
    return (artRules.find(([rx]) => rx.test(n.name)) || [null, [0, 2, 4, 6, 8, 10, 12, 13][n.i % 8]])[1];
  }
  function Art({ n }) {
    const i = sig(n);
    return /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", className: "atlas-art", style: { backgroundPosition: i % 4 * 100 / 3 + "% " + Math.floor(i / 4) * 100 / 3 + "%" } });
  }
  function Planner({ hero, lang, shared = false }) {
    const es = lang === "es", t = (a, b) => es ? b : a, [url, setUrl] = useState(location.hash);
    useEffect(() => {
      const f = () => setUrl(location.hash);
      window.addEventListener("hashchange", f);
      return () => window.removeEventListener("hashchange", f);
    }, []);
    const [choice, choose] = useState(classes.includes(qs().get("c")) ? qs().get("c") : "warrior");
    const c = hero ? Class[hero] : choice;
    useEffect(() => {
      if (shared && classes.includes(qs().get("c"))) choose(qs().get("c"));
    }, [url, shared]);
    return /* @__PURE__ */ React.createElement("section", { className: "atlas" }, /* @__PURE__ */ React.createElement("div", { className: "atlas-top" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("small", null, t("Interactive planner", "Planificador interactivo")), /* @__PURE__ */ React.createElement("h2", null, t("Talent atlas", "Atlas de talentos"))), !hero && /* @__PURE__ */ React.createElement("select", { "aria-label": t("Class", "Clase"), value: c, onChange: (e) => {
      choose(e.target.value);
      history.replaceState(null, "", "#calculator?c=" + e.target.value);
      setUrl(location.hash);
    } }, classes.map((k) => /* @__PURE__ */ React.createElement("option", { key: k, value: k }, es ? classES[k] : k[0].toUpperCase() + k.slice(1))))), /* @__PURE__ */ React.createElement(Board, { key: c + ":" + (shared ? url : ""), ...{ c, hero, shared, es, t } }));
  }
  function Board({ c, hero, shared, es, t }) {
    const trees = DB[c], bs = Object.keys(trees), nodes = all(c);
    const [v, set] = useState(() => saved(c, hero, shared)), [branch, setBranch] = useState(hero === "aveline" ? 2 : hero === "rayven" ? 2 : hero === "rowan" ? 1 : 0);
    const [routeLv, setRouteLv] = useState(v.lv);
    const full = hero ? seed(c, hero, 60) : null;
    function loadRoute(lv) {
      const value = seed(c, hero, lv);
      set(value);
      setRouteLv(lv);
      const next = nodes.find((x) => x.name === paths[hero][lv - 10]);
      setBranch(bs.findIndex((b) => trees[b].includes(next)));
      select(next.i);
      showDetail(false);
      msg("");
    }
    const branchNodes = trees[bs[branch]], [pick, select] = useState(null), n = branchNodes.find((x) => x.i === pick) || branchNodes[0];
    const [detail, showDetail] = useState(false);
    const [message, msg] = useState(""), [share, setShare] = useState("");
    useEffect(() => {
      try {
        localStorage.setItem("talent-atlas-v1-" + (hero || c), JSON.stringify(v));
      } catch {
      }
      setShare("");
    }, [c, hero, v]);
    const points = sum(v.a), remain = cap(v.lv) - points, bt = (b) => es ? branchES[b] || b : b;
    const delta = (i, k) => v.a.map((x, j) => i === j ? x + k : x);
    const can = (i, k) => valid(c, delta(i, k), v.lv);
    function apply(i, k) {
      if (can(i, k)) {
        set({ lv: v.lv, a: delta(i, k) });
        msg("");
      }
    }
    const invest = can(n.i, 1), refund = can(n.i, -1), missing = Math.max(0, (n.row - 1) * 5 - sum(branchNodes.filter((x) => x.row < n.row).map((x) => v.a[x.i])));
    function shareBuild() {
      let u = new URL(location.href);
      u.hash = "calculator?" + new URLSearchParams({ c, l: String(v.lv), r: v.a.join("") });
      setShare(u.href);
      navigator.clipboard?.writeText(u.href).catch(() => {
      });
    }
    const parents = (n.parents || []).map((i) => nodes[i]);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "atlas-controls" }, /* @__PURE__ */ React.createElement("label", null, t("Level", "Nivel"), " ", /* @__PURE__ */ React.createElement("select", { value: v.lv, onChange: (e) => {
      let lv = Number(e.target.value);
      if (cap(lv) < points) {
        msg(t("Refund points before lowering the level.", "Devuelve puntos antes de bajar el nivel."));
        return;
      }
      set({ ...v, lv });
      setRouteLv(lv);
      msg("");
    } }, Array.from({ length: 51 }, (_, i) => /* @__PURE__ */ React.createElement("option", { key: i }, i + 10)))), /* @__PURE__ */ React.createElement("div", { className: "points" }, /* @__PURE__ */ React.createElement("strong", null, remain), " ", t("points available", "puntos disponibles")), /* @__PURE__ */ React.createElement("button", { onClick: () => {
      set({ lv: v.lv, a: nodes.map(() => 0) });
      msg("");
    } }, t("Reset", "Reiniciar")), /* @__PURE__ */ React.createElement("button", { onClick: shareBuild }, t("Share build", "Compartir build"))), share && /* @__PURE__ */ React.createElement("label", { className: "shared-url" }, t("Build link", "Enlace de build"), /* @__PURE__ */ React.createElement("input", { readOnly: true, value: share, onFocus: (e) => e.target.select() })), hero && /* @__PURE__ */ React.createElement("div", { className: "route-control" }, /* @__PURE__ */ React.createElement("span", null, t(...notes[hero])), /* @__PURE__ */ React.createElement("label", null, t("Route level", "Nivel de ruta"), " ", /* @__PURE__ */ React.createElement("select", { value: routeLv, onChange: (e) => setRouteLv(Number(e.target.value)) }, Array.from({ length: 51 }, (_, i) => /* @__PURE__ */ React.createElement("option", { key: i }, i + 10)))), /* @__PURE__ */ React.createElement("button", { onClick: () => loadRoute(routeLv) }, t("Load at selected level", "Cargar al nivel elegido")), /* @__PURE__ */ React.createElement("button", { onClick: () => loadRoute(60) }, bs.map((b) => sum(trees[b].map((x) => full.a[x.i]))).join(" / ")), /* @__PURE__ */ React.createElement("div", { style: { flexBasis: "100%" } }, t("At level", "Al nivel"), " ", routeLv, ": ", /* @__PURE__ */ React.createElement("b", null, paths[hero][routeLv - 10]), routeLv < 60 && /* @__PURE__ */ React.createElement(React.Fragment, null, " \xB7 ", t("Next", "Siguiente"), ": ", paths[hero][routeLv - 9]))), /* @__PURE__ */ React.createElement("div", { className: "atlas-branches" }, bs.map((b, i) => /* @__PURE__ */ React.createElement("button", { key: b, className: i === branch ? "chosen" : "", style: { "--rune": colors[i] }, "aria-pressed": i === branch, onClick: () => {
      setBranch(i);
      select(null);
      showDetail(false);
      msg("");
    } }, bt(b), " ", /* @__PURE__ */ React.createElement("b", null, sum(trees[b].map((x) => v.a[x.i])))))), /* @__PURE__ */ React.createElement("div", { className: "atlas-layout" }, /* @__PURE__ */ React.createElement("div", { className: "node-field", style: { "--rune": colors[branch] } }, /* @__PURE__ */ React.createElement("svg", { "aria-hidden": "true", className: "wires", viewBox: "0 0 400 700", preserveAspectRatio: "none" }, branchNodes.flatMap((b) => (b.parents || []).map((i) => {
      let a = nodes[i], x = (a.col - 0.5) * 100, y = (a.row - 0.5) * 100, X = (b.col - 0.5) * 100, Y = (b.row - 0.5) * 100;
      return /* @__PURE__ */ React.createElement("path", { key: i + "-" + b.i, className: v.a[i] === a.max ? "lit" : "", d: "M" + x + " " + y + " V" + (Y - 50) + " H" + X + " V" + Y });
    }))), branchNodes.map((a) => /* @__PURE__ */ React.createElement("button", { className: "rune " + (v.a[a.i] ? "spent" : can(a.i, 1) ? "available" : "locked") + (a.i === n.i ? " inspected" : ""), key: a.i, style: { gridRow: a.row, gridColumn: a.col }, onClick: () => {
      select(a.i);
      showDetail(true);
      msg("");
    }, title: a.name, "aria-label": a.name + " " + v.a[a.i] + "/" + a.max, "aria-pressed": a.i === n.i }, /* @__PURE__ */ React.createElement(Art, { n: a }), /* @__PURE__ */ React.createElement("b", null, v.a[a.i], "/", a.max), /* @__PURE__ */ React.createElement("span", { className: "node-name" }, a.name)))), /* @__PURE__ */ React.createElement("aside", { className: "node-info" + (detail ? " mobile-open" : "") }, /* @__PURE__ */ React.createElement("button", { className: "compact-close", onClick: () => showDetail(false), "aria-label": t("Close", "Cerrar") }, "\xD7"), /* @__PURE__ */ React.createElement("div", { className: "selected-rune" }, /* @__PURE__ */ React.createElement(Art, { n })), /* @__PURE__ */ React.createElement("small", null, bt(bs[branch]), " \xB7 ", t("Tier", "Fila"), " ", n.row), /* @__PURE__ */ React.createElement("h3", null, n.name), /* @__PURE__ */ React.createElement("div", { className: "ranks" }, Array.from({ length: n.max }, (_, i) => /* @__PURE__ */ React.createElement("i", { className: i < v.a[n.i] ? "filled" : "", key: i }))), /* @__PURE__ */ React.createElement("p", null, t("Rank", "Rango"), " ", /* @__PURE__ */ React.createElement("b", null, v.a[n.i], " / ", n.max)), /* @__PURE__ */ React.createElement("div", { className: "adjust" }, /* @__PURE__ */ React.createElement("button", { "aria-label": t("Remove point", "Quitar punto"), disabled: !refund, onClick: () => apply(n.i, -1) }, "\u2212"), /* @__PURE__ */ React.createElement("button", { "aria-label": t("Add point", "A\xF1adir punto"), disabled: !invest, onClick: () => apply(n.i, 1) }, "+")), /* @__PURE__ */ React.createElement("p", { className: "reason" }, missing > 0 ? t("Earlier tiers need " + missing + " more points.", "Faltan " + missing + " puntos en filas previas.") : null, " ", parents.map((p) => /* @__PURE__ */ React.createElement("span", { key: p.i }, t("Requires", "Requiere"), " ", p.name, " ", p.max, "/", p.max, ". ")), !refund && v.a[n.i] > 0 ? t("Later talents depend on these points.", "Otros talentos dependen de estos puntos.") : null), /* @__PURE__ */ React.createElement("a", { href: "https://classicwowforever.com/talents/" + c + "/", target: "_blank", rel: "noreferrer" }, t("Class reference", "Referencia de clase")))), /* @__PURE__ */ React.createElement("p", { className: "atlas-foot", role: "status" }, message || t("Draft saved on this device. Select a talent to inspect and adjust its rank.", "Borrador guardado en este dispositivo. Elige un talento para ver y ajustar su rango.")));
  }
  window.ChroniclePlanner = Planner;
})();
