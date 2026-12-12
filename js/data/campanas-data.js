window.HUMMUN_CAMPAIGNS = [
  {
    id: "chascarillos",
    title: "Los Chascarrillos",
    format: "Campaña Principal",
    status: "wip",
    statusLabel: "Campaña Principal • En Progreso",
    level: "Nivel 8",
    slots: "Grupo Activo (Fir, Fawn, Urkan)",
    dmId: "dm-tikamaro",
    authorizedEditors: ["tikamaro139@gmail.com", "josedavidbolandipadilla@gmail.com", "lavandraz@hummun.org"],
    youtubeUrl: "https://www.youtube.com",
    summary: "Las crónicas de un grupo improbable que recorre los confines de Hummun entre reliquias primigenias, pactos rotos y batallas épicas.",
    loreMain: "En el mundo de Hummun, donde las antiguas deidades primigenias aún dejan ecos sobre la tierra y los reinos mantienen equilibrios frágiles, los integrantes de Los Chascarrillos han cruzado fronteras desde las selvas volcánicas de Oáxixum hasta enclaves olvidados.",
    loreProgress: "Tras sobrevivir al Ritual Chamánico de resistencia, despertar el vínculo con el fragmento del cuerno de Goslande y recibir el Toque de Yurfolk, el grupo continúa su travesía enfrentando amenazas planares y rastreando los pasos de Talek Asterion.",
    gallery: [
      { title: "Selvas de Oáxixum", caption: "Territorio ancestral protegido por Goslande.", url: "" },
      { title: "Reliquias de Campaña", caption: "Artefactos despertados durante las sesiones.", url: "" }
    ],
    characters: [
      {
        id: "fawn",
        name: "Fawn Asterion",
        title: "El Depredador Supremo de Oáxixum",
        player: "David",
        race: "Sátiro / Tabaxi (Linaje Oáxixum)",
        classLevel: "Bárbaro Path of the Berserker 8",
        background: "Outlander (Forester)",
        alignment: "Caótico Neutral",
        avatar: "https://placehold.co/600x600/191d3a/38bdf8?text=Fawn+Asterion",
        quote: "Cuando entra en combate no pelea como un soldado: acecha, desgarra y caza.",
        bio: {
          age: "21 años",
          size: "Medium",
          height: "3.00 m",
          weight: "450 lb",
          eyes: "Rojos (pupilas en estrella de 4 puntas)",
          skin: "Café moreno",
          hair: "Negro"
        },
        stats: {
          str: { val: 22, mod: "+6" },
          dex: { val: 14, mod: "+2" },
          con: { val: 18, mod: "+4" },
          int: { val: 9,  mod: "-1" },
          wis: { val: 11, mod: "0" },
          cha: { val: 10, mod: "0" },
          proficiency: "+3",
          ac: 17,
          initiative: "+2",
          speed: "15 m",
          hpMax: 93,
          hitDice: "8d12",
          rage: 5
        },
        saves: [
          "Fuerza +9 (Competente)",
          "Destreza +2",
          "Constitución +7 (Competente)",
          "Inteligencia -1",
          "Sabiduría 0",
          "Carisma 0"
        ],
        skills: [
          "Atletismo +9 (Competente)",
          "Intimidación +3 (Competente)",
          "Naturaleza +2",
          "Percepción +3 (Competente)",
          "Interpretación +3 (Competente)",
          "Persuasión +3 (Competente)",
          "Sigilo +2",
          "Supervivencia +3 (Competente)"
        ],
        attacks: [
          { name: "Nudilleras", atk: "+9", dmg: "3d6+8 Perforante" },
          { name: "Espada del Incurso (Principal)", atk: "+9", dmg: "3d6+6 Cortante" },
          { name: "Espada del Incurso (Secundaria)", atk: "+9", dmg: "5d4+6 Cortante" },
          { name: "Embestida", atk: "+9", dmg: "2d8+6 Contundente" },
          { name: "Mordida", atk: "+9", dmg: "1d6+6 Penetrante" },
          { name: "Mano de Lanza", atk: "+9", dmg: "1d8+8 Penetrante" }
        ],
        traits: {
          personality: "Corrió veinticinco millas sin detenerse para advertir a su clan de una horda orca que se aproximaba, y volvería a hacerlo. Siempre recoge objetos por curiosidad y a veces los rompe sin querer.",
          ideals: "Gloria. Debo ganar gloria en batalla para mí y para los míos.",
          bonds: "Cualquier daño a las tierras salvajes de su hogar es una herida directa hacia él. Protege con ferocidad silenciosa a Fir Hegedus y honra la memoria de su abuelo Rostam.",
          flaws: "La violencia es su primera respuesta ante casi cualquier desafío."
        },
        loreChapters: [
          {
            heading: "El Nacimiento de una Anomalía y el Cuerno de Goslande",
            paragraphs: [
              "En el corazón salvaje del Reino de Oáxixum —tierra de selvas volcánicas, bosques antiguos, seis ciudades orcas, cinco provincias humanas y monumentales pirámides alzadas en honor a Tiamat y Bahamut cerca del Lago Sagrado de los Tortogas y los desoves del Dragón Tortuga—, la vida se rige por rituales de sangre, cantos solares y la comunión con entidades primigenias.",
              "El clan de Fawn habitaba en Rinei, un enclave selvático y montañoso dentro de Xoloi, al norte de las selvas profundas de Anxinotl, al sur de Sacredixu y al noroeste de Rinyur. Aquellas tierras estaban ligadas a Goslande, una deidad primordial de Oáxixum que protegía los bosques, los ríos, las tierras y la fauna.",
              "Allí nació Fawn Asterion, fruto de una unión que ningún chamán del reino logró explicar. Su padre, Talek Asterion, era un respetado guerrero chamán obsesionado con la pureza del linaje, la jerarquía y el rigor de las ceremonias. Su madre, Xiraya, no era su esposa, sino una esclava Tabaxi capturada como trofeo de guerra, dueña de un espíritu indomable. De algún modo imposible entre linajes incompatibles, Xiraya dio a luz a un niño robusto que desafiaba las leyes naturales de Oáxixum: nació con grandes orejas de wapití, colmillos afilados, garras retráctiles y unos inquietantes ojos con pupilas en forma de estrella de cuatro puntas.",
              "Desde el instante en que lo sostuvo, su abuelo Rostam Asterion —legendario héroe de guerra de Oáxixum— percibió en el recién nacido un aura indómita que jamás había visto en su propio hijo. Sin dudarlo, Rostam colocó alrededor del cuello del bebé una reliquia transmitida por generaciones: el Amuleto del Bruto, conocido en las leyendas más antiguas de Rinei como el Amuleto del Guardián del Bosque, pues engarza un fragmento vivo del cuerno de Goslande.",
              "Aquella decisión encendió un veneno silencioso en Talek, quien siempre había asumido que la reliquia le pertenecía por derecho. Aun así, ocultó su rencor y sometió al recién nacido al Ritual Chamánico de Resistencia: mientras los ancianos danzaban y entonaban cánticos alrededor del fuego, suministraron al infante brebajes de plantas alucinógenas, hongos salvajes y esporas sagradas para probar si su espíritu sobrevivía. Fawn no se quebró; en medio del trance, su esencia salvaje resonó con el fragmento de Goslande y el amuleto se fundió espiritualmente con él, sellando un vínculo imposible de romper."
            ]
          },
          {
            heading: "Infancia Salvaje y la Traición de Sangre",
            paragraphs: [
              "Durante sus primeros seis años en Rinei, Fawn creció más como una fiera del bosque que como un niño. Casi nunca caminaba erguido: se desplazaba a cuatro patas como un tigre, acechaba entre la maleza en absoluto silencio y cazaba presas vivas a base de zarpazos y mordidas. Apenas articulaba palabras; se comunicaba mediante gruñidos graves, chasquidos de colmillos o sacando la lengua con descaro, combinando la silueta de un ciervo primigenio con los reflejos letales de un depredador carnívoro.",
              "Mientras Fawn crecía, la envidia de Talek se pudrió hasta convertirse en odio. Lo que carcomía al chamán no era solo la fuerza bruta de su hijo, sino una verdad humillante: Talek necesitaba años de cantos, sacrificios y disciplina rígida para suplicar una chispa de poder a los espíritus, mientras que a Fawn la naturaleza le respondía por puro instinto. El niño poseía la esencia cruda de un depredador alfa que ninguna ceremonia podía comprar.",
              "Al cumplir Fawn los seis años, Talek comprobó que el Amuleto del Bruto jamás se desprendería del cuello del pequeño. Consumido por el resentimiento y aliado con traidores y puristas de su tribu —quienes despreciaban a Xiraya por ser una esclava Tabaxi y consideraban a Fawn una aberración que manchaba su sangre—, Talek organizó en secreto un ritual de sacrificio para ofrecer a madre e hijo en los altares de Rinei y limpiar el honor de su casa.",
              "Sin embargo, el viejo Rostam descubrió la conspiración antes de que cayera la hoja ceremonial. Eligiendo la sangre y el honor por encima del fanatismo de su hijo, burló la vigilancia tribal, liberó a Xiraya y a Fawn y los condujo fuera de Rinei. Atravesando la espesura de Anxinotl y los bosques volcánicos de Xoloi, los llevó hacia un refugio seguro en los confines de Oáxixum, cerca de las rutas fronterizas que lindan con Talówelin. Allí llamó a la puerta de un antiguo camarada de armas que le debía la vida desde la guerra: Lundqvist, el célebre científico botánico formado en Sacredixu y conocido entre soldados y taberneros como 'el domador de la muerte'."
            ]
          },
          {
            heading: "El Reino de Palitos y la Hermana que no era de Sangre",
            paragraphs: [
              "A regañadientes pero fiel a su deuda de honor con Rostam, Lundqvist alojó a Xiraya y a Fawn en la cabaña detrás de su casa. Aunque Fawn tenía apenas seis años, su desarrollo físico ya igualaba el tamaño de un humano adulto.",
              "Ese mismo día, Fir Hegedus —la pequeña hija adoptiva de Lundqvist, una niña vegetariana de expresión imperturbable que había perdido a sus padres músicos entre Talówelin y Oáxixum— regresó de recolectar bayas junto al riachuelo y encontró su patio invadido por aquella criatura desconocida. Fawn la miró desde el suelo, le sacó la lengua y siguió aplastando con sus garras un montón de ramas que para él eran simples palitos, pero que para Fir representaban todo un reino imaginario cuyo rey yacía hecho astillas en las manos del gigante.",
              "Pocas veces Fir había sentido semejante furia, aunque su rostro jamás cambió de expresión. Con calma absoluta, sacó una hoja especial de su bolsito de hierbas y se la ofreció a Fawn indicándole que la comiera. El joven depredador aceptó sin desconfiar; dos minutos después, salió corriendo con torpeza hacia el baño de la cabaña mientras Fir soltaba una carcajada.",
              "Aquel episodio marcó el inicio de una amistad atropellada e inseparable. Fawn y Fir crecieron como hermanos. Bajo el techo de Lundqvist y la vigilancia feroz de Xiraya, Fir se encargó de enseñarle a Fawn a hablar con palabras en lugar de gruñidos y a mejorar su postura bípeda para caminar como una persona. Fawn aprendió a contener sus garras junto a quienes amaba, pero jamás abandonó su naturaleza: siguió cociendo sus instintos en la espesura, cazando presas vivas como un carnívoro nato y respondiendo al llamado salvaje de la selva."
            ]
          },
          {
            heading: "El Crecimiento del Coloso y el Toque de Yurfolk",
            paragraphs: [
              "A medida que los años pasaron, la sangre primigenia de Fawn y el vínculo con el fragmento de Goslande moldearon un cuerpo monumental: a los 6 años ya poseía la envergadura y estatura de un humano adulto; a los 15 años alcanzó los 2.00 metros de altura, dominando los bosques fronterizos con una agilidad impropia de su masa; a los 20 años llegó a medir 2.40 metros, consolidándose como un cazador temido incluso por las bestias más grandes de Oáxixum; y a los 21 años, al entrar en contacto con el Toque de Yurfolk, una antigua fuerza primigenia alteró definitivamente su fisonomía. Su estructura ósea y muscular se expandió hasta alcanzar unos imponentes 3.00 metros de altura, coronando su cabeza con enormes astas ramificadas como árboles ancestrales que canalizan la furia viva de la tierra.",
              "Hoy, con Xiraya a salvo y libre al fin, Fawn recorre el mundo llevando el legado de su abuelo en el pecho y la enseñanza silenciosa de su hermana adoptiva en la memoria. Cuando entra en combate, no pelea como un soldado entrenado: acecha, desgarra y caza como el depredador supremo de Oáxixum."
            ]
          }
        ],
        motivations: [
          "La Caza de Talek: Busca rastrear y enfrentar a su padre, Talek Asterion, y a los traidores de su tribu en Rinei por intentar sacrificarlos a él y a su madre.",
          "La Hermana del Bosque: Protege con ferocidad silenciosa a Fir Hegedus y guarda gratitud eterna hacia el viejo Lundqvist, quienes le dieron un hogar, lenguaje y familia cuando su propia sangre lo repudió.",
          "El Amuleto del Bruto (Cuerno de Goslande): Desea despertar por completo el poder dormido en la reliquia de su abuelo Rostam y honrar la voluntad de Goslande, el antiguo Guardián del Bosque.",
          "El Secreto de Yurfolk y su Origen: Busca comprender el alcance del Toque de Yurfolk en su cuerpo de tres metros y descubrir cómo fue posible su propio nacimiento entre un linaje de Oáxixum y una Tabaxi.",
          "Los Dragones Primigenios: Siente una profunda reverencia y curiosidad por los antiguos secretos de Tiamat, Bahamut y los Dragones Tortuga que rigen los mitos de su tierra natal."
        ],
        lineage: [
          "Fawn Asterion: El Depredador Supremo de Oáxixum, portador del Amuleto del Bruto y heredero del fragmento del cuerno de Goslande.",
          "Talek Asterion: Su padre; respetado guerrero chamán obsesionado con la pureza del linaje, el rigor ceremonial y autor de la traición contra su propia sangre.",
          "Rostam Asterion: Su abuelo paterno; legendario héroe de guerra de Oáxixum, antiguo camarada de armas de Lundqvist y quien arriesgó su honor para liberar a Fawn y a su madre.",
          "Xiraya: Su madre (Tabaxi); antigua esclava capturada como trofeo de guerra de quien Fawn heredó sus colmillos, garras e instinto cazador (carece de apellido al no haber sido desposada dentro del linaje Asterion).",
          "Fir Hegedus: Su hermana adoptiva (hija biológica de los músicos Zsolt Hegedus y Tunde Hegedus); compañera inseparable de infancia que le enseñó a hablar y a mejorar su postura bípeda.",
          "Lundqvist: Su tutor y figura de abuelo adoptivo (conocido solo por su apellido); célebre científico botánico formado en Sacredixu, apodado 'el domador de la muerte', que los acogió en su hogar."
        ]
      },
      {
        id: "fir",
        name: "Fir Hegedus",
        title: "La Hija del Bosque y las Hierbas",
        player: "Jugador de Fir",
        race: "Humana / Linaje Talówelin",
        classLevel: "Nivel 8",
        background: "Erudita Botánica",
        alignment: "Neutral",
        avatar: "https://placehold.co/600x600/191d3a/c4b5fd?text=Fir+Hegedus",
        quote: "Una expresión imperturbable y una hoja exacta para cada situación.",
        bio: { age: "20 años", size: "Medium", height: "1.65 m", weight: "125 lb", eyes: "Verdes", skin: "Clara", hair: "Castaño" },
        stats: {
          str: { val: 10, mod: "0" }, dex: { val: 16, mod: "+3" }, con: { val: 14, mod: "+2" },
          int: { val: 15, mod: "+2" }, wis: { val: 16, mod: "+3" }, cha: { val: 12, mod: "+1" },
          proficiency: "+3", ac: 15, initiative: "+3", speed: "9 m", hpMax: 58, hitDice: "8d8", rage: 0
        },
        saves: ["Inteligencia +5", "Sabiduría +6"],
        skills: ["Naturaleza +5", "Medicina +6", "Percepción +6", "Supervivencia +6"],
        attacks: [{ name: "Bastón de Espinas", atk: "+6", dmg: "1d8+3 Contundente" }],
        traits: {
          personality: "Serena, observadora y vegetariana estricta. Rara vez cambia su expresión facial.",
          ideals: "Preservación. La naturaleza guarda la cura y el veneno para todo.",
          bonds: "Hermana adoptiva inseparable de Fawn Asterion y pupila de Lundqvist.",
          flaws: "Subestima el peligro físico cuando investiga flora desconocida."
        },
        loreChapters: [
          {
            heading: "Crónica de Fir Hegedus",
            paragraphs: [
              "[Aquí el jugador de Fir o el DM Tikamaro puede ampliar la historia completa de Fir Hegedus desde su infancia junto a Lundqvist hasta sus aventuras con Los Chascarrillos.]"
            ]
          }
        ],
        motivations: ["Proteger a su hermano adoptivo Fawn y catalogar las especies botánicas de Hummun."],
        lineage: ["Zsolt y Tunde Hegedus (Padres biológicos)", "Lundqvist (Padre adoptivo)", "Fawn Asterion (Hermano adoptivo)"]
      },
      {
        id: "urkan",
        name: "Urkan",
        title: "Vanguardia de Los Chascarrillos",
        player: "Jugador de Urkan",
        race: "Por completar",
        classLevel: "Nivel 8",
        background: "Por completar",
        alignment: "Por completar",
        avatar: "https://placehold.co/600x600/191d3a/8b5cf6?text=Urkan",
        quote: "Compañero de armas en las travesías de Los Chascarrillos.",
        bio: { age: "—", size: "Medium", height: "—", weight: "—", eyes: "—", skin: "—", hair: "—" },
        stats: {
          str: { val: 16, mod: "+3" }, dex: { val: 14, mod: "+2" }, con: { val: 16, mod: "+3" },
          int: { val: 10, mod: "0" }, wis: { val: 12, mod: "+1" }, cha: { val: 10, mod: "0" },
          proficiency: "+3", ac: 16, initiative: "+2", speed: "9 m", hpMax: 68, hitDice: "8d10", rage: 0
        },
        saves: ["Fuerza +6", "Constitución +6"],
        skills: ["Atletismo +6", "Supervivencia +4"],
        attacks: [{ name: "Arma Principal", atk: "+6", dmg: "1d10+3" }],
        traits: { personality: "—", ideals: "—", bonds: "Leal a sus compañeros de Los Chascarrillos.", flaws: "—" },
        loreChapters: [
          {
            heading: "Historia de Urkan",
            paragraphs: [
              "[Aquí el DM Tikamaro o el jugador de Urkan puede redactar su historia completa desde el panel de edición de campaña.]"
            ]
          }
        ],
        motivations: ["Completar junto al DM."],
        lineage: ["Completar junto al DM."]
      }
    ]
  },

  {
    id: "boveda-estelar",
    title: "Ecos de la Bóveda Estelar",
    format: "Short Campaign (4 Sesiones)",
    status: "open",
    statusLabel: "Short Campaign • Vacantes Abiertas",
    level: "Nivel 3",
    slots: "4 vacantes disponibles",
    dmId: "dm-lavandraz",
    authorizedEditors: ["lavandraz@hummun.org", "josedavidbolandipadilla@gmail.com"],
    youtubeUrl: "https://www.youtube.com",
    summary: "Una expedición breve de cuatro sesiones hacia un observatorio astrólogo sumergido bajo las fronteras de Sacredixu y el Imperio del Sol.",
    loreMain: "Durante siglos, las Sectas Astrólogas de Hummun cartografiaron las conjunciones planares desde torres selladas. Cuando una estrella errante cae cerca de las rutas fronterizas, un antiguo observatorio vuelve a emitir señales arcanas.",
    loreProgress: "Reclutando aventureros de Nivel 3. Crea tu ficha en el generador y envíala a DM Lavandraz para asegurar tu lugar.",
    gallery: [
      { title: "El Observatorio Sumergido", caption: "Mapa conceptual de la cámara central.", url: "" }
    ],
    characters: []
  },

  {
    id: "esporas-rojas",
    title: "La Noche de las Esporas Rojas",
    format: "One-Shot (1 Sesión)",
    status: "open",
    statusLabel: "One-Shot • Inscripción Abierta",
    level: "Nivel 2",
    slots: "5 vacantes (Ideal nuevos jugadores)",
    dmId: "dm-lavandraz",
    authorizedEditors: ["lavandraz@hummun.org", "josedavidbolandipadilla@gmail.com"],
    youtubeUrl: "https://www.youtube.com",
    summary: "Partida autoconclusiva de una sola noche en un puesto botánico aislado en los lindes de Talówelin, donde un cargamento de esporas sagradas despierta.",
    loreMain: "Una caravana de suministros herbales procedente de Sacredixu queda atrapada por una tormenta eléctrica en una posada fronteriza. Al caer la medianoche, las muestras selladas comienzan a liberar esporas luminiscentes.",
    loreProgress: "Aventura rápida de una sesión pensada para probar el sistema de combate, filo y magia de Roll20 en Hummun.",
    gallery: [
      { title: "Posada del Linde", caption: "Escenario principal del One-Shot.", url: "" }
    ],
    characters: []
  }
];