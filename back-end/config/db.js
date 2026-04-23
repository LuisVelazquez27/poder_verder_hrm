// 1. Importamos la herramienta 'path' de Node.js
const path = require('path');

// 2. CARGAMOS EL .ENV PRIMERO QUE NADA
// Esto asume que db.js está en la carpeta 'config' y el .env está un nivel arriba (en 'back-end')
require('dotenv').config();

//Importamos MySQL y creamos el Pool con las variables ya cargadas
const mysql = require('mysql2');

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Convertimos el pool a promesas
const db = pool.promise();

// Probamos la conexión inmediatamente
db.getConnection()
    .then(connection => {
        console.log('   Conexión exitosa a la base de datos MySQL de Poder Verde');
        connection.release();
    })
    .catch(err => {
        console.error(' Error al conectar a la base de datos:', err.message);
    });

module.exports = db;