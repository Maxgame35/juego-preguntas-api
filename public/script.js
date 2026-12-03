
const API_URL = "https://preguntaspreguntosas.onrender.com/api/puntuaciones";

// Obtener elementos del HTML
const selectorJuego = document.getElementById("juegoSeleccionado");
const botonVer = document.getElementById("verClasificacionesBtn");
const botonActualizar = document.getElementById("actualizarBtn");
const seccionClasificaciones = document.getElementById("clasificacionesSection");

// Obtener las puntuaciones del juego seleccionado
async function cargarPuntuaciones() {
    const tabla = document.getElementById("tablaPuntuaciones");

    const juegoId = selectorJuego.value;

    tabla.innerHTML = `
        <tr>
            <td colspan="5">Cargando clasificación...</td>
        </tr>
    `;

    try {
        const respuesta = await fetch(`${API_URL}?juego_id=${juegoId}`);

        if (!respuesta.ok) {
            throw new Error("No se pudo obtener la clasificación");
        }

        const puntuaciones = await respuesta.json();

        mostrarPuntuaciones(puntuaciones);

    } catch (error) {
        console.error("Error:", error);

        tabla.innerHTML = `
            <tr>
                <td colspan="5">No se pudo cargar la clasificación.</td>
            </tr>
        `;

        limpiarPodio();
    }
}

// Mostrar los resultados
function mostrarPuntuaciones(puntuaciones) {
    const tabla = document.getElementById("tablaPuntuaciones");

    tabla.innerHTML = "";

    if (puntuaciones.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="5">Todavía no hay partidas registradas.</td>
            </tr>
        `;

        limpiarPodio();
        return;
    }

    mostrarPodio(puntuaciones);

    puntuaciones.forEach((jugador, indice) => {
        const fila = document.createElement("tr");

        const fecha = new Date(jugador.fecha).toLocaleDateString("es-MX");

        fila.innerHTML = `
            <td>${indice + 1}</td>
            <td></td>
            <td>${jugador.puntuacion} pts</td>
            <td>${jugador.aciertos}/${jugador.total_preguntas}</td>
            <td>${fecha}</td>
        `;

        fila.children[1].textContent = jugador.nombre;

        tabla.appendChild(fila);
    });
}

// Mostrar el podio
function mostrarPodio(puntuaciones) {
    const primero = puntuaciones[0];
    const segundo = puntuaciones[1];
    const tercero = puntuaciones[2];

    document.getElementById("primerNombre").textContent =
        primero.nombre;

    document.getElementById("primerPuntos").textContent =
        primero.puntuacion + " puntos";

    colocarJugador("segundo", segundo);
    colocarJugador("tercero", tercero);
}

// Colocar jugadores del podio
function colocarJugador(posicion, jugador) {
    const prefijo = posicion === "tercero" ? "tercer" : posicion;

    const nombre = document.getElementById(prefijo + "Nombre");
    const puntos = document.getElementById(prefijo + "Puntos");

    if (jugador) {
        nombre.textContent = jugador.nombre;
        puntos.textContent = jugador.puntuacion + " puntos";
    } else {
        nombre.textContent = "---";
        puntos.textContent = "0 puntos";
    }
}

// Limpiar podio
function limpiarPodio() {
    colocarJugador("primero", null);
    colocarJugador("segundo", null);
    colocarJugador("tercero", null);
}

// Mostrar la clasificación al pulsar el botón
botonVer.addEventListener("click", () => {
    const juegoId = selectorJuego.value;

    document.getElementById("tituloClasificacion").textContent =
        juegoId === "1"
            ? "Clasificación - Juego 1"
            : "Clasificación - Juego 2";

    seccionClasificaciones.hidden = false;

    cargarPuntuaciones();
});

// Actualizar clasificación
botonActualizar.addEventListener("click", cargarPuntuaciones);

// Actualización automática cada 30 segundos
setInterval(() => {
    if (!seccionClasificaciones.hidden) {
        cargarPuntuaciones();
    }
}, 30000);
