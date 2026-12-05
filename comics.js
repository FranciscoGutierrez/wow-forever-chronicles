// Each panel has a visual description in both reading languages.
const comicStrips = [
  {
    id: 'comic-2026-12-03', folder: '2026-12-03', character: 'Rayven Witherstorm',
    title: ['The Road Can Wait', 'El camino puede esperar'], cover: 4,
    panels: [
      ['Rayven opens a map beside a tauren at a fork in the road.', 'Rayven abre un mapa junto a un tauren en una bifurcación.'],
      ['The tauren points down the dusty road.', 'El tauren señala el camino polvoriento.'],
      ['Rayven sits barefoot beside the pool. His boots and map lie on the bank.', 'Rayven se sienta descalzo junto a la poza. Deja las botas y el mapa en la orilla.'],
      ['The tauren sets down his pack and joins Rayven. Dragonflies hover over the water.', 'El tauren deja su mochila y se sienta junto a Rayven. Las libélulas vuelan sobre el agua.']
    ]
  },
  {
    id: 'comic-2026-12-04', folder: '2026-12-04', character: 'Rosaline Witherstorm',
    title: ['One Stitch', 'Una puntada'], cover: 3,
    panels: [
      ['Rosaline sets down her greatsword and takes the traveler’s wounded hand.', 'Rosaline deja el espadón en la hierba y toma la mano herida del viajero.'],
      ['Golden light gathers under her fingers. The cut closes.', 'Una luz dorada se concentra bajo sus dedos. El corte se cierra.'],
      ['The traveler holds up his empty glove. They both look at the tear across its palm.', 'El viajero levanta el guante vacío. Los dos miran el tajo en la palma.'],
      ['Rosaline stitches the glove in her lap. Beside her, the traveler holds an apple in his healed hand and takes a bite.', 'Rosaline se sienta a coser el guante. A su lado, el viajero sostiene una manzana con la mano que ella le curó y le da una mordida.']
    ]
  },
  {
    id: 'comic-blue-feather', folder: 'blue-feather', character: 'Rowan Ravenshade',
    title: ['A Blue Feather', 'Una pluma azul'], cover: 1,
    panels: [
      ['Rowan laces his boot. A jay watches from a mossy log.', 'Rowan se ata la bota. Un arrendajo lo observa desde un tronco cubierto de musgo.'],
      ['The bird takes flight. A blue feather lies beside Rowan’s boot.', 'El ave levanta el vuelo. Una pluma azul queda junto a la bota de Rowan.'],
      ['Rowan tucks the striped feather into his quiver.', 'Rowan acomoda la pluma rayada en su carcaj.'],
      ['He walks down the forest path with the feather among his arrows. The jay perches overhead.', 'Se interna en el bosque con la pluma entre las flechas. El arrendajo lo mira desde una rama.']
    ]
  },
  {
    id: 'comic-changing-watch', folder: 'changing-watch', character: 'Aveline Ravenshade',
    title: ['The Morning Watch', 'El relevo'], cover: 2,
    panels: [
      ['An older sentry warms his hands with his breath at the snowy gate.', 'Un centinela se calienta las manos con el aliento junto al portón nevado.'],
      ['Aveline steps out of a warm kitchen carrying two steaming mugs.', 'Aveline sale de la cocina con dos tazas humeantes.'],
      ['They stand together with their mugs as dawn breaks.', 'Los dos reciben el amanecer con una taza entre las manos.'],
      ['The sentry heads inside. Aveline stays by the wall, facing the rising sun.', 'El centinela vuelve al interior. Aveline se queda de guardia frente al amanecer.']
    ]
  },
  {
    id: 'comic-lamplight', folder: 'lamplight', character: 'Rayven Witherstorm',
    title: ['By Lamplight', 'A la luz del farol'], cover: 3,
    panels: [
      ['At dusk Rayven sits down beside his lantern and open satchel.', 'Al caer la tarde, Rayven se sienta junto a su farol y su bolsa abierta.'],
      ['He wipes soot off a glass pane with a rag.', 'Con un trapo limpia el hollín del cristal.'],
      ['Rayven lights the wick. A little flame glows behind the glass.', 'Rayven enciende la mecha. La llama brilla detrás del cristal.'],
      ['By the light of the lantern, he mends his satchel.', 'A la luz del farol, se pone a remendar la bolsa.']
    ]
  }
];

(() => {
  const main = document.querySelector('main');
  const gallery = document.querySelector('#comics');
  const localized = ([en, es]) => `<span lang="en">${en}</span><span lang="es">${es}</span>`;
  const link = (id, label) => `<a href="#${id}">${localized(label)}</a>`;
  const panelPath = (strip, number) => `comics/${strip.folder}/${number}.webp`;
  const covers = comicStrips.map(strip => `
    <a class="comic-cover" href="#${strip.id}">
      <img src="${panelPath(strip, strip.cover)}" width="623" height="623" loading="lazy" alt="">
      <h2>${localized(strip.title)}</h2><p class="sub">${strip.character}</p>
    </a>`).join('');
  gallery.innerHTML = `<h1>${localized(['Comics', 'Cómics'])}</h1><div class="comic-shelf">${covers}</div>`;

  comicStrips.forEach((strip, index) => {
    const section = document.createElement('section');
    section.className = 'page';
    section.id = strip.id;
    section.hidden = true;
    const frames = strip.panels.map(([en, es], i) => `
      <img width="623" height="623" loading="lazy" decoding="async" src="${panelPath(strip, i + 1)}"
           alt="${en}" data-comic-en="${en}" data-comic-es="${es}">`).join('');
    const previous = comicStrips[index - 1];
    const next = comicStrips[index + 1];
    section.innerHTML = `<article class="silent-strip">
      ${link('comics', ['← All comics', '← Todos los cómics'])}
      <h1>${localized(strip.title)}</h1>
      <p class="sub"><a href="#${strip.character.split(' ')[0].toLowerCase()}">${strip.character}</a></p>
      <div class="comic-panels">${frames}</div>
      <div class="comic-turn">${previous ? link(previous.id, previous.title.map(t => '← ' + t)) : ''}
      ${next ? link(next.id, next.title.map(t => t + ' →')) : link('comics', ['All comics →', 'Todos los cómics →'])}</div>
    </article>`;
    main.append(section);
  });

  window.setComicLanguage = lang => {
    document.querySelectorAll('[data-comic-en]').forEach(img => {
      img.alt = lang === 'es' ? img.dataset.comicEs : img.dataset.comicEn;
    });
  };
})();
