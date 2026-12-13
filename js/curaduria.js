(() => {
  const STORAGE_KEY = "suite_unificada_curaduria_v1";

  function cargarNotas() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return [
      {
        id: 1,
        titulo: "Reglas de contraste en interfaces oscuras",
        categoria: "Diseño",
        nota: "Mantener texto principal sobre #f3f6fb y paneles con opacidad alta para evitar ruido visual."
      },
      {
        id: 2,
        titulo: "Flujo de despliegue rápido",
        categoria: "Ingeniería",
        nota: "Probar en local, confirmar cambios con git commit y verificar en el entorno desplegado."
      }
    ];
  }

  function guardarNotas(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function render(contenedor) {
    let items = cargarNotas();
    let filtroCat = "Todos";
    let busqueda = "";

    contenedor.innerHTML = `
      <div class="modulo-header">
        <div>
          <h2>04 · Tableros de Referencias y Curaduría</h2>
          <p class="etiqueta">Guarda ideas, referencias y notas con filtro y búsqueda instantánea</p>
        </div>
      </div>

      <div class="modulo-grid-2">
        <div class="card-interna">
          <h3 style="margin-bottom:12px;">Nueva referencia o nota</h3>
          <div class="campo">
            <label for="cur-titulo">Título</label>
            <input id="cur-titulo" type="text" placeholder="Título claro" />
          </div>
          <div class="campo">
            <label for="cur-cat">Categoría</label>
            <select id="cur-cat">
              <option value="General">General</option>
              <option value="Diseño">Diseño</option>
              <option value="Ingeniería">Ingeniería</option>
              <option value="Ideas">Ideas</option>
            </select>
          </div>
          <div class="campo">
            <label for="cur-nota">Contenido o enlace</label>
            <textarea id="cur-nota" rows="3" placeholder="Escribe la idea o referencia..."></textarea>
          </div>
          <button id="btn-add-cur" class="btn btn-primario" type="button">Guardar en tablero</button>
        </div>

        <div class="card-interna">
          <div class="campo">
            <label for="cur-buscar">Buscar en el tablero</label>
            <input id="cur-buscar" type="search" placeholder="Filtrar por palabra clave..." />
          </div>
          <div class="grupo-botones" id="cur-filtros" style="margin-bottom:14px;">
            <button class="chip activo" data-cat="Todos" type="button">Todos</button>
            <button class="chip" data-cat="General" type="button">General</button>
            <button class="chip" data-cat="Diseño" type="button">Diseño</button>
            <button class="chip" data-cat="Ingeniería" type="button">Ingeniería</button>
            <button class="chip" data-cat="Ideas" type="button">Ideas</button>
          </div>
          <div id="cur-lista" style="display:flex;flex-direction:column;gap:12px;"></div>
        </div>
      </div>
    `;

    const listaEl = contenedor.querySelector("#cur-lista");

    function dibujarLista() {
      guardarNotas(items);
      const filtrados = items.filter((it) => {
        const matchCat = filtroCat === "Todos" || it.categoria === filtroCat;
        const q = busqueda.toLowerCase();
        const matchTxt =
          !q ||
          it.titulo.toLowerCase().includes(q) ||
          it.nota.toLowerCase().includes(q);
        return matchCat && matchTxt;
      });

      if (!filtrados.length) {
        listaEl.innerHTML = `<p class="etiqueta">No hay elementos que coincidan con el filtro.</p>`;
        return;
      }

      listaEl.innerHTML = filtrados
        .map(
          (it) => `
          <article style="padding:14px;border-radius:10px;background:rgba(9,13,22,0.72);border:1px solid var(--borde);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
              <strong>${it.titulo}</strong>
              <span class="badge-tag">${it.categoria}</span>
            </div>
            <p style="font-size:0.88rem;color:var(--texto-tenue);margin-bottom:10px;">${it.nota}</p>
            <button class="btn btn-ghost btn-del-cur" data-id="${it.id}" type="button" style="padding:5px 10px;font-size:0.78rem;">Eliminar</button>
          </article>
        `
        )
        .join("");

      listaEl.querySelectorAll(".btn-del-cur").forEach((btn) => {
        btn.addEventListener("click", () => {
          items = items.filter((x) => String(x.id) !== btn.dataset.id);
          dibujarLista();
        });
      });
    }

    contenedor.querySelector("#btn-add-cur").addEventListener("click", () => {
      const tEl = contenedor.querySelector("#cur-titulo");
      const cEl = contenedor.querySelector("#cur-cat");
      const nEl = contenedor.querySelector("#cur-nota");
      const titulo = tEl.value.trim();
      const nota = nEl.value.trim();
      if (!titulo && !nota) return;

      items.unshift({
        id: Date.now(),
        titulo: titulo || "Sin título",
        categoria: cEl.value,
        nota: nota || ""
      });
      tEl.value = "";
      nEl.value = "";
      dibujarLista();
    });

    contenedor.querySelector("#cur-buscar").addEventListener("input", (e) => {
      busqueda = e.target.value;
      dibujarLista();
    });

    contenedor.querySelectorAll("#cur-filtros .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        contenedor.querySelectorAll("#cur-filtros .chip").forEach((c) => c.classList.remove("activo"));
        chip.classList.add("activo");
        filtroCat = chip.dataset.cat;
        dibujarLista();
      });
    });

    dibujarLista();
  }

  window.ModuloCuraduria = { render };
})();