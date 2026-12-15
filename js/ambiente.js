(() => {
  const canvas = document.getElementById("lienzo-ambiente");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const capaRelampago = document.getElementById("capa-relampago");
  const badgesEl = document.getElementById("estado-ambiente");

  const MS_14H = 14 * 60 * 60 * 1000;
  const MS_12H = 12 * 60 * 60 * 1000;

  const FONDOS_14H = [
    { nombre: "Abismo Azul", top: "#06101d", mid: "#0d263e", bot: "#163554" },
    { nombre: "Crepúsculo Cobre", top: "#180b1b", mid: "#421933", bot: "#732934" },
    { nombre: "Bosque Esmeralda", top: "#051412", mid: "#0b2e28", bot: "#14473d" },
    { nombre: "Nebulosa Íntima", top: "#0b081b", mid: "#211442", bot: "#371e61" }
  ];

  const FAUNA_12H = [
    { nombre: "Luciérnagas", tipo: "luciernagas", cantidad: 28 },
    { nombre: "Polillas Nocturnas", tipo: "polillas", cantidad: 18 },
    { nombre: "Aves en Bandada", tipo: "aves", cantidad: 15 },
    { nombre: "Escarabajos de Luz", tipo: "escarabajos", cantidad: 22 }
  ];

  let offsetMs = 0;
  let climaModo = "auto";
  let climaActual = "despejado";
  let criaturas = [];
  let particulasClima = [];
  let nubes = [];

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initNubes();
    initClima();
  }

  function getTiempoEfectivo() {
    return Date.now() + offsetMs;
  }

  function getIndice14h() {
    return Math.floor(getTiempoEfectivo() / MS_14H) % FONDOS_14H.length;
  }

  function getIndice12h() {
    return Math.floor(getTiempoEfectivo() / MS_12H) % FAUNA_12H.length;
  }

  function resolverClima() {
    if (climaModo !== "auto") return climaModo;
    const bloque = Math.floor(getTiempoEfectivo() / (2 * 60 * 60 * 1000)) % 5;
    const orden = ["despejado", "nubes", "lluvia", "tormenta", "nieve"];
    return orden[bloque];
  }

  function initCriaturas() {
    if (!canvas) return;
    const cfg = FAUNA_12H[getIndice12h()];
    criaturas = Array.from({ length: cfg.cantidad }, (_, i) => ({
      tipo: cfg.tipo,
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.85,
      vx: (Math.random() - 0.5) * 1.4,
      vy: (Math.random() - 0.5) * 1.1,
      fase: i * 0.8,
      tam: 3 + Math.random() * 4
    }));
  }

  function initNubes() {
    if (!canvas) return;
    nubes = Array.from({ length: 6 }, (_, i) => ({
      x: (canvas.width / 5) * i,
      y: 50 + Math.random() * (canvas.height * 0.35),
      ancho: 150 + Math.random() * 140,
      alto: 42 + Math.random() * 28,
      vel: 0.25 + Math.random() * 0.45
    }));
  }

  function initClima() {
    if (!canvas) return;
    climaActual = resolverClima();
    const total = climaActual === "tormenta" ? 135 : climaActual === "lluvia" ? 95 : climaActual === "nieve" ? 65 : 0;
    particulasClima = Array.from({ length: total }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 10 + Math.random() * 14,
      velY: climaActual === "nieve" ? 1.1 + Math.random() * 1.6 : 9 + Math.random() * 7,
      velX: climaActual === "nieve" ? (Math.random() - 0.5) * 1.2 : climaActual === "tormenta" ? -3.2 : -1.2,
      radio: 1.5 + Math.random() * 2.5
    }));
  }

  function actualizarBadges() {
    if (!badgesEl) return;
    const fondo = FONDOS_14H[getIndice14h()];
    const fauna = FAUNA_12H[getIndice12h()];
    badgesEl.innerHTML = `
      <span class="badge-info">Fondo 14h: ${fondo.nombre}</span>
      <span class="badge-info">Fauna 12h: ${fauna.nombre}</span>
      <span class="badge-info">Clima: ${climaActual} (${climaModo})</span>
    `;
  }

  function dibujarFondo() {
    if (!ctx || !canvas) return;
    const fondo = FONDOS_14H[getIndice14h()];
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, fondo.top);
    grad.addColorStop(0.55, fondo.mid);
    grad.addColorStop(1, fondo.bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function dibujarNubes() {
    if (!ctx || !canvas || !["nubes", "lluvia", "tormenta"].includes(climaActual)) return;
    ctx.save();
    for (const n of nubes) {
      n.x += n.vel;
      if (n.x - n.ancho > canvas.width) n.x = -n.ancho;
      ctx.fillStyle = climaActual === "tormenta"
        ? "rgba(30, 41, 59, 0.45)"
        : "rgba(226, 232, 240, 0.08)";
      ctx.beginPath();
      ctx.ellipse(n.x, n.y, n.ancho * 0.5, n.alto * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function dibujarCriaturas() {
    if (!ctx || !canvas) return;
    for (const c of criaturas) {
      c.fase += 0.04;
      c.x += c.vx + Math.sin(c.fase) * 0.4;
      c.y += c.vy + Math.cos(c.fase * 0.8) * 0.35;

      if (c.x < -20) c.x = canvas.width + 20;
      if (c.x > canvas.width + 20) c.x = -20;
      if (c.y < 20) c.y = canvas.height - 20;
      if (c.y > canvas.height - 20) c.y = 20;

      ctx.save();
      ctx.translate(c.x, c.y);

      if (c.tipo === "luciernagas") {
        const brillo = 0.35 + 0.65 * Math.abs(Math.sin(c.fase));
        ctx.fillStyle = `rgba(190, 242, 100, ${brillo})`;
        ctx.beginPath();
        ctx.arc(0, 0, c.tam * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.tipo === "polillas") {
        const aleteo = Math.sin(c.fase * 3) * 5;
        ctx.strokeStyle = "rgba(226, 232, 240, 0.5)";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-c.tam * 1.4, -aleteo);
        ctx.moveTo(0, 0);
        ctx.lineTo(c.tam * 1.4, -aleteo);
        ctx.stroke();
      } else if (c.tipo === "aves") {
        const ala = Math.sin(c.fase * 2.5) * 4;
        ctx.strokeStyle = "rgba(248, 250, 252, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-6, ala);
        ctx.quadraticCurveTo(0, -3, 6, ala);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
        ctx.beginPath();
        ctx.ellipse(0, 0, c.tam * 0.8, c.tam * 0.45, Math.atan2(c.vy, c.vx), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function dibujarClima() {
    if (!ctx || !canvas) return;
    if (climaActual === "lluvia" || climaActual === "tormenta") {
      ctx.strokeStyle = climaActual === "tormenta"
        ? "rgba(186, 230, 253, 0.42)"
        : "rgba(148, 163, 184, 0.32)";
      ctx.lineWidth = 1.2;
      for (const p of particulasClima) {
        p.x += p.velX;
        p.y += p.velY;
        if (p.y > canvas.height) {
          p.y = -15;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < 0) p.x = canvas.width;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.velX * 1.4, p.y + p.len);
        ctx.stroke();
      }

      if (climaActual === "tormenta" && capaRelampago && Math.random() < 0.004) {
        capaRelampago.classList.add("destello");
        setTimeout(() => capaRelampago.classList.remove("destello"), 110);
      }
    } else if (climaActual === "nieve") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      for (const p of particulasClima) {
        p.x += p.velX + Math.sin(p.y * 0.02) * 0.4;
        p.y += p.velY;
        if (p.y > canvas.height) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function loop() {
    dibujarFondo();
    dibujarNubes();
    dibujarCriaturas();
    dibujarClima();
    requestAnimationFrame(loop);
  }

  const panel = document.getElementById("panel-ambiente");
  document.getElementById("btn-toggle-controles")?.addEventListener("click", () => {
    panel?.classList.toggle("oculto");
  });

  document.querySelectorAll("#controles-clima .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("#controles-clima .chip").forEach((c) => c.classList.remove("activo"));
      chip.classList.add("activo");
      climaModo = chip.dataset.clima;
      initClima();
      actualizarBadges();
    });
  });

  document.getElementById("btn-sim-14h")?.addEventListener("click", () => {
    offsetMs += MS_14H;
    initClima();
    actualizarBadges();
  });

  document.getElementById("btn-sim-12h")?.addEventListener("click", () => {
    offsetMs += MS_12H;
    initCriaturas();
    actualizarBadges();
  });

  document.getElementById("btn-reset-ciclos")?.addEventListener("click", () => {
    offsetMs = 0;
    initCriaturas();
    initClima();
    actualizarBadges();
  });

  window.addEventListener("resize", resize);
  resize();
  initCriaturas();
  actualizarBadges();
  setInterval(() => {
    initClima();
    actualizarBadges();
  }, 60000);
  loop();
})();