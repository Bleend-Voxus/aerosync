
CREATE DATABASE IF NOT EXISTS aerosync;

USE aerosync;

-- =========================
-- TABLA DE MISIONES
-- =========================

CREATE TABLE IF NOT EXISTS misiones (

    id            INT AUTO_INCREMENT PRIMARY KEY,

    drone_id      VARCHAR(50)  NOT NULL,

    fecha         DATETIME     NOT NULL DEFAULT NOW(),

    waypoints     INT          NOT NULL,

    velocidad     FLOAT        NOT NULL,

    altitud       FLOAT        NOT NULL,

    estado        VARCHAR(50)  NOT NULL DEFAULT 'ENVIADA'

);
