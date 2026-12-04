// Lógica JavaScript y manipulación del DOM - Dulcería El Norteño
// Enlazado directamente con index.html

"use strict";

const CLAVE_PEDIDO = "norteno_pedido_v1";

// Copia de respaldo del catálogo: se usa si la página se abre sin servidor
// (doble clic sobre index.html) y no se puede leer data/productos.json.
const PRODUCTOS_RESPALDO = [
    {
        "id": 1,
        "nombre": "King Kong tradicional",
        "descripcion": "Dulce tradicional de Lambayeque.",
        "detalle": "Dulce representativo de Lambayeque: capas de masa suave con manjar blanco y frutas confitadas. Consulta las presentaciones disponibles.",
        "precio": 18,
        "categoria": "Rellenos",
        "imagen": "data/imagenes/kingkong.jpg",
        "emoji": "🍰",
        "colores": [
            "#E8B35A",
            "#B8412F"
        ],
        "destacado": true
    },
    {
        "id": 2,
        "nombre": "Alfajores tradicionales",
        "descripcion": "Dulces ideales para compartir.",
        "detalle": "Alfajores de masa suave rellenos de manjar blanco, ideales para compartir en familia o para regalar.",
        "precio": 5,
        "categoria": "Rellenos",
        "imagen": "data/imagenes/alfajores.jpg",
        "emoji": "🍪",
        "colores": [
            "#F0C987",
            "#B77B35"
        ],
        "destacado": true
    },
    {
        "id": 3,
        "nombre": "Natilla artesanal",
        "descripcion": "Un dulce tradicional para disfrutar.",
        "detalle": "Dulce artesanal de textura cremosa, elaborado con leche y azúcar. Un clásico para disfrutar en cualquier ocasión.",
        "precio": 10,
        "categoria": "Caramelo y coco",
        "imagen": "data/imagenes/natilla.jpg",
        "emoji": "🍮",
        "colores": [
            "#E9B872",
            "#8A4B1F"
        ],
        "destacado": false
    },
    {
        "id": 4,
        "nombre": "Turrón",
        "descripcion": "Dulce tradicional preparado con miel y grageas.",
        "detalle": "Turrón tradicional preparado con miel y grageas de colores, infaltable en las celebraciones.",
        "precio": 5,
        "categoria": "Caramelo y coco",
        "imagen": "data/imagenes/turron.jpg",
        "emoji": "🍯",
        "colores": [
            "#F2C879",
            "#C2682B"
        ],
        "destacado": false
    },
    {
        "id": 5,
        "nombre": "Chocotejas",
        "descripcion": "Chocolate relleno de manjar blanco y pecanas.",
        "detalle": "Chocolate relleno de manjar blanco y pecanas, un bocado intenso para los amantes del cacao.",
        "precio": 3.5,
        "categoria": "Rellenos",
        "imagen": "data/imagenes/chocotejas.jpg",
        "emoji": "🍫",
        "colores": [
            "#7A4630",
            "#2B1810"
        ],
        "destacado": true
    },
    {
        "id": 6,
        "nombre": "Panettone",
        "descripcion": "Pan dulce con frutas confitadas.",
        "detalle": "Pan dulce esponjoso con frutas confitadas, perfecto para el desayuno o para compartir en las fiestas.",
        "precio": 22,
        "categoria": "Clásicos del norte",
        "imagen": "data/imagenes/panettone.jpg",
        "emoji": "🍞",
        "colores": [
            "#EBC07A",
            "#A55F2A"
        ],
        "destacado": false
    },
    {
        "id": 7,
        "nombre": "Machacado de membrillo",
        "descripcion": "Dulce artesanal elaborado con membrillo.",
        "detalle": "Dulce artesanal elaborado con membrillo, de sabor intenso y textura untuosa.",
        "precio": 5,
        "categoria": "Clásicos del norte",
        "imagen": "data/imagenes/membrillo.jpg",
        "emoji": "🍐",
        "colores": [
            "#E7B04D",
            "#9C4A2A"
        ],
        "destacado": false
    },
    {
        "id": 8,
        "nombre": "Cocadas",
        "descripcion": "Deliciosos dulces preparados a base de coco.",
        "detalle": "Dulces preparados a base de coco, de textura suave y sabor tropical.",
        "precio": 7,
        "categoria": "Caramelo y coco",
        "imagen": "data/imagenes/cocadas.jpg",
        "emoji": "🥥",
        "colores": [
            "#F6E9CF",
            "#B77B35"
        ],
        "destacado": false
    },
    {
        "id": 9,
        "nombre": "Tofis",
        "descripcion": "Pequeños dulces de caramelo.",
        "detalle": "Pequeños dulces de caramelo, perfectos para acompañar el café o regalar por unidades.",
        "precio": 1,
        "categoria": "Caramelo y coco",
        "imagen": "data/imagenes/tofis.jpg",
        "emoji": "🍬",
        "colores": [
            "#D98B3A",
            "#8A3F1B"
        ],
        "destacado": false
    },
    {
        "id": 10,
        "nombre": "Guargüeros",
        "descripcion": "Masa tradicional rellena de manjar blanco.",
        "detalle": "Masa tradicional rellena de manjar blanco, crocante por fuera y cremosa por dentro.",
        "precio": 4,
        "categoria": "Rellenos",
        "imagen": "data/imagenes/guargueros.jpg",
        "emoji": "🥐",
        "colores": [
            "#E9BE7B",
            "#B26A2B"
        ],
        "destacado": false
    },
    {
        "id": 11,
        "nombre": "Chumbeque",
        "descripcion": "Dulce tradicional del norte peruano.",
        "detalle": "Dulce tradicional del norte peruano, de sabor dulce y textura suave, para compartir.",
        "precio": 2,
        "categoria": "Clásicos del norte",
        "imagen": "data/imagenes/chumbeque.jpg",
        "emoji": "🍡",
        "colores": [
            "#D9A441",
            "#7A3E1D"
        ],
        "destacado": false
    }
];

let productos = [];
let pedido = [];
let filtros = { texto: "", categoria: "Todos", orden: "destacados" };
let productoDetalle = null;
let cantidadDetalle = 1;

/* ---------- Utilidades ---------- */

const $ = (selector) => document.querySelector(selector);

function dinero(valor) {
    return `S/ ${Number(valor).toFixed(2)}`;
}

function esc(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({
        "&": "\u0026amp;",
        "<": "\u0026lt;",
        ">": "\u0026gt;",
        '"': "\u0026quot;",
        "'": "\u0026#39;"
    }[c]));
}

function normalizar(texto) {
    return String(texto).toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "").trim();
}

function productoPorId(id) {
    return productos.find((p) => p.id === Number(id));
}

function imagenRespaldo(p) {
    const [c1, c2] = p.colores || ["#D9A441", "#B8412F"];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">` +
        `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
        `<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>` +
        `</linearGradient></defs><rect width="400" height="300" fill="url(#g)"/>` +
        `<text x="200" y="180" font-size="110" text-anchor="middle">${p.emoji || "🍬"}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// Si una foto de data/imagenes no existe, se muestra una ilustración de respaldo.
document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName === "IMG" && img.dataset.id && !img.dataset.respaldo) {
        const p = productoPorId(img.dataset.id);
        if (p) {
            img.dataset.respaldo = "1";
            img.src = imagenRespaldo(p);
        }
    }
}, true);

function mostrarAviso(texto) {
    const cuerpo = $("#avisoTexto");
    const toast = $("#avisoToast");
    if (!cuerpo || !toast) return;
    cuerpo.textContent = texto;
    if (typeof bootstrap !== "undefined") {
        bootstrap.Toast.getOrCreateInstance(toast, { delay: 2200 }).show();
    }
}

function abrirModal(selector) {
    const el = $(selector);
    if (el && typeof bootstrap !== "undefined") {
        bootstrap.Modal.getOrCreateInstance(el).show();
    }
}

function cerrarModal(selector) {
    const el = $(selector);
    if (el && typeof bootstrap !== "undefined") {
        bootstrap.Modal.getOrCreateInstance(el).hide();
    }
}

/* ---------- Arranque ---------- */

document.addEventListener("DOMContentLoaded", async () => {
    await cargarProductos();
    cargarPedidoGuardado();

    configurarCatalogo();
    configurarEventosPedido();
    configurarOpcionesEntrega();
    configurarMetodoPago();
    configurarConfirmacionPedido();
    configurarFormularioContacto();
    configurarMenuMovil();

    renderizarFavoritos();
    renderizarFiltros();
    renderizarCatalogo();
    renderizarPedido();
});

async function cargarProductos() {
    const rutas = ["/api/productos", "data/productos.json"];
    for (const ruta of rutas) {
        try {
            const respuesta = await fetch(ruta);
            if (!respuesta.ok) continue;
            const datos = await respuesta.json();
            if (Array.isArray(datos) && datos.length) {
                productos = datos;
                return;
            }
        } catch (error) {
            // Se intenta con la siguiente ruta
        }
    }
    productos = PRODUCTOS_RESPALDO;
}

/* ---------- Catálogo: búsqueda, filtros y orden ---------- */

function configurarCatalogo() {
    $("#buscador").addEventListener("input", (e) => {
        filtros.texto = e.target.value;
        renderizarCatalogo();
    });

    $("#orden").addEventListener("change", (e) => {
        filtros.orden = e.target.value;
        renderizarCatalogo();
    });
}

function renderizarFiltros() {
    const contenedor = $("#filtrosCategoria");
    const categorias = ["Todos", ...new Set(productos.map((p) => p.categoria))];

    contenedor.innerHTML = categorias.map((cat) =>
        `<button type="button" class="chip" data-accion="categoria" data-categoria="${esc(cat)}"
                 aria-pressed="${cat === filtros.categoria}">${esc(cat)}</button>`
    ).join("");
}

function filtrarProductos() {
    const consulta = normalizar(filtros.texto);

    const lista = productos.filter((p) => {
        const coincideCategoria = filtros.categoria === "Todos" || p.categoria === filtros.categoria;
        const texto = normalizar(`${p.nombre} ${p.descripcion}`);
        return coincideCategoria && (!consulta || texto.includes(consulta));
    });

    switch (filtros.orden) {
        case "precio-asc": lista.sort((a, b) => a.precio - b.precio); break;
        case "precio-desc": lista.sort((a, b) => b.precio - a.precio); break;
        case "nombre": lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es")); break;
        default: lista.sort((a, b) => a.id - b.id);
    }
    return lista;
}

function renderizarCatalogo() {
    const contenedor = $("#catalogo");
    const vacio = $("#catalogoVacio");
    const resumen = $("#resumenCatalogo");
    const lista = filtrarProductos();

    contenedor.innerHTML = lista.map(tarjetaProducto).join("");
    vacio.hidden = lista.length > 0;

    resumen.textContent = lista.length === productos.length
        ? `Mostrando los ${productos.length} productos.`
        : `Mostrando ${lista.length} de ${productos.length} productos.`;
}

function tarjetaProducto(p) {
    return `
    <div class="col-12 col-sm-6 col-lg-4">
        <article class="producto-card">
            <button type="button" class="producto-imagen" data-accion="detalle" data-id="${p.id}"
                    aria-label="Ver detalle de ${esc(p.nombre)}">
                <img src="${esc(p.imagen)}" data-id="${p.id}" alt="${esc(p.nombre)}" loading="lazy">
                <span class="etiqueta">${esc(p.categoria)}</span>
            </button>
            <div class="producto-cuerpo">
                <h3>${esc(p.nombre)}</h3>
                <p>${esc(p.descripcion)}</p>
                <div class="producto-pie">
                    <span class="precio">${dinero(p.precio)}</span>
                    <button type="button" class="btn btn-dorado btn-sm" data-accion="agregar" data-id="${p.id}">
                        Agregar al pedido
                    </button>
                </div>
                <button type="button" class="enlace-detalle" data-accion="detalle" data-id="${p.id}">
                    Ver detalle
                </button>
            </div>
        </article>
    </div>`;
}

function renderizarFavoritos() {
    const lista = $("#favoritos");
    const favoritos = productos.filter((p) => p.destacado).slice(0, 3);
    lista.innerHTML = favoritos.map((p) => `
        <li>
            <span class="nombre">${esc(p.nombre)}<small>${esc(p.categoria)}</small></span>
            <span class="precio">${dinero(p.precio)}</span>
            <button type="button" class="btn-mas" data-accion="agregar" data-id="${p.id}"
                    aria-label="Agregar ${esc(p.nombre)} al pedido">+</button>
        </li>`).join("");
}

/* ---------- Detalle de producto (modal) ---------- */

function abrirDetalle(id) {
    const p = productoPorId(id);
    if (!p) return;

    productoDetalle = p;
    cantidadDetalle = 1;

    $("#detalleTitulo").textContent = p.nombre;
    const img = $("#detalleImagen");
    delete img.dataset.respaldo;
    img.dataset.id = p.id;
    img.src = p.imagen;
    img.alt = p.nombre;
    $("#detalleCategoria").textContent = p.categoria;
    $("#detalleTexto").textContent = p.detalle || p.descripcion;
    $("#detalleNota").textContent = "";
    $("#detallePrecio").textContent = dinero(p.precio);
    actualizarCantidadDetalle();
    abrirModal("#modalDetalle");
}

function actualizarCantidadDetalle() {
    $("#detalleCantidad").textContent = cantidadDetalle;
    if (productoDetalle) {
        $("#detalleAgregar").textContent =
            `Agregar al pedido (${dinero(productoDetalle.precio * cantidadDetalle)})`;
    }
}

/* ---------- Módulo "Mi pedido": agregar, quitar y calcular total ---------- */

function configurarEventosPedido() {
    document.addEventListener("click", (e) => {
        const boton = e.target.closest("[data-accion]");
        if (!boton) return;

        const accion = boton.dataset.accion;
        const id = Number(boton.dataset.id);
        const index = Number(boton.dataset.index);

        switch (accion) {
            case "agregar": agregarProducto(id); break;
            case "detalle": abrirDetalle(id); break;
            case "mas": cambiarCantidad(index, 1); break;
            case "menos": cambiarCantidad(index, -1); break;
            case "quitar": quitarProducto(index); break;
            case "categoria":
                filtros.categoria = boton.dataset.categoria;
                renderizarFiltros();
                renderizarCatalogo();
                break;
            case "limpiar-filtros":
                filtros = { texto: "", categoria: "Todos", orden: "destacados" };
                $("#buscador").value = "";
                $("#orden").value = "destacados";
                renderizarFiltros();
                renderizarCatalogo();
                break;
            case "detalle-mas":
                cantidadDetalle = Math.min(cantidadDetalle + 1, 20);
                actualizarCantidadDetalle();
                break;
            case "detalle-menos":
                cantidadDetalle = Math.max(cantidadDetalle - 1, 1);
                actualizarCantidadDetalle();
                break;
        }
    });

    $("#detalleAgregar").addEventListener("click", () => {
        if (!productoDetalle) return;
        agregarProducto(productoDetalle.id, cantidadDetalle);
        cerrarModal("#modalDetalle");
    });

    $("#vaciarPedido").addEventListener("click", () => {
        pedido = [];
        renderizarPedido();
    });
}

function agregarProducto(id, cantidad = 1) {
    const producto = productoPorId(id);
    if (!producto) return;

    const existente = pedido.find((item) => item.id === producto.id);

    if (existente) {
        existente.cantidad += cantidad;
        existente.subtotal = existente.cantidad * existente.precio;
    } else {
        pedido.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: cantidad,
            subtotal: producto.precio * cantidad
        });
    }

    renderizarPedido();
    mostrarAviso(`${cantidad}x ${producto.nombre} agregado al pedido.`);
}

function cambiarCantidad(index, delta) {
    const item = pedido[index];
    if (!item) return;

    item.cantidad += delta;
    if (item.cantidad <= 0) {
        quitarProducto(index);
        return;
    }
    item.subtotal = item.cantidad * item.precio;
    renderizarPedido();
}

function quitarProducto(index) {
    if (index >= 0 && index < pedido.length) {
        pedido.splice(index, 1);
        renderizarPedido();
    }
}

function totalPedido() {
    return pedido.reduce((suma, item) => suma + item.subtotal, 0);
}

function renderizarPedido() {
    const listaPedido = $("#listaPedido");
    const total = $("#totalPedido");
    const contador = $("#contadorCarrito");
    const vaciar = $("#vaciarPedido");
    if (!listaPedido || !total) return;

    const unidades = pedido.reduce((suma, item) => suma + item.cantidad, 0);
    contador.textContent = unidades;
    contador.hidden = unidades === 0;
    vaciar.hidden = pedido.length === 0;
    total.textContent = dinero(totalPedido());

    if (pedido.length === 0) {
        listaPedido.innerHTML =
            `<p class="text-muted mb-0">Todavía no has agregado productos. ` +
            `<a href="#productos">Mira nuestro catálogo</a>.</p>`;
    } else {
        listaPedido.innerHTML = pedido.map((item, index) => `
            <div class="item-pedido">
                <div class="info">
                    <strong>${esc(item.nombre)}</strong>
                    <small>${dinero(item.precio)} c/u</small>
                </div>
                <div class="cantidad" role="group" aria-label="Cantidad de ${esc(item.nombre)}">
                    <button type="button" data-accion="menos" data-index="${index}"
                            aria-label="Disminuir cantidad de ${esc(item.nombre)}">−</button>
                    <span>${item.cantidad}</span>
                    <button type="button" data-accion="mas" data-index="${index}"
                            aria-label="Aumentar cantidad de ${esc(item.nombre)}">+</button>
                </div>
                <span class="subtotal">${dinero(item.subtotal)}</span>
                <button type="button" class="btn-quitar" data-accion="quitar" data-index="${index}"
                        aria-label="Quitar ${esc(item.nombre)} del pedido">Quitar</button>
            </div>`).join("");
    }

    guardarPedido();
}

function guardarPedido() {
    try {
        localStorage.setItem(CLAVE_PEDIDO, JSON.stringify(pedido));
    } catch (error) {
        // Sin almacenamiento local el carrito funciona igual, solo no se recuerda.
    }
}

function cargarPedidoGuardado() {
    try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_PEDIDO) || "[]");
        if (!Array.isArray(guardado)) return;

        // Se vuelve a leer nombre y precio del catálogo para evitar datos desactualizados.
        pedido = guardado.reduce((lista, item) => {
            const p = productoPorId(item.id);
            const cantidad = Math.floor(Number(item.cantidad));
            if (p && cantidad > 0) {
                lista.push({
                    id: p.id,
                    nombre: p.nombre,
                    precio: p.precio,
                    cantidad: cantidad,
                    subtotal: p.precio * cantidad
                });
            }
            return lista;
        }, []);
    } catch (error) {
        pedido = [];
    }
}

/* ---------- Opciones de entrega: recojo o delivery ---------- */

function configurarOpcionesEntrega() {
    const opcionDelivery = $("#opcionDelivery");
    const opcionRecojo = $("#recojoTienda");
    const panel = $("#datosDelivery");
    if (!opcionDelivery || !opcionRecojo || !panel) return;

    const campos = panel.querySelectorAll("input, textarea");

    function actualizarEntrega() {
        const usaDelivery = opcionDelivery.checked;
        panel.hidden = !usaDelivery;

        campos.forEach((campo) => {
            campo.disabled = !usaDelivery;
            campo.required = usaDelivery && campo.id !== "deliveryReferencia";
        });
    }

    opcionDelivery.addEventListener("change", actualizarEntrega);
    opcionRecojo.addEventListener("change", actualizarEntrega);
    actualizarEntrega();
}

/* ---------- Método de pago y captura de Yape o Plin ---------- */

function configurarMetodoPago() {
    const pagoSelect = $("#metodoPago");
    const bloqueCaptura = $("#bloqueCapturaYape");
    const inputCaptura = $("#capturaYapePlin");
    if (!pagoSelect || !bloqueCaptura) return;

    function actualizarPago() {
        const esYapePlin = pagoSelect.value === "Yape o Plin";
        bloqueCaptura.hidden = !esYapePlin;
        if (inputCaptura) {
            inputCaptura.disabled = !esYapePlin;
            if (!esYapePlin) inputCaptura.value = "";
        }
    }

    pagoSelect.addEventListener("change", actualizarPago);
    actualizarPago();
}

/* ---------- Confirmación del pedido y comprobante ---------- */

function configurarConfirmacionPedido() {
    const boton = $("#confirmarPedido");
    const feedback = $("#mensajeDelivery");
    if (!boton || !feedback) return;

    $("#imprimirComprobante").addEventListener("click", () => window.print());

    boton.addEventListener("click", async () => {
        feedback.className = "mt-3";
        feedback.textContent = "";
        document.querySelectorAll("#pedido .is-invalid")
            .forEach((el) => el.classList.remove("is-invalid"));

        const error = (campo, texto) => {
            feedback.className = "mt-3 alert alert-danger";
            feedback.textContent = texto;
            if (campo) {
                campo.classList.add("is-invalid");
                campo.focus();
            }
        };

        if (pedido.length === 0) {
            feedback.className = "mt-3 alert alert-warning";
            feedback.textContent = "Tu carrito está vacío. Agrega al menos un producto para continuar.";
            return;
        }

        const nombre = $("#clienteNombre").value.trim();
        const telefono = $("#clienteTelefono").value.trim();
        const tipoEntrega = document.querySelector('input[name="tipoEntrega"]:checked')?.value;
        const pagoSelect = $("#metodoPago");
        const pago = pagoSelect.value;
        const inputCaptura = $("#capturaYapePlin");

        if (nombre.length < 3) {
            return error($("#clienteNombre"), "Ingresa tu nombre completo (mínimo 3 caracteres).");
        }
        if (!/^[0-9]{9}$/.test(telefono)) {
            return error($("#clienteTelefono"), "Ingresa un celular válido de 9 dígitos.");
        }

        let direccion = "";
        let distrito = "";
        let referencia = "";

        if (tipoEntrega === "Delivery") {
            direccion = $("#deliveryDireccion").value.trim();
            distrito = $("#deliveryDistrito").value.trim();
            referencia = $("#deliveryReferencia").value.trim();

            if (direccion.length < 5) {
                return error($("#deliveryDireccion"), "Ingresa la dirección de entrega (mínimo 5 caracteres).");
            }
            if (distrito.length < 2) {
                return error($("#deliveryDistrito"), "Ingresa el distrito de entrega.");
            }
        }

        if (!pago) {
            return error(pagoSelect, "Selecciona un método de pago para continuar.");
        }

        boton.disabled = true;
        try {
            let comprobantePago = "";

            if (pago === "Yape o Plin" && inputCaptura && inputCaptura.files && inputCaptura.files[0]) {
                const archivo = inputCaptura.files[0];
                const tiposPermitidos = new Set(["image/jpeg", "image/png", "image/webp"]);
                if (!tiposPermitidos.has(archivo.type)) {
                    return error(inputCaptura, "La captura debe ser JPG, PNG o WEBP.");
                }
                if (archivo.size > 2 * 1024 * 1024) {
                    return error(inputCaptura, "La captura no debe superar los 2 MB.");
                }

                if (window.location.protocol !== "file:") {
                    const respImg = await fetch("/api/comprobantes", {
                        method: "POST",
                        headers: { "Content-Type": archivo.type },
                        body: archivo
                    });
                    const datosImg = await respImg.json().catch(() => ({}));
                    if (!respImg.ok) {
                        return error(inputCaptura, datosImg.error || "No se pudo subir la captura de Yape o Plin.");
                    }
                    comprobantePago = datosImg.ruta || "";
                }
            }

            const payload = {
                nombre,
                telefono,
                tipoEntrega,
                direccion,
                distrito,
                referencia,
                pago,
                comprobantePago,
                items: pedido.map((item) => ({ id: item.id, cantidad: item.cantidad }))
            };

            let comprobante;
            if (window.location.protocol === "file:") {
                comprobante = {
                    numero: generarNumeroPedido(),
                    fecha: new Date().toLocaleString("es-PE"),
                    nombre, telefono, tipoEntrega, direccion, distrito, referencia, pago, comprobantePago,
                    items: pedido.map((item) => ({ ...item })),
                    total: totalPedido()
                };
            } else {
                const resp = await fetch("/api/pedidos", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                const datos = await resp.json().catch(() => ({}));
                if (!resp.ok) {
                    return error(null, datos.error || "No se pudo registrar el pedido.");
                }
                comprobante = datos;
            }

            mostrarComprobante(comprobante);
            reiniciarFormularioPedido();
            pedido = [];
            renderizarPedido();
        } catch (err) {
            error(null, "No se pudo conectar con el servidor para registrar el pedido.");
        } finally {
            boton.disabled = false;
        }
    });
}

function generarNumeroPedido() {
    const f = new Date();
    const fecha = `${String(f.getFullYear()).slice(2)}${String(f.getMonth() + 1).padStart(2, "0")}${String(f.getDate()).padStart(2, "0")}`;
    const azar = String(Math.floor(Math.random() * 9000) + 1000);
    return `EN-${fecha}-${azar}`;
}

function mostrarComprobante(c) {
    const filas = c.items.map((item) => `
        <tr>
            <td>${item.cantidad}x ${esc(item.nombre)}</td>
            <td>${dinero(item.subtotal)}</td>
        </tr>`).join("");

    const esDelivery = c.tipoEntrega === "Delivery";
    const datosEntrega = esDelivery
        ? `<dt>Dirección</dt><dd>${esc(c.direccion)}, ${esc(c.distrito)}</dd>` +
          (c.referencia ? `<dt>Referencia</dt><dd>${esc(c.referencia)}</dd>` : "")
        : "";

    const notaPago = c.pago === "Efectivo"
        ? (esDelivery ? "Pagarás en efectivo al recibir tu pedido." : "Pagarás en efectivo al recoger tu pedido en tienda.")
        : "La tienda te indicará los datos para completar tu pago por Yape o Plin.";

    $("#comprobanteCuerpo").innerHTML = `
        <div class="comprobante-cabecera">
            <h4>Dulcería El Norteño</h4>
            <div>¡Gracias por tu pedido, ${esc(c.nombre.split(" ")[0])}!</div>
            <div class="comprobante-numero">${esc(c.numero)}</div>
        </div>

        <dl class="comprobante-datos">
            <dt>Fecha</dt><dd>${esc(c.fecha)}</dd>
            <dt>Cliente</dt><dd>${esc(c.nombre)}</dd>
            <dt>Celular</dt><dd>${esc(c.telefono)}</dd>
            <dt>Entrega</dt><dd>${esc(c.tipoEntrega)}</dd>
            ${datosEntrega}
            <dt>Pago</dt><dd>${esc(c.pago)}</dd>
        </dl>

        <table class="comprobante-tabla"><tbody>${filas}</tbody></table>

        <div class="comprobante-total"><span>Total</span><span>${dinero(c.total)}</span></div>

        <p class="comprobante-nota">${notaPago}</p>
        <p class="text-muted small mb-0">Comprobante de demostración, sin validez tributaria.</p>`;

    abrirModal("#modalComprobante");
}

function reiniciarFormularioPedido() {
    ["#clienteNombre", "#clienteTelefono", "#deliveryDireccion",
        "#deliveryDistrito", "#deliveryReferencia"].forEach((sel) => { $(sel).value = ""; });
    $("#metodoPago").value = "";
    $("#metodoPago").dispatchEvent(new Event("change"));
    $("#recojoTienda").checked = true;
    $("#recojoTienda").dispatchEvent(new Event("change"));
    $("#mensajeDelivery").className = "mt-3";
    $("#mensajeDelivery").textContent = "";
}

/* ---------- Formulario de contacto y consentimiento de privacidad (Ley N° 29733) ---------- */

function configurarFormularioContacto() {
    const form = $("#formContacto");
    const feedback = $("#mensajeFormulario");
    if (!form || !feedback) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const inputNombre = $("#nombre");
        const inputCorreo = $("#correo");
        const inputMensaje = $("#mensaje");
        const checkPrivacidad = $("#privacidad");

        [inputNombre, inputCorreo, inputMensaje, checkPrivacidad].forEach((el) => {
            if (el) el.classList.remove("is-invalid");
        });
        feedback.textContent = "";
        feedback.className = "mt-3";

        const nombre = inputNombre.value.trim();
        const correo = inputCorreo.value.trim();
        const mensaje = inputMensaje.value.trim();

        if (nombre.length < 3) {
            mostrarErrorCampo(inputNombre, feedback, "Por favor, ingresa tu nombre completo (mínimo 3 caracteres).");
            return;
        }

        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexCorreo.test(correo)) {
            mostrarErrorCampo(inputCorreo, feedback, "Por favor, ingresa un correo electrónico válido.");
            return;
        }

        if (mensaje.length < 10) {
            mostrarErrorCampo(inputMensaje, feedback, "Escribe una consulta más detallada (mínimo 10 caracteres).");
            return;
        }

        // Exige marcar la casilla de privacidad (no viene premarcada)
        if (!checkPrivacidad.checked) {
            mostrarErrorCampo(
                checkPrivacidad,
                feedback,
                "Debes aceptar la política de privacidad antes de enviar tu consulta (Ley N° 29733)."
            );
            return;
        }

        if (window.location.protocol !== "file:") {
            try {
                const resp = await fetch("/api/contactos", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        nombre,
                        correo,
                        mensaje,
                        privacidad: checkPrivacidad.checked
                    })
                });
                const datos = await resp.json().catch(() => ({}));
                if (!resp.ok) {
                    mostrarErrorCampo(inputMensaje, feedback, datos.error || "No se pudo enviar tu consulta.");
                    return;
                }
            } catch {
                mostrarErrorCampo(inputMensaje, feedback, "No se pudo conectar con el servidor para enviar tu consulta.");
                return;
            }
        }

        feedback.className = "mt-3 alert alert-success";
        feedback.textContent = `¡Gracias, ${nombre}! Tu mensaje para Dulcería El Norteño fue validado y enviado correctamente.`;
        form.reset();
    });
}

function mostrarErrorCampo(elemento, contenedorFeedback, textoError) {
    elemento.classList.add("is-invalid");
    elemento.focus();
    contenedorFeedback.className = "mt-3 alert alert-danger";
    contenedorFeedback.textContent = textoError;
}

/* ---------- Menú móvil ---------- */

function configurarMenuMovil() {
    const menu = $("#menuPrincipal");
    if (!menu) return;

    menu.addEventListener("click", (e) => {
        if (e.target.closest(".nav-link") && menu.classList.contains("show") && typeof bootstrap !== "undefined") {
            bootstrap.Collapse.getOrCreateInstance(menu).hide();
        }
    });
}