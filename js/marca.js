(() => {
  const ESTILOS = {
    tecnico: {
      nombre: "Técnico y Preciso",
      primario: "#0284c7",
      acento: "#38bdf8",
      fondo: "#090f1a",
      texto: "#f8fafc",
      fuente: "system-ui, -apple-system, Segoe UI, sans-serif"
    },
    editorial: {
      nombre: "Editorial y Sobrio",
      primario: "#b45309",
      acento: "#fbbf24",
      fondo: "#14110f",
      texto: "#fef3c7",
      fuente: "Georgia, 'Times New Roman', serif"
    },
    moderno: {
      nombre: "Moderno y Audaz",
      primario: "#7c3aed",
      acento: "#c084fc",
      fondo: "#0f0a1f",
      texto: "#f5f3ff",
      fuente: "Trebuchet MS, system-ui, sans-serif"
    },
    limpio: {
      nombre: "Limpio y Directo",
      primario: "#0d9488",
      acento: "#2dd4bf",
      fondo: "#081414",
      texto: "#f0fdfa",
      fuente: "Segoe UI, Roboto, sans-serif"
    }
  };

  function luminancia(hex) {
    const limpio = hex.replace("#", "");
    const rgb = [0, 2, 4].map((i) => {
      let c = parseInt(limpio.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  function contraste(hex1, hex2) {
    const l1 = luminancia(hex1);
    const l2 = luminancia(hex2);
    const masClaro = Math.max(l1, l2);
    const masOscuro = Math.min(l1, l2);
    return ((masClaro + 0.05) / (masOscuro + 0.05)).toFixed(2);
  }

  function render(contenedor) {
    contenedor.innerHTML = `
      <div class="modulo-header">
        <div>
          <h2>01 · Identidad Visual y Kit de Marca</h2>
          <p class="etiqueta">Paleta, contraste, tipografía y exportación rápida</p>
        </div>
      </div>

      <div class="modulo-grid-2">
        <div class="card-interna">
          <div class="campo">
            <label for="marca-nombre">Nombre de la marca o proyecto</label>
            <input id="marca-nombre" type="text" value="Proyecto Alfa" />
          </div>
          <div class="campo">
            <label for="marca-lema">Frase o eslogan corto</label>
            <input id="marca-lema" type="text" value="Precisión en cada movimiento" />
          </div>
          <div class="campo">
            <label for="marca-estilo">Dirección visual</label>
            <select id="marca-estilo">
              <option value="tecnico">Técnico y Preciso</option>
              <option value="editorial">Editorial y Sobrio</option>
              <option value="moderno">Moderno y Audaz</option>
              <option value="limpio">Limpio y Directo</option>
            </select>
          </div>
          <div class="campo">
            <label for="marca-acento">Color de acento personalizado</label>
            <input id="marca-acento" type="color" value="#38bdf8" />
          </div>
          <div class="grupo-botones">
            <button id="btn-exportar-css" class="btn btn-primario" type="button">Copiar variables CSS</button>
            <button id="btn-exportar-svg" class="btn btn-secundario" type="button">Descargar tarjeta SVG</button>
          </div>
          <p id="marca-aviso" class="etiqueta" style="margin-top: 10px;"></p>
        </div>

        <div class="card-interna">
          <div id="marca-preview" style="border-radius:14px; padding:24px; border:1px solid rgba(255,255,255,0.14);">
            <span id="prev-tag" style="display:inline-block; font-size:0.75rem; padding:4px 10px; border-radius:999px; font-weight:700;">KIT DE MARCA</span>
            <h3 id="prev-titulo" style="font-size:1.8rem; margin:14px 0 6px;">Proyecto Alfa</h3>
            <p id="prev-lema" style="opacity:0.85; margin-bottom:18px;">Precisión en cada movimiento</p>
            <div id="prev-swatches" style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:14px;"></div>
            <p id="prev-contraste" style="font-size:0.82rem; opacity:0.85;"></p>
          </div>
        </div>
      </div>
    `;

    const inpNombre = contenedor.querySelector("#marca-nombre");
    const inpLema = contenedor.querySelector("#marca-lema");
    const selEstilo = contenedor.querySelector("#marca-estilo");
    const inpAcento = contenedor.querySelector("#marca-acento");
    const aviso = contenedor.querySelector("#marca-aviso");

    selEstilo.addEventListener("change", () => {
      inpAcento.value = ESTILOS[selEstilo.value].acento;
      actualizar();
    });

    function obtenerConfig() {
      const base = ESTILOS[selEstilo.value] || ESTILOS.tecnico;
      const acento = inpAcento.value;
      return {
        nombre: inpNombre.value.trim() || "Sin nombre",
        lema: inpLema.value.trim() || "",
        base,
        acento,
        ratio: contraste(base.fondo, acento)
      };
    }

    function actualizar() {
      const cfg = obtenerConfig();
      const preview = contenedor.querySelector("#marca-preview");
      const titulo = contenedor.querySelector("#prev-titulo");
      const lema = contenedor.querySelector("#prev-lema");
      const tag = contenedor.querySelector("#prev-tag");
      const swatches = contenedor.querySelector("#prev-swatches");
      const infoContraste = contenedor.querySelector("#prev-contraste");

      preview.style.background = cfg.base.fondo;
      preview.style.color = cfg.base.texto;
      preview.style.fontFamily = cfg.base.fuente;

      titulo.textContent = cfg.nombre;
      lema.textContent = cfg.lema;

      tag.style.background = cfg.acento;
      tag.style.color = "#060911";
      tag.textContent = cfg.base.nombre.toUpperCase();

      const colores = [cfg.base.fondo, cfg.base.primario, cfg.acento, cfg.base.texto];
      swatches.innerHTML = colores
        .map(
          (c) =>
            `<span style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.08);font-size:0.78rem;">
              <i style="width:12px;height:12px;border-radius:3px;background:${c};display:inline-block;"></i>${c}
            </span>`
        )
        .join("");

      const nivel = cfg.ratio >= 4.5 ? "Contraste sólido (AA+)" : "Contraste moderado (revisar)";
      infoContraste.textContent = `Relación de contraste acento/fondo: ${cfg.ratio}:1 — ${nivel}`;
    }

    contenedor.querySelector("#btn-exportar-css").addEventListener("click", () => {
      const cfg = obtenerConfig();
      const cssVars = `:root {\n  --marca-primario: ${cfg.base.primario};\n  --marca-acento: ${cfg.acento};\n  --marca-fondo: ${cfg.base.fondo};\n  --marca-texto: ${cfg.base.texto};\n  --marca-fuente: ${cfg.base.fuente};\n}`;
      navigator.clipboard?.writeText(cssVars);
      aviso.textContent = "Variables CSS copiadas al portapapeles.";
    });

    contenedor.querySelector("#btn-exportar-svg").addEventListener("click", () => {
      const cfg = obtenerConfig();
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
        <rect width="800" height="420" rx="24" fill="${cfg.base.fondo}"/>
        <rect x="48" y="48" width="160" height="32" rx="16" fill="${cfg.acento}"/>
        <text x="128" y="69" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#090d16">KIT DE MARCA</text>
        <text x="48" y="165" font-family="sans-serif" font-size="48" font-weight="bold" fill="${cfg.base.texto}">${cfg.nombre.replace(/</g, "&lt;")}</text>
        <text x="48" y="215" font-family="sans-serif" font-size="22" fill="${cfg.acento}">${cfg.lema.replace(/</g, "&lt;")}</text>
        <rect x="48" y="320" width="90" height="36" rx="8" fill="${cfg.base.primario}"/>
        <rect x="150" y="320" width="90" height="36" rx="8" fill="${cfg.acento}"/>
      </svg>`;
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kit-marca.svg";
      a.click();
      URL.revokeObjectURL(url);
      aviso.textContent = "Tarjeta SVG descargada.";
    });

    [inpNombre, inpLema, inpAcento].forEach((el) => el.addEventListener("input", actualizar));
    actualizar();
  }

  window.ModuloMarca = { render };
})();