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
    { titulo: 'Sopa de caldo "poncima"', categoria: "Sopa", url: "recetas/sopa-caldo-encima.html", imagen: "images/sopa-caldo-encima.jpg" },
    { titulo: "En blanco", categoria: "Sopa", url: "recetas/emblanco.html", imagen: "images/emblanco.jpg" },
    { titulo: "Puré de verduras", categoria: "Puré", url: "recetas/pure-verduras.html", imagen: "images/pure1.jpg" },
    { titulo: "Magro con tomates", categoria: "Guiso", url: "recetas/magro-tomates.html", imagen: "images/magro-tomates.jpg" },
    { titulo: "Gazpachuelo", categoria: "Sopa", url: "recetas/gazpachuelo.html", imagen: "images/gazpachuelo.jpg" },
    { titulo: "Lentejas", categoria: "Potaje", url: "recetas/lentejas.html", imagen: "images/lentejas.jpg" },
    { titulo: "Potaje de habichuelas o fabada", categoria: "Potaje", url: "recetas/habichuelas.html", imagen: "images/habichuelas-fabada.jpg" },
    { titulo: "Cazuela de patatas con costilla", categoria: "Guiso", url: "recetas/cazuela-costilla.html", imagen: "images/cazuela-costilla.jpg" },
    { titulo: "Cazuela de patatas con pollo", categoria: "Guiso", url: "recetas/cazuela-pollo.html", imagen: "images/cazuela-pollo.jpg" },
    { titulo: "Cazuela de arroz", categoria: "Arroz", url: "recetas/cazuela-arroz.html", imagen: "images/cazuela-arroz.jpg" },
    { titulo: "Cazuela de fideos", categoria: "Guiso", url: "recetas/cazuela-fideos.html", imagen: "images/cazuela-fideos.jpg" },
    { titulo: "Arroz con habichuelas", categoria: "Potaje", url: "recetas/arroz-habichuelas.html", imagen: "images/arroz-habichuelas/arroz-habichuelas7.jpg" },
    { titulo: "Revuelto de habas con jamón", categoria: "Guiso", url: "recetas/revuelto-habas.html", imagen: "images/revuelto-habas.jpg" },
    { titulo: "Albóndigas en salsa de almendras", categoria: "Guiso", url: "recetas/albondigas-salsa-almendras.html", imagen: "images/albondigas-salsa-almendras.jpg" },
    { titulo: "Berza", categoria: "Potaje", url: "recetas/berza.html", imagen: "images/berza.jpg" },
];

// Número máximo de recetas que se muestran en la portada al ver "Todas"
const MAX_RECETAS_PORTADA = 12;

// Secciones y anclas del recetario completo (recetario.html)
const CATEGORIAS_CATALOGO = [
    { clave: "Sopa",   titulo: "Sopas",   id: "sopas" },
    { clave: "Potaje", titulo: "Potajes", id: "potajes" },
    { clave: "Arroz",  titulo: "Arroces", id: "arroces" },
    { clave: "Guiso",  titulo: "Guisos",  id: "guisos" },
    { clave: "Puré",   titulo: "Purés",   id: "pures" },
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
        const respuesta = await fetch(`${BASE}components/header.html?v=4`);
        if (!respuesta.ok) throw new Error(respuesta.status);
        const html = await respuesta.text();

        // En el componente, {{BASE}} marca dónde va la ruta hasta la raíz
        contenedor.innerHTML = html.replaceAll("{{BASE}}", BASE);

        rellenarSubmenu();
        inicializarMenuHamburger();
        inicializarBuscador();
    } catch (error) {
        console.error("Error al cargar el header: ", error);
    }
}

// Crea el enlace destacado al recetario completo y un <li> por cada receta
function rellenarSubmenu() {
    const submenu = document.getElementById("submenu-recetas");
    if (!submenu) return;

    const verTodo = `<li class="submenu-ver-todo"><a href="${BASE}recetario.html">Todas por categoría →</a></li>`;
    const items = RECETAS.map(r =>
        `<li><a href="${enlaceReceta(r)}">${r.titulo}</a></li>`
    ).join("");

    submenu.innerHTML = verTodo + items;
}


// Descarga components/footer.html y lo inserta en <div id="footer">.
// Si la página actual no tiene #footer, no hace nada.
async function cargarFooter() {
    const contenedor = document.getElementById("footer");
    if (!contenedor) return;

    try {
        const respuesta = await fetch(`${BASE}components/footer.html?v=4`);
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
   TARJETAS DE PORTADA Y RECETARIO POR CATEGORÍAS
   ========================================================= */

// Devuelve el HTML de una tarjeta clicable (.receta-card) reutilizable
// tanto en index.html como en recetario.html.
function crearTarjetaHtml(r) {
    // Si una receta no tiene imagen, mostramos un respaldo limpio con el gorro de chef
    const media = r.imagen
        ? `<img src="${BASE}${r.imagen}" alt="${r.titulo}" class="receta-card-img" loading="lazy">`
        : `<div class="receta-card-placeholder" aria-hidden="true">
               <img src="${BASE}images/chef-hat.png" alt="" class="receta-card-placeholder-icon">
           </div>`;

    return `
        <article class="receta-card">
            <a href="${enlaceReceta(r)}" class="receta-card-link">
                <div class="receta-card-media">
                    ${media}
                </div>
                <div class="receta-card-body">
                    <div class="receta-card-info">
                        <span class="receta-card-categoria">${r.categoria}</span>
                        <h3 class="receta-card-titulo">${r.titulo}</h3>
                    </div>
                    <span class="receta-card-cta">Ver receta <span class="receta-card-flecha" aria-hidden="true">→</span></span>
                </div>
            </a>
        </article>`;
}

// Genera las tarjetas en #lista-recetas (index.html).
// Cuando limitar es true (vista "Todas"), muestra como máximo MAX_RECETAS_PORTADA.
function pintarTarjetas(lista = RECETAS, limitar = true) {
    const contenedor = document.getElementById("lista-recetas");
    if (!contenedor) return;

    const visibles = limitar ? lista.slice(0, MAX_RECETAS_PORTADA) : lista;
    contenedor.innerHTML = visibles.map(crearTarjetaHtml).join("");
}

// Genera el catálogo completo por categorías en recetario.html (#catalogo-categorias).
// Solo actúa en páginas que incluyan ese contenedor.
function pintarRecetario() {
    const contenedor = document.getElementById("catalogo-categorias");
    if (!contenedor) return;

    contenedor.innerHTML = CATEGORIAS_CATALOGO.map(cat => {
        const recetasCat = RECETAS.filter(r => r.categoria === cat.clave);
        if (!recetasCat.length) return "";

        const etiquetaTotal = `${recetasCat.length} ${recetasCat.length === 1 ? "receta" : "recetas"}`;

        return `
            <section class="recetario-categoria" id="${cat.id}" aria-labelledby="titulo-${cat.id}">
                <div class="recetario-categoria-cabecera">
                    <h2 class="recetario-categoria-titulo" id="titulo-${cat.id}">${cat.titulo}</h2>
                    <span class="recetario-categoria-total">${etiquetaTotal}</span>
                </div>
                <div class="recetas-grid">
                    ${recetasCat.map(crearTarjetaHtml).join("")}
                </div>
            </section>`;
    }).join("");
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

            const esTodas = categoria === "Todas";
            const filtradas = esTodas
                ? RECETAS
                : RECETAS.filter(r => r.categoria === categoria);

            pintarTarjetas(filtradas, esTodas);
        });
    });
}


/* =========================================================
   BUSCADOR CON DESPLEGABLE PROPIO
   ========================================================= */

// Filtra las recetas cuyo título o categoría coinciden con la consulta
// (sin distinguir mayúsculas ni tildes).
function filtrarRecetas(consulta) {
    const texto = normalizarTexto(consulta);
    if (!texto) return [];

    return RECETAS.filter(r =>
        normalizarTexto(r.titulo).includes(texto) ||
        normalizarTexto(r.categoria).includes(texto)
    );
}

// Activa el buscador en tiempo real, la navegación por teclado
// (flechas arriba/abajo, Enter y Escape) y el envío con lupa o Enter.
function inicializarBuscador() {
    const wrapper = document.getElementById("search-wrapper");
    const form = document.getElementById("search-form");
    const input = document.getElementById("receta");
    if (!form || !input) return;

    // Si por cualquier motivo el <ul> de resultados no estuviera en el DOM,
    // lo creamos dinámicamente justo después del <form> dentro de #search-wrapper.
    let lista = document.getElementById("resultados-busqueda");
    if (!lista) {
        lista = document.createElement("ul");
        lista.id = "resultados-busqueda";
        lista.className = "buscador-resultados";
        lista.setAttribute("role", "listbox");
        lista.setAttribute("aria-label", "Resultados de búsqueda");
        lista.setAttribute("hidden", "");
        (wrapper || form.parentElement).appendChild(lista);
    }

    // Garantiza los atributos ARIA del input
    input.setAttribute("autocomplete", "off");
    input.setAttribute("aria-controls", "resultados-busqueda");
    input.setAttribute("aria-expanded", "false");

    let resultadosActuales = [];
    let indiceActivo = -1;

    const cerrarResultados = () => {
        lista.setAttribute("hidden", "");
        input.setAttribute("aria-expanded", "false");
        input.removeAttribute("aria-activedescendant");
        indiceActivo = -1;
    };

    const actualizarActivo = (nuevoIndice) => {
        const opciones = lista.querySelectorAll(".buscador-item");
        if (!opciones.length) return;

        // Envolver al llegar al principio o al final de la lista
        if (nuevoIndice < 0) nuevoIndice = opciones.length - 1;
        if (nuevoIndice >= opciones.length) nuevoIndice = 0;

        indiceActivo = nuevoIndice;

        opciones.forEach((li, i) => {
            const activo = i === indiceActivo;
            li.classList.toggle("activo", activo);
            li.setAttribute("aria-selected", String(activo));
        });

        const itemActivo = opciones[indiceActivo];
        input.setAttribute("aria-activedescendant", itemActivo.id);
        itemActivo.scrollIntoView({ block: "nearest" });
    };

    const mostrarResultados = (coincidencias) => {
        resultadosActuales = coincidencias;
        indiceActivo = -1;
        input.removeAttribute("aria-activedescendant");

        if (coincidencias.length === 0) {
            lista.innerHTML = `<li class="buscador-vacio" role="status">No se encontraron recetas</li>`;
        } else {
            lista.innerHTML = coincidencias.map((r, i) => `
                <li role="option" id="resultado-opcion-${i}" class="buscador-item" aria-selected="false">
                    <a href="${enlaceReceta(r)}" class="buscador-enlace">
                        <span class="buscador-titulo">${r.titulo}</span>
                        <span class="buscador-cat">${r.categoria}</span>
                    </a>
                </li>`
            ).join("");
        }

        lista.removeAttribute("hidden");
        input.setAttribute("aria-expanded", "true");
    };

    // Lógica común al pulsar Enter o el botón de la lupa
    const ejecutarBusqueda = () => {
        // Si el usuario ha seleccionado una opción con las flechas, navegamos a ella
        if (!lista.hidden && indiceActivo >= 0 && resultadosActuales[indiceActivo]) {
            window.location.href = enlaceReceta(resultadosActuales[indiceActivo]);
            return;
        }

        const consulta = normalizarTexto(input.value);
        if (!consulta) {
            cerrarResultados();
            input.focus();
            return;
        }

        const coincidencias = filtrarRecetas(consulta);
        const exacta = coincidencias.find(r => normalizarTexto(r.titulo) === consulta);

        // Solo navega directamente si hay coincidencia exacta o un único resultado
        if (exacta) {
            window.location.href = enlaceReceta(exacta);
        } else if (coincidencias.length === 1) {
            window.location.href = enlaceReceta(coincidencias[0]);
        } else if (coincidencias.length > 1) {
            mostrarResultados(coincidencias);
        } else {
            form.classList.add("no-match");
            mostrarResultados([]);
            input.focus();
        }
    };

    // Evita siempre el envío nativo del formulario (clic en la lupa o Enter)
    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        ejecutarBusqueda();
    });

    // Filtrado en tiempo real al escribir
    input.addEventListener("input", () => {
        form.classList.remove("no-match");
        const consulta = normalizarTexto(input.value);

        if (!consulta) {
            cerrarResultados();
            return;
        }

        mostrarResultados(filtrarRecetas(consulta));
    });

    // Navegación con flechas arriba/abajo, Enter sin recarga y cierre con Escape
    input.addEventListener("keydown", (evento) => {
        if (evento.key === "ArrowDown") {
            evento.preventDefault();
            if (lista.hidden && normalizarTexto(input.value)) {
                mostrarResultados(filtrarRecetas(input.value));
            }
            if (!lista.hidden && resultadosActuales.length > 0) {
                actualizarActivo(indiceActivo + 1);
            }
        } else if (evento.key === "ArrowUp") {
            evento.preventDefault();
            if (!lista.hidden && resultadosActuales.length > 0) {
                actualizarActivo(indiceActivo - 1);
            }
        } else if (evento.key === "Enter") {
            evento.preventDefault();
            ejecutarBusqueda();
        } else if (evento.key === "Escape" && !lista.hidden) {
            evento.stopPropagation();
            cerrarResultados();
        }
    });

    // Cerrar desplegable al hacer clic fuera del buscador
    const contenedorClic = wrapper || form;
    document.addEventListener("click", (evento) => {
        if (!contenedorClic.contains(evento.target)) {
            cerrarResultados();
        }
    });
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

// Activa todas las galerías/carruseles de la página adaptándose a 0, 1 o varias fotos:
// - 0 fotos: oculta el bloque completo de galería (sin huecos en blanco).
// - 1 foto:  oculta flechas y miniaturas, dejando solo la imagen encuadrada.
// - 2+ fotos: carrusel completo con flechas circulares, miniaturas y deslizamiento.
function inicializarCarrusel() {
    const galerias = document.querySelectorAll(".receta-galeria");
    if (!galerias.length) return;

    galerias.forEach(galeria => {
        const slider = galeria.querySelector(".slider--inner");
        const imagenes = slider ? slider.querySelectorAll("img") : [];
        const totalFotos = imagenes.length;

        // Caso 0 imágenes: ocultar la galería completa
        if (!slider || totalFotos === 0) {
            galeria.setAttribute("hidden", "");
            return;
        }

        const thumbsContainer = galeria.querySelector(".thumbs-container");
        const thumbs = galeria.querySelectorAll(".thumb");
        const btnPrev = galeria.querySelector(".slider-prev");
        const btnNext = galeria.querySelector(".slider-next");

        // Caso 1 sola imagen: ocultar flechas y miniaturas
        if (totalFotos === 1) {
            if (btnPrev) btnPrev.setAttribute("hidden", "");
            if (btnNext) btnNext.setAttribute("hidden", "");
            if (thumbsContainer) thumbsContainer.setAttribute("hidden", "");
            return;
        }

        const irAFoto = (indice) => {
            const destino = (indice + totalFotos) % totalFotos;
            slider.scrollTo({
                left: slider.clientWidth * destino,
                behavior: "smooth"
            });
        };

        const indiceActual = () =>
            slider.clientWidth ? Math.round(slider.scrollLeft / slider.clientWidth) : 0;

        // Al pulsar una miniatura, desplaza el carrusel hasta esa foto
        thumbs.forEach(t => {
            t.addEventListener("click", () => {
                irAFoto(Number(t.dataset.index));
            });
        });

        // Botones anterior / siguiente
        if (btnPrev) {
            btnPrev.addEventListener("click", () => irAFoto(indiceActual() - 1));
        }
        if (btnNext) {
            btnNext.addEventListener("click", () => irAFoto(indiceActual() + 1));
        }

        // Resalta la miniatura de la foto que se está viendo
        function updateActiveThumb() {
            const index = indiceActual();
            thumbs.forEach((t, i) => {
                const activa = i === index;
                t.classList.toggle("active", activa);
                t.setAttribute("aria-selected", String(activa));
            });
        }

        // Al deslizar el carrusel, actualiza la miniatura (espera 100 ms a que pare)
        slider.addEventListener("scroll", () => {
            clearTimeout(slider._scrollTimer);
            slider._scrollTimer = setTimeout(updateActiveThumb, 100);
        });

        updateActiveThumb();
    });
}


/* =========================================================
   ARRANQUE
   main.js se carga al final del <body>, así que el HTML de la
   página ya existe cuando se ejecutan estas funciones.
   ========================================================= */
cargarHeader();
cargarFooter();
pintarTarjetas();
pintarRecetario();
inicializarFiltros();
inicializarCarrusel();
