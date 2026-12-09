-- Datos de prueba para la pantalla de Monitoreo.
-- Ejecutar en phpMyAdmin (pestaña SQL) sobre la base de datos del proyecto.
-- Crea 2 zonas, 2 cultivos de prueba, 3 sensores y 2 válvulas.
-- Después se pueden simular lecturas con:  npm run simular -- <ids de sensores>

INSERT INTO `Cultivo` (nombre_cultivo, humedad_min_req, humedad_max_req, info_cultivo)
VALUES ('Tomate (prueba)', 40, 70, 'Cultivo de prueba para monitoreo');
SET @cult_tomate = LAST_INSERT_ID();

INSERT INTO `Cultivo` (nombre_cultivo, humedad_min_req, humedad_max_req, info_cultivo)
VALUES ('Lechuga (prueba)', 55, 80, 'Cultivo de prueba para monitoreo');
SET @cult_lechuga = LAST_INSERT_ID();

INSERT INTO `ZonaInvernadero` (resumen_zona, prioridad_riego) VALUES ('Invernadero norte (prueba)', 3);
SET @zona1 = LAST_INSERT_ID();
INSERT INTO `ZonaInvernadero` (resumen_zona, prioridad_riego) VALUES ('Invernadero sur (prueba)', 1);
SET @zona2 = LAST_INSERT_ID();

INSERT INTO `ZonaCultivo` (id_zona, id_cultivo) VALUES (@zona1, @cult_tomate);
SET @zc1 = LAST_INSERT_ID();
INSERT INTO `ZonaCultivo` (id_zona, id_cultivo) VALUES (@zona2, @cult_lechuga);
SET @zc2 = LAST_INSERT_ID();

-- estado_sensor: 1 Operativo, 2 Falla, 3 Desconectado
INSERT INTO `Sensor` (id_zona_cultivo, estado_sensor) VALUES (@zc1, 1), (@zc1, 1), (@zc2, 1);

-- estado_valvula: 1 Abierta, 2 Cerrada, 3 Falla
INSERT INTO `Valvula` (id_zona_cultivo, lpm, estado_valvula) VALUES (@zc1, 12.5, 2), (@zc2, 8, 2);

-- Para ver los IDs de los sensores creados (úsalos en el simulador):
SELECT id_sensor, id_zona_cultivo FROM `Sensor` ORDER BY id_sensor DESC LIMIT 3;
