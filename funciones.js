/* ============================================================================
   1. UNIÓN DE INTERFACES (Persistencia con localStorage):
      Al navegar entre index.html, catalogo.html, carrito.html y contacto.html,
      el navegador reinicia las variables en memoria. Para unir las 4 interfaces,
      utilizamos 'localStorage', que guarda el carrito y las preferencias visuales
      en el almacenamiento del navegador y los recupera al cargar cada página.
   2. NUEVAS FUNCIONES UTILIZADAS:
      - classList.add() / remove(): Activa la clase CSS 'modo-oscuro' para adaptar
        tarjetas, bordes y textos sin perder legibilidad.
      - JSON.stringify() y JSON.parse(): Convierten el arreglo de objetos del
        carrito en texto para guardarlo y volverlo a convertir en arreglo al leerlo.
      - dataset (atributos data-*): Lee 'data-categoria' en el catálogo para
        filtrar instrumentos dinámicamente sin recargar la página.
      - Eventos dinámicos (addEventListener): Escuchan clics y envíos en tiempo real.
   ============================================================================ */

// --- 1. RECUPERACIÓN DE DATOS COMPARTIDOS ENTRE LAS 4 INTERFACES ---
let tamanoActual = parseInt(localStorage.getItem("tamanoLetra")) || 16;
let temaActual = localStorage.getItem("temaVisual") || "gris";

// JSON.parse convierte el texto guardado en localStorage nuevamente en un arreglo JS
let carrito = JSON.parse(localStorage.getItem("carritoTienda")) || [];

// Se aplican los estilos y el contador guardados apenas carga cualquiera de las 4 páginas
document.body.style.fontSize = tamanoActual + "px";
aplicarTemaGuardado(temaActual);
actualizarContadorCarrito();

// --- 2. CONTROLES DE TAMAÑO DE LETRA ---
const btnAumentar = document.getElementById("btn-aumentar");
const btnDisminuir = document.getElementById("btn-disminuir");
const btnNormal = document.getElementById("btn-normal");

if (btnAumentar) {
    btnAumentar.addEventListener("click", function() {
        if (tamanoActual < 24) {
            tamanoActual += 2;
            aplicarFuente();
        }
    });
}

if (btnDisminuir) {
    btnDisminuir.addEventListener("click", function() {
        if (tamanoActual > 12) {
            tamanoActual -= 2;
            aplicarFuente();
        }
    });
}

if (btnNormal) {
    btnNormal.addEventListener("click", function() {
        tamanoActual = 16;
        aplicarFuente();
    });
}

function aplicarFuente() {
    document.body.style.fontSize = tamanoActual + "px";
    localStorage.setItem("tamanoLetra", tamanoActual);
}

// --- 3. CONTROLES DE TEMA Y MODO OSCURO ACCESIBLE ---
const btnGris = document.getElementById("btn-fondo-gris");
const btnAzul = document.getElementById("btn-fondo-azul");
const btnOscuro = document.getElementById("btn-fondo-oscuro");

if (btnGris) btnGris.addEventListener("click", () => cambiarTema("gris"));
if (btnAzul) btnAzul.addEventListener("click", () => cambiarTema("azul"));
if (btnOscuro) btnOscuro.addEventListener("click", () => cambiarTema("oscuro"));

function cambiarTema(tema) {
    localStorage.setItem("temaVisual", tema);
    aplicarTemaGuardado(tema);
}

function aplicarTemaGuardado(tema) {
    // antes de aplicar un tema nuevo, se eliminan los estilos previos para evitar conflictos
    document.body.classList.remove("modo-oscuro");
    document.body.style.backgroundColor = "";
    document.body.style.color = "";

    if (tema === "oscuro") {
        // aqui se utiliza la clase CSS 'modo-oscuro' para cambiar el fondo y el color de texto de manera accesible
        document.body.classList.add("modo-oscuro");
    } else if (tema === "azul") {
        document.body.style.backgroundColor = "#dbeafe";
        document.body.style.color = "#1e293b";
    } else {
        document.body.style.backgroundColor = "#eef2f3";
        document.body.style.color = "#2b303a";
    }
}

// --- 4. LÓGICA DEL CARRITO DE COMPRAS (COMPARTIDA ENTRE PÁGINAS) ---
function agregarAlCarrito(nombre, precio) {
    carrito.push({ nombre: nombre, precio: precio });
    // JSON.stringify transforma el arreglo en texto para guardarlo en localStorage
    localStorage.setItem("carritoTienda", JSON.stringify(carrito));
    actualizarContadorCarrito();
    alert("Producto agregado: " + nombre);
}

function actualizarContadorCarrito() {
    const contador = document.getElementById("contador-carrito");
    if (contador) {
        contador.textContent = carrito.length;
    }
}

// --- 5. FILTRO DE CATEGORÍAS EN EL CATÁLOGO (catalogo.html) ---
const filtroCategoria = document.getElementById("filtro-categoria");
if (filtroCategoria) {
    filtroCategoria.addEventListener("change", function() {
        const seleccion = filtroCategoria.value;
        const tarjetas = document.querySelectorAll(".tarjeta-producto");

        tarjetas.forEach(function(tarjeta) {
            if (seleccion === "todos" || tarjeta.dataset.categoria === seleccion) {
                tarjeta.style.display = "flex";
            } else {
                tarjeta.style.display = "none";
            }
        });
    });
}

// --- 6. TABLA DE RESUMEN Y PAGO EN CARRITO (carrito.html) ---
const tablaCarrito = document.getElementById("cuerpo-carrito");
if (tablaCarrito) {
    mostrarCarrito();
}

function mostrarCarrito() {
    tablaCarrito.innerHTML = "";
    let total = 0;

    if (carrito.length === 0) {
        tablaCarrito.innerHTML = "<tr><td colspan='3'>El carrito está vacío.</td></tr>";
    } else {
        carrito.forEach(function(item, indice) {
            total += item.precio;
            tablaCarrito.innerHTML += `
                <tr>
                    <td>${item.nombre}</td>
                    <td>$${item.precio.toLocaleString("es-CO")}</td>
                    <td><button type="button" class="boton-peligro" onclick="eliminarProducto(${indice})">Quitar</button></td>
                </tr>
            `;
        });
    }

    const totalElemento = document.getElementById("total-compra");
    if (totalElemento) {
        totalElemento.textContent = "$" + total.toLocaleString("es-CO");
    }
}

function eliminarProducto(indice) {
    carrito.splice(indice, 1);
    localStorage.setItem("carritoTienda", JSON.stringify(carrito));
    actualizarContadorCarrito();
    mostrarCarrito();
}

const btnVaciar = document.getElementById("btn-vaciar");
if (btnVaciar) {
    btnVaciar.addEventListener("click", function() {
        carrito = [];
        localStorage.setItem("carritoTienda", JSON.stringify(carrito));
        actualizarContadorCarrito();
        mostrarCarrito();
    });
}

const formPago = document.getElementById("form-pago");
if (formPago) {
    formPago.addEventListener("submit", function(event) {
        event.preventDefault();
        if (carrito.length === 0) {
            alert("Agrega al menos un producto antes de finalizar la compra.");
            return;
        }
        const cliente = formPago.elements["cliente"].value;
        const estadoPago = document.getElementById("estado-pago");
        estadoPago.textContent = "¡Compra confirmada, " + cliente + "! Tu pedido está en proceso.";
        estadoPago.hidden = false;

        carrito = [];
        localStorage.setItem("carritoTienda", JSON.stringify(carrito));
        actualizarContadorCarrito();
        mostrarCarrito();
        formPago.reset();
    });
}

// --- 7. FORMULARIO DE CONTACTO (contacto.html) ---
const formContacto = document.getElementById("form-contacto");
if (formContacto) {
    formContacto.addEventListener("submit", function(event) {
        event.preventDefault();
        const nombre = formContacto.elements["nombre"].value;
        const estadoContacto = document.getElementById("estado-contacto");
        estadoContacto.textContent = "Gracias, " + nombre + ". Hemos recibido tu consulta académica/comercial.";
        estadoContacto.hidden = false;
        formContacto.reset();
    });
}
