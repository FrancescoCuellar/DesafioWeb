// Servidor de Dulcería El Norteño (solo módulos propios de Node.js, sin paquetes externos).
// Sirve el sitio, la API pública (productos, pedidos y contactos) y la API del panel de administrador.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = __dirname;
const port = Number(process.env.PORT) || 3000;

// Contraseña del panel. Cámbiala con la variable de entorno ADMIN_PASSWORD.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "norteno2026";
const ARCH_PRODUCTOS = path.join(root, "data", "productos.json");
const ARCH_PEDIDOS = path.join(root, "data", "pedidos.json");
const ARCH_CONTACTOS = path.join(root, "data", "contactos.json");
const DIR_IMAGENES = path.join(root, "data", "imagenes");
const DIR_COMPROBANTES = path.join(root, "data", "comprobantes");

const ESTADOS = ["Nuevo", "En preparación", "Listo", "Entregado", "Cancelado"];
const SESION_MS = 8 * 60 * 60 * 1000;

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

/* ---------- Archivos de datos ---------- */

function leerJson(archivo, respaldo) {
  try {
    return JSON.parse(fs.readFileSync(archivo, "utf8"));
  } catch {
    return respaldo;
  }
}

function escribirJson(archivo, datos) {
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
  const temporal = `${archivo}.tmp`;
  fs.writeFileSync(temporal, JSON.stringify(datos, null, 2) + "\n", "utf8");
  fs.renameSync(temporal, archivo);
}

/* ---------- Utilidades HTTP ---------- */

function responderJson(response, estado, datos, cabeceras = {}) {
  response.writeHead(estado, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...cabeceras
  });
  response.end(JSON.stringify(datos));
}

function fallo(estado, mensaje) {
  return Object.assign(new Error(mensaje), { estado });
}

function leerCuerpo(request, limite) {
  return new Promise((resolve, reject) => {
    const partes = [];
    let tamano = 0;
    let excedido = false;
    request.on("data", (parte) => {
      if (excedido) return;
      tamano += parte.length;
      if (tamano > limite) {
        excedido = true;
        reject(fallo(413, "El contenido enviado es demasiado grande."));
        return;
      }
      partes.push(parte);
    });
    request.on("end", () => { if (!excedido) resolve(Buffer.concat(partes)); });
    request.on("error", reject);
  });
}

async function leerJsonCuerpo(request) {
  const cuerpo = await leerCuerpo(request, 100 * 1024);
  try {
    const datos = JSON.parse(cuerpo.toString("utf8"));
    if (datos === null || typeof datos !== "object") throw new Error();
    return datos;
  } catch {
    throw fallo(400, "El contenido enviado no es válido.");
  }
}

function limpiarTexto(valor, maximo) {
  if (typeof valor !== "string") return "";
  return valor.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, maximo);
}

function ipDe(request) {
  return request.socket.remoteAddress || "desconocida";
}

/* ---------- Límite de intentos ---------- */

const intentos = new Map();

function superaLimite(clave, maximo, ventanaMs) {
  const ahora = Date.now();
  const lista = (intentos.get(clave) || []).filter((t) => ahora - t < ventanaMs);
  intentos.set(clave, lista);
  return lista.length >= maximo;
}

function registrarIntento(clave) {
  const lista = intentos.get(clave) || [];
  lista.push(Date.now());
  intentos.set(clave, lista);
}

/* ---------- Sesiones del administrador ---------- */

const sesiones = new Map();

function tokenDe(request) {
  const cookies = request.headers.cookie || "";
  const coincidencia = cookies.split(";").map((c) => c.trim()).find((c) => c.startsWith("admin_sesion="));
  return coincidencia ? coincidencia.slice("admin_sesion=".length) : null;
}

function haySesion(request) {
  const token = tokenDe(request);
  const expira = token && sesiones.get(token);
  if (!expira) return false;
  if (expira < Date.now()) {
    sesiones.delete(token);
    return false;
  }
  return true;
}

function exigirAdmin(request) {
  if (!haySesion(request)) throw fallo(401, "Inicia sesión para continuar.");
}

function origenValido(request) {
  const origen = request.headers.origin;
  if (!origen) return true;
  try {
    return new URL(origen).host === request.headers.host;
  } catch {
    return false;
  }
}

function contrasenaCorrecta(texto) {
  const a = crypto.createHash("sha256").update(String(texto)).digest();
  const b = crypto.createHash("sha256").update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

/* ---------- Validación de productos ---------- */

function validarProducto(cuerpo, existente) {
  const nombre = limpiarTexto(cuerpo.nombre, 80);
  const categoria = limpiarTexto(cuerpo.categoria, 40);
  const descripcion = limpiarTexto(cuerpo.descripcion, 160);
  const detalle = limpiarTexto(cuerpo.detalle, 400);
  const emoji = limpiarTexto(cuerpo.emoji, 8) || "🍬";
  const imagen = limpiarTexto(cuerpo.imagen, 120);
  const precio = Math.round(Number(cuerpo.precio) * 100) / 100;

  if (nombre.length < 2) throw fallo(400, "Ingresa el nombre del producto (mínimo 2 caracteres).");
  if (categoria.length < 2) throw fallo(400, "Ingresa la categoría del producto.");
  if (!Number.isFinite(precio) || precio <= 0 || precio > 9999) throw fallo(400, "Ingresa un precio válido mayor a 0.");
  if (descripcion.length < 3) throw fallo(400, "Escribe una descripción corta (mínimo 3 caracteres).");
  if (imagen && !/^data\/imagenes\/[A-Za-z0-9._-]+$/.test(imagen)) {
    throw fallo(400, "La imagen debe estar en la carpeta data/imagenes.");
  }

  return {
    nombre,
    descripcion,
    detalle: detalle || descripcion,
    precio,
    categoria,
    imagen,
    emoji,
    colores: existente?.colores || ["#D9A441", "#B8412F"],
    destacado: Boolean(cuerpo.destacado)
  };
}

/* ---------- Validación de pedidos ---------- */

function validarPedido(cuerpo, productos) {
  const nombre = limpiarTexto(cuerpo.nombre, 80);
  const telefono = limpiarTexto(cuerpo.telefono, 9);
  const tipoEntrega = cuerpo.tipoEntrega;
  const pago = cuerpo.pago;

  if (nombre.length < 3) throw fallo(400, "Ingresa tu nombre completo (mínimo 3 caracteres).");
  if (!/^[0-9]{9}$/.test(telefono)) throw fallo(400, "Ingresa un celular válido de 9 dígitos.");
  if (!["Recojo en tienda", "Delivery"].includes(tipoEntrega)) throw fallo(400, "Elige recojo en tienda o delivery.");
  if (!["Efectivo", "Yape o Plin"].includes(pago)) throw fallo(400, "Selecciona un método de pago.");

  let direccion = "";
  let distrito = "";
  let referencia = "";
  if (tipoEntrega === "Delivery") {
    direccion = limpiarTexto(cuerpo.direccion, 120);
    distrito = limpiarTexto(cuerpo.distrito, 60);
    referencia = limpiarTexto(cuerpo.referencia, 120);
    if (direccion.length < 5) throw fallo(400, "Ingresa la dirección de entrega (mínimo 5 caracteres).");
    if (distrito.length < 2) throw fallo(400, "Ingresa el distrito de entrega.");
  }

  let comprobantePago = "";
  if (pago === "Yape o Plin") {
    comprobantePago = limpiarTexto(cuerpo.comprobantePago, 140);
    if (comprobantePago && !/^data\/comprobantes\/[A-Za-z0-9._-]+$/.test(comprobantePago)) {
      throw fallo(400, "La captura de pago no es válida.");
    }
  }

  if (!Array.isArray(cuerpo.items) || cuerpo.items.length === 0 || cuerpo.items.length > 50) {
    throw fallo(400, "Tu carrito está vacío.");
  }

  const cantidades = new Map();
  for (const item of cuerpo.items) {
    const id = Number(item?.id);
    const cantidad = Number(item?.cantidad);
    if (!Number.isInteger(id) || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 50) {
      throw fallo(400, "Hay productos con datos no válidos en tu carrito.");
    }
    cantidades.set(id, Math.min((cantidades.get(id) || 0) + cantidad, 50));
  }

  // Los precios y nombres se toman siempre del catálogo, nunca del navegador.
  const items = [];
  for (const [id, cantidad] of cantidades) {
    const producto = productos.find((p) => p.id === id);
    if (!producto) throw fallo(409, "Un producto de tu carrito ya no está disponible. Revisa tu pedido.");
    items.push({
      id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad,
      subtotal: Math.round(producto.precio * cantidad * 100) / 100
    });
  }

  const total = Math.round(items.reduce((suma, i) => suma + i.subtotal, 0) * 100) / 100;
  return { nombre, telefono, tipoEntrega, direccion, distrito, referencia, pago, comprobantePago, items, total };
}

function numeroDePedido(pedidos) {
  const f = new Date();
  const fecha = `${String(f.getFullYear()).slice(2)}${String(f.getMonth() + 1).padStart(2, "0")}${String(f.getDate()).padStart(2, "0")}`;
  let numero;
  do {
    numero = `EN-${fecha}-${crypto.randomInt(1000, 10000)}`;
  } while (pedidos.some((p) => p.numero === numero));
  return numero;
}

/* ---------- Imágenes subidas ---------- */

function extensionDeImagen(tipo, datos) {
  const esJpg = datos.length > 3 && datos[0] === 0xff && datos[1] === 0xd8 && datos[2] === 0xff;
  const esPng = datos.length > 4 && datos.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const esWebp = datos.length > 12 && datos.subarray(0, 4).toString() === "RIFF" && datos.subarray(8, 12).toString() === "WEBP";
  if (tipo === "image/jpeg" && esJpg) return "jpg";
  if (tipo === "image/png" && esPng) return "png";
  if (tipo === "image/webp" && esWebp) return "webp";
  return null;
}

/* ---------- API ---------- */

async function manejarApi(request, response, url) {
  const ruta = url.pathname;
  const metodo = request.method;

  if (metodo !== "GET" && !origenValido(request)) throw fallo(403, "Origen no permitido.");

  // --- Pública: catálogo ---
  if (ruta === "/api/productos" && metodo === "GET") {
    return responderJson(response, 200, leerJson(ARCH_PRODUCTOS, []));
  }

  // --- Pública: subir captura de Yape o Plin ---
  if (ruta === "/api/comprobantes" && metodo === "POST") {
    const clave = `comprobante:${ipDe(request)}`;
    if (superaLimite(clave, 15, 60 * 1000)) throw fallo(429, "Demasiadas subidas seguidas. Intenta en un minuto.");
    registrarIntento(clave);

    const tipo = (request.headers["content-type"] || "").split(";")[0].trim();
    const datos = await leerCuerpo(request, 2 * 1024 * 1024);
    const extension = extensionDeImagen(tipo, datos);
    if (!extension) throw fallo(400, "Sube una captura JPG, PNG o WEBP de hasta 2 MB.");

    const archivo = `yape-${Date.now()}-${crypto.randomInt(1000, 10000)}.${extension}`;
    fs.mkdirSync(DIR_COMPROBANTES, { recursive: true });
    fs.writeFileSync(path.join(DIR_COMPROBANTES, archivo), datos);
    return responderJson(response, 201, { ruta: `data/comprobantes/${archivo}` });
  }

  // --- Pública: registrar pedido ---
  if (ruta === "/api/pedidos" && metodo === "POST") {
    const clave = `pedido:${ipDe(request)}`;
    if (superaLimite(clave, 10, 60 * 1000)) throw fallo(429, "Demasiados pedidos seguidos. Intenta de nuevo en un minuto.");
    registrarIntento(clave);

    const datos = validarPedido(await leerJsonCuerpo(request), leerJson(ARCH_PRODUCTOS, []));
    const pedidos = leerJson(ARCH_PEDIDOS, []);
    const ahora = new Date();
    const pedido = {
      numero: numeroDePedido(pedidos),
      creado: ahora.toISOString(),
      fecha: ahora.toLocaleString("es-PE", { timeZone: "America/Lima" }),
      ...datos,
      estado: "Nuevo"
    };
    pedidos.push(pedido);
    escribirJson(ARCH_PEDIDOS, pedidos);
    return responderJson(response, 201, pedido);
  }

  // --- Pública: enviar mensaje de contacto ---
  if (ruta === "/api/contactos" && metodo === "POST") {
    const clave = `contacto:${ipDe(request)}`;
    if (superaLimite(clave, 10, 60 * 1000)) throw fallo(429, "Demasiados mensajes seguidos. Intenta de nuevo en un minuto.");
    registrarIntento(clave);

    const cuerpo = await leerJsonCuerpo(request);
    const nombre = limpiarTexto(cuerpo.nombre, 80);
    const correo = limpiarTexto(cuerpo.correo, 120);
    const mensaje = limpiarTexto(cuerpo.mensaje, 800);
    const privacidad = Boolean(cuerpo.privacidad);

    if (nombre.length < 3) throw fallo(400, "Ingresa tu nombre completo (mínimo 3 caracteres).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) throw fallo(400, "Ingresa un correo electrónico válido.");
    if (mensaje.length < 10) throw fallo(400, "Escribe una consulta más detallada (mínimo 10 caracteres).");
    if (!privacidad) throw fallo(400, "Debes aceptar la política de privacidad.");

    const contactos = leerJson(ARCH_CONTACTOS, []);
    const ahora = new Date();
    const nuevoMensaje = {
      id: contactos.reduce((m, c) => Math.max(m, Number(c.id) || 0), 0) + 1,
      creado: ahora.toISOString(),
      fecha: ahora.toLocaleString("es-PE", { timeZone: "America/Lima" }),
      nombre,
      correo,
      mensaje
    };
    contactos.push(nuevoMensaje);
    escribirJson(ARCH_CONTACTOS, contactos);
    return responderJson(response, 201, nuevoMensaje);
  }

  // --- Sesión del administrador ---
  if (ruta === "/api/admin/login" && metodo === "POST") {
    const clave = `login:${ipDe(request)}`;
    if (superaLimite(clave, 5, 10 * 60 * 1000)) {
      throw fallo(429, "Demasiados intentos. Espera 10 minutos e inténtalo otra vez.");
    }
    const cuerpo = await leerJsonCuerpo(request);
    if (!contrasenaCorrecta(cuerpo.password)) {
      registrarIntento(clave);
      throw fallo(401, "Contraseña incorrecta.");
    }
    const token = crypto.randomBytes(32).toString("hex");
    sesiones.set(token, Date.now() + SESION_MS);
    return responderJson(response, 200, { ok: true }, {
      "Set-Cookie": `admin_sesion=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESION_MS / 1000}`
    });
  }

  if (ruta === "/api/admin/logout" && metodo === "POST") {
    const token = tokenDe(request);
    if (token) sesiones.delete(token);
    return responderJson(response, 200, { ok: true }, {
      "Set-Cookie": "admin_sesion=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"
    });
  }

  if (ruta === "/api/admin/sesion" && metodo === "GET") {
    exigirAdmin(request);
    return responderJson(response, 200, { ok: true, estados: ESTADOS });
  }

  // --- Administrador: pedidos ---
  if (ruta === "/api/admin/pedidos" && metodo === "GET") {
    exigirAdmin(request);
    const pedidos = leerJson(ARCH_PEDIDOS, []).slice().reverse();
    return responderJson(response, 200, pedidos);
  }

  let coincidencia = ruta.match(/^\/api\/admin\/pedidos\/([A-Za-z0-9-]+)$/);
  if (coincidencia && metodo === "PATCH") {
    exigirAdmin(request);
    const cuerpo = await leerJsonCuerpo(request);
    if (!ESTADOS.includes(cuerpo.estado)) throw fallo(400, "Estado no válido.");
    const pedidos = leerJson(ARCH_PEDIDOS, []);
    const pedido = pedidos.find((p) => p.numero === coincidencia[1]);
    if (!pedido) throw fallo(404, "Pedido no encontrado.");
    pedido.estado = cuerpo.estado;
    escribirJson(ARCH_PEDIDOS, pedidos);
    return responderJson(response, 200, pedido);
  }

  // --- Administrador: mensajes de contacto ---
  if (ruta === "/api/admin/contactos" && metodo === "GET") {
    exigirAdmin(request);
    const contactos = leerJson(ARCH_CONTACTOS, []).slice().reverse();
    return responderJson(response, 200, contactos);
  }

  // --- Administrador: productos ---
  if (ruta === "/api/admin/productos" && metodo === "POST") {
    exigirAdmin(request);
    const productos = leerJson(ARCH_PRODUCTOS, []);
    const nuevo = { id: productos.reduce((m, p) => Math.max(m, p.id), 0) + 1, ...validarProducto(await leerJsonCuerpo(request)) };
    productos.push(nuevo);
    escribirJson(ARCH_PRODUCTOS, productos);
    return responderJson(response, 201, nuevo);
  }

  coincidencia = ruta.match(/^\/api\/admin\/productos\/(\d+)$/);
  if (coincidencia && (metodo === "PUT" || metodo === "DELETE")) {
    exigirAdmin(request);
    const id = Number(coincidencia[1]);
    const productos = leerJson(ARCH_PRODUCTOS, []);
    const indice = productos.findIndex((p) => p.id === id);
    if (indice === -1) throw fallo(404, "Producto no encontrado.");

    if (metodo === "DELETE") {
      const [eliminado] = productos.splice(indice, 1);
      escribirJson(ARCH_PRODUCTOS, productos);
      return responderJson(response, 200, eliminado);
    }

    productos[indice] = { id, ...validarProducto(await leerJsonCuerpo(request), productos[indice]) };
    escribirJson(ARCH_PRODUCTOS, productos);
    return responderJson(response, 200, productos[indice]);
  }

  // --- Administrador: subir imagen ---
  if (ruta === "/api/admin/imagen" && metodo === "POST") {
    exigirAdmin(request);
    const tipo = (request.headers["content-type"] || "").split(";")[0].trim();
    const datos = await leerCuerpo(request, 2 * 1024 * 1024);
    const extension = extensionDeImagen(tipo, datos);
    if (!extension) throw fallo(400, "Sube una imagen JPG, PNG o WEBP de hasta 2 MB.");

    const base = limpiarTexto(url.searchParams.get("nombre") || "producto", 40)
      .toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "producto";
    const archivo = `${base}-${Date.now()}.${extension}`;
    fs.mkdirSync(DIR_IMAGENES, { recursive: true });
    fs.writeFileSync(path.join(DIR_IMAGENES, archivo), datos);
    return responderJson(response, 201, { ruta: `data/imagenes/${archivo}` });
  }

  throw fallo(404, "Recurso no encontrado.");
}

/* ---------- Archivos estáticos (solo carpetas públicas) ---------- */

const archivosPublicos = new Set(["index.html", "admin.html", "data/productos.json"]);
const carpetasPublicas = ["css/", "js/", "data/imagenes/", "data/comprobantes/"];

function sendFile(response, filePath) {
  fs.readFile(filePath, (error, contents) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" || error.code === "EISDIR" ? 404 : 500, {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff"
      });
      response.end(error.code === "ENOENT" || error.code === "EISDIR" ? "No encontrado" : "Error interno del servidor");
      return;
    }

    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    response.end(contents);
  });
}

const server = http.createServer(async (request, response) => {
  let url;
  try {
    url = new URL(request.url, "http://localhost");
    url.pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400);
    response.end("Solicitud inválida");
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    try {
      await manejarApi(request, response, url);
    } catch (error) {
      if (!response.headersSent) {
        const estado = error.estado || 500;
        if (estado === 500) console.error(error);
        responderJson(response, estado, { error: estado === 500 ? "Error interno del servidor." : error.message });
      }
    }
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Método no permitido");
    return;
  }

  const pathname = url.pathname;
  const relativePath = pathname === "/" ? "index.html" : pathname === "/admin" ? "admin.html" : pathname.replace(/^\/+/, "");
  const filePath = path.resolve(root, relativePath);
  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Acceso denegado");
    return;
  }

  const relativa = path.relative(root, filePath).split(path.sep).join("/");
  const permitido = archivosPublicos.has(relativa) || carpetasPublicas.some((c) => relativa.startsWith(c));
  if (!permitido) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("No encontrado");
    return;
  }

  sendFile(response, filePath);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Dulcería El Norteño disponible en http://localhost:${port}`);
  console.log(`Panel de administrador en http://localhost:${port}/admin`);
  if (!process.env.ADMIN_PASSWORD) {
    console.log("Aviso: se usa la contraseña de administrador por defecto. Defínela con ADMIN_PASSWORD.");
  }
});