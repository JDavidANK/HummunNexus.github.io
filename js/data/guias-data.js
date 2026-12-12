window.GUIAS_HUMMUN = [
  {
    id: "j-sesion0",
    group: "Jugador",
    title: "🧬 1. Creación de Ficha en Roll20 (!Básicos)",
    html: `
      <h3>🧬 Flujo Completo de Sesión 0 (Sistema Master Unificado v10.9)</h3>
      <p style="color:var(--text-muted);">Selecciona tu token en el mapa de Roll20 y ejecuta en orden cada paso del asistente:</p>
      <div class="code-box">!Básicos ➔ !Razas ➔ !Clase ➔ !Trasfondos ➔ !Equipamiento ➔ !Culturas ➔ !Religión ➔ !Magia</div>
      <table>
        <tr><th>Comando</th><th>Función Automática</th></tr>
        <tr><td><code>!Básicos</code></td><td>Instala las 23 macros esenciales (🎲Dados, 🎒Mochila, 📖Guía, 👄Idiomas, contadores 🧪📜🕯️🏹🍎 y ranuras de equipo).</td></tr>
        <tr><td><code>!SinStats</code></td><td>Activa el <b>Modo Charactermancer</b>: instala macros, mochilas, dotes e idiomas sin tocar los atributos/HP que ya hayas armado.</td></tr>
        <tr><td><code>!Razas</code> / <code>!Clase</code></td><td>Aplica bonificadores raciales, Standard Array, salvaciones, CA base, visión dinámica y mochila inicial.</td></tr>
      </table>
    `
  },
  {
    id: "j-combate",
    group: "Jugador",
    title: "⚔️ 2. Combate, Filo (PF) y Quemaduras (🔥)",
    html: `
      <h3>⚔️ Resolución de Ataques, Puntos de Filo y Fuego</h3>
      <p>Al atacar con un arma equipada teniendo un objetivo seleccionado (o usando <code>🎯 Añadir objetivo con cruceta</code>):</p>
      <ul style="margin-left:1.25rem; margin-top:0.5rem;">
        <li><b>🎯 Impacto y Daño Directo:</b> El sistema compara tu tirada contra la CA del objetivo y muestra botones <code>[💥 Completo]</code> o <code>[🛡️ Mitad]</code>.</li>
        <li><b>🗡️ Desgaste de Filo (0–200 PF):</b> Las armas cortantes y perforantes inician en <code>100 PF</code> (Normal). Afilarlas otorga hasta <b>+3</b> al ataque/daño; golpear las desgasta hasta <b>-3</b>. Si llegan a <b>0 PF</b> quedan inutilizables hasta repararlas en herrería.</li>
        <li><b>🔥 Armas Incendiarias y Pólvora:</b> Morteros, bombas y cañones habilitan <code>[🔥 Quemar (3 turnos)]</code>: inflige <b>1d6 de daño de fuego</b> al inicio de cada turno durante 3 rondas salvo que el objetivo gaste su Acción en <code>[🧯 Apagar Fuego]</code>.</li>
      </ul>
    `
  },
  {
    id: "j-magia",
    group: "Jugador",
    title: "🪄 3. Hechizos, Cruceta y Estados Continuos",
    html: `
      <h3>🪄 Tarjetas Interactivas de Magia</h3>
      <ul style="margin-left:1.25rem;">
        <li><b>🎯 Cruceta y Daño Oculto:</b> La tirada permanece oculta hasta pulsar <code>[🎯 Apuntar Objetivo con Cruceta]</code>.</li>
        <li><b>✨ Proyectiles Múltiples:</b> En conjuros como <i>Misil Mágico</i>, apunta 1 vez por cada dardo que impacte al mismo objetivo para acumular <code>x2</code>, <code>x3</code>, etc.</li>
        <li><b>⬆️ Nivel Superior y Re-tirar:</b> Usa <code>[⬆️ +XdY (Nvl Sup.)]</code> para escalar ranuras o <code>[🔄 Re-tirar]</code> para dotes/rasgos.</li>
        <li><b>⏳ Estados Automáticos:</b> <b>Fuego</b> (1d6/turno), <b>Ácido</b> (2d4/turno hasta <code>[🧽 Limpiar Ácido]</code>) y <b>Enredo/Parálisis</b> (inmoviliza el token y solicita tirada de salvación al iniciar su turno).</li>
      </ul>
    `
  },
  {
    id: "j-mochila",
    group: "Jugador",
    title: "🎒 4. Mochila, Peso Métrico, Carcaj y Pergaminos",
    html: `
      <h3>🎒 Gestión Automatizada de Inventario</h3>
      <table>
        <tr><th>Módulo</th><th>Reglas y Funcionamiento</th></tr>
        <tr><td><b>🔄 Auto-Swap</b></td><td>Equipar un arma o accesorio (<code>👘Torso</code>, <code>💍Anillo</code>, <code>📿Cuello</code>) devuelve el ítem anterior a la mochila sin perderlo.</td></tr>
        <tr><td><b>🕯️ Antorchas y 🍎 Raciones</b></td><td><code>[🕯️ Antorchas]</code> descuenta 1 unidad, crea un token de antorcha con luz dinámica (3m brillante / 5m tenue) y reproduce efecto de fuego.</td></tr>
        <tr><td><b>⚖️ Peso Métrico (<code>!peso</code>)</b></td><td><b>Normal:</b> ≤ FUE×2.2 kg | <b>Cargado:</b> > FUE×2.2 kg (-3m vel.) | <b>Muy Cargado:</b> > FUE×4.5 kg (-6m vel. + desventaja física) | <b>Inmóvil:</b> > FUE×7.0 kg.</td></tr>
        <tr><td><b>🏹 Carcaj y 📜 Pergaminos</b></td><td>Las flechas especiales suman daño elemental y se descuentan solas al disparar. Los pergaminos (0–9) permiten 🔎 Leer (sin gastar) o 🤾‍♀️ Lanzar (se consume).</td></tr>
      </table>
    `
  },
  {
    id: "dm-consola",
    group: "Dungeon Master",
    title: "👑 5. Consola del DM (!guia, !gea, !filo-set)",
    html: `
      <h3>👑 Herramientas Administrativas del Dungeon Master</h3>
      <div class="code-box">
        !gea &nbsp;&nbsp;// Crea trampas o auras en el mapa (círculo, cuadrado, rectángulo, radio en metros, salvación y daño)<br>
        !sentidodivino-instalar &nbsp;&nbsp;// Susurra al DM si un Celestial, Infernal o No Muerto entra a 18.3m del Paladín<br>
        !filo-set --charid [ID] --arma "[Nombre]" --tipo [fisico|magico] --pf [0-200]<br>
        !instalarcarcaj [pequeno|mediano|grande|magico|azelaru]<br>
        !Dracolingo &nbsp;&nbsp;// Abre el gestor exclusivo de idiomas al 100% para el token seleccionado
      </div>
      <p style="font-size:0.86rem; color:var(--text-muted); margin-top:0.5rem;">
        <b>Edición de Armas:</b> Respeta siempre <code>{{dmg1=[[1d8]]}}</code>, <code>{{crit1=[[1d8[CRIT]]]}}</code> y los modificadores globales al final del macro para mantener compatibilidad con <i>CombatBridge</i>.
      </p>
    `
  }
];