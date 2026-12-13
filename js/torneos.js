(() => {
  const STORAGE_KEY = "suite_unificada_torneos_v1";

  function cargarEquipos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return [
      { nombre: "Dracorith", pj: 3, pg: 2, pe: 0, pp: 1, pts: 6 },
      { nombre: "Vanguardia", pj: 3, pg: 1, pe: 1, pp: 1, pts: 4 },
      { nombre: "Norte F.C.", pj: 3, pg: 1, pe: 1, pp: 1, pts: 4 }
    ];
  }

  function guardarEquipos(lista) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  }

  function render(contenedor) {
    let equipos = cargarEquipos();

    contenedor.innerHTML = `
      <div class="modulo-header">
        <div>
          <h2>03 · Torneos, Ligas y Analítica</h2>
          <p class="etiqueta">Registra resultados, calcula puntos y ordena la tabla en vivo</p>
        </div>
        <button id="btn-reset-torneo" class="btn btn-ghost" type="button">Restablecer ejemplo</button>
      </div>

      <div class="modulo-grid-2">
        <div class="card-interna">
          <h3 style="margin-bottom:12px;">Agregar equipo o jugador</h3>
          <div class="campo">
            <label for="eq-nombre">Nombre</label>
            <input id="eq-nombre" type="text" placeholder="Ej. Halcones" />
          </div>
          <button id="btn-add-eq" class="btn btn-primario" type="button">Agregar a la liga</button>

          <hr style="border:none;border-top:1px solid var(--borde);margin:18px 0;" />

          <h3 style="margin-bottom:12px;">Registrar resultado rápido</h3>
          <div class="campo">
            <label for="res-equipo">Equipo / Participante</label>
            <select id="res-equipo"></select>
          </div>
          <div class="grupo-botones">
            <button data-res="V" class="btn btn-primario btn-res" type="button">Victoria (+3 pts)</button>
            <button data-res="E" class="btn btn-ghost btn-res" type="button">Empate (+1 pt)</button>
            <button data-res="D" class="btn btn-ghost btn-res" type="button">Derrota (0 pts)</button>
          </div>
        </div>

        <div class="card-interna">
          <h3 style="margin-bottom:8px;">Tabla de posiciones</h3>
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>PJ</th>
                <th>G</th>
                <th>E</th>
                <th>P</th>
                <th>PTS</th>
              </tr>
            </thead>
            <tbody id="tbody-torneo"></tbody>
          </table>
        </div>
      </div>
    `;

    const selEquipo = contenedor.querySelector("#res-equipo");
    const tbody = contenedor.querySelector("#tbody-torneo");

    function refrescar() {
      guardarEquipos(equipos);
      const ordenados = [...equipos].sort((a, b) => b.pts - a.pts || b.pg - a.pg);

      selEquipo.innerHTML = ordenados
        .map((e, idx) => `<option value="${idx}">${e.nombre}</option>`)
        .join("");

      tbody.innerHTML = ordenados
        .map(
          (e, i) => `
          <tr>
            <td><strong>${i + 1}</strong></td>
            <td>${e.nombre}</td>
            <td>${e.pj}</td>
            <td>${e.pg}</td>
            <td>${e.pe}</td>
            <td>${e.pp}</td>
            <td><strong style="color:var(--acento);">${e.pts}</strong></td>
          </tr>
        `
        )
        .join("");
    }

    contenedor.querySelector("#btn-add-eq").addEventListener("click", () => {
      const inp = contenedor.querySelector("#eq-nombre");
      const nombre = inp.value.trim();
      if (!nombre) return;
      equipos.push({ nombre, pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 });
      inp.value = "";
      refrescar();
    });

    contenedor.querySelectorAll(".btn-res").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ordenados = [...equipos].sort((a, b) => b.pts - a.pts || b.pg - a.pg);
        const seleccionado = ordenados[Number(selEquipo.value)];
        if (!seleccionado) return;

        seleccionado.pj += 1;
        if (btn.dataset.res === "V") {
          seleccionado.pg += 1;
          seleccionado.pts += 3;
        } else if (btn.dataset.res === "E") {
          seleccionado.pe += 1;
          seleccionado.pts += 1;
        } else {
          seleccionado.pp += 1;
        }
        refrescar();
      });
    });

    contenedor.querySelector("#btn-reset-torneo").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      equipos = cargarEquipos();
      refrescar();
    });

    refrescar();
  }

  window.ModuloTorneos = { render };
})();