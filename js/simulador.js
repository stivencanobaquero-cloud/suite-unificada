(() => {
  function render(contenedor) {
    contenedor.innerHTML = `
      <div class="modulo-header">
        <div>
          <h2>02 · Simulador de Operaciones y Costos</h2>
          <p class="etiqueta">Punto de equilibrio, margen unitario y escenarios de sensibilidad</p>
        </div>
      </div>

      <div class="modulo-grid-2">
        <div class="card-interna">
          <div class="campo">
            <label for="sim-fijos">Costos fijos mensuales ($)</label>
            <input id="sim-fijos" type="number" min="0" step="10" value="1200" />
          </div>
          <div class="campo">
            <label for="sim-variable">Costo variable por unidad ($)</label>
            <input id="sim-variable" type="number" min="0" step="1" value="18" />
          </div>
          <div class="campo">
            <label for="sim-precio">Precio de venta por unidad ($)</label>
            <input id="sim-precio" type="number" min="0" step="1" value="45" />
          </div>
          <div class="campo">
            <label for="sim-unidades">Unidades estimadas al mes</label>
            <input id="sim-unidades" type="number" min="0" step="5" value="80" />
          </div>
          <div class="campo">
            <label for="sim-variacion">Variación de escenario (% en unidades)</label>
            <input id="sim-variacion" type="range" min="-50" max="100" value="20" />
            <span id="sim-variacion-txt" class="etiqueta">+20%</span>
          </div>
        </div>

        <div class="card-interna" id="sim-resultados"></div>
      </div>
    `;

    const ids = ["sim-fijos", "sim-variable", "sim-precio", "sim-unidades", "sim-variacion"];
    const els = Object.fromEntries(ids.map((id) => [id, contenedor.querySelector(`#${id}`)]));
    const out = contenedor.querySelector("#sim-resultados");

    function calcular() {
      const fijos = Number(els["sim-fijos"].value) || 0;
      const variable = Number(els["sim-variable"].value) || 0;
      const precio = Number(els["sim-precio"].value) || 0;
      const unidades = Number(els["sim-unidades"].value) || 0;
      const varPct = Number(els["sim-variacion"].value) || 0;

      contenedor.querySelector("#sim-variacion-txt").textContent = `${varPct >= 0 ? "+" : ""}${varPct}%`;

      const margenUnit = precio - variable;
      const equilibrioUnidades = margenUnit > 0 ? Math.ceil(fijos / margenUnit) : Infinity;
      const ingresosBase = precio * unidades;
      const costosTotalesBase = fijos + variable * unidades;
      const utilidadBase = ingresosBase - costosTotalesBase;

      const unidadesEsc = Math.max(0, Math.round(unidades * (1 + varPct / 100)));
      const utilidadEsc = precio * unidadesEsc - (fijos + variable * unidadesEsc);

      const estadoUtilidad = utilidadBase >= 0 ? "var(--exito)" : "var(--peligro)";

      out.innerHTML = `
        <h3 style="margin-bottom:14px;">Diagnóstico Operativo</h3>
        <div class="campo">
          <span class="etiqueta">Margen de contribución unitario</span>
          <strong style="font-size:1.35rem;">$${margenUnit.toFixed(2)}</strong>
        </div>
        <div class="campo">
          <span class="etiqueta">Punto de equilibrio (unidades)</span>
          <strong style="font-size:1.35rem; color:var(--acento);">${Number.isFinite(equilibrioUnidades) ? equilibrioUnidades : "No rentable con precio actual"}</strong>
        </div>
        <div class="campo">
          <span class="etiqueta">Utilidad neta escenario base (${unidades} u.)</span>
          <strong style="font-size:1.35rem; color:${estadoUtilidad};">$${utilidadBase.toFixed(2)}</strong>
        </div>
        <hr style="border:none;border-top:1px solid var(--borde);margin:14px 0;" />
        <div class="campo">
          <span class="etiqueta">Escenario ajustado (${unidadesEsc} u. · ${varPct >= 0 ? "+" : ""}${varPct}%)</span>
          <strong style="font-size:1.25rem; color:${utilidadEsc >= 0 ? "var(--exito)" : "var(--aviso)"};">$${utilidadEsc.toFixed(2)}</strong>
        </div>
        <p class="etiqueta">Ingresos base: $${ingresosBase.toFixed(2)} · Costos totales: $${costosTotalesBase.toFixed(2)}</p>
      `;
    }

    ids.forEach((id) => els[id].addEventListener("input", calcular));
    calcular();
  }

  window.ModuloSimulador = { render };
})();