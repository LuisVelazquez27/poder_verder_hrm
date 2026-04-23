// 1. CARGAR VARIABLES DE ENTORNO PRIMERO QUE NADA
require('dotenv').config();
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

app.get('/api/empleados/:id', async (req, res) => {

    const { id } = req.params;

    try {
        const query = 'SELECT * FROM empleados WHERE id_empleado = ?';
        const [rows] =  await db.query(query, [id]);

        if (rows.length === 0 ) {
            return res.status(404).json({error: "Empleado no encontrado"});
        }

        res.json({
            mensaje: "Empleado encontrado",
            datos: rows[0]
        })
    } catch (error) {
        console.error("Error al buscar el empleado:", error);
        res.status(500).json({error: "Error interno del servidor"});
    }


});

// Ruta POST: Crear un nuevo empleado (Alineado al Schema Final)
app.post('/api/empleados', async (req, res) => {
    // 1. Extraemos los datos exactos que pide tu base de datos
    const { id_usuario, nombre, apellido, departamento, puesto, salario, fecha_ingreso } = req.body;

    // 2. Validación estricta
    if (!id_usuario || !nombre || !apellido || !departamento || !puesto || !salario || !fecha_ingreso) {
        return res.status(400).json({ error: "Faltan campos obligatorios según el schema" });
    }

    try {
        // 3. Insertamos respetando el orden de las columnas
        const query = `
            INSERT INTO empleados (id_usuario, nombre, apellido, departamento, puesto, salario, fecha_ingreso) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        
        const [result] = await db.query(query, [id_usuario, nombre, apellido, departamento, puesto, salario, fecha_ingreso]);

        res.status(201).json({
            mensaje: "Empleado registrado con éxito",
            id_empleado: result.insertId
        });

    } catch (error) {
        console.error("Error al insertar empleado:", error);
        res.status(500).json({ error: "No se pudo registrar al empleado", detalle: error.message });
    }
});

// ==========================================
// INICIAR EL SERVIDOR
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT,  async() => {
    console.log(`Servidor de Poder Verde corriendo en http://localhost:${PORT}`);
});