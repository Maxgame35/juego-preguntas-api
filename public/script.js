
const API_URL = "https://preguntaspreguntosas.onrender.com/api/puntuaciones";

// Obtener las puntuaciones
async function cargarPuntuaciones() {
    const tabla = document.getElementById("tablaPuntuaciones");

    tabla.innerHTML = `
        <tr>
            <td colspan="5">Cargando clasificación...</td>
        </tr>
    `;

    try {
        const respuesta = await fetch(API_URL);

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

    // Mostrar los tres primeros lugares
    mostrarPodio(puntuaciones);

    // Crear las filas de la tabla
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

        // Insertar el nombre como texto seguro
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
    const nombre = document.getElementById(posicion + "Nombre");
    const puntos = document.getElementById(posicion + "Puntos");

    if (jugador) {
        nombre.textContent = jugador.nombre;
        puntos.textContent = jugador.puntuacion + " puntos";
    } else {
        nombre.textContent = "---";
        puntos.textContent = "0 puntos";
    }
}

// Limpiar podio cuando no hay resultados
function limpiarPodio() {
    colocarJugador("primero", null);
    colocarJugador("segundo", null);
    colocarJugador("tercero", null);
}

// Botón de actualización
document.getElementById("actualizarBtn").addEventListener("click", cargarPuntuaciones);

// Cargar al abrir la página
cargarPuntuaciones();

// Actualizar automáticamente cada 30 segundos
setInterval(cargarPuntuaciones, 30000);
