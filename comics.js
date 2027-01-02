// Each episode displays one selected illustration. Original panel descriptions and assets are retained.
const comicStrips = [
  {
    id: 'comic-2026-12-03', folder: '2026-12-03', character: 'Rayven Witherstorm',
    title: ['The Road Can Wait', 'El camino puede esperar'], cover: 3,
    published: '2026-12-03',
    synopsis: [
      "After consulting his map with a tauren, Rayven takes off his boots and decides the road can wait.",
      "Después de consultar el mapa con un tauren, Rayven se quita las botas y decide que el camino puede esperar."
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
    title: ['One Stitch', 'Una puntada'], cover: 4,
    published: '2026-12-04',
    synopsis: [
      "After healing a traveler’s hand, Rosaline mends his torn glove while he enjoys an apple.",
      "Después de curarle la mano a un viajero, Rosaline remienda su guante mientras él disfruta de una manzana."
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
    title: ['A Blue Feather', 'Una pluma azul'], cover: 3,
    published: '2026-12-05',
    synopsis: [
      "A blue jay leaves a feather behind. Rowan tucks it into his quiver before continuing his journey.",
      "Un arrendajo deja una pluma azul. Rowan la guarda en su carcaj antes de continuar el viaje."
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
    title: ['The Morning Watch', 'El relevo'], cover: 3,
    published: '2026-12-05',
    synopsis: [
      "Aveline shares a hot drink with the old sentry as dawn breaks over the snowy gate.",
      "Aveline comparte una bebida caliente con el viejo centinela mientras amanece sobre el portón nevado."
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
    title: ['By Lamplight', 'A la luz del farol'], cover: 4,
    published: '2026-12-05',
    synopsis: [
      "By the light of his lantern, Rayven quietly mends his satchel as dusk settles in.",
      "A la luz del farol, Rayven remienda su bolsa tranquilamente mientras cae la noche."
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
    title: ['A Change in the Wind', 'Cambio de viento'], cover: 2,
    published: '2026-12-06',
    synopsis: [
      "At camp, two soldiers find a dry spot beneath Aveline’s shield. For once, it is shelter rather than armor.",
      "En el campamento, dos soldados encuentran un rincón seco bajo el escudo de Aveline. Por una vez, sirve de refugio en lugar de armadura."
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
  },
  {
    id: 'comic-first-poison', folder: 'first-poison', character: 'Rayven Witherstorm',
    title: ['The First Vial', 'El primer frasco'], cover: 1,
    published: '2026-12-10',
    synopsis: [
      'After the ordeal of learning lockpicking, Rayven finally prepares his first poisons at Ravenholdt Manor.',
      'Después de la odisea de aprender cerrajería, Rayven por fin prepara sus primeros venenos en Ravenholdt Manor.'
    ],
    panels: [
      ['Rayven fills a vial of green poison by candlelight, with his two daggers resting on the workbench.', 'Rayven llena un frasco de veneno verde a la luz de las velas, con sus dos dagas sobre la mesa.']
    ]
  },
  {
    id: 'comic-economics-of-magic', folder: 'economics-of-magic', character: 'Luna Dreamshard',
    title: ['The Economics of Magic', 'La economía de la magia'], cover: 1,
    published: '2026-12-12',
    synopsis: [
      'Luna studies market trends to finance her training in Tailoring and Enchanting.',
      'Luna analiza las tendencias del mercado para financiar su formación en Sastrería y Encantamiento.'
    ],
    panels: [
      ['Luna studies charts by candlelight, surrounded by coins, fabric, and enchanting materials.', 'Luna estudia gráficas a la luz de las velas, rodeada de monedas, telas y materiales de encantamiento.']
    ]
  },
  {
    id: 'comic-healer-who-brought-thunder', folder: 'healer-who-brought-thunder', character: 'Aurora Dreamshard',
    title: ['The Healer Who Brought Thunder', 'La sanadora que trajo el trueno'], cover: 1,
    published: '2026-12-18',
    synopsis: [
      'Aurora signs up as a healer in Ragefire Chasm and surprises the party with her lightning. An illustrated interpretation of the level-15 adventure.',
      'Aurora se apunta como healer en Ragefire Chasm y sorprende al grupo con sus rayos. Interpretación ilustrada de la aventura al nivel 15.'
    ],
    panels: [
      ['In a lava-lit cavern, Aurora heals a shield-bearing ally and casts lightning.', 'En una caverna iluminada por lava, Aurora sana a un aliado con escudo y lanza un rayo.']
    ]
  },
  {
    id: 'comic-six-customers', folder: 'six-customers', character: 'Aurora Dreamshard',
    title: ['The Stopgap', 'El tapón'], published: '2026-12-19', cover: 1,
    synopsis: ['An imagined morning in the Barrens. Aurora gives a leaking pool a temporary repair.', 'Una mañana imaginada en Los Baldíos. Aurora improvisa un arreglo para un charco que pierde agua.'],
    panels: [['Aurora crouches on red clay, pressing her boot into the gap at the edge of a pool.', 'Aurora se agacha sobre la arcilla roja y presiona con la bota una abertura a la orilla del charco.']]
  },
  {
    id: 'comic-listen-again', folder: 'listen-again', character: 'Rowan Ravenshade',
    title: ['One More Step', 'Un paso más'], published: '2026-12-20', cover: 1,
    synopsis: ['At the Scarlet Raven Tavern, Rowan asks a watchwoman to take the same step again while he listens. An imagined scene.', 'En la taberna del Cuervo Escarlata, Rowan le pide a una guardia que vuelva a pisar en el mismo sitio mientras él escucha. Escena de ficción.'],
    panels: [['Rowan lowers his ear to the wooden floor beside a watchwoman testing a board with her boot.', 'Rowan acerca la oreja al piso de madera mientras una guardia tantea la tabla con la bota.']]
  },
  {
    id: 'comic-a-little-charge', folder: 'a-little-charge', character: 'Aurora Dreamshard',
    title: ['A Little Charge', 'Una chispa'], published: '2026-12-21', cover: 1,
    synopsis: ['In the Barrens, Aurora tries her lightning on the rim of her own shield. A scene from today’s fiction.', 'En Los Baldíos, Aurora prueba su electricidad en el borde de su propio escudo. Escena de la ficción de hoy.'],
    panels: [['A blue spark jumps from Aurora’s fingertips to the rim of the shield across her knees.', 'Una chispa azul salta de los dedos de Aurora al borde del escudo que tiene sobre las rodillas.']]
  },
  {
    id: 'comic-the-taurajo-headband', folder: 'the-taurajo-headband', character: 'Aurora Dreamshard',
    title: ['The Taurajo Headband', 'La banda de Taurajo'], published: '2026-12-22', cover: 1,
    synopsis: ['At Camp Taurajo, Aurora adjusts the headband she already owns. Sorrow Wing can wait. A scene from Eye of the Storm.', 'En Camp Taurajo, Aurora se acomoda la banda que ya tiene. Sorrow Wing puede esperar. Una escena de El ojo de la tormenta.'],
    panels: [['Aurora lifts one hand to the plain band across her silver hair, with the grasslands of Taurajo behind her.', 'Aurora se lleva una mano a la banda que le sujeta el pelo plateado. Detrás se extienden los pastizales de Taurajo.']]
  },
  {
    id: 'comic-the-loose-stem', folder: 'the-loose-stem', character: 'Celeste Dreamshard',
    title: ['The Bruised Stem', 'El tallo magullado'], published: '2026-12-23', cover: 1,
    synopsis: ['On a bench in Darnassus, Celeste loosens the string around the herbs she had picked out for Aurora. A scene from today’s fiction.', 'En una banca de Darnassus, Celeste afloja el cordel de las hierbas que había escogido para Aurora. Escena de la ficción de hoy.'],
    panels: [['Celeste loosens the string and examines a single stem from her bundle of herbs.', 'Celeste afloja el cordel y examina un tallo de su manojo de hierbas.']]
  },
  {
    id: 'comic-under-the-chair', folder: 'under-the-chair', character: 'Luna Dreamshard',
    title: ['Under the Chair', 'Debajo de la silla'], published: '2026-12-24', cover: 1,
    synopsis: ['Luna recognizes the slip of paper keeping a chair steady at the Alliance auction counter. A scene from the chronicle.', 'En la casa de subastas de la Alianza, Luna reconoce el papelito que calza una silla. Escena de la crónica.'],
    panels: [['Luna kneels beside a wooden chair and draws a folded receipt from under its leg.', 'Luna se arrodilla junto a una silla de madera y saca un recibo doblado de debajo de la pata.']]
  },
  {
    id: 'comic-let-it-run', folder: 'let-it-run', character: 'Aveline Ravenshade',
    title: ["Another Handspan","Otro palmo de sedal"], published: '2026-12-26', cover: 1, width: 900, height: 1600,
    synopsis: ["Aveline lets the line slip through her bare fingers as the fish turns under the bridge.","El pez da la vuelta bajo el puente y Aveline deja correr el sedal entre los dedos."],
    panels: [["Aveline lets out a handline from the canal steps as a fish turns in the water.","Aveline suelta sedal desde los escalones del canal mientras un pez da la vuelta en el agua."]]
  },
  {
    "id": "comic-a-finger-above-the-stone",
    "folder": "a-finger-above-the-stone",
    "character": "Celeste Dreamshard",
    "title": [
      "A Finger Above the Stone",
      "A un dedo del piso"
    ],
    "published": "2026-12-27",
    "cover": 1,
    "width": 900,
    "height": 1599,
    "synopsis": [
      "Celeste times her steps to a smith’s hammer as she leaves the High Seat.",
      "Al salir del Trono, Celeste acompasa sus pasos al martillo de un herrero."
    ],
    "panels": [
      [
        "Celeste carries her upright staff just clear of the stone as she passes through a dwarven doorway.",
        "Celeste pasa por un portal enano con el bastón vertical, sin que la punta toque la piedra."
      ]
    ]
  },
  {
    "id": "comic-three-fence-posts",
    "folder": "three-fence-posts",
    "character": "Celeste Dreamshard",
    "title": [
      "Three Fence Posts",
      "Tres postes de cerca"
    ],
    "published": "2026-12-28",
    "cover": 1,
    "width": 900,
    "height": 1599,
    "synopsis": [
      "Celeste waits for the crow to reach the red wool before crossing the field.",
      "Celeste espera a que el cuervo llegue a la hebra roja antes de cruzar el trigal."
    ],
    "panels": [
      [
        "Celeste slips through a gap in the fence as a crow rides away above the standing wheat.",
        "Celeste se cuela por un hueco en la cerca mientras el cuervo se aleja por encima del trigal."
      ]
    ]
  },
  {
    "id": "comic-hold-that-angle",
    "folder": "hold-that-angle",
    "character": "Rosaline Witherstorm",
    "title": [
      "Hold That Angle",
      "Quédate así"
    ],
    "published": "2026-12-29",
    "cover": 1,
    "width": 900,
    "height": 1439,
    "synopsis": [
      "Rosaline sits for a portrait by lamplight at Tarren Mill.",
      "En Molino Tarren, Rosaline posa para su hermano a la luz del farol."
    ],
    "panels": [
      [
        "Rayven raises a lantern beside Rosaline to cast her profile onto paper on a shutter.",
        "Rayven levanta el farol junto a Rosaline para proyectar su perfil sobre el papel en un postigo."
      ]
    ]
  },
  {
    "id": "comic-the-open-palm",
    "folder": "the-open-palm",
    "character": "Rowan Ravenshade",
    "title": [
      "An Open Palm",
      "La mano abierta"
    ],
    "published": "2026-12-30",
    "cover": 1,
    "width": 900,
    "height": 1439,
    "synopsis": [
      "Back on the snowy slope, Rowan gives Ghostfang room to approach.",
      "De vuelta en la cuesta nevada, Rowan le deja espacio a Ghostfang para acercarse."
    ],
    "panels": [
      [
        "Kneeling beneath snowy firs, Rowan holds out a bare hand toward Ghostfang.",
        "Arrodillado entre abetos nevados, Rowan le tiende la mano desnuda a Ghostfang."
      ]
    ]
  },
  {
    "id": "comic-the-ring-on-the-awl",
    "folder": "the-ring-on-the-awl",
    "character": "Luna Dreamshard",
    "title": [
      "The Ring on the Awl",
      "El anillo en la lezna"
    ],
    "published": "2026-12-31",
    "cover": 1,
    "width": 900,
    "height": 1599,
    "synopsis": [
      "Two women finish a quiet inspection at a leather stall on the Tradesmen’s Terrace.",
      "En un puesto del Bancal de los Mercaderes, dos mujeres terminan de examinar un anillo."
    ],
    "panels": [
      [
        "A leatherworker tips an awl so the ring slips into Luna’s waiting hand.",
        "Una talabartera inclina la lezna para deslizar el anillo hasta la mano de Luna."
      ]
    ]
  },
  {
    "id": "comic-two-cups-of-water",
    "folder": "two-cups-of-water",
    "character": "Aurora Dreamshard",
    "title": [
      "Two Cups of Water",
      "Dos tazas de agua"
    ],
    "published": "2027-01-01",
    "cover": 1,
    "width": 900,
    "height": 1599,
    "synopsis": [
      "With the cork still in place, Aurora finds a way to put a little colour into the toast.",
      "Con la botella todavía sellada, Aurora encuentra cómo darle un poco de color al brindis."
    ],
    "panels": [
      [
        "Aurora holds the wine bottle up to the fire, casting a plum-red patch of light into the troll’s cup.",
        "Aurora sostiene la botella a contraluz y una mancha color ciruela cae sobre la taza del trol."
      ]
    ]
  },
  {
    "id": "comic-leave-room-for-the-answer",
    "folder": "leave-room-for-the-answer",
    "character": "Celeste Dreamshard",
    "title": [
      "Room for an Answer",
      "Sitio para la respuesta"
    ],
    "published": "2027-01-02",
    "cover": 1,
    "width": 900,
    "height": 1600,
    "synopsis": [
      "Celeste folds a sketch into the letter she is writing to Luna in Elwynn.",
      "Celeste guarda un dibujo dentro de la carta que le escribe a Luna en Elwynn."
    ],
    "panels": [
      [
        "Celeste tucks her small drawing into a half-folded letter beside a camp lantern.",
        "Celeste mete el dibujo en la carta a medio doblar junto al farol del campamento."
      ]
    ]
  }
];

(() => {
  if(document.getElementById('episode')){
    const image=document.getElementById('illustration');
    const captions={
      'comic-blue-feather':'Rowan guarda en su carcaj la pluma azul que dejó un arrendajo.',
      'comic-2026-12-06':'Aveline les presta a dos soldados el único techo seco del campamento, su escudo.',
      'comic-98-chests':'Rayven solo quería envenenar sus dagas y ya va por el cofre número 98.',
      'comic-six-customers':'Aurora improvisa una reparación para un charco que pierde agua en Los Baldíos.',
      'comic-the-taurajo-headband':'Aurora se acomoda la banda en Camp Taurajo mientras Sorrow Wing espera.',
      'comic-the-ring-on-the-awl':'Luna extiende la mano para recoger el anillo que resbala por la lezna de la talabartera.',
      'comic-two-cups-of-water':'Aurora le pone vino a la taza del trol sin destapar la botella, tan solo acercándola al fuego.'
    };
    const last=comicStrips.length-1;
    let pos=last;
    function show(n){
      pos=n;
      const strip=comicStrips[n];
      const en=document.documentElement.lang==='en', i=en?0:1;
      const english={
       'comic-blue-feather':'Rowan tucks a blue jay’s feather into his quiver.',
       'comic-2026-12-06':'Aveline lends two soldiers the only dry roof in camp, her shield.',
       'comic-98-chests':'Rayven only wanted to poison his daggers, and he’s already on chest number 98.',
       'comic-six-customers':'Aurora improvises a fix for a leaking puddle in the Barrens.',
       'comic-the-taurajo-headband':'Aurora adjusts her headband at Camp Taurajo while Sorrow Wing waits.',
       'comic-the-ring-on-the-awl':'Luna holds out her hand as the ring slips off the leatherworker’s awl.',
       'comic-two-cups-of-water':'Aurora pours wine into the troll’s cup without uncorking the bottle, just by holding it near the fire.'
      };
      image.alt=strip.panels[strip.cover-1]?.[i]||strip.title[i];
      image.src='comics/'+strip.folder+'/'+strip.cover+'.webp';
      document.getElementById('caption').textContent=(en?english:captions)[strip.id]||strip.synopsis[i].split(/(?<=\.)\s/)[0];
      document.getElementById('prev').disabled=n===0;
      document.getElementById('next').disabled=n===last;
      document.getElementById('edition').textContent=new Date(strip.published+'T12:00:00').toLocaleDateString(en?'en-US':'es-MX',{dateStyle:'medium'});
    }
    function readHash(){
      const i=comicStrips.findIndex(s=>s.id===location.hash.slice(1).split('?')[0]);
      if(i>=0||!location.hash)show(i<0?last:i);
    }
    document.querySelector('#episode nav').onclick=e=>{
      const id=e.target.id;
      if(!['prev','shuffle','next'].includes(id))return;
      const n=id==='shuffle'?(pos+1+Math.floor(Math.random()*last))%comicStrips.length:pos+(id==='prev'?-1:1);
      location.hash=comicStrips[n].id;
    };
    window.addEventListener('armorylanguage',()=>show(pos));
    show(last);
    readHash();
    window.addEventListener('hashchange',readHash);
    return;
  }
  const main = document.querySelector('main');
  const gallery = document.querySelector('#comics');
  const localized = ([en, es]) => `<span lang="en">${en}</span><span lang="es">${es}</span>`;
  const dateFormats = ['en-US', 'es-MX'].map(locale =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' })
  );
  const panelPath = (strip, number) => `comics/${strip.folder}/${number}.webp`;
  const covers = comicStrips.map(strip => `
    <a class="comic-cover" href="#${strip.id}">
      <img src="${panelPath(strip, strip.cover)}" width="${strip.width || 623}" height="${strip.height || 623}" loading="lazy" alt="">
      <h2>${localized(strip.title)}</h2><p class="sub">${strip.character}</p>
    </a>`).join('');
  gallery.innerHTML = `<h1>${localized(['Comics', 'Cómics'])}</h1><div class="comic-shelf">${covers}</div>`;

  function turnLink(strip, label) {
    const text = localized(label);
    return strip ? `<a href="#${strip.id}">${text}</a>` : `<span class="unavailable" aria-disabled="true">${text}</span>`;
  }

  function navigation(index) {
    return `<nav class="comic-turn" aria-label="Episode navigation" data-nav-en="Episode navigation" data-nav-es="Navegación de episodios">
      ${turnLink(comicStrips[index - 1], ['Previous', 'Anterior'])}
      <button type="button" data-random-from="${index}" ${comicStrips.length === 1 ? 'disabled' : ''}>${localized(['Random', 'Al azar'])}</button>
      ${turnLink(comicStrips[index + 1], ['Next', 'Siguiente'])}
    </nav>`;
  }

  window.ComicViewPicker = function ComicViewPicker({ lang }) {
    const { React, createPortal } = window.ChronicleUI;
    const [wide, setWide] = React.useState(false);
    const labels = lang === 'es' ? ['Ampliar imagen', 'Reducir imagen'] : ['Enlarge image', 'Reduce image'];

    function toggleSize() {
      main.dataset.readerView = wide ? 'compact' : 'wide';
      setWide(!wide);
    }

    return Array.from(main.querySelectorAll('.comic-view-picker'), host => createPortal(
      React.createElement('button', {
        type: 'button', className: 'comic-size-link', onClick: toggleSize,
        'aria-controls': host.dataset.panels
      }, labels[wide ? 1 : 0]), host, host.id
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
    const [en, es] = strip.panels[strip.cover - 1];
    const frames = `<img width="${strip.width || 623}" height="${strip.height || 623}" loading="lazy" decoding="async" src="${panelPath(strip, strip.cover)}"
           alt="${en}" data-comic-en="${en}" data-comic-es="${es}">`;
    const date = new Date(strip.published + 'T00:00:00Z');
    section.innerHTML = `<article class="silent-strip">
      <h1>${localized(strip.title)}</h1>
      <div class="comic-byline"><a href="#${strip.character.split(' ')[0].toLowerCase()}">${strip.character}</a>
        <span aria-hidden="true">·</span> <a href="#comics">${localized(['Comic archive', 'Archivo de cómics'])}</a>
        <div class="comic-view-picker" id="${strip.id}-view" data-panels="${strip.id}-panels"></div>
      </div>
      ${navigation(index)}
      <div class="comic-panels" id="${strip.id}-panels">${frames}</div>
      <div class="comic-note">
        <p>${localized(strip.synopsis)}</p>
        <div class="comic-date">${localized(['Published', 'Publicado el'])}
          <time datetime="${strip.published}">${localized(dateFormats.map(format => format.format(date)))}</time>
        </div>
      </div>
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
    const leadImage = link.classList.contains('feature') ? article.querySelector('figure img') : null;
    return [`<article>
      ${details ? `<div class="sub">${details}</div>` : ''}
      <h3><a href="${link.hash}" data-story="${link.hash}">${title}</a></h3>
      ${leadImage ? `<a href="${link.hash}" data-story="${link.hash}">${leadImage.outerHTML}</a>` : ''}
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
