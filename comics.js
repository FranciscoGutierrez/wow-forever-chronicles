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
  const panelPath = (strip, number) => `comics/${strip.folder}/${number}.webp`;
  const covers = comicStrips.map(strip => `
    <a class="comic-cover" href="#${strip.id}">
      <img src="${panelPath(strip, strip.cover)}" width="623" height="623" loading="lazy" alt="">
      <h2>${localized(strip.title)}</h2><p class="sub">${strip.character}</p>
    </a>`).join('');
  gallery.innerHTML = `<h1>${localized(['Comics', 'Cómics'])}</h1><div class="comic-shelf">${covers}</div>`;

  function turnLink(strip, label) {
    const text = localized(label);
    return strip ? `<a href="#${strip.id}">${text}</a>` : `<span class="unavailable" aria-disabled="true">${text}</span>`;
  }

  function navigation(index, position) {
    const last = comicStrips.length - 1;
    const name = position === 'top'
      ? ['Episode navigation', 'Navegación de episodios']
      : ['Episode navigation after the strip', 'Navegación al final de la tira'];
    return `<nav class="comic-turn" aria-label="${name[0]}" data-nav-en="${name[0]}" data-nav-es="${name[1]}">
      ${turnLink(index > 0 && comicStrips[0], ['First', 'Primero'])}
      ${turnLink(comicStrips[index - 1], ['Previous', 'Anterior'])}
      <button type="button" data-random-from="${index}" ${last === 0 ? 'disabled' : ''}>${localized(['Random', 'Al azar'])}</button>
      ${turnLink(comicStrips[index + 1], ['Next', 'Siguiente'])}
      ${turnLink(index < last && comicStrips[last], ['Latest', 'Último'])}
    </nav>`;
  }

  const views = [
    ['compact', ['Compact', 'Compacta']],
    ['wide', ['Large grid', 'Cuadrícula grande']],
    ['strip', ['Vertical strip', 'Tira vertical']]
  ];

  function viewSelector(id) {
    const options = views.map(([value, label]) =>
      `<button type="button" data-comic-view="${value}" aria-pressed="${value === 'compact'}" aria-controls="${id}-panels">${localized(label)}</button>`
    ).join('');
    return `<div class="comic-views" role="group" aria-labelledby="${id}-view-label">
      <span id="${id}-view-label">${localized(['View', 'Vista'])}</span>
      <div class="comic-view-options">${options}</div>
    </div>`;
  }

  main.addEventListener('click', event => {
    const viewButton = event.target.closest('[data-comic-view]');
    if (viewButton) {
      const view = viewButton.dataset.comicView;
      main.dataset.readerView = view;
      main.querySelectorAll('[data-comic-view]').forEach(option => {
        option.setAttribute('aria-pressed', String(option.dataset.comicView === view));
      });
      return;
    }
    const button = event.target.closest('[data-random-from]');
    if (!button) return;
    const otherStrips = comicStrips.filter((strip, index) => index !== Number(button.dataset.randomFrom));
    const choice = otherStrips[Math.floor(Math.random() * otherStrips.length)];
    if (choice) location.hash = choice.id;
  });

  comicStrips.forEach((strip, index) => {
    const section = document.createElement('section');
    section.className = 'page comic-page';
    section.id = strip.id;
    section.hidden = true;
    const frames = strip.panels.map(([en, es], i) => `
      <img width="623" height="623" loading="lazy" decoding="async" src="${panelPath(strip, i + 1)}"
           alt="${en}" data-comic-en="${en}" data-comic-es="${es}">`).join('');
    section.innerHTML = `<article class="silent-strip">
      <h1>${localized(strip.title)}</h1>
      <p class="comic-byline"><a href="#${strip.character.split(' ')[0].toLowerCase()}">${strip.character}</a>
        <span aria-hidden="true">·</span> <a href="#comics">${localized(['Comic archive', 'Archivo de cómics'])}</a></p>
      ${navigation(index, 'top')}
      ${viewSelector(strip.id)}
      <div class="comic-panels" id="${strip.id}-panels">${frames}</div>
      ${navigation(index, 'bottom')}
    </article>`;
    main.append(section);
  });

  window.setComicLanguage = lang => {
    document.querySelectorAll('.comic-turn').forEach(nav => {
      nav.setAttribute('aria-label', lang === 'es' ? nav.dataset.navEs : nav.dataset.navEn);
    });
    document.querySelectorAll('[data-comic-en]').forEach(img => {
      img.alt = lang === 'es' ? img.dataset.comicEs : img.dataset.comicEn;
    });
  };
})();
