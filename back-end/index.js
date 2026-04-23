// Importar las librerías necesarias
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');

// Inicializar la aplicación de Express
const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// MIDDLEWARES (Configuraciones base)
// ==========================================
app.use(cors()); // Permite que el frontend (React) se comunique con el backend
app.use(express.json()); // Permite que el servidor entienda y reciba formato JSON

// ==========================================
// RUTAS
// ==========================================
// Ruta de prueba (Health Check)
app.get('/api/status', (req, res) => {
    res.json({
        mensaje: '¡El servidor de Poder Verde está vivo y funcionando!',
        estado: 'OK',
        timestamp: new Date()
    });
});

app.get('/api/db-test', async (req, res) => {
    try {
        // Hacemos una consulta súper básica a MySQL
        const [rows] = await db.query('SELECT 1 + 1 AS solucion');
        res.json({
            mensaje: 'Conexión a MySQL perfecta 🚀',
            resultado: rows[0].solucion
        });
    } catch (error) {
        res.status(500).json({ error: 'Error conectando a la BD', detalle: error.message });
    }
});

// ==========================================
// INICIAR EL SERVIDOR
// ==========================================
app.listen(PORT, () => {
    console.log(`Servidor de Poder Verde corriendo en http://localhost:${PORT}`);
});