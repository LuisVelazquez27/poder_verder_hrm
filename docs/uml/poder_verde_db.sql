-- Base de Datos Definitiva de Poder Verde HRM
-- Fusión: Seguridad Cliente-Servidor + Normalización Avanzada
-- =========================================

CREATE DATABASE IF NOT EXISTS poder_verde_hrm;
USE poder_verde_hrm;

-- 1. Tabla de Usuarios (Seguridad y Login aislados)
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    correo VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('Director General', 'Gerente', 'Supervisor', 'Empleado') NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Empleados (Perfil de RH mejorado por tu compañero)
CREATE TABLE empleados (
    id_empleado INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT UNIQUE NOT NULL, -- Conexión segura con el login
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    direccion TEXT,
    fecha_nacimiento DATE,
    departamento ENUM('Mantenimiento', 'Proyectos Nuevos', 'Taller', 'Ventas', 'Administración') NOT NULL,
    puesto VARCHAR(100) NOT NULL,
    salario DECIMAL(10,2) NOT NULL,
    fecha_ingreso DATE NOT NULL,
    estado ENUM('activo','inactivo') DEFAULT 'activo', -- Excelente adición (Soft Delete)
    foto_perfil VARCHAR(255),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- 3. Tabla de Documentos (Aporte de tu compañero: múltiples archivos por empleado)
CREATE TABLE documentos (
    id_documento INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado INT NOT NULL,
    nombre_archivo VARCHAR(255) NOT NULL,
    ruta_archivo TEXT NOT NULL,
    fecha_subida DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado) ON DELETE CASCADE
);

-- 4. Tabla de Asistencias
CREATE TABLE asistencias (
    id_asistencia INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado INT NOT NULL,
    fecha DATE NOT NULL,
    hora_entrada TIME NOT NULL,
    hora_salida TIME,
    estado ENUM('puntual', 'retardo', 'falta', 'justificado') DEFAULT 'puntual',
    FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado) ON DELETE CASCADE
);

-- 5. Tabla de Justificaciones (Aporte de tu compañero)
CREATE TABLE justificaciones (
    id_justificacion INT AUTO_INCREMENT PRIMARY KEY,
    id_asistencia INT NOT NULL,
    motivo TEXT NOT NULL,
    archivo_evidencia VARCHAR(255), -- Para subir la receta médica, por ejemplo
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_asistencia) REFERENCES asistencias(id_asistencia) ON DELETE CASCADE
);

-- 6. Tabla de Tareas
CREATE TABLE tareas (
    id_tarea INT AUTO_INCREMENT PRIMARY KEY,
    id_creador INT NOT NULL, -- Supervisor que la creó (referencia a usuarios)
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_limite DATE,
    estado ENUM('pendiente', 'en_proceso', 'finalizada') DEFAULT 'pendiente',
    FOREIGN KEY (id_creador) REFERENCES usuarios(id_usuario)
);

-- 7. Tabla de Asignaciones de Tareas (Aporte de tu compañero: permite cuadrillas)
CREATE TABLE asignaciones_tareas (
    id_asignacion INT AUTO_INCREMENT PRIMARY KEY,
    id_tarea INT NOT NULL,
    id_empleado INT NOT NULL,
    fecha_asignacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_tarea) REFERENCES tareas(id_tarea) ON DELETE CASCADE,
    FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado) ON DELETE CASCADE
);

-- 8. Tabla de Productividad (Aporte de tu compañero)
CREATE TABLE productividad (
    id_productividad INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado INT NOT NULL,
    id_tarea INT NOT NULL,
    horas_trabajadas DECIMAL(5,2),
    rendimiento TEXT,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado) ON DELETE CASCADE,
    FOREIGN KEY (id_tarea) REFERENCES tareas(id_tarea) ON DELETE CASCADE
);

-- 9. Tabla de Permisos (Con aprobador integrado para simplificar)
CREATE TABLE permisos (
    id_permiso INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado INT NOT NULL,
    tipo VARCHAR(100),
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    motivo TEXT NOT NULL,
    estado ENUM('pendiente', 'aprobado', 'rechazado') DEFAULT 'pendiente',
    fecha_solicitud DATETIME DEFAULT CURRENT_TIMESTAMP,
    id_aprobador INT DEFAULT NULL, -- Quien aprobó (referencia a usuarios)
    comentario_admin TEXT, -- Razón de rechazo o aprobación
    FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado) ON DELETE CASCADE,
    FOREIGN KEY (id_aprobador) REFERENCES usuarios(id_usuario)
);