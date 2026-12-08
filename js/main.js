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
     - titulo:    texto que se muestra
     - categoria: tipo de plato en singular (para la etiqueta y los filtros)
     - url:       página de la receta (relativa a la raíz)
     - imagen:    foto de la tarjeta (relativa a la raíz)
   ========================================================= */
const RECETAS = [
    { titulo: 'Sopa de caldo "poncima"',         categoria: "Sopa",   url: "recetas/sopa-caldo-encima.html", imagen: "images/sopa-caldo-encima.jpg" },
    { titulo: "En blanco",                       categoria: "Sopa",   url: "recetas/emblanco.html",          imagen: "images/emblanco.jpg" },
    { titulo: "Puré de verduras",                categoria: "Puré",   url: "recetas/pure-verduras.html",     imagen: "images/pure1.jpg" },
    { titulo: "Magro con tomates",               categoria: "Guiso",  url: "recetas/magro-tomates.html",     imagen: "images/magro-tomates.jpg" },
    { titulo: "Gazpachuelo",                     categoria: "Sopa",   url: "recetas/gazpachuelo.html",       imagen: "images/gazpachuelo.png" },
    { titulo: "Lentejas",                        categoria: "Potaje", url: "recetas/lentejas.html",          imagen: "images/lentejas.jpg" },
    { titulo: "Potaje de habichuelas o fabada",  categoria: "Potaje", url: "recetas/habichuelas.html",       imagen: "images/habichuelas-fabada.png" },
    { titulo: "Cazuela de patatas con costilla", categoria: "Guiso",  url: "recetas/cazuela-costilla.html",  imagen: "images/cazuela-costilla.jpg" },
    { titulo: "Cazuela de patatas con pollo",    categoria: "Guiso",  url: "recetas/cazuela-pollo.html",     imagen: "images/cazuela-pollo.png" },
    { titulo: "Cazuela de arroz",                categoria: "Arroz",  url: "recetas/cazuela-arroz.html",     imagen: "images/cazuela-arroz.jpg" },
    { titulo: "Cazuela de fideos",               categoria: "Guiso",  url: "recetas/cazuela-fideos.html",    imagen: "images/cazuela-fideos.jpg" },
    { titulo: "Arroz con habichuelas",           categoria: "Potaje", url: "recetas/arroz-habichuelas.html", imagen: "images/arroz-habichuelas/arroz-habichuelas7.png" },
];

// Devuelve el enlace a una receta, saltando directamente a la sección de pasos
const enlaceReceta = (receta) => `${BASE}${receta.url}#pasos`;

// Normaliza texto (minúsculas y sin tildes) para facilitar las búsquedas
const normalizarTexto = (texto) =>
    texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");


/* =========================================================
   CABECERA
   ========================================================= */

// Descarga components/header.html, lo inserta en <header id="header">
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
        inicializarBuscador();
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
function rellenarBuscador() {
    const datalist = document.getElementById("sugerencias-recetas");
    if (!datalist) return;

    datalist.innerHTML = "";
    RECETAS.forEach(r => {
        const opcion = document.createElement("option");
        opcion.value = r.titulo;
        datalist.appendChild(opcion);
    });
}


// Descarga components/footer.html y lo inserta en <div id="footer">.
// Si la página actual no tiene #footer, no hace nada.
async function cargarFooter() {
    const contenedor = document.getElementById("footer");
    if (!contenedor) return;

    try {
        const respuesta = await fetch(`${BASE}components/footer.html`);
        if (!respuesta.ok) throw new Error(respuesta.status);
        const html = await respuesta.text();

        contenedor.innerHTML = html.replaceAll("{{BASE}}", BASE);

        // Actualiza automáticamente el año del copyright
        const anio = document.getElementById("anio-actual");
        if (anio) anio.textContent = new Date().getFullYear();
    } catch (error) {
        console.error("Error al cargar el footer: ", error);
    }
}

/* =========================================================
   TARJETAS DE LA PÁGINA PRINCIPAL
   ========================================================= */

// Genera una tarjeta clicable (imagen + categoría + título + enlace) por receta
// dentro de #lista-recetas. Acepta una lista filtrada o muestra todas por defecto.
function pintarTarjetas(lista = RECETAS) {
    const contenedor = document.getElementById("lista-recetas");
    if (!contenedor) return;

    contenedor.innerHTML = lista.map(r => `
        <article class="receta-card">
            <a href="${enlaceReceta(r)}" class="receta-card-link">
                <div class="receta-card-media">
                    <img src="${BASE}${r.imagen}" alt="${r.titulo}" class="receta-card-img" loading="lazy">
                </div>
                <div class="receta-card-body">
                    <div class="receta-card-info">
                        <span class="receta-card-categoria">${r.categoria}</span>
                        <h3 class="receta-card-titulo">${r.titulo}</h3>
                    </div>
                    <span class="receta-card-cta">Ver receta <span class="receta-card-flecha" aria-hidden="true">→</span></span>
                </div>
            </a>
        </article>`
    ).join("");
}

// Activa los botones de filtro por categoría en index.html:
// actualiza aria-pressed, el estado visual activo y vuelve a pintar las tarjetas.
function inicializarFiltros() {
    const barra = document.getElementById("filtros-categorias");
    if (!barra) return;

    const botones = barra.querySelectorAll(".filtro-btn");

    botones.forEach(boton => {
        boton.addEventListener("click", () => {
            const categoria = boton.dataset.categoria;

            botones.forEach(b => {
                const esActivo = b === boton;
                b.classList.toggle("activo", esActivo);
                b.setAttribute("aria-pressed", String(esActivo));
            });

            const filtradas = categoria === "Todas"
                ? RECETAS
                : RECETAS.filter(r => r.categoria === categoria);

            pintarTarjetas(filtradas);
        });
    });
}


/* =========================================================
   BUSCADOR
   ========================================================= */

// Activa el formulario del buscador para responder tanto al clic
// en el botón de lupa como al pulsar la tecla Enter.
function inicializarBuscador() {
    const form = document.getElementById("search-form");
    const input = document.getElementById("receta");
    if (!form || !input) return;

    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        buscarReceta();
    });

    // Quita el borde de aviso en cuanto el usuario vuelve a escribir
    input.addEventListener("input", () => {
        form.classList.remove("no-match");
    });
}

// Busca la receta en RECETAS (primero coincidencia exacta y si no, parcial,
// sin distinguir mayúsculas ni tildes) y navega a su página.
function buscarReceta() {
    const form = document.getElementById("search-form");
    const input = document.getElementById("receta");
    if (!input) return;

    const consulta = normalizarTexto(input.value);
    if (!consulta) {
        input.focus();
        return;
    }

    const coincidencia =
        RECETAS.find(r => normalizarTexto(r.titulo) === consulta) ||
        RECETAS.find(r => normalizarTexto(r.titulo).includes(consulta));

    if (coincidencia) {
        window.location.href = enlaceReceta(coincidencia);
    } else if (form) {
        form.classList.add("no-match");
        input.focus();
    }
}


/* =========================================================
   MENÚ RESPONSIVE Y SUBMENÚ ACCESIBLE
   ========================================================= */

// Controla la apertura/cierre del menú en móvil, el submenú de Recetas,
// los atributos aria-expanded y el cierre al pulsar fuera o con Escape.
function inicializarMenuHamburger() {
    const header = document.getElementById("header");
    const hamburger = document.getElementById("hamburger");
    const navPanel = document.getElementById("nav-panel");
    const itemRecetas = document.getElementById("item-recetas");
    const submenuToggle = document.getElementById("submenu-toggle");
    if (!hamburger || !navPanel) return;

    const cerrarSubmenu = () => {
        if (!itemRecetas || !submenuToggle) return;
        itemRecetas.classList.remove("open");
        submenuToggle.setAttribute("aria-expanded", "false");
    };

    const cerrarMenuMovil = () => {
        hamburger.classList.remove("active");
        navPanel.classList.remove("show");
        hamburger.setAttribute("aria-expanded", "false");
        hamburger.setAttribute("aria-label", "Abrir menú de navegación");
        cerrarSubmenu();
    };

    // Botón hamburguesa (móvil)
    hamburger.addEventListener("click", () => {
        const abierto = navPanel.classList.toggle("show");
        hamburger.classList.toggle("active", abierto);
        hamburger.setAttribute("aria-expanded", String(abierto));
        hamburger.setAttribute("aria-label", abierto ? "Cerrar menú de navegación" : "Abrir menú de navegación");
        if (!abierto) cerrarSubmenu();
    });

    // Botón desplegable del submenú "Recetas" (cómodo en móvil y teclado)
    if (itemRecetas && submenuToggle) {
        submenuToggle.addEventListener("click", () => {
            const abierto = itemRecetas.classList.toggle("open");
            submenuToggle.setAttribute("aria-expanded", String(abierto));
        });
    }

    // Al pulsar cualquier enlace del menú, cerramos el desplegable en móvil
    navPanel.addEventListener("click", (evento) => {
        if (evento.target.closest("a")) {
            cerrarMenuMovil();
        }
    });

    // Cerrar al hacer clic fuera de la cabecera
    document.addEventListener("click", (evento) => {
        if (header && !header.contains(evento.target)) {
            cerrarMenuMovil();
        }
    });

    // Cerrar con la tecla Escape (accesibilidad de teclado)
    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape") {
            cerrarMenuMovil();
        }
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
cargarFooter();
pintarTarjetas();
inicializarFiltros();
inicializarCarrusel();
