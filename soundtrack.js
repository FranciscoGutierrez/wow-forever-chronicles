(() => {
  "use strict";
  const tracks = {
    luna: ["Whispers of the Arcane", "Celesta, harp and airy flute", "Celesta, arpa y flauta", 49],
    aurora: ["Heart of the Storm", "Horns, woodwinds and thunderous percussion", "Trompas, viento madera y percusión", 39],
    aveline: ["The Last Guardian", "Brass, strings and martial drums", "Metales, cuerdas y tambores marciales", 41],
    rowan: ["The Lonely Wanderer", "Acoustic guitar and violin", "Guitarra acústica y violín", 53],
    rosaline: ["Faith Beyond Death", "Organ, choir and low strings", "Órgano, coro y cuerdas graves", 56],
    rayven: ["Blood and Silence", "Pizzicato strings and shadowy woodwinds", "Cuerdas en pizzicato y vientos sombríos", 37],
    scarlet: ["The Blackrose Covenant", "Harpsichord, cello and choir", "Clavecín, violonchelo y coro", 45],
    celeste: ["The Eternal Mother", "Flutes, harp and gentle orchestral textures", "Flautas, arpa y texturas orquestales suaves", 60]
  };
  const players = [];
  const base = new URL("./soundtracks/", document.baseURI);
  const bilingual = (en, es) => {
    const fragment = document.createDocumentFragment();
    for (const [lang, phrase] of [["en", en], ["es", es]]) {
      const span = document.createElement("span");
      span.lang = lang; span.textContent = phrase;
      fragment.append(span);
    }
    return fragment;
  };
  const style = document.createElement("style");
  style.textContent = `
    .character-soundtrack {display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,340px);align-items:center;gap:12px 24px;padding:16px 20px;margin:0 0 1.5rem;border:1px solid var(--rule);border-radius:5px;background:color-mix(in srgb,var(--gold) 5%,transparent);font-family:system-ui,sans-serif}
    .character-soundtrack .soundtrack-copy {min-width:0}
    .character-soundtrack h2 {font-family:Georgia,serif;font-size:clamp(1.25rem,2.4vw,1.65rem);line-height:1.2;letter-spacing:-.025em;margin:4px 0}
    .character-soundtrack p {font-size:.8rem;color:var(--muted);margin:0}
    .character-soundtrack audio {width:100%;height:42px;display:block;color-scheme:light}
    .character-soundtrack .soundtrack-controls {min-width:0}
    .character-soundtrack .soundtrack-loop {display:flex;align-items:center;gap:6px;width:max-content;font-size:.75rem;color:var(--muted);margin-top:5px}
    .character-soundtrack input {accent-color:var(--gold)}
    .character-soundtrack .soundtrack-error {color:var(--paper);margin-top:5px}
    @media(max-width:650px){.character-soundtrack{grid-template-columns:1fr;padding:14px;gap:10px}.character-soundtrack audio{height:40px}}
    .blackrose-placeholder{background:radial-gradient(ellipse at 50% 25%,#632e43,#2f1929 50%,#170e19);min-height:100px}
    #scarlet .reporthead{display:block}
  `;
  document.head.append(style);
  for (const [id, [title, en, es, duration]] of Object.entries(tracks)) {
    const page = document.getElementById(id);
    const header = page?.querySelector(".reporthead");
    if (!header || page.querySelector(".character-soundtrack")) continue;
    const card = document.createElement("section");
    card.className = "character-soundtrack";
    card.setAttribute("aria-labelledby", "soundtrack-title-" + id);
    const copy = document.createElement("div"); copy.className = "soundtrack-copy";
    const label = document.createElement("div"); label.className = "label"; label.append(bilingual("Original soundtrack", "Banda sonora original"));
    const heading = document.createElement("h2"); heading.id = "soundtrack-title-" + id; heading.textContent = title;
    const desc = document.createElement("p"); desc.append(bilingual(en, es), " · " + Math.floor(duration/60) + ":" + String(duration%60).padStart(2,"0"));
    copy.append(label, heading, desc);
    const controls = document.createElement("div"); controls.className = "soundtrack-controls";
    const audio = document.createElement("audio");
    audio.controls = true; audio.preload = "none"; audio.src = new URL(id + ".mp3", base).href;
    audio.setAttribute("aria-label", title);
    audio.setAttribute("controlsList", "nodownload");
    const loopLabel = document.createElement("label"); loopLabel.className = "soundtrack-loop";
    const loop = document.createElement("input"); loop.type = "checkbox";
    loop.addEventListener("change", () => { audio.loop = loop.checked; });
    loopLabel.append(loop, bilingual("Repeat", "Repetir"));
    const error = document.createElement("p"); error.className = "soundtrack-error"; error.hidden = true;
    error.setAttribute("role", "status"); error.append(bilingual("Audio unavailable. Reload and try again.", "Audio no disponible. Recarga e inténtalo de nuevo."));
    audio.addEventListener("error", () => { error.hidden = false; });
    audio.addEventListener("playing", () => { error.hidden = true; });
    audio.addEventListener("play", () => { for (const other of players) if (other.audio !== audio) other.audio.pause(); });
    controls.append(audio, loopLabel, error); card.append(copy, controls);
    header.after(card);
    players.push({id,audio});
  }
  window.addEventListener("hashchange", () => {
    const page = location.hash.slice(1).split("?")[0];
    for (const {id,audio} of players) if (id !== page) audio.pause();
  });
})();
