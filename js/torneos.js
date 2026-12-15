(() => {
  const STORAGE_KEY = "suite_unificada_torneos_v2";

  function datosEjemplo() {
    return {
      tituloTorneo: "Copa Competitiva — Tabla Oficial",
      ptsPorKill: 0,
      equipos: [
        { id: 1, nombre: "Dracorith", pj: 4, pg: 3, pe: 0, pp: 1, kills: 29, pts: 9 },
        { id: 2, nombre: "Vanguardia", pj: 4, pg: 2, pe: 1, pp: 1, kills: 21, pts: 7 },
        { id: 3, nombre: "Norte F.C.", pj: 4, pg: 1, pe: 1, pp: 2, kills: 15, pts: 4 }
      ]
    };
  }

  function cargar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return datosEjemplo();
  }

  function guardar(estado) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  }

  function descargarTablaPng(estado, ordenados) {
    const ancho = 1040;
    const filaAlto = 52;
    const alto = Math.max(460, 190 + ordenados.length * filaAlto + 70);
    const c = document.createElement("canvas");
    c.width = ancho;
    c.height = alto;
    const ctx = c.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, ancho, alto);
    grad.addColorStop(0, "#090f1d");
    grad.addColorStop(1, "#161e31");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ancho, alto);

    ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, ancho - 48, alto - 48);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText("CLASIFICACIÓN Y ESTADÍSTICAS", 56, 68);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText((estado.tituloTorneo || "Tabla de Posiciones").slice(0, 46), 56, 108);

    const yCab = 145;
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(56, yCab, ancho - 112, 40);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText("#", 76, yCab + 25);
    ctx.fillText("PARTICIPANTE / EQUIPO", 125, yCab + 25);
    ctx.fillText("PJ", 535, yCab + 25);
    ctx.fillText("G", 595, yCab + 25);
    ctx.fillText("E", 650, yCab + 25);
    ctx.fillText("P", 705, yCab + 25);
    ctx.fillText("KILLS", 765, yCab + 25);
    ctx.fillText("PTS", 875, yCab + 25);

    ordenados.forEach((e, idx) => {
      const y = yCab + 46 + idx * filaAlto;
      ctx.fillStyle = idx === 0 ? "rgba(251, 191, 36, 0.14)" : idx % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.01)";
      ctx.fillRect(56, y, ancho - 112, filaAlto - 6);

      ctx.fillStyle = idx === 0 ? "#fbbf24" : "#f8fafc";
      ctx.font = idx === 0 ? "bold 17px system-ui, sans-serif" : "16px system-ui, sans-serif";
      ctx.fillText(String(idx + 1), 76, y + 28);
      ctx.fillText(e.nombre.slice(0, 28), 125, y + 28);

      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(String(e.pj), 535, y + 28);
      ctx.fillText(String(e.pg), 595, y + 28);
      ctx.fillText(String(e.pe), 650, y + 28);
      ctx.fillText(String(e.pp), 705, y + 28);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText(String(e.kills), 765, y + 28);

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(String(e.pts), 875, y + 28);
    });

    ctx.fillStyle = "#94a3b8";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText("Suite Unificada · Criterio: Puntos (PTS) · Kills · Victorias", 56, alto - 38);

    c.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tabla-posiciones.png";
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }

  function render(contenedor) {
    let estado = cargar();

    contenedor.innerHTML = `
      <div class="modulo-header">
        <div>
          <h2>03 · Torneos, Ligas y Analítica</h2>
          <p class="etiqueta">Gestión libre de equipos, registro de kills y descarga de tabla en PNG</p>
        </div>
        <div class="grupo-botones" style="margin-top:0;">
          <button id="btn-descargar-tabla" class="btn btn-primario" type="button">Descargar tabla PNG</button>
          <button id="btn-vaciar-liga" class="btn btn-ghost" type="button">Vaciar tabla</button>
          <button id="btn-ejemplo-liga" class="btn btn-ghost" type="button">Cargar ejemplo</button>
        </div>
      </div>

      <div class="modulo-grid-2">
        <div class="card-interna">
          <div class="campo">
            <label for="torneo-titulo">Nombre del torneo o liga</label>
            <input id="torneo-titulo" type="text" value="${estado.tituloTorneo}" />
          </div>
          <div class="campo">
            <label for="torneo-pts-kill">Puntos extra por kill (0 para estándar victoria/empate)</label>
            <input id="torneo-pts-kill" type="number" min="0" step="0.5" value="${estado.ptsPorKill}" />
          </div>

          <hr style="border:none;border-top:1px solid var(--borde);margin:16px 0;" />

          <h3 style="margin-bottom:10px;">Agregar participante o escuadra</h3>
          <div class="campo">
            <label for="eq-nombre">Nombre</label>
            <input id="eq-nombre" type="text" placeholder="Escribe un nombre o equipo..." />
          </div>
          <button id="btn-add-eq" class="btn btn-primario" type="button">Agregar</button>

          <hr style="border:none;border-top:1px solid var(--borde);margin:16px 0;" />

          <h3 style="margin-bottom:10px;">Registrar partida y kills</h3>
          <div class="campo">
            <label for="res-equipo">Seleccionar participante</label>
            <select id="res-equipo"></select>
          </div>
          <div class="campo">
            <label for="res-kills">Kills en esta partida</label>
            <input id="res-kills" type="number" min="0" step="1" value="0" />
          </div>
          <div class="grupo-botones">
            <button data-res="V" class="btn btn-primario btn-res" type="button">Victoria (+3 pts)</button>
            <button data-res="E" class="btn btn-secondary btn-res" type="button">Empate (+1 pt)</button>
            <button data-res="D" class="btn btn-ghost btn-res" type="button">Derrota (0 pts)</button>
          </div>
        </div>

        <div class="card-interna">
          <h3 id="titulo-tabla-en-vivo" style="margin-bottom:8px;">Tabla de posiciones</h3>
          <div style="overflow-x:auto;">
            <table class="tabla-datos">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nombre</th>
                  <th>PJ</th>
                  <th>G</th>
                  <th>E</th>
                  <th>P</th>
                  <th>Kills</th>
                  <th>PTS</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody id="tbody-torneo"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const selEquipo = contenedor.querySelector("#res-equipo");
    const tbody = contenedor.querySelector("#tbody-torneo");

    function ordenar() {
      return [...estado.equipos].sort(
        (a, b) => b.pts - a.pts || b.kills - a.kills || b.pg - a.pg
      );
    }

    function refrescar() {
      guardar(estado);
      const ordenados = ordenar();
      const tituloEl = contenedor.querySelector("#titulo-tabla-en-vivo");
      if (tituloEl) tituloEl.textContent = estado.tituloTorneo || "Tabla de posiciones";

      selEquipo.innerHTML = ordenados
        .map((e) => `<option value="${e.id}">${e.nombre}</option>`)
        .join("");

      if (!ordenados.length) {
        tbody.innerHTML = `<tr><td colspan="9" class="etiqueta" style="padding:18px 8px;">No hay participantes aún. Agrega uno a la izquierda.</td></tr>`;
        return;
      }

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
            <td><strong style="color:var(--acento);">${e.kills}</strong></td>
            <td><strong style="color:var(--aviso);">${e.pts}</strong></td>
            <td>
              <button type="button" class="btn btn-ghost btn-del-eq" data-id="${e.id}" style="padding:4px 8px;font-size:0.75rem;" title="Eliminar">✕</button>
            </td>
          </tr>
        `
        )
        .join("");

      tbody.querySelectorAll(".btn-del-eq").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.id);
          estado.equipos = estado.equipos.filter((x) => x.id !== id);
          refrescar();
        });
      });
    }

    contenedor.querySelector("#torneo-titulo").addEventListener("input", (e) => {
      estado.tituloTorneo = e.target.value;
      guardar(estado);
      const tituloEl = contenedor.querySelector("#titulo-tabla-en-vivo");
      if (tituloEl) tituloEl.textContent = estado.tituloTorneo || "Tabla de posiciones";
    });

    contenedor.querySelector("#torneo-pts-kill").addEventListener("input", (e) => {
      estado.ptsPorKill = Math.max(0, Number(e.target.value) || 0);
      guardar(estado);
    });

    contenedor.querySelector("#btn-add-eq").addEventListener("click", () => {
      const inp = contenedor.querySelector("#eq-nombre");
      const nombre = inp.value.trim();
      if (!nombre) return;
      estado.equipos.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        nombre,
        pj: 0,
        pg: 0,
        pe: 0,
        pp: 0,
        kills: 0,
        pts: 0
      });
      inp.value = "";
      refrescar();
    });

    contenedor.querySelectorAll(".btn-res").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(selEquipo.value);
        const eq = estado.equipos.find((x) => x.id === id);
        if (!eq) return;

        const killsInput = contenedor.querySelector("#res-kills");
        const kPartida = Math.max(0, Math.floor(Number(killsInput.value) || 0));
        const extraKills = kPartida * (Number(estado.ptsPorKill) || 0);

        eq.pj += 1;
        eq.kills += kPartida;
        if (btn.dataset.res === "V") {
          eq.pg += 1;
          eq.pts += 3 + extraKills;
        } else if (btn.dataset.res === "E") {
          eq.pe += 1;
          eq.pts += 1 + extraKills;
        } else {
          eq.pp += 1;
          eq.pts += extraKills;
        }

        killsInput.value = "0";
        refrescar();
      });
    });

    contenedor.querySelector("#btn-descargar-tabla").addEventListener("click", () => {
      descargarTablaPng(estado, ordenar());
    });

    contenedor.querySelector("#btn-vaciar-liga").addEventListener("click", () => {
      estado.equipos = [];
      refrescar();
    });

    contenedor.querySelector("#btn-ejemplo-liga").addEventListener("click", () => {
      estado = datosEjemplo();
      render(contenedor);
    });

    refrescar();
  }

  window.ModuloTorneos = { render };
})();