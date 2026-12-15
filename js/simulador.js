(() => {
  const STORAGE_KEY = "suite_unificada_simulador_v2";

  function estadoInicial() {
    return {
      precio: 50,
      unidades: 120,
      capacidadMax: 160,
      metaUtilidad: 2500,
      variacionPct: 25,
      fijos: [
        { id: 1, concepto: "Local / Espacio operativo", monto: 800 },
        { id: 2, concepto: "Servicios, conectividad y soporte", monto: 250 },
        { id: 3, concepto: "Personal fijo / Administración", monto: 650 }
      ],
      variables: [
        { id: 1, concepto: "Insumos / Materia prima por unidad", monto: 14 },
        { id: 2, concepto: "Empaque y logística por unidad", monto: 6 },
        { id: 3, concepto: "Comisión / Merma estimada por unidad", monto: 3 }
      ]
    };
  }

  function cargar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return estadoInicial();
  }

  function guardar(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function dibujarGrafica(canvas, escenarios) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = "rgba(8, 12, 22, 0.72)";
    ctx.fillRect(0, 0, w, h);

    const maxVal = Math.max(
      1,
      ...escenarios.flatMap((e) => [Math.max(0, e.ingresos), Math.max(0, e.costos), Math.max(0, e.utilidad)])
    );

    const margenTop = 28;
    const margenBot = 36;
    const altoUtil = h - margenTop - margenBot;
    const grupoAncho = w / escenarios.length;

    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    ctx.moveTo(20, h - margenBot);
    ctx.lineTo(w - 20, h - margenBot);
    ctx.stroke();

    escenarios.forEach((esc, idx) => {
      const baseX = idx * grupoAncho + 28;
      const barW = Math.min(34, (grupoAncho - 76) / 3);
      const valores = [
        { val: Math.max(0, esc.ingresos), color: "#38bdf8", lbl: "Ing." },
        { val: Math.max(0, esc.costos), color: "#f59e0b", lbl: "Costo" },
        { val: Math.max(0, esc.utilidad), color: esc.utilidad >= 0 ? "#22c55e" : "#ef4444", lbl: "Util." }
      ];

      valores.forEach((b, bIdx) => {
        const bh = Math.round((b.val / maxVal) * altoUtil);
        const bx = baseX + bIdx * (barW + 6);
        const by = h - margenBot - bh;
        ctx.fillStyle = b.color;
        ctx.fillRect(bx, by, barW, bh);
      });

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(esc.nombre, baseX + barW * 1.5 + 6, h - 14);
    });
  }

  function render(contenedor) {
    let data = cargar();

    contenedor.innerHTML = `
      <div class="modulo-header">
        <div>
          <h2>02 · Simulador de Operaciones y Costos</h2>
          <p class="etiqueta">Partidas editables, capacidad, cuellos de botella y escenarios</p>
        </div>
        <button id="btn-sim-reset" class="btn btn-ghost" type="button">Restablecer valores</button>
      </div>

      <div class="modulo-grid-2">
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="card-interna">
            <h3 style="margin-bottom:12px;">Parámetros comerciales y capacidad</h3>
            <div class="modulo-grid-2" style="gap:12px;">
              <div class="campo">
                <label for="sim-precio">Precio unitario ($)</label>
                <input id="sim-precio" type="number" min="0" step="0.5" value="${data.precio}" />
              </div>
              <div class="campo">
                <label for="sim-unidades">Unidades base / mes</label>
                <input id="sim-unidades" type="number" min="0" step="1" value="${data.unidades}" />
              </div>
              <div class="campo">
                <label for="sim-capacidad">Capacidad máxima / mes (u.)</label>
                <input id="sim-capacidad" type="number" min="1" step="1" value="${data.capacidadMax}" />
              </div>
              <div class="campo">
                <label for="sim-meta">Meta de utilidad neta ($)</label>
                <input id="sim-meta" type="number" min="0" step="50" value="${data.metaUtilidad}" />
              </div>
            </div>
            <div class="campo" style="margin-top:6px;">
              <label for="sim-var">Variación de escenario (+/- % unidades): <strong id="sim-var-lbl">${data.variacionPct}%</strong></label>
              <input id="sim-var" type="range" min="-60" max="100" value="${data.variacionPct}" />
            </div>
          </div>

          <div class="card-interna">
            <h3 style="margin-bottom:10px;">Costos fijos mensuales</h3>
            <div id="lista-fijos"></div>
            <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
              <input id="nuevo-fijo-nom" type="text" placeholder="Concepto fijo" style="flex:2;min-width:140px;padding:8px 10px;border-radius:8px;border:1px solid var(--borde);background:var(--superficie-input);color:var(--texto);" />
              <input id="nuevo-fijo-val" type="number" min="0" step="10" placeholder="$" style="flex:1;min-width:90px;padding:8px 10px;border-radius:8px;border:1px solid var(--borde);background:var(--superficie-input);color:var(--texto);" />
              <button id="btn-add-fijo" class="btn btn-primario" type="button">+ Fijo</button>
            </div>
          </div>

          <div class="card-interna">
            <h3 style="margin-bottom:10px;">Costos variables por unidad</h3>
            <div id="lista-variables"></div>
            <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
              <input id="nuevo-var-nom" type="text" placeholder="Concepto variable" style="flex:2;min-width:140px;padding:8px 10px;border-radius:8px;border:1px solid var(--borde);background:var(--superficie-input);color:var(--texto);" />
              <input id="nuevo-var-val" type="number" min="0" step="0.5" placeholder="$" style="flex:1;min-width:90px;padding:8px 10px;border-radius:8px;border:1px solid var(--borde);background:var(--superficie-input);color:var(--texto);" />
              <button id="btn-add-var" class="btn btn-primario" type="button">+ Variable</button>
            </div>
          </div>
        </div>

        <div class="card-interna" id="sim-diagnostico"></div>
      </div>
    `;

    function renderPartidas() {
      const fijosEl = contenedor.querySelector("#lista-fijos");
      const varEl = contenedor.querySelector("#lista-variables");

      fijosEl.innerHTML = data.fijos
        .map(
          (f) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--borde);font-size:0.86rem;">
            <span>${f.concepto}</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <input type="number" min="0" step="10" data-tipo="fijo" data-id="${f.id}" class="edit-partida" value="${f.monto}" style="width:92px;padding:5px 8px;border-radius:7px;border:1px solid var(--borde);background:var(--superficie-input);color:var(--texto);" />
              <button type="button" class="btn btn-ghost del-partida" data-tipo="fijo" data-id="${f.id}" style="padding:4px 8px;font-size:0.75rem;">✕</button>
            </div>
          </div>
        `
        )
        .join("");

      varEl.innerHTML = data.variables
        .map(
          (v) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--borde);font-size:0.86rem;">
            <span>${v.concepto}</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <input type="number" min="0" step="0.5" data-tipo="var" data-id="${v.id}" class="edit-partida" value="${v.monto}" style="width:92px;padding:5px 8px;border-radius:7px;border:1px solid var(--borde);background:var(--superficie-input);color:var(--texto);" />
              <button type="button" class="btn btn-ghost del-partida" data-tipo="var" data-id="${v.id}" style="padding:4px 8px;font-size:0.75rem;">✕</button>
            </div>
          </div>
        `
        )
        .join("");

      contenedor.querySelectorAll(".edit-partida").forEach((inp) => {
        inp.addEventListener("input", () => {
          const val = Number(inp.value) || 0;
          const id = Number(inp.dataset.id);
          if (inp.dataset.tipo === "fijo") {
            const item = data.fijos.find((x) => x.id === id);
            if (item) item.monto = val;
          } else {
            const item = data.variables.find((x) => x.id === id);
            if (item) item.monto = val;
          }
          calcular();
        });
      });

      contenedor.querySelectorAll(".del-partida").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.id);
          if (btn.dataset.tipo === "fijo") {
            data.fijos = data.fijos.filter((x) => x.id !== id);
          } else {
            data.variables = data.variables.filter((x) => x.id !== id);
          }
          renderPartidas();
          calcular();
        });
      });
    }

    function calcular() {
      guardar(data);
      const totalFijos = data.fijos.reduce((acc, x) => acc + (Number(x.monto) || 0), 0);
      const totalVarUnit = data.variables.reduce((acc, x) => acc + (Number(x.monto) || 0), 0);
      const margenUnit = data.precio - totalVarUnit;
      const margenPct = data.precio > 0 ? (margenUnit / data.precio) * 100 : 0;

      const eqUnidades = margenUnit > 0 ? Math.ceil(totalFijos / margenUnit) : Infinity;
      const eqDinero = Number.isFinite(eqUnidades) ? eqUnidades * data.precio : Infinity;
      const uMeta = margenUnit > 0 ? Math.ceil((totalFijos + data.metaUtilidad) / margenUnit) : Infinity;

      const uEfectivasBase = Math.min(data.unidades, data.capacidadMax);
      const ingresosBase = data.precio * uEfectivasBase;
      const costosBase = totalFijos + totalVarUnit * uEfectivasBase;
      const utilidadBase = ingresosBase - costosBase;

      const uEscRaw = Math.max(0, Math.round(data.unidades * (1 + data.variacionPct / 100)));
      const uEscEfectivas = Math.min(uEscRaw, data.capacidadMax);
      const ingresosEsc = data.precio * uEscEfectivas;
      const costosEsc = totalFijos + totalVarUnit * uEscEfectivas;
      const utilidadEsc = ingresosEsc - costosEsc;

      const alertas = [];
      if (margenUnit <= 0) {
        alertas.push("El costo variable unitario iguala o supera el precio de venta: cada unidad genera pérdida marginal.");
      }
      if (data.unidades > data.capacidadMax) {
        alertas.push(`Cuello de botella de demanda/capacidad: pides ${data.unidades} u., pero la capacidad máxima es ${data.capacidadMax} u.`);
      }
      if (Number.isFinite(eqUnidades) && eqUnidades > data.capacidadMax) {
        alertas.push(`Riesgo estructural: el punto de equilibrio (${eqUnidades} u.) supera la capacidad máxima (${data.capacidadMax} u.).`);
      }
      if (Number.isFinite(uMeta) && uMeta > data.capacidadMax) {
        alertas.push(`Meta limitada por capacidad: alcanzar $${data.metaUtilidad.toFixed(0)} requiere ${uMeta} u. (límite ${data.capacidadMax} u.).`);
      }
      if (!alertas.length) {
        alertas.push("Operación dentro de los límites de capacidad con margen positivo.");
      }

      const diagEl = contenedor.querySelector("#sim-diagnostico");
      diagEl.innerHTML = `
        <h3 style="margin-bottom:14px;">Diagnóstico Operativo y Escenarios</h3>
        <div class="modulo-grid-2" style="gap:12px;margin-bottom:14px;">
          <div class="campo">
            <span class="etiqueta">Total costos fijos</span>
            <strong style="font-size:1.2rem;">$${totalFijos.toFixed(2)}</strong>
          </div>
          <div class="campo">
            <span class="etiqueta">Costo variable unitario</span>
            <strong style="font-size:1.2rem;">$${totalVarUnit.toFixed(2)}</strong>
          </div>
          <div class="campo">
            <span class="etiqueta">Margen unitario (${margenPct.toFixed(1)}%)</span>
            <strong style="font-size:1.2rem;color:${margenUnit >= 0 ? "var(--acento)" : "var(--peligro)"};">$${margenUnit.toFixed(2)}</strong>
          </div>
          <div class="campo">
            <span class="etiqueta">Punto de equilibrio</span>
            <strong style="font-size:1.2rem;color:var(--acento);">${Number.isFinite(eqUnidades) ? `${eqUnidades} u. ($${eqDinero.toFixed(0)})` : "No viable"}</strong>
          </div>
          <div class="campo">
            <span class="etiqueta">Utilidad base (${uEfectivasBase} u.)</span>
            <strong style="font-size:1.25rem;color:${utilidadBase >= 0 ? "var(--exito)" : "var(--peligro)"};">$${utilidadBase.toFixed(2)}</strong>
          </div>
          <div class="campo">
            <span class="etiqueta">Escenario (${uEscEfectivas} u. · ${data.variacionPct >= 0 ? "+" : ""}${data.variacionPct}%)</span>
            <strong style="font-size:1.25rem;color:${utilidadEsc >= 0 ? "var(--exito)" : "var(--aviso)"};">$${utilidadEsc.toFixed(2)}</strong>
          </div>
        </div>

        <p class="etiqueta" style="margin-bottom:10px;">
          Unidades para meta de $${data.metaUtilidad.toFixed(0)}: <strong>${Number.isFinite(uMeta) ? `${uMeta} u.` : "N/A"}</strong>
        </p>

        <canvas id="sim-canvas-escenarios" width="520" height="210" style="width:100%;height:auto;border-radius:10px;border:1px solid var(--borde);margin-bottom:14px;"></canvas>

        <div style="padding:12px 14px;border-radius:10px;background:rgba(9,13,22,0.78);border:1px solid var(--borde);">
          <strong style="font-size:0.86rem;display:block;margin-bottom:6px;">Alertas y análisis de capacidad</strong>
          <ul style="padding-left:18px;font-size:0.84rem;color:var(--texto-tenue);display:flex;flex-direction:column;gap:4px;">
            ${alertas.map((a) => `<li>${a}</li>`).join("")}
          </ul>
        </div>
      `;

      const uPesimista = Math.min(Math.max(0, Math.round(data.unidades * 0.7)), data.capacidadMax);
      const uOptimista = Math.min(Math.max(0, Math.round(data.unidades * 1.3)), data.capacidadMax);

      dibujarGrafica(contenedor.querySelector("#sim-canvas-escenarios"), [
        {
          nombre: "Pesimista",
          ingresos: data.precio * uPesimista,
          costos: totalFijos + totalVarUnit * uPesimista,
          utilidad: data.precio * uPesimista - (totalFijos + totalVarUnit * uPesimista)
        },
        {
          nombre: "Base",
          ingresos: ingresosBase,
          costos: costosBase,
          utilidad: utilidadBase
        },
        {
          nombre: "Simulado",
          ingresos: ingresosEsc,
          costos: costosEsc,
          utilidad: utilidadEsc
        },
        {
          nombre: "Optimista",
          ingresos: data.precio * uOptimista,
          costos: totalFijos + totalVarUnit * uOptimista,
          utilidad: data.precio * uOptimista - (totalFijos + totalVarUnit * uOptimista)
        }
      ]);
    }

    contenedor.querySelector("#sim-precio").addEventListener("input", (e) => {
      data.precio = Number(e.target.value) || 0;
      calcular();
    });
    contenedor.querySelector("#sim-unidades").addEventListener("input", (e) => {
      data.unidades = Math.max(0, Number(e.target.value) || 0);
      calcular();
    });
    contenedor.querySelector("#sim-capacidad").addEventListener("input", (e) => {
      data.capacidadMax = Math.max(1, Number(e.target.value) || 1);
      calcular();
    });
    contenedor.querySelector("#sim-meta").addEventListener("input", (e) => {
      data.metaUtilidad = Math.max(0, Number(e.target.value) || 0);
      calcular();
    });
    contenedor.querySelector("#sim-var").addEventListener("input", (e) => {
      data.variacionPct = Number(e.target.value) || 0;
      const lbl = contenedor.querySelector("#sim-var-lbl");
      if (lbl) lbl.textContent = `${data.variacionPct >= 0 ? "+" : ""}${data.variacionPct}%`;
      calcular();
    });

    contenedor.querySelector("#btn-add-fijo").addEventListener("click", () => {
      const nomEl = contenedor.querySelector("#nuevo-fijo-nom");
      const valEl = contenedor.querySelector("#nuevo-fijo-val");
      const concepto = nomEl.value.trim();
      const monto = Number(valEl.value) || 0;
      if (!concepto) return;
      data.fijos.push({ id: Date.now(), concepto, monto });
      nomEl.value = "";
      valEl.value = "";
      renderPartidas();
      calcular();
    });

    contenedor.querySelector("#btn-add-var").addEventListener("click", () => {
      const nomEl = contenedor.querySelector("#nuevo-var-nom");
      const valEl = contenedor.querySelector("#nuevo-var-val");
      const concepto = nomEl.value.trim();
      const monto = Number(valEl.value) || 0;
      if (!concepto) return;
      data.variables.push({ id: Date.now(), concepto, monto });
      nomEl.value = "";
      valEl.value = "";
      renderPartidas();
      calcular();
    });

    contenedor.querySelector("#btn-sim-reset").addEventListener("click", () => {
      data = estadoInicial();
      render(contenedor);
    });

    renderPartidas();
    calcular();
  }

  window.ModuloSimulador = { render };
})();