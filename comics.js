// Each panel has a visual description in both reading languages.
const comicStrips = [
  {
    id: 'comic-2026-12-03', folder: '2026-12-03', character: 'Rayven Witherstorm',
    title: ['The Road Can Wait', 'El camino puede esperar'], cover: 4,
    published: '2026-12-03',
    synopsis: [
      "Rayven studies his map at a fork in the road. A tauren knows the way, but a nearby pool catches the rogue’s eye.",
      "Rayven consulta el mapa en una bifurcación. Un tauren conoce el camino, pero una poza cercana le llama la atención al pícaro."
    ],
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
    published: '2026-12-04',
    synopsis: [
      "Rosaline lays her greatsword in the grass to tend a traveler’s wounded hand. His glove has seen better days, too.",
      "Rosaline deja el espadón en la hierba para curarle la mano a un viajero. Su guante también ha visto mejores días."
    ],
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
    published: '2026-12-05',
    synopsis: [
      "While Rowan laces his boot, a blue jay watches him from a mossy log. For a moment, the hunter has company.",
      "Mientras Rowan se ata la bota, un arrendajo azul lo observa desde un tronco cubierto de musgo. Por un momento, el cazador tiene compañía."
    ],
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
    published: '2026-12-05',
    synopsis: [
      "Dawn finds the sentry at the snowy gate, blowing on his hands. Aveline comes out of the kitchen carrying two steaming mugs.",
      "Amanece en el portón nevado. El centinela se sopla las manos y Aveline sale de la cocina con dos tazas humeantes."
    ],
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
    published: '2026-12-05',
    synopsis: [
      "Dusk catches Rayven with a satchel to mend. Before he can thread a needle, he needs a little light.",
      "El anochecer sorprende a Rayven con la bolsa por remendar. Antes de enhebrar la aguja, necesita un poco de luz."
    ],
    panels: [
      ['At dusk Rayven sits down beside his lantern and open satchel.', 'Al caer la tarde, Rayven se sienta junto a su farol y su bolsa abierta.'],
      ['He wipes soot off a glass pane with a rag.', 'Con un trapo limpia el hollín del cristal.'],
      ['Rayven lights the wick. A little flame glows behind the glass.', 'Rayven enciende la mecha. La llama brilla detrás del cristal.'],
      ['By the light of the lantern, he mends his satchel.', 'A la luz del farol, se pone a remendar la bolsa.']
    ]
  },
  {
    id: 'comic-2026-12-06', folder: '2026-12-06', character: 'Aveline Ravenshade',
    title: ['A Change in the Wind', 'Cambio de viento'], cover: 1,
    published: '2026-12-06',
    synopsis: [
      'At camp, two soldiers find a dry spot behind Aveline’s shield. Then the rain starts coming from the other side.',
      'En el campamento, dos soldados encuentran un rincón seco detrás del escudo de Aveline. Entonces empieza a llover del otro lado.'
    ],
    panels: [
      ['Aveline rests the rim of her shield in the mud as rain slants across the tents.', 'Aveline apoya el canto del escudo en el barro mientras la lluvia cae de lado sobre las tiendas.'],
      ['Two soldiers crouch beside Aveline under the tilted shield.', 'Dos soldados se agachan junto a Aveline bajo el escudo inclinado.'],
      ['Rain strikes her other cheek. Aveline plants her feet and turns the shield with both hands.', 'La lluvia le pega en la otra mejilla. Aveline afirma los pies y gira el escudo con ambas manos.'],
      ['A whole line of soldiers crouches behind the shield. Aveline looks back over her shoulder and smiles.', 'Toda una fila de soldados se acomoda detrás del escudo. Aveline mira por encima del hombro y sonríe.']
    ]
  },
  {
    id: 'comic-98-chests', folder: '98-chests', character: 'Rayven Witherstorm',
    title: ['98 Chests Later', '98 cofres después'], cover: 1,
    published: '2026-12-09',
    synopsis: [
      'When you want to learn poisons, but Azeroth makes you study locksmithing first. Lockpicking: 2 / 100.',
      'Cuando quieres aprender a envenenar tus dagas, pero Azeroth te obliga a estudiar cerrajería. Lockpicking: 2 / 100.'
    ],
    panels: [
      ['Rayven picks a lock in a pirate ship hold near Ratchet, surrounded by a mountain of chests.', 'Rayven fuerza una cerradura en la bodega de un barco pirata cerca de Ratchet, rodeado por una montaña de cofres.']
    ]
  }
];

(() => {
  const main = document.querySelector('main');
  const gallery = document.querySelector('#comics');
  const localized = ([en, es]) => `<span lang="en">${en}</span><span lang="es">${es}</span>`;
  const dateFormats = ['en-US', 'es-MX'].map(locale =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' })
  );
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

  // Render through the site's ConfigProvider so the reader follows its theme.
  window.ComicViewPicker = function ComicViewPicker({ lang }) {
    const { React, Select, createPortal } = window.ChronicleUI;
    const [view, setView] = React.useState('compact');
    const es = lang === 'es';
    const options = [
      { value: 'compact', label: es ? 'Compacta' : 'Compact', short: es ? 'Compacta' : 'Compact' },
      { value: 'wide', label: es ? 'Cuadrícula grande' : 'Large grid', short: es ? 'Amplia' : 'Large grid' },
      { value: 'strip', label: es ? 'Tira vertical' : 'Vertical strip', short: 'Vertical' }
    ];
    function changeView(value) {
      main.dataset.readerView = value;
      setView(value);
    }
    return Array.from(main.querySelectorAll('.comic-view-picker'), host => createPortal(
      React.createElement(Select, {
        'aria-label': es ? 'Vista del cómic' : 'Comic view',
        size: 'small', value: view, options, optionLabelProp: 'short',
        popupMatchSelectWidth: false, virtual: false, onChange: changeView
      }), host, host.id
    ));
  };

  main.addEventListener('click', event => {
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
    const date = new Date(strip.published + 'T00:00:00Z');
    section.innerHTML = `<article class="silent-strip">
      <h1>${localized(strip.title)}</h1>
      <div class="comic-byline"><a href="#${strip.character.split(' ')[0].toLowerCase()}">${strip.character}</a>
        <span aria-hidden="true">·</span> <a href="#comics">${localized(['Comic archive', 'Archivo de cómics'])}</a>
        <div class="comic-view-picker" id="${strip.id}-view"></div>
      </div>
      ${navigation(index, 'top')}
      <div class="comic-panels" ${strip.panels.length === 1 ? 'style="grid-template-columns:minmax(0,1fr);max-width:623px;margin-inline:auto"' : ''} id="${strip.id}-panels">${frames}</div>
      <div class="comic-note">
        <p>${localized(strip.synopsis)}</p>
        <div class="comic-date">${localized(['Published', 'Publicado el'])}
          <time datetime="${strip.published}">${localized(dateFormats.map(format => format.format(date)))}</time>
        </div>
      </div>
      ${navigation(index, 'bottom')}
    </article>`;
    main.append(section);
  });

  // Use the Chronicles index for editorial order and the articles for their excerpts.
  const blog = document.createElement('section');
  blog.className = 'comic-blog';
  blog.hidden = true;
  blog.setAttribute('aria-labelledby', 'comic-blog-title');
  const stories = Array.from(document.querySelectorAll('#chronicles > a[href^="#"]')).flatMap(link => {
    const article = document.getElementById(link.hash.slice(1))?.querySelector('.reading');
    if (!article) return [];
    const title = article.querySelector('h1').innerHTML;
    const details = article.querySelector('.label')?.innerHTML;
    const excerpt = article.querySelector('p:not(.label)')?.innerHTML;
    return [`<article>
      ${details ? `<div class="sub">${details}</div>` : ''}
      <h3><a href="${link.hash}" data-story="${link.hash}">${title}</a></h3>
      ${excerpt ? `<p>${excerpt}</p>` : ''}
    </article>`];
  });
  blog.innerHTML = `<h2 id="comic-blog-title">${localized(['From the blog', 'Entradas del blog'])}</h2>${stories.join('')}`;
  main.append(blog);

  const backToComic = document.createElement('a');
  backToComic.className = 'back-to-comic';
  backToComic.innerHTML = localized(['← Back to comic', '← Volver al cómic']);
  window.updateComicBlog = page => {
    blog.hidden = !page.classList.contains('comic-page') || !stories.length;
    if (!blog.hidden) {
      blog.querySelectorAll('[data-story]').forEach(link => {
        link.href = `${link.dataset.story}?from=${page.id}`;
      });
    }
    backToComic.remove();
    const source = new URLSearchParams(location.hash.split('?')[1]).get('from');
    const reading = page.querySelector('.reading');
    if (reading && comicStrips.some(strip => strip.id === source)) {
      backToComic.href = '#' + source;
      reading.prepend(backToComic);
    }
  };

  window.setComicLanguage = lang => {
    document.querySelectorAll('.comic-turn').forEach(nav => {
      nav.setAttribute('aria-label', lang === 'es' ? nav.dataset.navEs : nav.dataset.navEn);
    });
    document.querySelectorAll('[data-comic-en]').forEach(img => {
      img.alt = lang === 'es' ? img.dataset.comicEs : img.dataset.comicEn;
    });
  };
})();
