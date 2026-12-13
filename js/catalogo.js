import {
  obtenerCarrito,
  guardarCarrito,
  agregarProductoAlCarrito,
  actualizarCantidadProducto,
  calcularTotalCarrito,
  contarItemsCarrito,
  formatearPrecio,
  generarEnlaceWhatsApp,
} from "./carrito.js";

// Filtra el listado según texto, categoría y precio máximo (función pura)
export function filtrarProductos(productos, { busqueda = "", categoria = "todas", precioMax = Infinity }) {
  const texto = busqueda.trim().toLowerCase();

  return productos.filter((producto) => {
    const coincideTexto =
      texto === "" ||
      producto.nombre.toLowerCase().includes(texto) ||
      producto.descripcion.toLowerCase().includes(texto);

    const coincideCategoria =
      categoria === "todas" || producto.categoria === categoria;

    const coincidePrecio = producto.precio <= Number(precioMax);

    return coincideTexto && coincideCategoria && coincidePrecio;
  });
}

// Ejecuta la lógica de interfaz solo cuando corre en el navegador (evita errores al testear en Node)
if (typeof document !== "undefined") {
  const catalogoLista = document.querySelector("#catalogo-lista");
  const filtroBusqueda = document.querySelector("#filtro-busqueda");
  const filtroCategoria = document.querySelector("#filtro-categoria");
  const filtroPrecio = document.querySelector("#filtro-precio");
  const salidaPrecio = document.querySelector("#salida-precio");
  const btnLimpiarFiltros = document.querySelector("#btn-limpiar-filtros");

  const btnAbrirCarrito = document.querySelector("#btn-abrir-carrito");
  const carritoContador = document.querySelector("#carrito-contador");
  const modalCarrito = document.querySelector("#modal-carrito");
  const btnCerrarCarrito = document.querySelector("#btn-cerrar-carrito");
  const carritoItems = document.querySelector("#carrito-items");
  const carritoTotal = document.querySelector("#carrito-total");
  const btnVaciarCarrito = document.querySelector("#btn-vaciar-carrito");

  const formPedido = document.querySelector("#form-pedido");
  const pedidoNombre = document.querySelector("#pedido-nombre");
  const pedidoEntrega = document.querySelector("#pedido-entrega");
  const pedidoError = document.querySelector("#pedido-error");

  const modalConfirmacion = document.querySelector("#modal-confirmacion");
  const btnCerrarConfirmacion = document.querySelector("#btn-cerrar-confirmacion");
  const btnAceptarConfirmacion = document.querySelector("#btn-aceptar-confirmacion");
  const confirmacionMensaje = document.querySelector("#confirmacion-mensaje");

  let productos = [];
  let carrito = obtenerCarrito();

  // Carga inicial de productos desde el JSON local
  async function cargarProductos() {
    try {
      const respuesta = await fetch("./data/productos.json");

      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }

      productos = await respuesta.json();
      aplicarFiltros();
    } catch (error) {
      console.error("No se pudieron cargar los productos:", error);
      catalogoLista.innerHTML = `
        <p class="catalogo-grilla__estado">
          Ocurrió un error al cargar el catálogo. Intentá recargar la página.
        </p>
      `;
    }
  }

  // Renderiza las tarjetas de productos en el DOM
  function renderizarProductos(lista) {
    if (lista.length === 0) {
      catalogoLista.innerHTML = `
        <p class="catalogo-grilla__estado">
          No se encontraron productos que coincidan con los filtros aplicados.
        </p>
      `;
      return;
    }

    catalogoLista.innerHTML = lista
      .map(
        (prod) => `
          <article class="producto-card">
            <figure class="producto-card__media">
              <img
                class="producto-card__img"
                src="${prod.imagen}"
                alt="${prod.nombre}"
              />
            </figure>
            <div class="producto-card__cuerpo">
              <span class="producto-card__categoria">${prod.categoria}</span>
              <h2 class="producto-card__titulo">${prod.nombre}</h2>
              <p class="producto-card__descripcion">${prod.descripcion}</p>
              <div class="producto-card__pie">
                <span class="producto-card__precio">${formatearPrecio(prod.precio)}</span>
                <button
                  class="btn btn--primario"
                  type="button"
                  data-accion="agregar"
                  data-id="${prod.id}"
                >
                  Agregar
                </button>
              </div>
            </div>
          </article>
        `
      )
      .join("");
  }

  // Lee los controles de filtro y actualiza la grilla
  function aplicarFiltros() {
    const filtrados = filtrarProductos(productos, {
      busqueda: filtroBusqueda.value,
      categoria: filtroCategoria.value,
      precioMax: filtroPrecio.value,
    });
    renderizarProductos(filtrados);
  }

  // Renderiza el contenido del carrito y actualiza contador y total
  function renderizarCarrito() {
    carritoContador.textContent = contarItemsCarrito(carrito);
    carritoTotal.textContent = formatearPrecio(calcularTotalCarrito(carrito));

    if (carrito.length === 0) {
      carritoItems.innerHTML = `<p class="carrito-lista__vacio">Tu carrito está vacío.</p>`;
      return;
    }

    carritoItems.innerHTML = carrito
      .map(
        (item) => `
          <div class="carrito-item">
            <div class="carrito-item__info">
              <span class="carrito-item__nombre">${item.nombre}</span>
              <span class="carrito-item__precio">
                ${formatearPrecio(item.precio)} c/u — Subtotal: ${formatearPrecio(item.precio * item.cantidad)}
              </span>
            </div>
            <div class="carrito-item__controles">
              <button
                class="carrito-item__btn"
                type="button"
                data-accion="restar"
                data-id="${item.id}"
                aria-label="Quitar una unidad de ${item.nombre}"
              >
                -
              </button>
              <span class="carrito-item__cantidad">${item.cantidad}</span>
              <button
                class="carrito-item__btn"
                type="button"
                data-accion="sumar"
                data-id="${item.id}"
                aria-label="Sumar una unidad de ${item.nombre}"
              >
                +
              </button>
            </div>
          </div>
        `
      )
      .join("");
  }

  function actualizarEstadoCarrito(nuevoCarrito) {
    carrito = nuevoCarrito;
    guardarCarrito(carrito);
    renderizarCarrito();
  }

  // Eventos de filtros
  filtroBusqueda.addEventListener("input", aplicarFiltros);
  filtroCategoria.addEventListener("change", aplicarFiltros);
  filtroPrecio.addEventListener("input", () => {
    salidaPrecio.textContent = filtroPrecio.value;
    aplicarFiltros();
  });

  btnLimpiarFiltros.addEventListener("click", () => {
    filtroBusqueda.value = "";
    filtroCategoria.value = "todas";
    filtroPrecio.value = "150000";
    salidaPrecio.textContent = "150000";
    aplicarFiltros();
  });

  // Delegación de eventos para el botón "Agregar" en las tarjetas
  catalogoLista.addEventListener("click", (evento) => {
    const boton = evento.target.closest('button[data-accion="agregar"]');
    if (!boton) return;

    const idProducto = Number(boton.dataset.id);
    const producto = productos.find((item) => item.id === idProducto);
    if (!producto) return;

    actualizarEstadoCarrito(agregarProductoAlCarrito(carrito, producto));
  });

  // Delegación de eventos para sumar/restar dentro del carrito
  carritoItems.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;

    const idProducto = Number(boton.dataset.id);
    const delta = boton.dataset.accion === "sumar" ? 1 : -1;
    actualizarEstadoCarrito(actualizarCantidadProducto(carrito, idProducto, delta));
  });

  // Abrir, cerrar y vaciar carrito
  btnAbrirCarrito.addEventListener("click", () => {
    pedidoError.textContent = "";
    renderizarCarrito();
    modalCarrito.showModal();
  });

  btnCerrarCarrito.addEventListener("click", () => modalCarrito.close());

  btnVaciarCarrito.addEventListener("click", () => {
    pedidoError.textContent = "";
    actualizarEstadoCarrito([]);
  });

  // Envío del pedido por WhatsApp + confirmación visual
  formPedido.addEventListener("submit", (evento) => {
    evento.preventDefault();
    pedidoError.textContent = "";

    const nombre = pedidoNombre.value.trim();
    const entrega = pedidoEntrega.value;

    if (carrito.length === 0) {
      pedidoError.textContent = "Agregá al menos un producto antes de enviar el pedido.";
      return;
    }

    if (nombre.length < 3) {
      pedidoError.textContent = "Ingresá tu nombre (mínimo 3 caracteres) para confirmar.";
      pedidoNombre.focus();
      return;
    }

    const urlWhatsApp = generarEnlaceWhatsApp(carrito, nombre, entrega);
    window.open(urlWhatsApp, "_blank", "noopener,noreferrer");

    confirmacionMensaje.textContent = `¡Gracias, ${nombre}! Generamos tu pedido (${entrega}) y abrimos WhatsApp con el detalle.`;
    actualizarEstadoCarrito([]);
    formPedido.reset();
    modalCarrito.close();
    modalConfirmacion.showModal();
  });

  btnCerrarConfirmacion.addEventListener("click", () => modalConfirmacion.close());
  btnAceptarConfirmacion.addEventListener("click", () => modalConfirmacion.close());

  // Inicialización
  renderizarCarrito();
  cargarProductos();
}