-- CreateTable
CREATE TABLE `Usuario` (
    `id_usuario` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_completo` VARCHAR(100) NOT NULL,
    `rol` TINYINT NOT NULL,
    `correo` VARCHAR(100) NOT NULL,
    `contrasena` VARCHAR(255) NOT NULL,
    `telefono` VARCHAR(15) NULL,

    UNIQUE INDEX `Usuario_correo_key`(`correo`),
    PRIMARY KEY (`id_usuario`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ZonaInvernadero` (
    `id_zona` INTEGER NOT NULL AUTO_INCREMENT,
    `resumen_zona` TEXT NULL,
    `prioridad_riego` TINYINT NOT NULL,

    PRIMARY KEY (`id_zona`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Cultivo` (
    `id_cultivo` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_cultivo` VARCHAR(50) NOT NULL,
    `humedad_min_req` DOUBLE NOT NULL,
    `humedad_max_req` DOUBLE NOT NULL,
    `info_cultivo` TEXT NULL,

    PRIMARY KEY (`id_cultivo`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ZonaCultivo` (
    `id_zona_cultivo` INTEGER NOT NULL AUTO_INCREMENT,
    `id_zona` INTEGER NOT NULL,
    `id_cultivo` INTEGER NOT NULL,

    PRIMARY KEY (`id_zona_cultivo`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Sensor` (
    `id_sensor` INTEGER NOT NULL AUTO_INCREMENT,
    `id_zona_cultivo` INTEGER NOT NULL,
    `estado_sensor` TINYINT NOT NULL,

    PRIMARY KEY (`id_sensor`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Valvula` (
    `id_valvula` INTEGER NOT NULL AUTO_INCREMENT,
    `id_zona_cultivo` INTEGER NOT NULL,
    `lpm` DOUBLE NOT NULL,
    `estado_valvula` TINYINT NOT NULL,

    PRIMARY KEY (`id_valvula`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LecturaHumedad` (
    `id_lectura` INTEGER NOT NULL AUTO_INCREMENT,
    `id_sensor` INTEGER NOT NULL,
    `porcentaje_humedad` DOUBLE NOT NULL,
    `fecha_hora` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id_lectura`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Riego` (
    `id_riego` INTEGER NOT NULL AUTO_INCREMENT,
    `id_zona` INTEGER NOT NULL,
    `id_valvula` INTEGER NOT NULL,
    `id_usuario` INTEGER NULL,
    `volumen_agua` DOUBLE NULL,
    `tipo_activacion` TINYINT NOT NULL,
    `fecha_hora_inicio` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `fecha_hora_termino` DATETIME(3) NULL,

    PRIMARY KEY (`id_riego`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Alerta` (
    `id_alerta` INTEGER NOT NULL AUTO_INCREMENT,
    `id_usuario` INTEGER NOT NULL,
    `id_zona` INTEGER NULL,
    `id_sensor` INTEGER NULL,
    `id_valvula` INTEGER NULL,
    `tipo_anomalia` VARCHAR(50) NOT NULL,
    `mensaje` TEXT NOT NULL,
    `fecha_hora` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id_alerta`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ZonaCultivo` ADD CONSTRAINT `ZonaCultivo_id_zona_fkey` FOREIGN KEY (`id_zona`) REFERENCES `ZonaInvernadero`(`id_zona`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ZonaCultivo` ADD CONSTRAINT `ZonaCultivo_id_cultivo_fkey` FOREIGN KEY (`id_cultivo`) REFERENCES `Cultivo`(`id_cultivo`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Sensor` ADD CONSTRAINT `Sensor_id_zona_cultivo_fkey` FOREIGN KEY (`id_zona_cultivo`) REFERENCES `ZonaCultivo`(`id_zona_cultivo`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Valvula` ADD CONSTRAINT `Valvula_id_zona_cultivo_fkey` FOREIGN KEY (`id_zona_cultivo`) REFERENCES `ZonaCultivo`(`id_zona_cultivo`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LecturaHumedad` ADD CONSTRAINT `LecturaHumedad_id_sensor_fkey` FOREIGN KEY (`id_sensor`) REFERENCES `Sensor`(`id_sensor`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Riego` ADD CONSTRAINT `Riego_id_zona_fkey` FOREIGN KEY (`id_zona`) REFERENCES `ZonaInvernadero`(`id_zona`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Riego` ADD CONSTRAINT `Riego_id_valvula_fkey` FOREIGN KEY (`id_valvula`) REFERENCES `Valvula`(`id_valvula`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Riego` ADD CONSTRAINT `Riego_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `Usuario`(`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Alerta` ADD CONSTRAINT `Alerta_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `Usuario`(`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Alerta` ADD CONSTRAINT `Alerta_id_zona_fkey` FOREIGN KEY (`id_zona`) REFERENCES `ZonaInvernadero`(`id_zona`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Alerta` ADD CONSTRAINT `Alerta_id_sensor_fkey` FOREIGN KEY (`id_sensor`) REFERENCES `Sensor`(`id_sensor`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Alerta` ADD CONSTRAINT `Alerta_id_valvula_fkey` FOREIGN KEY (`id_valvula`) REFERENCES `Valvula`(`id_valvula`) ON DELETE SET NULL ON UPDATE CASCADE;
