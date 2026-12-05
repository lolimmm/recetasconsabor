/* =========================================================
   RUTA BASE
   Prefijo relativo desde la página actual hasta la raíz del sitio.
   Se calcula a partir del <script src="..."> que carga este archivo:
     - index.html             -> src="js/main.js"    -> BASE = ""
     - recetas/lentejas.html  -> src="../js/main.js" -> BASE = "../"
   Así los enlaces e imágenes funcionan desde cualquier carpeta.
   ========================================================= */
const BASE = (() => {
    const src = document.currentScript.getAttribute("src");
    return src.slice(0, src.indexOf("js/main.js"));
})();


/* =========================================================
   DATOS: LISTA DE RECETAS
   Única fuente de datos del sitio. Desde aquí se generan:
   el submenú, las opciones del buscador y las tarjetas del index.
   Para añadir una receta nueva, basta con añadir una línea aquí.
     - titulo: texto que se muestra
     - url:    página de la receta (relativa a la raíz)
     - imagen: foto de la tarjeta (relativa a la raíz)
   ========================================================= */
const RECETAS = [
    { titulo: 'Sopa de caldo "poncima"',         url: "recetas/sopa-caldo-encima.html", imagen: "images/sopa-caldo-encima.jpg" },
    { titulo: "En blanco",                       url: "recetas/emblanco.html",          imagen: "images/emblanco.jpg" },
    { titulo: "Puré de verduras",                url: "recetas/pure-verduras.html",     imagen: "images/pure1.jpg" },
    { titulo: "Magro con tomates",               url: "recetas/magro-tomates.html",     imagen: "images/magro-tomates.jpg" },
    { titulo: "Gazpachuelo",                     url: "recetas/gazpachuelo.html",       imagen: "images/gazpachuelo.png" },
    { titulo: "Lentejas",                        url: "recetas/lentejas.html",          imagen: "images/lentejas.jpg" },
    { titulo: "Potaje de habichuelas o fabada",  url: "recetas/habichuelas.html",       imagen: "images/habichuelas-fabada.png" },
    { titulo: "Cazuela de patatas con costilla", url: "recetas/cazuela-costilla.html",  imagen: "images/cazuela-costilla.jpg" },
    { titulo: "Cazuela de patatas con pollo",    url: "recetas/cazuela-pollo.html",     imagen: "images/cazuela-pollo.png" },
    { titulo: "Cazuela de arroz",                url: "recetas/cazuela-arroz.html",     imagen: "images/cazuela-arroz.jpg" },
    { titulo: "Cazuela de fideos",               url: "recetas/cazuela-fideos.html",    imagen: "images/cazuela-fideos.jpg" },
    { titulo: "Arroz con habichuelas",           url: "recetas/arroz-habichuelas.html", imagen: "images/arroz-habichuelas/arroz-habichuelas7.png" },
];

// Devuelve el enlace a una receta, saltando directamente a la sección de pasos
const enlaceReceta = (receta) => `${BASE}${receta.url}#pasos`;


/* =========================================================
   CABECERA
   ========================================================= */

// Descarga components/header.html, lo inserta en <... id="header">
// y, cuando ya está en el DOM, rellena el menú y activa sus eventos.
async function cargarHeader() {
    const contenedor = document.getElementById("header");
    if (!contenedor) return;

    try {
        const respuesta = await fetch(`${BASE}components/header.html`);
        if (!respuesta.ok) throw new Error(respuesta.status);
        const html = await respuesta.text();

        // En el componente, {{BASE}} marca dónde va la ruta hasta la raíz
        contenedor.innerHTML = html.replaceAll("{{BASE}}", BASE);

        rellenarSubmenu();
        rellenarBuscador();
        inicializarMenuHamburger();
    } catch (error) {
        console.error("Error al cargar el header: ", error);
    }
}

// Crea un <li> con enlace por cada receta dentro del submenú "Recetas"
function rellenarSubmenu() {
    const submenu = document.getElementById("submenu-recetas");
    if (!submenu) return;

    submenu.innerHTML = RECETAS.map(r =>
        `<li><a href="${enlaceReceta(r)}">${r.titulo}</a></li>`
    ).join("");
}

// Crea las sugerencias del buscador (<option> del <datalist>).
// Cada opción guarda en data-val la URL a la que hay que ir.
function rellenarBuscador() {
    const datalist = document.getElementById("sugerencias-recetas");
    if (!datalist) return;

    datalist.innerHTML = "";
    RECETAS.forEach(r => {
        const opcion = document.createElement("option");
        opcion.value = r.titulo;
        opcion.dataset.val = enlaceReceta(r);
        datalist.appendChild(opcion);
    });
}


/* =========================================================
   TARJETAS DE LA PÁGINA PRINCIPAL
   ========================================================= */

// Genera una tarjeta (imagen + título) por receta dentro de #lista-recetas.
// Solo actúa en index.html, que es la única página con ese contenedor.
function pintarTarjetas() {
    const lista = document.getElementById("lista-recetas");
    if (!lista) return;

    lista.innerHTML = RECETAS.map(r => `
        <div>
            <a href="${enlaceReceta(r)}"><img src="${BASE}${r.imagen}" alt="${r.titulo}"></a>
            <p>${r.titulo}</p>
        </div>`
    ).join("");
}


/* =========================================================
   BUSCADOR
   ========================================================= */

// Se ejecuta al pulsar la lupa: busca la receta cuyo título coincide
// con lo escrito y navega a su página. Si no coincide ninguna, no hace nada.
function getVal() {
    const input = document.getElementById("receta");
    const datalist = document.getElementById("sugerencias-recetas");

    const opcion = Array.from(datalist.options).find(op => op.value === input.value);
    if (!opcion) return;

    window.open(opcion.dataset.val, "_self");
}


/* =========================================================
   MENÚ RESPONSIVE
   ========================================================= */

// Al pulsar el icono hamburguesa, abre/cierra el menú en móvil
// (las clases "active" y "show" están definidas en hamburger.css).
function inicializarMenuHamburger() {
    const hamburger = document.getElementById("hamburger");
    const navMenu = document.getElementById("nav-menu");
    if (!hamburger || !navMenu) return;

    hamburger.addEventListener("click", () => {
        hamburger.classList.toggle("active");
        navMenu.classList.toggle("show");
    });
}


/* =========================================================
   CARRUSEL DE IMÁGENES
   ========================================================= */

// Activa el carrusel de fotos de las páginas de receta.
// Si la página no tiene carrusel (por ejemplo, el index), no hace nada.
function inicializarCarrusel() {
    const slider = document.querySelector(".slider--inner");
    if (!slider) return;

    const thumbs = document.querySelectorAll(".thumb");

    // Al pulsar una miniatura, desplaza el carrusel hasta esa foto
    thumbs.forEach(t => {
        t.addEventListener("click", () => {
            slider.scrollTo({
                left: slider.clientWidth * t.dataset.index,
                behavior: "smooth"
            });
        });
    });

    // Resalta la miniatura de la foto que se está viendo
    function updateActiveThumb() {
        const index = Math.round(slider.scrollLeft / slider.clientWidth);
        thumbs.forEach(t => t.classList.remove("active"));
        if (thumbs[index]) thumbs[index].classList.add("active");
    }

    // Al deslizar el carrusel, actualiza la miniatura (espera 100 ms a que pare)
    slider.addEventListener("scroll", () => {
        clearTimeout(slider._scrollTimer);
        slider._scrollTimer = setTimeout(updateActiveThumb, 100);
    });

    updateActiveThumb();
}


/* =========================================================
   ARRANQUE
   main.js se carga al final del <body>, así que el HTML de la
   página ya existe cuando se ejecutan estas funciones.
   ========================================================= */
cargarHeader();
pintarTarjetas();
inicializarCarrusel();