(() => {
  const ESTILOS = {
    tecnico: {
      nombre: "Técnico y Preciso",
      fondo: "#08101c",
      primario: "#0284c7",
      acento: "#38bdf8",
      texto: "#f8fafc",
      fuente: "system-ui, -apple-system, 'Segoe UI', sans-serif",
      composicion: "grid-tecnico"
    },
    editorial: {
      nombre: "Editorial Oscuro",
      fondo: "#13100d",
      primario: "#b45309",
      acento: "#fbbf24",
      texto: "#fef3c7",
      fuente: "Georgia, 'Times New Roman', serif",
      composicion: "marco-editorial"
    },
    audaz: {
      nombre: "Contraste Intenso",
      fondo: "#0e091a",
      primario: "#7c3aed",
      acento: "#f43f5e",
      texto: "#faf5ff",
      fuente: "'Trebuchet MS', system-ui, sans-serif",
      composicion: "acento-diagonal"
    },
    limpio: {
      nombre: "Minimalista Limpio",
      fondo: "#071312",
      primario: "#0d9488",
      acento: "#2dd4bf",
      texto: "#f0fdfa",
      fuente: "'Segoe UI', Roboto, sans-serif",
      composicion: "minimal-linea"
    }
  };

  function escaparXml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function luminancia(hex) {
    const limpio = (hex || "#000000").replace("#", "");
    if (limpio.length !== 6) return 0;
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

  function construirSvg(cfg, ancho = 960, alto = 540) {
    const pos = cfg.posicion;
    let xTitulo = 64;
    let yTitulo = 210;
    let anchor = "start";

    if (pos === "centro") {
      xTitulo = ancho / 2;
      yTitulo = alto / 2 - 14;
      anchor = "middle";
    } else if (pos === "esquina-sup-der") {
      xTitulo = ancho - 64;
      yTitulo = 140;
      anchor = "end";
    } else if (pos === "esquina-inf-der") {
      xTitulo = ancho - 64;
      yTitulo = alto - 135;
      anchor = "end";
    } else if (pos === "esquina-inf-izq") {
      xTitulo = 64;
      yTitulo = alto - 135;
      anchor = "start";
    }

    const yLema = yTitulo + cfg.tamTitulo + 12;
    const xBadge = anchor === "middle" ? ancho / 2 - 80 : anchor === "end" ? ancho - 224 : 64;
    const yBadge = anchor === "end" && pos === "esquina-inf-der" ? 56 : 52;

    const decoracion =
      cfg.composicion === "marco-editorial"
        ? `<rect x="28" y="28" width="${ancho - 56}" height="${alto - 56}" rx="18" fill="none" stroke="${cfg.acento}" stroke-width="2" opacity="0.65"/>`
        : cfg.composicion === "acento-diagonal"
        ? `<polygon points="${ancho - 280},0 ${ancho},0 ${ancho},280" fill="${cfg.primario}" opacity="0.32"/><polygon points="0,${alto - 140} 220,${alto} 0,${alto}" fill="${cfg.acento}" opacity="0.22"/>`
        : cfg.composicion === "grid-tecnico"
        ? `<line x1="64" y1="${alto - 78}" x2="${ancho - 64}" y2="${alto - 78}" stroke="${cfg.texto}" stroke-opacity="0.18" stroke-width="1.5"/><circle cx="${ancho - 92}" cy="84" r="34" fill="none" stroke="${cfg.acento}" stroke-width="2" opacity="0.45"/>`
        : `<line x1="${xTitulo}" y1="${yLema + 26}" x2="${xTitulo + (anchor === "middle" ? 0 : 120)}" y2="${yLema + 26}" stroke="${cfg.acento}" stroke-width="3"/>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${cfg.fondo}"/>
          <stop offset="100%" stop-color="${cfg.primario}" stop-opacity="0.28"/>
        </linearGradient>
      </defs>
      <rect width="${ancho}" height="${alto}" rx="24" fill="${cfg.fondo}"/>
      <rect width="${ancho}" height="${alto}" rx="24" fill="url(#bgGrad)"/>
      ${decoracion}
      <rect x="${xBadge}" y="${yBadge}" width="160" height="32" rx="16" fill="${cfg.acento}"/>
      <text x="${xBadge + 80}" y="${yBadge + 21}" text-anchor="middle" font-family="${escaparXml(cfg.fuente)}" font-size="12" font-weight="bold" fill="#070b14">${escaparXml(cfg.etiqueta.toUpperCase())}</text>
      <text x="${xTitulo}" y="${yTitulo}" text-anchor="${anchor}" font-family="${escaparXml(cfg.fuente)}" font-size="${cfg.tamTitulo}" font-weight="800" fill="${cfg.texto}">${escaparXml(cfg.nombre)}</text>
      <text x="${xTitulo}" y="${yLema}" text-anchor="${anchor}" font-family="${escaparXml(cfg.fuente)}" font-size="${cfg.tamLema}" fill="${cfg.acento}">${escaparXml(cfg.lema)}</text>
      <g transform="translate(64, ${alto - 56})">
        <rect x="0" y="0" width="28" height="28" rx="6" fill="${cfg.fondo}" stroke="#ffffff" stroke-opacity="0.3"/>
        <rect x="38" y="0" width="28" height="28" rx="6" fill="${cfg.primario}"/>
        <rect x="76" y="0" width="28" height="28" rx="6" fill="${cfg.acento}"/>
        <rect x="114" y="0" width="28" height="28" rx="6" fill="${cfg.texto}"/>
      </g>
    </svg>`;
  }

  function render(contenedor) {
    contenedor.innerHTML = `
      <div class="modulo-header">
        <div>
          <h2>01 · Identidad Visual y Kit de Marca</h2>
          <p class="etiqueta">Estudio de composición, tipografía, contraste y exportación SVG / PNG</p>
        </div>
      </div>

      <div class="modulo-grid-2">
        <div class="card-interna">
          <div class="campo">
            <label for="marca-nombre">Título / Nombre de marca</label>
            <input id="marca-nombre" type="text" value="Proyecto Alfa" />
          </div>
          <div class="campo">
            <label for="marca-lema">Subtítulo o eslogan</label>
            <input id="marca-lema" type="text" value="Precisión en cada movimiento" />
          </div>
          <div class="campo">
            <label for="marca-etiqueta">Etiqueta superior</label>
            <input id="marca-etiqueta" type="text" value="KIT DE MARCA" />
          </div>
          <div class="campo">
            <label for="marca-estilo">Estilo de composición y base</label>
            <select id="marca-estilo">
              <option value="tecnico">Técnico y Preciso</option>
              <option value="editorial">Editorial Oscuro</option>
              <option value="audaz">Contraste Intenso</option>
              <option value="limpio">Minimalista Limpio</option>
            </select>
          </div>
          <div class="campo">
            <label for="marca-posicion">Posición del título y eslogan</label>
            <select id="marca-posicion">
              <option value="izquierda">Izquierda centrada</option>
              <option value="centro">Centro total</option>
              <option value="esquina-sup-der">Esquina superior derecha</option>
              <option value="esquina-inf-izq">Esquina inferior izquierda</option>
              <option value="esquina-inf-der">Esquina inferior derecha</option>
            </select>
          </div>
          <div class="modulo-grid-2" style="gap:12px;">
            <div class="campo">
              <label for="marca-tam-titulo">Tamaño título (<span id="marca-tam-titulo-val">44</span>px)</label>
              <input id="marca-tam-titulo" type="range" min="24" max="68" value="44" />
            </div>
            <div class="campo">
              <label for="marca-tam-lema">Tamaño eslogan (<span id="marca-tam-lema-val">20</span>px)</label>
              <input id="marca-tam-lema" type="range" min="13" max="34" value="20" />
            </div>
          </div>
          <div class="modulo-grid-2" style="gap:12px;">
            <div class="campo">
              <label for="marca-fondo">Color de fondo</label>
              <input id="marca-fondo" type="color" value="#08101c" />
            </div>
            <div class="campo">
              <label for="marca-primario">Color primario</label>
              <input id="marca-primario" type="color" value="#0284c7" />
            </div>
            <div class="campo">
              <label for="marca-acento">Color de acento</label>
              <input id="marca-acento" type="color" value="#38bdf8" />
            </div>
            <div class="campo">
              <label for="marca-texto">Color de texto</label>
              <input id="marca-texto" type="color" value="#f8fafc" />
            </div>
          </div>

          <div class="grupo-botones" style="margin-top:14px;">
            <button id="btn-exportar-css" class="btn btn-primario" type="button">Copiar CSS</button>
            <button id="btn-exportar-svg" class="btn btn-secondary" type="button">Descargar SVG</button>
            <button id="btn-exportar-png" class="btn btn-secondary" type="button">Descargar PNG</button>
          </div>
          <p id="marca-aviso" class="etiqueta" style="margin-top:10px;"></p>
        </div>

        <div class="card-interna">
          <div id="marca-preview-wrap" style="border-radius:16px; overflow:hidden; border:1px solid var(--borde-fuerte); box-shadow:0 16px 36px rgba(0,0,0,0.45);"></div>
          <div id="marca-diagnostico" style="margin-top:14px; padding:12px 14px; border-radius:10px; background:rgba(9,13,22,0.75); border:1px solid var(--borde); font-size:0.84rem;"></div>
        </div>
      </div>
    `;

    const els = {
      nombre: contenedor.querySelector("#marca-nombre"),
      lema: contenedor.querySelector("#marca-lema"),
      etiqueta: contenedor.querySelector("#marca-etiqueta"),
      estilo: contenedor.querySelector("#marca-estilo"),
      posicion: contenedor.querySelector("#marca-posicion"),
      tamTitulo: contenedor.querySelector("#marca-tam-titulo"),
      tamLema: contenedor.querySelector("#marca-tam-lema"),
      fondo: contenedor.querySelector("#marca-fondo"),
      primario: contenedor.querySelector("#marca-primario"),
      acento: contenedor.querySelector("#marca-acento"),
      texto: contenedor.querySelector("#marca-texto"),
      aviso: contenedor.querySelector("#marca-aviso"),
      wrap: contenedor.querySelector("#marca-preview-wrap"),
      diag: contenedor.querySelector("#marca-diagnostico")
    };

    els.estilo.addEventListener("change", () => {
      const preset = ESTILOS[els.estilo.value] || ESTILOS.tecnico;
      els.fondo.value = preset.fondo;
      els.primario.value = preset.primario;
      els.acento.value = preset.acento;
      els.texto.value = preset.texto;
      actualizar();
    });

    function leerCfg() {
      const preset = ESTILOS[els.estilo.value] || ESTILOS.tecnico;
      return {
        nombre: els.nombre.value.trim() || "Marca Sin Título",
        lema: els.lema.value.trim() || "",
        etiqueta: els.etiqueta.value.trim() || "KIT DE MARCA",
        fondo: els.fondo.value,
        primario: els.primario.value,
        acento: els.acento.value,
        texto: els.texto.value,
        posicion: els.posicion.value,
        tamTitulo: Number(els.tamTitulo.value) || 44,
        tamLema: Number(els.tamLema.value) || 20,
        fuente: preset.fuente,
        composicion: preset.composicion
      };
    }

    function actualizar() {
      const cfg = leerCfg();
      contenedor.querySelector("#marca-tam-titulo-val").textContent = cfg.tamTitulo;
      contenedor.querySelector("#marca-tam-lema-val").textContent = cfg.tamLema;

      els.wrap.innerHTML = construirSvg(cfg, 960, 540);
      const svgEl = els.wrap.querySelector("svg");
      if (svgEl) {
        svgEl.style.width = "100%";
        svgEl.style.height = "auto";
        svgEl.style.display = "block";
      }

      const ratioTexto = contraste(cfg.fondo, cfg.texto);
      const ratioAcento = contraste(cfg.fondo, cfg.acento);
      els.diag.innerHTML = `
        <strong>Lectura y contraste:</strong> Texto vs fondo <b>${ratioTexto}:1</b> · Acento vs fondo <b>${ratioAcento}:1</b>
        <span style="color:var(--texto-tenue); display:block; margin-top:4px;">
          ${Number(ratioTexto) >= 4.5 ? "Título y eslogan con buen contraste sobre el fondo." : "Sugerencia: sube el contraste entre texto y fondo para mayor nitidez."}
        </span>
      `;
    }

    contenedor.querySelector("#btn-exportar-css").addEventListener("click", () => {
      const cfg = leerCfg();
      const css = `:root {
  --marca-fondo: ${cfg.fondo};
  --marca-primario: ${cfg.primario};
  --marca-acento: ${cfg.acento};
  --marca-texto: ${cfg.texto};
  --marca-fuente: ${cfg.fuente};
}`;
      navigator.clipboard?.writeText(css);
      els.aviso.textContent = "Variables CSS copiadas al portapapeles.";
    });

    contenedor.querySelector("#btn-exportar-svg").addEventListener("click", () => {
      const cfg = leerCfg();
      const svg = construirSvg(cfg, 1200, 675);
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "identidad-marca.svg";
      a.click();
      URL.revokeObjectURL(url);
      els.aviso.textContent = "Archivo SVG descargado.";
    });

    contenedor.querySelector("#btn-exportar-png").addEventListener("click", () => {
      const cfg = leerCfg();
      const svg = construirSvg(cfg, 1200, 675);
      const img = new Image();
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 1200;
        c.height = 675;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        c.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          a.href = pUrl;
          a.download = "identidad-marca.png";
          a.click();
          URL.revokeObjectURL(pUrl);
          els.aviso.textContent = "Imagen PNG (1200x675) descargada.";
        }, "image/png");
      };
      img.src = url;
    });

    Object.values(els).forEach((el) => {
      if (el && (el.tagName === "INPUT" || el.tagName === "SELECT")) {
        el.addEventListener("input", actualizar);
        el.addEventListener("change", actualizar);
      }
    });

    actualizar();
  }

  window.ModuloMarca = { render };
})();