
require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));
// Conexión con Neon
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// Comprobar que la API funciona
app.get("/", (req, res) => {
    res.json({
        mensaje: "API del juego de preguntas funcionando"
    });
});


// Registrar una puntuación
app.post("/api/puntuaciones", async (req, res) => {
    try {
        const {
            nombre,
            puntuacion,
            aciertos,
            total_preguntas,
            juego_id = 1
        } = req.body;

        if (
            typeof nombre !== "string" ||
            nombre.trim().length === 0 ||
            nombre.trim().length > 30 ||
            !Number.isInteger(puntuacion) ||
            !Number.isInteger(aciertos) ||
            !Number.isInteger(total_preguntas) ||
            !Number.isInteger(juego_id)
        ) {
            return res.status(400).json({
                error: "Datos inválidos"
            });
        }

        if (
            ![1, 2].includes(juego_id) ||
            total_preguntas !== 10 ||
            aciertos < 0 ||
            aciertos > total_preguntas ||
            puntuacion !== aciertos * 100
        ) {
            return res.status(400).json({
                error: "La puntuación no es válida"
            });
        }

        const resultado = await pool.query(
            `INSERT INTO puntuaciones_juego
            (nombre, puntuacion, aciertos, total_preguntas, juego_id)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                nombre.trim(),
                puntuacion,
                aciertos,
                total_preguntas,
                juego_id
            ]
        );

        res.status(201).json({
            mensaje: "Puntuación registrada correctamente",
            resultado: resultado.rows[0]
        });

    } catch (error) {
        console.error("Error al guardar puntuación:", error);

        res.status(500).json({
            error: "No se pudo guardar la puntuación"
        });
    }
});



// Consultar clasificación por juego
app.get("/api/puntuaciones", async (req, res) => {
    try {
        const juego_id = Number(req.query.juego_id ?? 1);

        if (![1, 2].includes(juego_id)) {
            return res.status(400).json({
                error: "El juego solicitado no es válido"
            });
        }

        const resultado = await pool.query(
            `SELECT nombre, puntuacion, aciertos,
            total_preguntas, fecha
            FROM puntuaciones_juego
            WHERE juego_id = $1
            ORDER BY puntuacion DESC, fecha ASC
            LIMIT 100`,
            [juego_id]
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error("Error al consultar puntuaciones:", error);

        res.status(500).json({
            error: "No se pudo obtener la clasificación"
        });
    }
});


// Iniciar servidor
const PORT = process.env.PORT || 3000;
pool.query("SELECT NOW()")
    .then(() => {
        console.log("Conexión con Neon establecida correctamente");
    })
    .catch((error) => {
        console.error("Error al conectar con Neon:", error.message);
    });
app.listen(PORT, () => {
    console.log(`Servidor funcionando en el puerto ${PORT}`);
});
