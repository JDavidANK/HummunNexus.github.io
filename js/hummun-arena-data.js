window.HUMMUN_ARENA_DATA = (function () {
  function cleanKey(s) {
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  const CLASSES_DB = {
    barbaro: {
      name: "Bárbaro", hitDie: 12, spellAbility: "con", casterType: "none", aiStyle: "melee",
      subclasses: {
        berserker: { name: "Camino del Berserker", extraSpells: [] },
        totemico: { name: "Camino del Guerrero Totémico", extraSpells: ["Hablar con Animales", "Sentidos de Bestia"] },
        ancestral: { name: "Camino del Guardián Ancestral", extraSpells: ["Augurio", "Clarividencia"] }
      },
      features: [
        { lvl: 1, id: "rage", name: "Furia", desc: "Acción Adicional: +2/+3/+4 daño cuerpo a cuerpo y resistencia física." },
        { lvl: 2, id: "reckless", name: "Ataque Temerario", desc: "Ventaja en tus ataques de FUE este turno." },
        { lvl: 3, id: "frenzy", name: "Frenesí", desc: "+1 ataque adicional en Furia." },
        { lvl: 5, id: "extra_attack", name: "Ataque Extra", desc: "2 ataques por Acción de Atacar." }
      ]
    },
    bardo: {
      name: "Bardo", hitDie: 8, spellAbility: "cha", casterType: "full", aiStyle: "support",
      subclasses: {
        conocimiento: { name: "Colegio del Conocimiento", extraSpells: ["Bola de Fuego", "Contra Conjuro", "Revivir", "Acelerar"] },
        valor: { name: "Colegio del Valor", extraSpells: ["Arma Mágica", "Arma Elemental"] },
        espadas: { name: "Colegio de las Espadas", extraSpells: ["Espada Sombría", "Parpadeo"] }
      },
      features: [
        { lvl: 1, id: "bardic_inspiration", name: "Inspiración Bárdica", desc: "Acción Adicional: +1d8 a tu próxima tirada." },
        { lvl: 2, id: "song_of_rest", name: "Canción de Descanso", desc: "Restaura 1d8+Nvl PG a aliados cercanos." },
        { lvl: 6, id: "extra_attack", name: "Ataque Extra (Valor)", desc: "2 ataques con arma por Acción." }
      ]
    },
    brujo: {
      name: "Brujo", hitDie: 8, spellAbility: "cha", casterType: "full", aiStyle: "caster",
      subclasses: {
        infernal: { name: "Patrón Infernal", extraSpells: ["Manos Ardientes", "Rayo Abrasador", "Bola de Fuego", "Muro de Fuego", "Golpe Llameante"] },
        filomaldito: { name: "Patrón del Filo Maldito", extraSpells: ["Escudo", "Golpe Iracundo", "Arma Elemental", "Cono Gélido"] },
        primigenio: { name: "Patrón del Primigenio", extraSpells: ["Susurros Disonantes", "Risa Horrible", "Tentáculos Negros", "Dominar Persona"] }
      },
      features: [
        { lvl: 1, id: "hex", name: "Maleficio (Hex)", desc: "Acción Adicional: +1d6 daño necrótico a tus impactos." },
        { lvl: 2, id: "agonizing_blast", name: "Explosión Agonizante", desc: "Suma +CAR al daño de Explosión Sobrenatural." },
        { lvl: 5, id: "eldritch_smite", name: "Castigo Sobrenatural", desc: "+3d8 fuerza extra en impacto con arma." }
      ]
    },
    clerigo: {
      name: "Clérigo", hitDie: 8, spellAbility: "wis", casterType: "full", aiStyle: "support",
      subclasses: {
        vida: { name: "Dominio de la Vida", extraSpells: ["Bendición", "Curar Heridas", "Restauración Menor", "Revivir", "Cura Masiva de Heridas"] },
        tempestad: { name: "Dominio de la Tempestad", extraSpells: ["Ola Atronadora", "Invocar Rayo", "Tormenta de Hielo", "Onda Destructiva"] },
        guerra: { name: "Dominio de la Guerra", extraSpells: ["Favor Divino", "Escudo de Fe", "Arma Mágica", "Golpe Llameante"] },
        luz: { name: "Dominio de la Luz", extraSpells: ["Manos Ardientes", "Rayo Abrasador", "Bola de Fuego", "Muro de Fuego"] }
      },
      features: [
        { lvl: 1, id: "disciple_life", name: "Discípulo de la Vida", desc: "Tus curaciones restauran +3 PG extra." },
        { lvl: 2, id: "channel_divinity", name: "Canalizar Divinidad", desc: "Sanación grupal en 9 m (2d8 + Nivel PG)." }
      ]
    },
    druida: {
      name: "Druida", hitDie: 8, spellAbility: "wis", casterType: "full", aiStyle: "support",
      subclasses: {
        luna: { name: "Círculo de la Luna", extraSpells: ["Enredar", "Rayo Lunar", "Conjurar Animales", "Piel de Piedra"] },
        tierra: { name: "Círculo de la Tierra", extraSpells: ["Paso Brumoso", "Tela de Araña", "Acelerar", "Volar"] },
        esporas: { name: "Círculo de las Esporas", extraSpells: ["Toque Helado", "Animar Muertos", "Contagio", "Nube Asesina"] }
      },
      features: [
        { lvl: 2, id: "wild_shape", name: "Forma Salvaje", desc: "Acción Adicional: +24 PG temporales." }
      ]
    },
    explorador: {
      name: "Explorador", hitDie: 10, spellAbility: "wis", casterType: "half", aiStyle: "ranged",
      subclasses: {
        cazador: { name: "Cazador", extraSpells: ["Marca del Cazador", "Lluvia de Espinas", "Flecha Relámpago"] },
        acechador: { name: "Acechador de la Penumbra", extraSpells: ["Disfrazarse", "Miedo", "Invisibilidad Superior"] },
        caminante: { name: "Caminante del Horizonte", extraSpells: ["Paso Brumoso", "Acelerar", "Puerta Dimensional"] }
      },
      features: [
        { lvl: 2, id: "hunters_mark", name: "Marca del Cazador", desc: "Acción Adicional: +1d6 daño extra en impactos con armas." },
        { lvl: 5, id: "extra_attack", name: "Ataque Extra", desc: "2 ataques por Acción de Atacar." }
      ]
    },
    guerrero: {
      name: "Guerrero", hitDie: 10, spellAbility: "str", casterType: "none", aiStyle: "melee",
      subclasses: {
        campeon: { name: "Campeón", extraSpells: [] },
        maestro_batalla: { name: "Maestro de Batalla", extraSpells: [] },
        caballero_arcano: { name: "Caballero Arcano", extraSpells: ["Escudo", "Misil Mágico", "Paso Brumoso", "Bola de Fuego", "Volar"] }
      },
      features: [
        { lvl: 1, id: "second_wind", name: "Tomar Aliento", desc: "Acción Adicional: Recuperas 1d10 + Nivel PG." },
        { lvl: 2, id: "action_surge", name: "Acción Súbita", desc: "Ganas 1 Acción adicional inmediata." },
        { lvl: 5, id: "extra_attack", name: "Ataque Extra", desc: "2 ataques (3 a nivel 11) por Acción." }
      ]
    },
    hechicero: {
      name: "Hechicero", hitDie: 6, spellAbility: "cha", casterType: "full", aiStyle: "caster",
      subclasses: {
        draconico: { name: "Linaje Dracónico", extraSpells: ["Aliento Dragón", "Bola de Fuego", "Volar"] },
        magia_salvaje: { name: "Magia Salvaje", extraSpells: ["Rayo Caótico", "Parpadeo", "Confusión"] },
        alma_divina: { name: "Alma Divina", extraSpells: ["Curar Heridas", "Bendición", "Espíritus Guardianes"] }
      },
      features: [
        { lvl: 3, id: "quickened_spell", name: "Metamagia: Acelerado", desc: "Siguiente conjuro cuesta Acción Adicional." },
        { lvl: 3, id: "empowered_spell", name: "Metamagia: Potenciado", desc: "Suma +CAR al daño de tu siguiente conjuro." }
      ]
    },
    mago: {
      name: "Mago", hitDie: 6, spellAbility: "int", casterType: "full", aiStyle: "caster",
      subclasses: {
        evocacion: { name: "Escuela de Evocación", extraSpells: ["Misil Mágico", "Bola de Fuego", "Relámpago", "Cono Gélido", "Lluvia de Meteoritos"] },
        abjuracion: { name: "Escuela de Abjuración", extraSpells: ["Escudo", "Contra Conjuro", "Disipar Magia", "Globo de Invulnerabilidad"] },
        cronurgia: { name: "Magia de Cronurgia", extraSpells: ["Acelerar", "Lentitud", "Parpadeo", "Detener el Tiempo"] }
      },
      features: [
        { lvl: 1, id: "arcane_recovery", name: "Recuperación Arcana", desc: "Restaura ranuras de conjuro gastadas." },
        { lvl: 2, id: "sculpt_spells", name: "Esculpir Conjuros", desc: "Aliados inmunes a tus conjuros de área." }
      ]
    },
    monje: {
      name: "Monje", hitDie: 8, spellAbility: "wis", casterType: "none", aiStyle: "melee",
      subclasses: {
        mano_abierta: { name: "Camino de la Mano Abierta", extraSpells: [] },
        sombra: { name: "Camino de la Sombra", extraSpells: ["Oscuridad", "Paso Sin Rastro", "Invisibilidad"] },
        cuatro_elementos: { name: "Cuatro Elementos", extraSpells: ["Manos Ardientes", "Ola Atronadora", "Bola de Fuego"] }
      },
      features: [
        { lvl: 2, id: "flurry_blows", name: "Ráfaga de Golpes", desc: "Acción Adicional: +1 ataque extra." },
        { lvl: 2, id: "step_wind", name: "Paso del Viento", desc: "Acción Adicional: +9 m movimiento." },
        { lvl: 5, id: "extra_attack", name: "Ataque Extra", desc: "2 ataques por Acción." }
      ]
    },
    paladin: {
      name: "Paladín", hitDie: 10, spellAbility: "cha", casterType: "half", aiStyle: "melee",
      subclasses: {
        devocion: { name: "Juramento de Devoción", extraSpells: ["Santuario", "Restauración Menor", "Luz del Día"] },
        venganza: { name: "Juramento de Venganza", extraSpells: ["Marca del Cazador", "Paso Brumoso", "Inmovilizar Persona", "Acelerar"] },
        conquista: { name: "Juramento de Conquista", extraSpells: ["Armadura de Agathys", "Arma Espiritual", "Miedo"] }
      },
      features: [
        { lvl: 1, id: "lay_on_hands", name: "Imposición de Manos", desc: "Cura 5 × Nivel PG." },
        { lvl: 2, id: "divine_smite", name: "Castigo Divino", desc: "+2d8 radiante extra en tu siguiente impacto." },
        { lvl: 5, id: "extra_attack", name: "Ataque Extra", desc: "2 ataques por Acción." }
      ]
    },
    picaro: {
      name: "Pícaro", hitDie: 8, spellAbility: "dex", casterType: "none", aiStyle: "ranged",
      subclasses: {
        asesino: { name: "Asesino", extraSpells: [] },
        embaucador: { name: "Embaucador Arcano", extraSpells: ["Mano de Mago", "Dormir", "Invisibilidad", "Paso Brumoso"] },
        fantasma: { name: "Fantasma", extraSpells: ["Toque de los Muertos", "Hablar con los Muertos"] }
      },
      features: [
        { lvl: 1, id: "sneak_attack", name: "Ataque Furtivo", desc: "+1d6 cada 2 niveles si hay aliado cerca del objetivo." },
        { lvl: 2, id: "cunning_dash", name: "Acción Astuta", desc: "Acción Adicional: +9 m movimiento." }
      ]
    },
    artifice: {
      name: "Artífice (Hummun)", hitDie: 8, spellAbility: "int", casterType: "half", aiStyle: "caster",
      subclasses: {
        artillero: { name: "Artillero", extraSpells: ["Escudo", "Ola Atronadora", "Rayo Abrasador", "Bola de Fuego", "Cono Gélido"] },
        herrero: { name: "Herrero de Batalla", extraSpells: ["Heroísmo", "Escudo", "Arma Mágica", "Arma Elemental"] },
        alquimista: { name: "Alquimista", extraSpells: ["Curar Heridas", "Flecha Ácida", "Forma Gaseosa"] }
      },
      features: [
        { lvl: 2, id: "infuse_weapon", name: "Infusión: Arma Mejorada", desc: "+1 al ataque y daño de tus armas." },
        { lvl: 5, id: "extra_attack", name: "Ataque Extra (Herrero)", desc: "2 ataques por Acción." }
      ]
    },
    astrologo: {
      name: "Astrólogo (Hummun)", hitDie: 8, spellAbility: "int", casterType: "full", aiStyle: "caster",
      subclasses: {
        diurna: { name: "Secta Diurna (Sol)", extraSpells: ["Luz", "Llama Sagrada", "Rayo Guía", "Rayo Abrasador", "Amanecer", "Rayo Solar"] },
        nocturna: { name: "Secta Nocturna (Vacío)", extraSpells: ["Toque Helado", "Oscuridad", "Rayo Lunar", "Hambre de Hadar", "Lluvia de Meteoritos"] },
        eterea: { name: "Secta Etérea (Astral)", extraSpells: ["Paso Brumoso", "Parpadeo", "Acelerar", "Puerta Dimensional", "Deseo"] }
      },
      features: [
        { lvl: 1, id: "star_map", name: "Carta Astral", desc: "+INT al daño/curación de tu siguiente conjuro." },
        { lvl: 2, id: "cosmic_omen", name: "Augurio Cósmico", desc: "Acción Adicional: +1d8 a tu próxima tirada." }
      ]
    }
  };

  const SPELLS_DB = {
    "0": [
      "✝️🅰️🧠🫂Amistad", "✝️🅰️👏Aplauso de Trueno", "✝️🅰️🍃Arte Druídico", "✝️🅰️🌩️Atraer Rayo", "✝️🅰️🤬Burla Viciosa",
      "✝️🅰️🥶Congelación", "✝️🅰️🔥Controlar Llamas", "✝️🅰️🧠🔥Crear Hoguera", "✝️🅰️🫳🔧Enmendar", "✝️🅰️⚡Espada Explosiva",
      "✝️🅰️🔥Espada de Fuego Verde", "✝️🅰️⚡Explosión Sobrenatural", "✝️🅰️🧠Fragmento Mental", "✝️🅰️🧠🎯Golpe Certero", "✝️🅰️🧠🫳✨Guía",
      "✝️🅰️🌀Ilusión Menor", "✝️🅰️🪲Infestación", "✝️🅰️🔥Llama Sagrada", "✝️🅰️🧠💫Luces Danzantes", "✝️🅰️🫳🕯️Luz",
      "✝️🅰️🌵Látigo de Espinas", "✝️🅰️🖐️Mano de Mago", "✝️🅰️📨Mensaje", "✝️🅰️💧Moldear Agua", "✝️🅰️⛰️Moldear Tierra",
      "✝️🅰️☀️Palabra Radiante", "✝️🅰️🫳💖Perdonar la muerte", "✝️🅱️🫳🪨Piedra Mágica", "✝️🅰️👁️Prestidigitación", "✝️🅰️🔥Producir Llama",
      "✝️🅰️🛡️Protección de Espadas", "✝️🅰️❄️Rayo de Escarcha", "✝️🅰️🧠🫳💪Resistencia", "✝️🅰️💨Ráfaga", "✝️🅰️⚔️Ráfaga de Espadas",
      "✝️🅰️🧪Salpicadura Ácida", "✝️🅱️🳳🌵Shillelagh", "✝️🅰️☠️Spray Venenoso", "✝️🅰️📣Taumaturgia", "✝️🅰️🫳⚡Toque Eléctrico",
      "✝️🅰️👻Toque Helado", "✝️🅰️🔔Toque de los Muertos", "✝️🅰️🔥Voltio de Fuego"
    ],
    "1": [
      "1️⃣🆘♨️Absorber Elementos", "1️⃣🅰️®️🔔Alarma", "1️⃣🅰️🐕‍🦺Amistad Animal", "1️⃣🅰️❄️Armadura de Agathys", "1️⃣🅰️🫳🛡️Armadura de Mago",
      "1️⃣🅰️🫳🍇Baya Buena", "1️⃣🅰️🧠🙏Bendición", "1️⃣🅰️🐙Brazos de Hadar", "1️⃣🅰️🧠🧪Brebaje Cáustico", "1️⃣🅰️🤾‍♀️Catapulta",
      "1️⃣🅰️🧠😱Causar Miedo", "1️⃣🆘🕊️Caída de Pluma", "1️⃣🅰️®️🫳🕯️Ceremonia", "1️⃣🅰️®️👄Comprender Idiomas", "1️⃣🅰️💧Crear o Destruir Agua",
      "1️⃣🅰️❄️Cuchillo de Hielo", "1️⃣🅰️🫳❤️‍🩹Curar Heridas", "1️⃣🅰️🧠🔍Detectar Bien y Mal", "1️⃣🅰️🧠®️🧭Detectar Magia", "1️⃣🅰️🧠☠️Detectar Veneno y Enfermedad",
      "1️⃣🅰️®️📀Disco de Flotación", "1️⃣🅰️🎭Disfrazarse", "1️⃣🅰️💤Dormir", "1️⃣🅱️🧠⚔️Duelo Forzado", "1️⃣🅰️💘Encantar Persona",
      "1️⃣🅰️®️🦉Encontrar Familiar", "1️⃣🅰️🧠🌿Enredar", "1️⃣🅰️®️🫳📜Escritura Ilusoria", "1️⃣🆘🛡️Escudo", "1️⃣🅱️🧠🛡️Escudo de Fe",
      "1️⃣🅱️🧠✨Favor Divino", "1️⃣🅰️🧠🎇Fuego Feérico", "1️⃣🅱️🧠🌿Golpe Enredante", "1️⃣🅱️🧠🔥Golpe Ardiente", "1️⃣🅱️🧠💥Golpe Atronador",
      "1️⃣🅱️🧠😡Golpe Iracundo", "1️⃣🅰️🧈Grasa", "1️⃣🅰️®️🦜Hablar con Animales", "1️⃣🅰️🧠🫳🦸Heroísmo", "1️⃣🅰️®️🫳🔍Identificar",
      "1️⃣🅰️🧠🖼️Imagen Silenciosa", "1️⃣🅰️🫳🔪Infligir Heridas", "1️⃣🅰️🫳🪢Lazo", "1️⃣🅱️🧠🌧️Lluvia de Espinas", "1️⃣🅰️🧠🤬Maldición",
      "1️⃣🅱️🧠🧹Maleficio", "1️⃣🅰️🫡Mandato", "1️⃣🅰️🔥Manos Ardientes", "1️⃣🅱️🎯Marca del Cazador", "1️⃣🅰️💥Misil Mágico",
      "1️⃣🅰️🧠🌫️Nube de Niebla", "1️⃣🅰️🌩️Ola Atronadora", "1️⃣🅰️🎨Orbe Cromático", "1️⃣🅱️😘Palabra Curativa", "1️⃣🅰️🧠🫳🛡️Protección contra Bien y Mal",
      "1️⃣🅰️®️🍽️Purificar Comida y Bebida", "1️⃣🅰️🌀Rayo Caótico", "1️⃣🅰️🔆Rayo Guía", "1️⃣🅰️🤢Rayo de Enfermedad", "1️⃣🅰️🧠⚡Rayo del Brujo",
      "1️⃣🆘🔥Represalia Infernal", "1️⃣🅱️🧠💨Retirada Expedita", "1️⃣🅰️🧠🤣Risa Horrible", "1️⃣🅰️🌈Rociada de Color", "1️⃣🅰️🫳🐸Salto",
      "1️⃣🅱️⛪Santuario", "1️⃣🅰️®️👻Sirviente Invisible", "1️⃣🅰️🗣️Susurros Disonantes", "1️⃣🅰️🗻Temblores de Tierra", "1️⃣🅰️🎭Vida Falsa",
      "1️⃣🅰️🧠🫳🦊Vínculo Bestial", "1️⃣🅰️🫳🏃‍♂️Zancada Larga", "1️⃣🆘🧠Zarpas Plateadas"
    ],
    "2": [
      "2️⃣🅰️🪝Arpón Arcano", "2️⃣🅰️🗝️Abrir", "2️⃣🅰️🧠📏Agrandar/Reducir", "2️⃣🅱️🧠🫳🐉Aliento Dragón", "2️⃣🅰️🧠👤Alterar el Ser",
      "2️⃣🅱️⚔️Arma Espiritual", "2️⃣🅱️🧠🫳🗡️Arma Mágica", "2️⃣🅰️®️🔮Augurio", "2️⃣🅰️🫳✨Aura Mágica", "2️⃣🅰️🙌Ayudar",
      "2️⃣🅰️®️🗣️Boca Mágica", "2️⃣🅰️💨Burbuja de Aire", "2️⃣🅰️🧠🔥Calentar Metal", "2️⃣🅰️🧠💐Calmar Emociones", "2️⃣🅰️🧠⬇️Castigar al Piso",
      "2️⃣🅰️🙈🙉Ceguera/Sordera", "2️⃣🅰️🫳🔐Cerradura Arcana", "2️⃣🅰️📚Conocimiento Prestado", "2️⃣🅰️🏹Cordón de Flechas", "2️⃣🅰️🤯Corona de Locura",
      "2️⃣🅰️🧠🌵Crecimiento de Picos", "2️⃣🅰️🌀Deformar Vórtice", "2️⃣🅰️👤Desenfocar", "2️⃣🅰️🧠🧘‍♂️Detectar Pensamientos", "2️⃣🅰️🐎Encontrar Montura",
      "2️⃣🅰️🕵️Encontrar Trampas", "2️⃣🅰️®️🧠💭Escritura en el Cielo", "2️⃣🅰️🧠🔥Esfera de Fuego", "2️⃣🅱️🧠🫳🗡️Espada Sombría", "2️⃣🅱️🧠⚔️🔥Espada de Fuego",
      "2️⃣🅱️🧠👻Espíritu Sanador", "2️⃣🅰️😵‍💫Fascinar", "2️⃣🅰️☣️Flecha Ácida", "2️⃣🅰️🌹🥀Florecer/Marchitar", "2️⃣🅰️🫳🔥Fuego Continuo",
      "2️⃣🅰️🧠👻Fuerza Fantasmal", "2️⃣🅱️🧠🔆Golpe Enmarcador", "2️⃣🅰️🪞Imagen Espejo", "2️⃣🅱️🧠🏃Incremento Cinético", "2️⃣🅰️🧠✋Inmovilizar Persona",
      "2️⃣🅰️🧠🫳👻Invisibilidad", "2️⃣🅰️🧠⬆️Levitar", "2️⃣🅰️®️🌱🦌Localizar Animales o Plantas", "2️⃣🅰️🧠🔍Localizar Objeto", "2️⃣🅰️🧠🫳💪Mejorar Habilidad",
      "2️⃣🅰️®️🕊️Mensajero Animal", "2️⃣🅰️🧠🗡️Nube de Dagas", "2️⃣🅰️🙏Oración de Curación", "2️⃣🅰️🧠🌑Oscuridad", "2️⃣🅱️💨Paso Brumoso",
      "2️⃣🅰️🧠👣Paso Sin Rastro", "2️⃣🅰️🧠🫳🌲Piel de Madera", "2️⃣🅰️🎆Pirotecnia", "2️⃣🅰️🫳☠️Protección contra Veneno", "2️⃣🅰️🧠Púa Mental",
      "2️⃣🅰️🔥Rayo Abrasador", "2️⃣🅰️🧠🤕Rayo Debilitante", "2️⃣🅰️🧠🌙Rayo Lunar", "2️⃣🅰️®️🫳😴Reposo Gentil", "2️⃣🅰️🫳🩹Restauración Menor",
      "2️⃣🅰️💥Romper", "2️⃣🅰️🧠💨Ráfaga de Viento", "2️⃣🅰️🧠🫳®️🐺Sentidos de Bestia", "2️⃣🅰️🧠®️🤫Silencio", "2️⃣🅰️🧠🗣️Sugerencia",
      "2️⃣🅰️🧠🕸️Tela de Araña", "2️⃣🅰️🫳🪢Trampa de Cuerda", "2️⃣🅰️🧠🫳🧗Trepado de Araña", "2️⃣👁️Ver Invisibilidad", "2️⃣🅰️🫳🛡️Vínculo Guardián",
      "2️⃣🅰️🫳🧿Visión en la Oscuridad", "2️⃣🅰️🤥Zona de la Verdad"
    ],
    "3": [
      "3️⃣🅰️🧠🌀Acelerar", "3️⃣🅰️🧠🧟‍♂️Animar Muertos", "3️⃣🅰️🧠🫳🔥Arma Elemental", "3️⃣🅰️🧠✨Aura de Vitalidad", "3️⃣🅰️🔥Bola de Fuego",
      "3️⃣🅰️®️🏕️Cabaña Mágica", "3️⃣🅰️®️💧Caminar en Agua", "3️⃣🅰️🧠🔮Clarividencia", "3️⃣🅰️🧠🐾Conjurar Animales", "3️⃣🎯Conjurar Bombardeo",
      "3️⃣🆘⚡Contra Conjuro", "3️⃣🅰️®️👻Corcel Fantasmal", "3️⃣🅰️💧Crear Comida y Agua", "3️⃣🅰️🌿Crecimiento Vegetal", "3️⃣🅰️⭕Círculo Mágico",
      "3️⃣🅰️✨Disipar Magia", "3️⃣🅰️🫳❌Eliminar Maldición", "3️⃣🅰️🧠👁️Enemigos por doquier", "3️⃣🅰️📨Enviar Mensaje", "3️⃣🅰️🧠👻Espíritus Guardianes",
      "3️⃣🅰️®️🫳💀Fingir Muerte", "3️⃣🅱️🧠⚡Flecha Relámpago", "3️⃣🅰️🧠🫳🔥Flechas Llameantes", "3️⃣🅰️🧠🫳☁️Forma Gaseosa", "3️⃣🅰️🧠🏯Fortaleza Intelectual",
      "3️⃣🅰️®️🫳🌍Fundirse con la Tierra", "3️⃣🅰️🫳🛡️Glifo Protector", "3️⃣🅱️🧠⚡Golpe Cegador", "3️⃣🅰️🌿Hablar con Plantas", "3️⃣🅰️🪦Hablar con los Muertos",
      "3️⃣🅰️🧠🩻Hambre de Hadar", "3️⃣🅰️🧠🖼️Imagen Mayor", "3️⃣🅰️🧠🫳❌Imponer Maldición", "3️⃣🅰️🫳🕵️Indetectable", "3️⃣🅰️🧠👹Invocar Demonio Menor",
      "3️⃣🅰️🧠👾Invocar Engendro Sombrío", "3️⃣🅰️🧠🧚Invocar Fey", "3️⃣🅰️🧠⚡Invocar Rayo", "3️⃣🅰️🧠🧟‍♂️Invocar no Muerto", "3️⃣🅰️🫳🗣️Lenguas",
      "3️⃣🅰️🧠🐢Lentitud", "3️⃣🅰️☀️Luz del Día", "3️⃣🅰️🧠🫳👔Manto del Cruzado", "3️⃣🅰️🧠🌠Meteoritos", "3️⃣🅰️🧠😱Miedo",
      "3️⃣🅰️🧠💨Nube Apestosa", "3️⃣🅰️🌊Ola Gigante", "3️⃣🅱️💬Palabra Sanadora Masiva", "3️⃣🅰️🧠🌊Pared de Agua", "3️⃣🅰️🧠⛱️Pared de Arena",
      "3️⃣🅰️🧠💨Pared de Aire", "3️⃣🅰️😉Parpadeo", "3️⃣🅰️⚡Paso del Trueno", "3️⃣🅰️🧠🌀Patrón Hipnótico", "3️⃣🅰️🧠🫳🛡️Protección Energética",
      "3️⃣🅰️⚡Rayo", "3️⃣🅰️®️💧Respiración Acuática", "3️⃣🅰️🫳♻️Revivir", "3️⃣🅰️🧠🌟Señal de Esperanza", "3️⃣🅰️😴Siesta Gatuna",
      "3️⃣🅱️🧠👔Sudario Espiritual", "3️⃣🅰️🌋Tierra en Erupción", "3️⃣🅰️🧠🧛Toque de Vampiro", "3️⃣🅰️🧠🌨️Tormenta de Aguanieve", "3️⃣🅰️✨Transferencia de Vida",
      "3️⃣🅰️🧠🫳🕊️Volar"
    ],
    "4": [
      "4️⃣🅰️®️🔮Adivinación", "4️⃣🅰️🧠👻Asesino Fantasmal", "4️⃣🅰️🧠🕊️Aura de Pureza", "4️⃣🅰️🧠✨Aura de Vida", "4️⃣🅰️🫳📦Cofre Secreto",
      "4️⃣🅰️🧠🌀Compulsión", "4️⃣🅰️🧠😵Confusión", "4️⃣🅰️🧠🌪️Conjurar Elementales Menores", "4️⃣🅰️🧠🌳Conjurar Seres del Bosque", "4️⃣🅰️🧠💧Controlar Agua",
      "4️⃣🅰️🧠❌Destierro", "4️⃣🅰️🧠🦁Dominar Bestia", "4️⃣🅰️🦄Encontrar Montura Mayor", "4️⃣🅰️🔥Escudo de Fuego", "4️⃣🅰️🧠🔵Esfera Acuática",
      "4️⃣🅰️🧠🛡️Esfera Resiliente", "4️⃣🅰️☣️Esfera Vitriólica", "4️⃣🅰️🧠🌩️Esfera de Tormenta", "4️⃣🅰️🛠️Fabricar", "4️⃣🅰️🐶Fiel Sabueso",
      "4️⃣🅰️🫳🪨Forma de Piedra", "4️⃣🅱️🧠💥Golpe Asombroso", "4️⃣🅰️🫳💀Guardia de la Muerte", "4️⃣🅰️🤺Guardián de Fe", "4️⃣🅱️🧠🌿Guardián de la Naturaleza",
      "4️⃣🅰️🧠🦗Insecto Gigante", "4️⃣🅰️🧠🫳😶‍🌫️Invisibilidad Superior", "4️⃣🅰️🧠👽Invocar Aberración", "4️⃣🅰️🧠🤖Invocar Constructo", "4️⃣🅰️🧠👹Invocar Demonio Mayor",
      "4️⃣🅰️🧠🌪️Invocar Elemental", "4️⃣🅱️🧠🌿Liana Restringente", "4️⃣🅰️🫳🏃‍♂️Libertad de Movimiento", "4️⃣🅰️🧠🕵️Localizar Criatura", "4️⃣🅰️🧠🔥Muro de Fuego",
      "4️⃣🅰️🧠👁️Ojo Arcano", "4️⃣🅰️🧠😶‍🌫️Organismo Polimorfo", "4️⃣🅰️🧠🔥Perdición Elemental", "4️⃣🅰️🧠🫳🪨Piel de Piedra", "4️⃣🅰️🧠🐛Plaga",
      "4️⃣🅰️🚪Puerta Dimensional", "4️⃣🅰️🧠☣️Resplandor Repugnante", "4️⃣🏛️Santuario Privado", "4️⃣🅰️🧠🌑Sombra Mística", "4️⃣🅰️🧠🦑Tentáculos Negros",
      "4️⃣🌀Terreno Alucinatorio", "4️⃣❄️Tormenta de Hielo"
    ],
    "5": [
      "5️⃣🅰️🧠🌅Amanecer", "5️⃣🅰️🧠🎠Animar Objetos", "5️⃣🅰️🎭Aparentar", "5️⃣🅱️🧠🫳🗡️Arma Sagrada", "5️⃣🅰️🧠🔮Barajar",
      "5️⃣🅱️🧠🫳🏹Carcaj Veloz", "5️⃣🅰️®️🧘‍♀️Comulgar con la Naturaleza", "5️⃣🅱️®️🏛️Comunión", "5️⃣🅰️🎯Conjurar disparo Múltiple", "5️⃣🅰️🧠🌪️Conjurar Elemental",
      "5️⃣🅰️❄️Cono Gélido", "5️⃣🅰️®️🌌Contactar otro Plano", "5️⃣🅰️🫳☣️Contagio", "5️⃣🅰️🧠💨Controlar Vientos", "5️⃣🅰️🧠🐚Coraza Anti Vida",
      "5️⃣🅰️⚒️Creación", "5️⃣🅰️❤️Cura Masiva de Heridas", "5️⃣🅰️🧠⭕Círculo de Poder", "5️⃣🅰️🌀Círculo de Teletransportación", "5️⃣🅰️🧠💀Danza Macabra",
      "5️⃣🅰️🫳🥱Despertar", "5️⃣🅰️🧠⚖️Disipar el Bien y el Mal", "5️⃣🅰️🧠🌀Dominar Persona", "5️⃣🅰️🧠🫳⚡Empoderar Habilidades", "5️⃣🅰️🧠☠️Enervación",
      "5️⃣🅰️🧠🎭Engañar", "5️⃣🅰️🔗Enlace Planar", "5️⃣🅰️⚡Estática Sináptica", "5️⃣🅰️🤹Geas", "5️⃣🅰️🔥Golpe Llameante",
      "5️⃣🅱️🧠❌Golpe de Destierro", "5️⃣🅰️🧠🔥Inmolación", "5️⃣🅰️☠️Inundación de Energía Negativa", "5️⃣🅰️🧠👼Invocar Celestial", "5️⃣🅰️🧠😡Ira de la Naturaleza",
      "5️⃣🅰️📖Leyenda y Lore", "5️⃣🅰️🧠🔥Llamado Infernal", "5️⃣🅰️🧠✋Mano Mágica", "5️⃣🅰️🧠🧠Modificar Memoria", "5️⃣🅰️🧠☠️Nube Asesina",
      "5️⃣🅰️☀️Onda Destructiva", "5️⃣🅰️🧠🧱Pared de Fuerza", "5️⃣🅰️🧠💫Pared de Luz", "5️⃣🅰️🧠🪨Pared de Piedra", "5️⃣🅱️🧠🌀Paso Lejano",
      "5️⃣🅰️🧠🌳Paso del Árbol", "5️⃣🅰️🧠🐛Plaga de Insectos", "5️⃣🅰️🫳♻️Reencarnar", "5️⃣🅰️🧠🌀Remolino", "5️⃣🅰️🫳💗Restauración Mayor",
      "5️⃣🅰️🫳💀Resucitar Muertos", "5️⃣🅰️🫳🙏Santificar", "5️⃣🅰️🧠👾Inmovilizar Monstruo", "5️⃣🅰️💤Sueño", "5️⃣🅰️🧠🧘‍♂️Telequinesis",
      "5️⃣🅰️🪨Transmutar Roca", "5️⃣🅰️🚪Traspasar Pared", "5️⃣🅰️💨Viento de Acero", "5️⃣®️🧠Vínculo Telepático"
    ],
    "6": [
      "6️⃣🅰️🤝Aliado Planar", "6️⃣🅰️🫳🌳Arboleda Druida", "6️⃣🅰️🧠🗡️Barrera de Cuchillas", "6️⃣🅰️⚡Cadena de Relámpagos", "6️⃣🅰️🧠🧚Conjurar Fey",
      "6️⃣🅰️⏳Contingencia", "6️⃣🅰️😶‍🌫️Crear Homúnculo", "6️⃣🅰️💀Crear no Muertos", "6️⃣🅰️☠️Círculo de la Muerte", "6️⃣🅰️🧠💃Danza Irresistible",
      "6️⃣🅰️💥Dañar", "6️⃣🅰️🧠🪨De Carne a Piedra", "6️⃣🅰️💥Desintegrar", "6️⃣🅱️🧠🎭Disfraz Sobrenatural", "6️⃣🅰️🌫️Dispersión",
      "6️⃣🅰️🧠🛤️Encontrar el Camino", "6️⃣🅰️🍽️Festín de los Héroes", "6️⃣🅰️🫳✳️Glifos Guardianes", "6️⃣🅰️🧠🛡️Globo de Invulnerabilidad", "6️⃣🅰️🛡️Guardia Primordial",
      "6️⃣🅰️🦴Huesos de la Tierra", "6️⃣🅰️🌀Ilusión Programada", "6️⃣🅰️🧠❄️Investidura de Hielo", "6️⃣🅰️🧠🪨Investidura de Piedra", "6️⃣🅰️🧠🌬️Investidura de Viento",
      "6️⃣🅰️🧠🔥Investidura de la Llama", "6️⃣®️🫳💎Invocaciones Instantáneas", "6️⃣🅰️🧠👹Invocar Demonio", "6️⃣🅰️🧪Jarro Mágico", "6️⃣🅰️👻Jaula del Alma",
      "6️⃣🅰️❄️La Esfera Helada", "6️⃣🅰️🧠👁️Mordedura de Ojo", "6️⃣🅰️🧠🌍Mover Tierra", "6️⃣🅰️🧠🌵Muro de Espinas", "6️⃣🅰️🧠❄️Muro de Hielo",
      "6️⃣🅰️🏛️Palabra de Recuerdo", "6️⃣🅰️☁️Paseo del Viento", "6️⃣🅰️🧠🧠Prisión Mental", "6️⃣®️🫳🚫Prohibición", "6️⃣🅰️🧠🚪Puerta Arcana",
      "6️⃣🅰️🧠☀️Rayo Solar", "6️⃣🅰️❤️Sanar", "6️⃣🅰️🗣️Sugerencia Masiva", "6️⃣🅰️🧠💪Transformación", "6️⃣🌱Transporte de Plantas", "6️⃣👁️Visión Verdadera"
    ],
    "7": [
      "7️⃣🅰️🧠🔥Bola de Fuego atrasada", "7️⃣🅰️🫳🌀Cambio de Plano", "7️⃣🅰️🧠👼Conjurar Celestial", "7️⃣🅰️🌟Corona de Estrellas", "7️⃣🅰️☠️Dedo de la Muerte",
      "7️⃣🅰️🧠⚔️Espada Arcana", "7️⃣🅰️🪞Espejismo Arcano", "7️⃣🅰️🌫️Etereidad", "7️⃣🅰️🧠👻Imagen Proyectada", "7️⃣🅰️🧠⬆️Invertir Gravedad",
      "7️⃣🅰️🏛️Jaula de Fuerza", "7️⃣🅰️🏰Magnífica Mansión", "7️⃣🅱️✨Palabra Divina", "7️⃣🅰️💥Palabra de Poder ''Dolor''", "7️⃣🅰️🫳❤️Regeneración",
      "7️⃣🅰️🫳😦Resurrección", "7️⃣🅰️🫳😴Secuestrar", "7️⃣🅰️👥Simulacrum", "7️⃣🅰️🌈Spray Prismático", "7️⃣🅰️🫳⚠️Símbolo",
      "7️⃣🅰️🌌Sueño del Velo Azul", "7️⃣🅰️🕳️Teletransportarse", "7️⃣🅰️🏛️Templo de los Dioses", "7️⃣🅰️🧠🌀Torbellino", "7️⃣🅰️🔥Tormenta de Fuego"
    ],
    "8": [
      "8️⃣🅰️😀🙄Antipatía / Simpatía", "8️⃣🅰️🧠✨Aura Sagrada", "8️⃣🅰️🧠🛡️Campo Antimagia", "8️⃣🅰️🫳👥Clon", "8️⃣🅰️🧠🌦️Controlar Clima",
      "8️⃣🅰️🧠👾Dominar Monstruo", "8️⃣🅰️🧠🐉Dragón Ilusorio", "8️⃣🅰️🧠🐻Formas Animales", "8️⃣🅰️🥀Horrible Marchitamiento", "8️⃣🅰️🧠🌀Laberinto",
      "8️⃣🅰️💘Labia", "8️⃣🅰️🧠Mente Débil", "8️⃣🅰️🫳❔Mente en Blanco", "8️⃣🅰️🧠☁️Nube Incendiaria", "8️⃣🅰️🧠😱Oscuridad Enloquecedora",
      "8️⃣🅰️😵‍💫Palabra de Poder ''Aturdir''", "8️⃣🅰️🏰Poderosa Fortaleza", "8️⃣🅰️☀️Resplandor Solar", "8️⃣🅰️🌌Semiplano", "8️⃣🅰️🧘‍♂️Telepatía",
      "8️⃣🅰️🧠🌍Terremoto", "8️⃣🅰️🧠🌊Tsunami"
    ],
    "9": [
      "9️⃣🅰️🧠🔄Cambio de Forma", "9️⃣🅰️🌠Deseo", "9️⃣🅰️⏳Detener el Tiempo", "9️⃣🅰️☄️Lluvia de Meteoritos", "9️⃣🅱️🧠⚔️Espada del Desastre",
      "9️⃣🅰️🧠❓Extraño", "9️⃣🅰️📢Grito Psíquico", "9️⃣🅰️🧠🛡️Invulnerabilidad", "9️⃣🅰️🌈Muro Prismático", "9️⃣🅰️💀Palabra de Poder ''Matar''",
      "9️⃣🅰️🫳❤️Palabra de Poder ''Sanar''", "9️⃣🅰️🧠🦎Polimorfar Verdaderamente", "9️⃣🅰️🧠🦎🦎Polimorfismo Masivo", "9️⃣🅰️🧠🚪Portal",
      "9️⃣🅰️🫳🔮Premonición", "9️⃣🅰️🏛️Prisión", "9️⃣🅰️🌌Proyección Astral", "9️⃣🅰️🫳⚰️Resurrección Verdadera", "9️⃣🅰️✨Sanación Masiva", "9️⃣🅰️🧠⛈️Tormenta de Venganza"
    ]
  };

  const CLASS_SPELL_ALLOWLIST = {
    bardo: ["burla","amistad","aplauso","golpe certero","ilusion","luces","luz","mano","mensaje","prestidigitacion","curar","palabra curativa","encantar","risa","susurros","ola atronadora","inmovilizar","sugerencia","invisibilidad","romper","disipar","patron hipnotico","miedo","polimorfar","confusion","puerta dimensional","dominar","animar objetos","sanacion masiva","deseo"],
    brujo: ["explosion sobrenatural","toque helado","espada de fuego verde","espada explosiva","prestidigitacion","mano","brazos de hadar","maleficio","represalia","armadura de agathys","paso brumoso","oscuridad","inmovilizar","rayo abrasador","hambre de hadar","contra conjuro","volar","miedo","destierro","sombra","inmolacion","circulo de la muerte","dedo de la muerte","dominar monstruo","espada del desastre"],
    clerigo: ["llama sagrada","guia","luz","palabra radiante","perdonar","resistencia","taumaturgia","curar","palabra curativa","bendicion","escudo de fe","rayo guia","infligir","santuario","arma espiritual","restauracion","inmovilizar","ayudar","espiritus guardianes","revivir","disipar","senales","guardian de fe","destierro","cura masiva","golpe llameante","onda destructiva","barrera de cuchillas","sanar","tormenta de fuego","aura sagrada","resurreccion verdadera","sanacion masiva"],
    druida: ["arte druidic","latigo de espinas","producir llama","shillelagh","piedra magica","rociada venenosa","crear hoguera","moldear","curar","enredar","baya buena","onda atronadora","fuego feerico","rayo lunar","piel de madera","crecimiento de picos","espiritu sanador","invocar rayo","conjurar animales","crecimiento vegetal","tormenta de hielo","piel de piedra","muro de fuego","plaga","cono gelido","ira de la naturaleza","reencarnar","rayo solar","muro de espinas","tormenta de fuego","terremoto","tsunami","cambio de forma"],
    explorador: ["curar","marca del cazador","lluvia de espinas","golpe enredante","baya buena","paso sin rastro","crecimiento de picos","conjurar animales","flecha relampago","conjurar bombardeo","piel de piedra","libertad","conjurar disparo"],
    hechicero: ["voltio de fuego","rayo de escarcha","toque electrico","salpicadura acida","luz","mano","escudo","misil magico","manos ardientes","orbe cromatico","rayo caotico","paso brumoso","rayo abrasador","telarana","bola de fuego","relampago","acelerar","volar","contra conjuro","tormenta de hielo","puerta dimensional","cono gelido","inmolacion","cadena de relampagos","desintegrar","bola de fuego atrasada","tormenta de fuego","nube incendiaria","lluvia de meteoritos","deseo"],
    mago: ["voltio de fuego","rayo de escarcha","toque electrico","toque helado","salpicadura acida","mano","luz","escudo","misil magico","manos ardientes","orbe cromatico","dormir","grasa","paso brumoso","rayo abrasador","inmovilizar","invisibilidad","telarana","arpon arcano","bola de fuego","relampago","acelerar","lentitud","volar","contra conjuro","disipar","muro de fuego","tormenta de hielo","puerta dimensional","cono gelido","telequinesis","desintegrar","cadena de relampagos","globo de invulnerabilidad","dedo de la muerte","jaula de fuerza","laberinto","clon","lluvia de meteoritos","detener el tiempo","deseo"],
    paladin: ["curar","escudo de fe","favor divino","golpe ardiente","golpe atronador","golpe iracundo","heroismo","mandato","arma magica","ayudar","encontrar montura","manto del cruzado","revivir","aura de vitalidad","golpe cegador","aura de pureza","destierro","guardian de fe","arma sagrada","circulo de poder","onda destructiva"],
    picaro: ["mano","mensaje","prestidigitacion","encantar","dormir","disfrazarse","invisibilidad","paso brumoso","imagen espejo","acelerar","invisibilidad superior"],
    artifice: ["enmendar","luz","mano","rayo de escarcha","salpicadura acida","toque electrico","curar","absorber elementos","catapulta","grasa","arma magica","ayudar","calentar metal","invisibilidad","restauracion","telarana","acelerar","arma elemental","disipar","volar","revivir","fabricar","piel de piedra","animar objetos","creacion"],
    astrologo: ["luz","luces danzantes","llama sagrada","toque helado","golpe certero","rayo guia","escudo","bendicion","fuego feerico","paso brumoso","rayo lunar","oscuridad","acelerar","lentitud","parpadeo","volar","meteoritos","puerta dimensional","esfera de tormenta","amanecer","cono gelido","rayo solar","corona de estrellas","invertir gravedad","aura sagrada","resplandor solar","lluvia de meteoritos","detener el tiempo","deseo"]
  };

  const ALL_SPELLS = [];
  Object.keys(SPELLS_DB).forEach(lvlStr => {
    const level = parseInt(lvlStr, 10);
    SPELLS_DB[lvlStr].forEach((raw, idx) => {
      const cleanName = raw.replace(/^[^\p{L}]+/gu, "").trim();
      const k = cleanKey(cleanName);
      const isBonus = raw.includes("🅱️");

      let color = "#a78bfa", mode = "attack", rangeM = 18, radiusM = 0;
      let diceCount = level === 0 ? 1 : Math.max(1, level + 1);
      let diceSides = level === 0 ? 8 : 6, flatBonus = 0, saveAttr = "dex", halfOnSave = true, condition = null, dmgType = "arcano";
      let vfxType = "arcane_orb";

      if (k.includes("arponarcano")) {
        color = "#38bdf8"; mode = "harpoon_spell"; rangeM = 18; diceCount = 2; diceSides = 8; dmgType = "fuerza"; vfxType = "harpoon";
      } else if (k.includes("detenereltiempo") || k.includes("ralentizar") || k.includes("lentitud") || k.includes("acelerar")) {
        color = "#fde047"; mode = "aoe"; rangeM = 24; radiusM = 6; diceCount = 0; vfxType = "time_stop";
      } else if (k.includes("meteorit") || k.includes("lluviademeteoritos")) {
        color = "#f97316"; mode = "aoe"; rangeM = 45; radiusM = k.includes("lluvia") ? 12 : 7.5;
        diceCount = k.includes("lluvia") ? 20 : 8; diceSides = 6; dmgType = "fuego"; vfxType = "meteor_shower";
      } else if (k.includes("boladefuego") || k.includes("tormentadefuego") || k.includes("nubeincendiaria")) {
        color = "#f97316"; mode = "aoe"; rangeM = 45; radiusM = 6;
        diceCount = k.includes("atrasada") ? 12 : 8; diceSides = 6; dmgType = "fuego"; vfxType = "fire_burst";
      } else if (k.includes("barreradecuchillas") || k.includes("nubededagas") || k.includes("rafagadeespadas") || k.includes("espadaarcana") || k.includes("espadadeldesastre")) {
        color = "#e2e8f0"; mode = k.includes("barrera") || k.includes("nube") ? "aoe" : "attack";
        rangeM = 24; radiusM = mode === "aoe" ? 6 : 0; diceCount = level === 0 ? 1 : level + 2; diceSides = 8; dmgType = "cortante";
        vfxType = "blade_storm";
      } else if (k.includes("agua") || k.includes("tsunami") || k.includes("olagigante") || k.includes("remolino") || k.includes("acuatica")) {
        color = "#0ea5e9"; mode = "aoe"; rangeM = 24; radiusM = 6; diceCount = Math.max(1, level + 1); diceSides = 8; dmgType = "contundente";
        vfxType = "water_wave";
      } else if (k.includes("terremoto") || k.includes("tierra") || k.includes("roca") || k.includes("piedra") || k.includes("temblores")) {
        color = "#d97706"; mode = "aoe"; rangeM = 24; radiusM = 6; diceCount = Math.max(1, level + 1); diceSides = 8; dmgType = "contundente";
        vfxType = "earth_quake";
      } else if (k.includes("viento") || k.includes("rafaga") || k.includes("torbellino") || k.includes("aire")) {
        color = "#bae6fd"; mode = "aoe"; rangeM = 24; radiusM = 6; diceCount = Math.max(1, level + 1); diceSides = 6; dmgType = "contundente";
        vfxType = "wind_gust";
      } else if (k.includes("manosardientes") || k.includes("alientodragon")) {
        color = "#fb923c"; mode = "cone"; rangeM = 4.5; radiusM = 4.5; diceCount = 3; diceSides = 6; dmgType = "fuego"; vfxType = "fire_burst";
      } else if (k.includes("fuego") || k.includes("llama") || k.includes("ardiente") || k.includes("abrasador") || k.includes("inmolacion") || k.includes("llameante") || k.includes("hoguera")) {
        color = "#f97316"; mode = k.includes("muro") ? "aoe" : "attack";
        rangeM = k.includes("toque") || k.includes("espada") ? 1.5 : 36; radiusM = mode === "aoe" ? 6 : 0;
        diceCount = level === 0 ? 1 : level + 2; diceSides = k.includes("voltio") ? 10 : 6; dmgType = "fuego"; vfxType = "fire_burst";
      } else if (k.includes("hielo") || k.includes("escarcha") || k.includes("gelido") || k.includes("congelacion") || k.includes("aguanieve") || k.includes("helada")) {
        color = "#38bdf8"; mode = k.includes("cono") || k.includes("tormenta") || k.includes("esfera") || k.includes("muro") ? "cone" : "attack";
        rangeM = 18; radiusM = mode === "cone" ? 18 : 0; diceCount = level === 0 ? 1 : level + 2; diceSides = 8; dmgType = "frío";
        vfxType = mode === "cone" ? "frost_nova" : "ice_shard";
      } else if (k.includes("rayo") || k.includes("relampago") || k.includes("trueno") || k.includes("atronador") || k.includes("electrico") || k.includes("tormenta")) {
        color = "#60a5fa"; mode = k.includes("relampago") || k.includes("cadena") || k.includes("onda") ? "aoe" : "attack";
        rangeM = k.includes("toque") ? 1.5 : 30; radiusM = mode === "aoe" ? 4.5 : 0; diceCount = level === 0 ? 1 : level + 2; diceSides = 8; dmgType = "relámpago";
        vfxType = "lightning_arc";
      } else if (k.includes("acido") || k.includes("acida") || k.includes("caustico") || k.includes("veneno") || k.includes("venenoso") || k.includes("plaga")) {
        color = "#4ade80"; mode = k.includes("esfera") || k.includes("nube") || k.includes("plaga") ? "aoe" : "attack";
        rangeM = 18; radiusM = mode === "aoe" ? 6 : 0; diceCount = level === 0 ? 1 : level + 2; diceSides = 8; dmgType = "ácido/veneno";
        vfxType = "acid_splash";
      } else if (k.includes("curar") || k.includes("sanar") || k.includes("sanacion") || k.includes("curativa") || k.includes("curacion") || k.includes("vitalidad") || k.includes("baya") || k.includes("restauracion") || k.includes("regeneracion") || k.includes("revivir") || k.includes("resurreccion") || k.includes("perdonar") || k.includes("ayudar") || k.includes("heroismo") || k.includes("bendicion")) {
        color = "#34d399"; mode = "heal"; rangeM = k.includes("palabra") || k.includes("masiva") ? 18 : 1.5;
        diceCount = Math.max(1, level); diceSides = 8; dmgType = "curación"; vfxType = "solar_pillar";
      } else if (k.includes("radiante") || k.includes("solar") || k.includes("luz") || k.includes("amanecer") || k.includes("divina") || k.includes("guia") || k.includes("espiritusguardianes")) {
        color = "#fde047"; mode = k.includes("amanecer") || k.includes("espiritus") || k.includes("resplandor") ? "aoe" : "attack";
        rangeM = 24; radiusM = mode === "aoe" ? 6 : 0; diceCount = level === 0 ? 1 : level + 2; diceSides = 8; dmgType = "radiante";
        vfxType = "solar_pillar";
      } else if (k.includes("tentaculos") || k.includes("hadar") || k.includes("brazos") || k.includes("sombra") || k.includes("oscuridad")) {
        color = "#a855f7"; mode = k.includes("tentaculos") || k.includes("hambre") || k.includes("oscuridad") ? "aoe" : "attack";
        rangeM = 24; radiusM = mode === "aoe" ? 6 : 0; diceCount = Math.max(1, level + 1); diceSides = 6; dmgType = "necrótico";
        vfxType = "void_tentacles";
      } else if (k.includes("muerto") || k.includes("helado") || k.includes("vampiro") || k.includes("enervacion") || k.includes("dedo") || k.includes("matar") || k.includes("maldicion") || k.includes("maleficio") || k.includes("infligir")) {
        color = "#c084fc"; mode = k.includes("circulo") ? "aoe" : "attack";
        rangeM = k.includes("infligir") || k.includes("vampiro") ? 1.5 : 24; radiusM = mode === "aoe" ? 6 : 0; diceCount = level === 0 ? 1 : level + 2; diceSides = 8; dmgType = "necrótico";
        vfxType = "necrotic_skull";
      } else if (k.includes("enredar") || k.includes("espina") || k.includes("plantas") || k.includes("arbol") || k.includes("liana") || k.includes("bosque")) {
        color = "#22c55e"; mode = k.includes("enredar") || k.includes("crecimiento") || k.includes("muro") ? "aoe" : "attack";
        rangeM = 24; radiusM = mode === "aoe" ? 6 : 0; condition = k.includes("enredar") || k.includes("liana") ? "restrained" : null;
        diceCount = k.includes("enredar") ? 0 : Math.max(1, level + 1); diceSides = 6; dmgType = "naturaleza";
        vfxType = "nature_vines";
      } else if (k.includes("inmovilizar") || k.includes("paraliz") || k.includes("dormir") || k.includes("miedo") || k.includes("encantar") || k.includes("confusion") || k.includes("dominar") || k.includes("sugerencia") || k.includes("mental") || k.includes("psiquic") || k.includes("susurros") || k.includes("burla")) {
        color = "#e879f9"; mode = "save"; saveAttr = "wis"; rangeM = 18;
        condition = k.includes("inmovilizar") ? "paralyzed" : null;
        diceCount = condition ? 0 : Math.max(1, level + 1); diceSides = 6; halfOnSave = false; dmgType = "psíquico";
        vfxType = "psychic_wave";
      } else if (k.includes("pasobrumoso") || k.includes("parpadeo") || k.includes("teletransport") || k.includes("puertadimensional") || k.includes("pasolejano")) {
        color = "#67e8f9"; mode = "teleport"; rangeM = k.includes("pasobrumoso") ? 9 : 18; diceCount = 0; vfxType = "teleport_vortex";
      } else if (k.includes("escudo") || k.includes("armadura") || k.includes("invulnerabilidad") || k.includes("proteccion") || k.includes("pieldepiedra")) {
        color = "#38bdf8"; mode = "self_buff"; rangeM = 0; diceCount = 0; vfxType = "aegis_shield";
      } else if (k.includes("desintegrar")) {
        color = "#4ade80"; mode = "save"; saveAttr = "dex"; rangeM = 18; diceCount = 10; diceSides = 6; flatBonus = 40; halfOnSave = false; dmgType = "fuerza";
        vfxType = "lightning_arc";
      } else if (k.includes("misilmagico")) {
        color = "#c4b5fd"; mode = "auto_darts"; rangeM = 36; diceCount = 3; diceSides = 4; flatBonus = 3; dmgType = "fuerza";
        vfxType = "magic_darts";
      }

      ALL_SPELLS.push({
        id: `sp_${level}_${idx}`, rawName: raw, name: cleanName, key: k, level, isBonus,
        color, mode, rangeM, radiusM, diceCount, diceSides, flatBonus, saveAttr, halfOnSave, condition, dmgType, vfxType
      });
    });
  });

  const POTIONS_DB = [
    { id: "p_cur_menor", cat: "🩹 Curación", name: "⚗️ Poción de Curación menor", effect: "heal", dice: [2, 4, 2], desc: "Restaura 2d4 + 2 PG." },
    { id: "p_cur_mayor", cat: "🩹 Curación", name: "⚗️ Poción de Curación mayor", effect: "heal", dice: [4, 4, 4], desc: "Restaura 4d4 + 4 PG." },
    { id: "p_cur_sup", cat: "🩹 Curación", name: "⚗️ Poción de Curación superior", effect: "heal", dice: [8, 4, 8], desc: "Restaura 8d4 + 8 PG." },
    { id: "p_cur_suprema", cat: "🩹 Curación", name: "⚗️ Poción de Curación suprema", effect: "heal", dice: [10, 4, 20], desc: "Restaura 10d4 + 20 PG." },
    { id: "p_elixir_salud", cat: "🩹 Curación", name: "⚗️ Elixir de la Salud", effect: "cleanse", desc: "Cura estados negativos." },
    { id: "p_vitalidad", cat: "🩹 Curación", name: "⚗️ Poción de Vitalidad", effect: "heal", dice: [6, 6, 10], desc: "Restaura 6d6 + 10 PG." },
    { id: "p_keoghtom", cat: "🩹 Curación", name: "⚗️ Ungüento de Keoghtom", effect: "heal", dice: [2, 8, 2], desc: "Restaura 2d8 + 2 PG." },
    { id: "p_longevidad", cat: "🩹 Curación", name: "⚗️ Poción de Longevidad", effect: "temp_hp", amount: 15, desc: "+15 PG temporales." },

    { id: "p_res_acido", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia al ácido", effect: "res", resType: "ácido", desc: "Resistencia (½ daño) al ácido." },
    { id: "p_res_frio", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia al frío", effect: "res", resType: "frío", desc: "Resistencia (½ daño) al frío." },
    { id: "p_res_fuego", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia al fuego", effect: "res", resType: "fuego", desc: "Resistencia (½ daño) al fuego." },
    { id: "p_res_fuerza", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia a fuerza", effect: "res", resType: "fuerza", desc: "Resistencia (½ daño) a fuerza." },
    { id: "p_res_relampago", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia a relámpago", effect: "res", resType: "relámpago", desc: "Resistencia (½ daño) a relámpago." },
    { id: "p_res_necrotico", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia a necrótico", effect: "res", resType: "necrótico", desc: "Resistencia (½ daño) a necrótico." },
    { id: "p_res_veneno", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia a veneno", effect: "res", resType: "veneno", desc: "Resistencia (½ daño) a veneno." },
    { id: "p_res_psiquica", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia psíquica", effect: "res", resType: "psíquico", desc: "Resistencia (½ daño) psíquico." },
    { id: "p_res_radiante", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia radiante", effect: "res", resType: "radiante", desc: "Resistencia (½ daño) radiante." },
    { id: "p_res_trueno", cat: "🛡️ Resistencias", name: "⚗️ Poción de Resistencia a Trueno", effect: "res", resType: "trueno", desc: "Resistencia (½ daño) a trueno." },

    { id: "p_str_colina", cat: "💪 Fuerza Gigante", name: "⚗️ Poción de Fuerza del gigante de la colina", effect: "giant_str", strVal: 21, desc: "FUE = 21 (+5)." },
    { id: "p_str_hielo", cat: "💪 Fuerza Gigante", name: "⚗️ Poción de Fuerza del gigante de hielo", effect: "giant_str", strVal: 23, desc: "FUE = 23 (+6)." },
    { id: "p_str_piedra", cat: "💪 Fuerza Gigante", name: "⚗️ Poción de Fuerza del gigante de piedra", effect: "giant_str", strVal: 23, desc: "FUE = 23 (+6)." },
    { id: "p_str_fuego", cat: "💪 Fuerza Gigante", name: "⚗️ Poción de Fuerza del gigante de fuego", effect: "giant_str", strVal: 25, desc: "FUE = 25 (+7)." },
    { id: "p_str_nubes", cat: "💪 Fuerza Gigante", name: "⚗️ Poción de Fuerza del gigante de las nubes", effect: "giant_str", strVal: 27, desc: "FUE = 27 (+8)." },
    { id: "p_str_tormenta", cat: "💪 Fuerza Gigante", name: "⚗️ Poción de Fuerza del gigante de la tormenta", effect: "giant_str", strVal: 29, desc: "FUE = 29 (+9)." },

    { id: "p_escalada", cat: "✨ Movimiento", name: "⚗️ Poción de escalada", effect: "speed", speedM: 12.0, desc: "Velocidad 12 m." },
    { id: "p_crecimiento", cat: "✨ Movimiento", name: "⚗️ Poción de Crecimiento", effect: "enlarge", desc: "+1d4 daño en armas." },
    { id: "p_reduccion", cat: "✨ Movimiento", name: "⚗️ Poción de Reducción", effect: "ac_buff", bonusAC: 2, desc: "+2 CA." },
    { id: "p_forma_gaseosa", cat: "✨ Movimiento", name: "⚗️ Poción de Forma Gaseosa", effect: "ac_buff", bonusAC: 4, desc: "+4 CA." },
    { id: "p_vuelo", cat: "✨ Movimiento", name: "⚗️ Poción de Vuelo", effect: "speed", speedM: 18.0, desc: "Velocidad vuelo 18 m." },
    { id: "p_invisibilidad", cat: "✨ Movimiento", name: "⚗️ Poción de Invisibilidad", effect: "invis", desc: "Ventaja en próximo ataque." },
    { id: "p_velocidad", cat: "✨ Movimiento", name: "⚗️ Poción de Velocidad", effect: "haste", desc: "+2 CA, 18 m mov y +1 ataque." },
    { id: "p_aceite_etereidad", cat: "✨ Movimiento", name: "⚗️ Aceite de Etereidad", effect: "invis", desc: "Plano Etéreo (ventaja)." },
    { id: "p_aceite_resbaladizo", cat: "✨ Movimiento", name: "⚗️ Aceite Resbaladizo", effect: "cleanse", desc: "Libera agarres." },

    { id: "p_aliento_fuego", cat: "🔥 Ataque", name: "⚗️ Poción de aliento de fuego", effect: "fire_breath", desc: "Exhala 4d6 de fuego." },
    { id: "p_veneno", cat: "🔥 Ataque", name: "⚗️ Poción de Veneno", effect: "poison_coat", desc: "+2d6 veneno en arma." },
    { id: "p_heroismo", cat: "🔥 Ataque", name: "⚗️ Poción de Heroísmo", effect: "temp_hp", amount: 10, desc: "+10 PG temporales." },
    { id: "p_invulnerabilidad", cat: "🔥 Ataque", name: "⚗️ Poción de invulnerabilidad", effect: "invuln", desc: "Resistencia a TODO daño." },
    { id: "p_filo", cat: "🔥 Ataque", name: "⚗️ Poción de Filo", effect: "sharpness", desc: "+3 al ataque con arma." },

    { id: "p_filtro_amor", cat: "🔮 Especiales", name: "⚗️ Filtro de Amor", effect: "temp_hp", amount: 8, desc: "Encanto arcano." },
    { id: "p_amistad_animal", cat: "🔮 Especiales", name: "⚗️ Poción de Amistad animal", effect: "temp_hp", amount: 8, desc: "Calma bestias." },
    { id: "p_resp_acuatica", cat: "🔮 Especiales", name: "⚗️ Poción de Respiración acuática", effect: "temp_hp", amount: 8, desc: "Respiración acuática." },
    { id: "p_clarividencia", cat: "🔮 Especiales", name: "⚗️ Poción de Clarividencia", effect: "true_sight", desc: "+2 a ataques." },
    { id: "p_lectura_mental", cat: "🔮 Especiales", name: "⚗️ Poción de lectura mental", effect: "true_sight", desc: "+2 CA y +2 ataque." }
  ];

  const WEAPONS_DB = [
    { id: "dagger", name: "Daga", category: "Simple", diceCount: 1, diceSides: 4, stat: "finesse", rangeM: 18, reachM: 1.5, dmgType: "perforante", color: "#38bdf8", props: "1.5/18 m" },
    { id: "quarterstaff", name: "Bastón", category: "Simple", diceCount: 1, diceSides: 6, stat: "str", rangeM: 1.5, reachM: 1.5, dmgType: "contundente", color: "#a78bfa", props: "1.5 m" },
    { id: "mace", name: "Maza", category: "Simple", diceCount: 1, diceSides: 6, stat: "str", rangeM: 1.5, reachM: 1.5, dmgType: "contundente", color: "#94a3b8", props: "1.5 m" },
    { id: "spear", name: "Lanza", category: "Simple", diceCount: 1, diceSides: 8, stat: "str", rangeM: 3, reachM: 3, dmgType: "perforante", color: "#a78bfa", props: "3 m" },
    { id: "shortbow", name: "Arco Corto", category: "Simple", diceCount: 1, diceSides: 6, stat: "dex", rangeM: 24, reachM: 24, dmgType: "perforante", color: "#34d399", props: "24 m" },
    { id: "light_crossbow", name: "Ballesta Ligera", category: "Simple", diceCount: 1, diceSides: 8, stat: "dex", rangeM: 24, reachM: 24, dmgType: "perforante", color: "#34d399", props: "24 m" },

    { id: "longsword", name: "Espada Larga", category: "Marcial", diceCount: 1, diceSides: 8, stat: "str", rangeM: 1.5, reachM: 1.5, dmgType: "cortante", color: "#38bdf8", props: "1.5 m" },
    { id: "greatsword", name: "Espadón", category: "Marcial", diceCount: 2, diceSides: 6, stat: "str", rangeM: 1.5, reachM: 1.5, dmgType: "cortante", color: "#60a5fa", props: "1.5 m" },
    { id: "guts", name: "Espadón Colosal (Guts)", category: "Especial", diceCount: 2, diceSides: 8, stat: "str", rangeM: 3, reachM: 3, dmgType: "cortante", color: "#ef4444", props: "Barrido 3 m" },
    { id: "halberd", name: "Alabarda", category: "Marcial", diceCount: 1, diceSides: 10, stat: "str", rangeM: 3, reachM: 3, dmgType: "cortante", color: "#c4b5fd", props: "3 m" },
    { id: "warhammer", name: "Martillo de Guerra", category: "Marcial", diceCount: 1, diceSides: 8, stat: "str", rangeM: 1.5, reachM: 1.5, dmgType: "contundente", color: "#fbbf24", props: "1.5 m" },
    { id: "longbow", name: "Arco Largo", category: "Marcial", diceCount: 1, diceSides: 8, stat: "dex", rangeM: 45, reachM: 45, dmgType: "perforante", color: "#34d399", props: "45 m" },
    { id: "heavy_crossbow", name: "Ballesta Pesada", category: "Marcial", diceCount: 1, diceSides: 10, stat: "dex", rangeM: 30, reachM: 30, dmgType: "perforante", color: "#10b981", props: "30 m" }
  ];

  const ARMORS_DB = [
    { id: "none", name: "Sin Armadura", baseAC: 10, maxDex: 99 },
    { id: "studded", name: "Cuero Tachonado", baseAC: 12, maxDex: 99 },
    { id: "chainmail", name: "Cota de Mallas", baseAC: 16, maxDex: 0 },
    { id: "plate", name: "Armadura de Placas", baseAC: 18, maxDex: 0 }
  ];

  const MANEUVERS_CATALOG = [
    { id: "grapple", name: "Agarrar", icon: "⛓️", rangeM: 1.5, tag: "Vel. 0 m", desc: "Atletismo vs Atlet/Acrob (1.5 m)." },
    { id: "shove", name: "Empujón", icon: "🛡️", rangeM: 1.5, tag: "Empuja 1.5m", desc: "Atletismo vs Atlet/Acrob (1.5 m)." },
    { id: "dodge", name: "Esquivar", icon: "💨", rangeM: 0, tag: "+2 CA", desc: "+2 CA hasta tu próximo turno." },
    { id: "break_grapple", name: "Soltar / Escapar", icon: "🔓", rangeM: 1.5, tag: "Atletismo", desc: "Libera o escapa de un agarre." }
  ];

  return {
    cleanKey,
    CLASSES_DB,
    CLASS_SPELL_ALLOWLIST,
    ALL_SPELLS,
    POTIONS_DB,
    WEAPONS_DB,
    ARMORS_DB,
    MANEUVERS_CATALOG
  };
})();