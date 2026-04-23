const mysql = require('mysql2');
require('dotenv').config();

// Creamos un "Pool" de conexiones (es más eficiente que una conexión única)
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Convertimos el pool a promesas para poder usar async/await
const db = pool.promise();

// Probamos la conexión inmediatamente
db.getConnection()
    .then(connection => {
        console.log('✅ Conexión exitosa a la base de datos MySQL de Poder Verde');
        connection.release(); // Soltamos la conexión para que no se quede colgada
    })
    .catch(err => {
        console.error('❌ Error al conectar a la base de datos:', err.message);
    });

module.exports = db;