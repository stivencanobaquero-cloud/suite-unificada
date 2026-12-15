(() => {
  const STORAGE_KEY = "suite_unificada_curaduria_v2";

  function articulosIniciales() {
    return [
      {
        id: 1,
        tipo: "Noticias",
        categoria: "Tecnología",
        titulo: "Arquitectura modular en aplicaciones web estáticas",
        resumen: "Cómo separar el núcleo visual, los motores de animación y los módulos de lógica para mantener el código escalable.",
        contenido: "Separar el proyecto en archivos específicos por responsabilidad facilita depurar fallos, mejorar componentes sin romper el resto y mantener tiempos de carga rápidos en despliegues estáticos.",
        fuente: "Edición Técnica",
        fecha: "Hoy",
        destacado: true
      },
      {
        id: 2,
        tipo: "Curaduría",
        categoria: "Diseño",
        titulo: "Jerarquía tipográfica y legibilidad sobre superficies oscuras",
        resumen: "Selección práctica de contrastes y espaciado para paneles informativos y estudios interactivos.",
        contenido: "Un buen contraste no depende solo del color del texto, sino de la separación entre el fondo animado y la superficie de lectura, evitando bloques saturados o bordes confusos.",
        fuente: "Selección Editorial",
        fecha: "Hoy",
        destacado: false
      },
      {
        id: 3,
        tipo: "Referencias",
        categoria: "Operaciones",
        titulo: "Control de capacidad frente a demanda variable",
        resumen: "Guía rápida para detectar cuándo un cuello de botella limita el crecimiento antes de aumentar gastos fijos.",
        contenido: "Antes de escalar volumen o sumar costos fijos, conviene validar si la capacidad operativa real soporta el escenario objetivo y cuál es el punto de equilibrio.",
        fuente: "Archivo de Referencia",
        fecha: "Reciente",
        destacado: false
      }
    ];
  }

  function cargar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return articulosIniciales();
  }

  function guardar(lista) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  }

  function render(contenedor) {
    let items = cargar();
    let filtroTipo = "Todos";
    let filtroCat = "Todas";
    let busqueda = "";
    let articuloLecturaId = null;

    contenedor.innerHTML = `
      <div class="modulo-header">
        <div>
          <h2>04 · Noticias, Curaduría y Referencias</h2>
          <p class="etiqueta">Portal editorial con destacados, filtros por tipo y modo lectura</p>
        </div>
      </div>

      <div class="modulo-grid-2">
        <div class="card-interna">
          <h3 style="margin-bottom:12px;">Publicar en el portal</h3>
          <div class="campo">
            <label for="cur-tipo">Tipo de publicación</label>
            <select id="cur-tipo">
              <option value="Noticias">Noticias</option>
              <option value="Curaduría">Curaduría</option>
              <option value="Referencias">Referencias</option>
            </select>
          </div>
          <div class="campo">
            <label for="cur-cat">Sección / Categoría</label>
            <select id="cur-cat">
              <option value="General">General</option>
              <option value="Tecnología">Tecnología</option>
              <option value="Diseño">Diseño</option>
              <option value="Operaciones">Operaciones</option>
              <option value="Deportes">Deportes</option>
            </select>
          </div>
          <div class="campo">
            <label for="cur-titulo">Titular o título</label>
            <input id="cur-titulo" type="text" placeholder="Escribe un titular claro..." />
          </div>
          <div class="campo">
            <label for="cur-resumen">Bajada o resumen corto</label>
            <input id="cur-resumen" type="text" placeholder="Resumen breve para portada..." />
          </div>
          <div class="campo">
            <label for="cur-contenido">Nota, noticia o referencia completa</label>
            <textarea id="cur-contenido" rows="4" placeholder="Escribe el desarrollo, enlace o apuntes..."></textarea>
          </div>
          <div class="campo">
            <label for="cur-fuente">Fuente o autor (opcional)</label>
            <input id="cur-fuente" type="text" placeholder="Ej. Redacción / Enlace" />
          </div>
          <div class="campo" style="flex-direction:row;align-items:center;gap:8px;">
            <input id="cur-destacado" type="checkbox" style="width:auto;" />
            <label for="cur-destacado" style="margin:0;">Marcar como noticia / ficha destacada</label>
          </div>
          <button id="btn-add-cur" class="btn btn-primario" type="button" style="width:100%;">Publicar en revista</button>
        </div>

        <div class="card-interna">
          <div class="campo">
            <label for="cur-buscar">Buscar artículos, curaduría o referencias</label>
            <input id="cur-buscar" type="search" placeholder="Buscar por palabra clave..." />
          </div>

          <div class="grupo-botones" id="cur-tipos">
            <button class="chip activo" data-tipo="Todos" type="button">Todos</button>
            <button class="chip" data-tipo="Noticias" type="button">Noticias</button>
            <button class="chip" data-tipo="Curaduría" type="button">Curaduría</button>
            <button class="chip" data-tipo="Referencias" type="button">Referencias</button>
          </div>

          <div class="grupo-botones" id="cur-cats" style="margin-bottom:16px;">
            <button class="chip activo" data-cat="Todas" type="button">Todas las secciones</button>
            <button class="chip" data-cat="General" type="button">General</button>
            <button class="chip" data-cat="Tecnología" type="button">Tecnología</button>
            <button class="chip" data-cat="Diseño" type="button">Diseño</button>
            <button class="chip" data-cat="Operaciones" type="button">Operaciones</button>
            <button class="chip" data-cat="Deportes" type="button">Deportes</button>
          </div>

          <div id="cur-lector" class="oculto" style="margin-bottom:16px;padding:18px;border-radius:12px;background:rgba(7,11,20,0.92);border:1px solid var(--acento);"></div>
          <div id="cur-portada" style="margin-bottom:16px;"></div>
          <div id="cur-lista" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;"></div>
        </div>
      </div>
    `;

    const lectorEl = contenedor.querySelector("#cur-lector");
    const portadaEl = contenedor.querySelector("#cur-portada");
    const listaEl = contenedor.querySelector("#cur-lista");

    function abrirLectura(id) {
      articuloLecturaId = id;
      const art = items.find((x) => x.id === id);
      if (!art || !lectorEl) return;
      lectorEl.classList.remove("oculto");
      lectorEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="badge-tag">${art.tipo} · ${art.categoria}</span>
          <button id="btn-cerrar-lector" class="btn btn-ghost" type="button" style="padding:4px 10px;font-size:0.78rem;">Cerrar lectura</button>
        </div>
        <h3 style="font-size:1.25rem;margin-bottom:6px;">${art.titulo}</h3>
        <p class="etiqueta" style="margin-bottom:10px;">${art.fuente || "Archivo"} · ${art.fecha || ""}</p>
        <p style="font-size:0.94rem;line-height:1.65;color:var(--texto);white-space:pre-line;">${art.contenido || art.resumen}</p>
      `;
      lectorEl.querySelector("#btn-cerrar-lector")?.addEventListener("click", () => {
        articuloLecturaId = null;
        lectorEl.classList.add("oculto");
      });
    }

    function refrescar() {
      guardar(items);
      const q = busqueda.trim().toLowerCase();
      const filtrados = items.filter((it) => {
        const okTipo = filtroTipo === "Todos" || it.tipo === filtroTipo;
        const okCat = filtroCat === "Todas" || it.categoria === filtroCat;
        const okTxt =
          !q ||
          it.titulo.toLowerCase().includes(q) ||
          (it.resumen || "").toLowerCase().includes(q) ||
          (it.contenido || "").toLowerCase().includes(q);
        return okTipo && okCat && okTxt;
      });

      const destacada = filtrados.find((x) => x.destacado) || filtrados[0];
      if (destacada) {
        portadaEl.innerHTML = `
          <article style="padding:18px;border-radius:12px;background:linear-gradient(135deg,rgba(109,40,217,0.22),rgba(15,23,42,0.92));border:1px solid rgba(192,132,252,0.35);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <span class="badge-tag" style="background:rgba(192,132,252,0.2);color:#f3e8ff;">DESTACADO · ${destacada.tipo}</span>
              <span class="etiqueta">${destacada.categoria} · ${destacada.fecha || ""}</span>
            </div>
            <h3 style="font-size:1.2rem;margin-bottom:6px;">${destacada.titulo}</h3>
            <p style="font-size:0.88rem;color:var(--texto-tenue);margin-bottom:12px;">${destacada.resumen || destacada.contenido}</p>
            <button type="button" class="btn btn-primario btn-leer-art" data-id="${destacada.id}" style="padding:7px 14px;font-size:0.82rem;">Leer completo</button>
          </article>
        `;
      } else {
        portadaEl.innerHTML = "";
      }

      if (!filtrados.length) {
        listaEl.innerHTML = `<p class="etiqueta">No hay publicaciones con esos filtros.</p>`;
      } else {
        listaEl.innerHTML = filtrados
          .map(
            (it) => `
            <article style="padding:15px;border-radius:12px;background:rgba(9,13,22,0.75);border:1px solid var(--borde);display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
                  <span class="badge-tag">${it.tipo}</span>
                  <span class="etiqueta">${it.categoria}</span>
                </div>
                <h4 style="font-size:1rem;margin-bottom:6px;">${it.titulo}</h4>
                <p style="font-size:0.84rem;color:var(--texto-tenue);">${it.resumen || it.contenido}</p>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary btn-leer-art" data-id="${it.id}" style="padding:5px 10px;font-size:0.78rem;">Leer</button>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-ghost btn-dest-art" data-id="${it.id}" style="padding:5px 9px;font-size:0.76rem;" title="Destacar">${it.destacado ? "★" : "☆"}</button>
                  <button type="button" class="btn btn-ghost btn-del-art" data-id="${it.id}" style="padding:5px 9px;font-size:0.76rem;" title="Eliminar">✕</button>
                </div>
              </div>
            </article>
          `
          )
          .join("");
      }

      contenedor.querySelectorAll(".btn-leer-art").forEach((btn) => {
        btn.addEventListener("click", () => abrirLectura(Number(btn.dataset.id)));
      });

      listaEl.querySelectorAll(".btn-dest-art").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.id);
          items = items.map((x) => ({ ...x, destacado: x.id === id ? !x.destacado : false }));
          refrescar();
        });
      });

      listaEl.querySelectorAll(".btn-del-art").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.id);
          items = items.filter((x) => x.id !== id);
          if (articuloLecturaId === id) {
            articuloLecturaId = null;
            lectorEl.classList.add("oculto");
          }
          refrescar();
        });
      });
    }

    contenedor.querySelector("#btn-add-cur").addEventListener("click", () => {
      const tipo = contenedor.querySelector("#cur-tipo").value;
      const categoria = contenedor.querySelector("#cur-cat").value;
      const tituloEl = contenedor.querySelector("#cur-titulo");
      const resumenEl = contenedor.querySelector("#cur-resumen");
      const contenidoEl = contenedor.querySelector("#cur-contenido");
      const fuenteEl = contenedor.querySelector("#cur-fuente");
      const destacadoEl = contenedor.querySelector("#cur-destacado");

      const titulo = tituloEl.value.trim();
      const resumen = resumenEl.value.trim();
      const contenido = contenidoEl.value.trim();
      if (!titulo && !contenido && !resumen) return;

      const nuevo = {
        id: Date.now(),
        tipo,
        categoria,
        titulo: titulo || "Publicación sin título",
        resumen: resumen || contenido.slice(0, 130),
        contenido: contenido || resumen,
        fuente: fuenteEl.value.trim() || "Portal Unificado",
        fecha: "Hoy",
        destacado: Boolean(destacadoEl.checked)
      };

      if (nuevo.destacado) {
        items = items.map((x) => ({ ...x, destacado: false }));
      }
      items.unshift(nuevo);

      tituloEl.value = "";
      resumenEl.value = "";
      contenidoEl.value = "";
      fuenteEl.value = "";
      destacadoEl.checked = false;
      refrescar();
    });

    contenedor.querySelector("#cur-buscar").addEventListener("input", (e) => {
      busqueda = e.target.value;
      refrescar();
    });

    contenedor.querySelectorAll("#cur-tipos .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        contenedor.querySelectorAll("#cur-tipos .chip").forEach((c) => c.classList.remove("activo"));
        chip.classList.add("activo");
        filtroTipo = chip.dataset.tipo;
        refrescar();
      });
    });

    contenedor.querySelectorAll("#cur-cats .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        contenedor.querySelectorAll("#cur-cats .chip").forEach((c) => c.classList.remove("activo"));
        chip.classList.add("activo");
        filtroCat = chip.dataset.cat;
        refrescar();
      });
    });

    refrescar();
  }

  window.ModuloCuraduria = { render };
})();