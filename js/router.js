(() => {
  const vistaHub = document.getElementById("vista-hub");
  const vistaModulo = document.getElementById("vista-modulo");
  const contenedorModulo = document.getElementById("contenedor-modulo");
  const btnVolver = document.getElementById("btn-volver-hub");
  const btnInicio = document.getElementById("btn-inicio");

  const modulos = {
    marca: window.ModuloMarca,
    simulador: window.ModuloSimulador,
    torneos: window.ModuloTorneos,
    curaduria: window.ModuloCuraduria
  };

  function irAlHub() {
    vistaModulo?.classList.add("oculto");
    vistaHub?.classList.remove("oculto");
    btnVolver?.classList.add("oculto");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function abrirModulo(ruta) {
    const mod = modulos[ruta];
    if (!mod || typeof mod.render !== "function" || !contenedorModulo) return;
    vistaHub?.classList.add("oculto");
    vistaModulo?.classList.remove("oculto");
    btnVolver?.classList.remove("oculto");
    contenedorModulo.innerHTML = "";
    mod.render(contenedorModulo);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".abrir-modulo").forEach((btn) => {
    btn.addEventListener("click", () => abrirModulo(btn.dataset.ruta));
  });

  btnVolver?.addEventListener("click", irAlHub);
  btnInicio?.addEventListener("click", irAlHub);
})();