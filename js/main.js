// Menú de navegación responsive para dispositivos móviles
const btnMenu = document.querySelector("#btn-menu");
const navPrincipal = document.querySelector("#nav-principal");

if (btnMenu && navPrincipal) {
  btnMenu.addEventListener("click", () => {
    const estaAbierto = navPrincipal.classList.toggle("header__nav--abierto");
    btnMenu.setAttribute("aria-expanded", String(estaAbierto));
    btnMenu.setAttribute(
      "aria-label",
      estaAbierto ? "Cerrar menú de navegación" : "Abrir menú de navegación"
    );
  });
}