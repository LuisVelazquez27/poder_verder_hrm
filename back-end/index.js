// Importar las librerías necesarias
const express = require('express');
const cors = require('cors');
const db = require('./config/db'); 
// Inicializar la aplicación de Express
const app = express();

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

app.get('/test', (req, res) => {
    res.send('¡El servidor Express está vivo!');
});
app.get('/api/db-test', async (req, res) => {
    try {
        // Hacemos una consulta súper básica a MySQL
        const [rows] = await db.query('SELECT 1 + 1 AS solucion');
        res.json({
            mensaje: 'Conexión a MySQL perfecta',
            resultado: rows[0].solucion
        });
    } catch (error) {
        res.status(500).json({ error: 'Error conectando a la BD', detalle: error.message });
    }
});

app.get('/api/empleados', async (req, res) => {

    console.log("hola")
    try {
            // Le pedimos a MySQL que nos traiga todo de la tabla (asegúrate de que tu tabla se llame 'Empleados' o 'empleados')
            const [rows] = await db.query('SELECT * FROM empleados');
            
            // Le respondemos al frontend (o al navegador) con un JSON estructurado
            res.status(200).json({
                mensaje: 'Lista de empleados obtenida con éxito',
                total: rows.length,
                datos: rows
            });

        } catch (error) {
            // Si algo sale mal (ej. la tabla no existe), atrapamos el error para que el servidor no se apague
            console.error('Error al consultar empleados:', error.message);
            res.status(500).json({ 
                error: 'Hubo un problema al obtener los empleados',
                detalle: error.message 
            });
        }
});

// ==========================================
// INICIAR EL SERVIDOR
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT,  async() => {
    console.log(`Servidor de Poder Verde corriendo en http://localhost:${PORT}`);
});