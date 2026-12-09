-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 09-12-2026 a las 20:59:37
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `agrolimari_riego`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `alerta`
--

CREATE TABLE `alerta` (
  `id_alerta` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_zona` int(11) DEFAULT NULL,
  `id_sensor` int(11) DEFAULT NULL,
  `id_valvula` int(11) DEFAULT NULL,
  `tipo_anomalia` varchar(191) NOT NULL,
  `mensaje` text NOT NULL,
  `fecha_hora` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `alerta`
--

INSERT INTO `alerta` (`id_alerta`, `id_usuario`, `id_zona`, `id_sensor`, `id_valvula`, `tipo_anomalia`, `mensaje`, `fecha_hora`) VALUES
(3, 2, 3, NULL, NULL, 'Sensor desconectado', 'El Sensor #30 perdió conexión con el servidor.', '2026-12-01 22:18:08.931'),
(4, 2, 3, NULL, NULL, 'Válvula desconectada', 'La Válvula #20 perdió conexión con el servidor.', '2026-12-01 22:20:02.901'),
(5, 2, 3, NULL, NULL, 'Falla de válvula / Sin flujo', 'La Válvula #20 reportó 0 LPM (posible ruptura o corte de agua).', '2026-12-01 22:22:33.027'),
(6, 2, 3, NULL, NULL, 'Válvula desconectada', 'La Válvula #20 perdió conexión con el servidor.', '2026-12-01 22:23:35.875'),
(13, 2, 2, 40, NULL, 'Sensor desconectado', 'El Sensor #40 perdió conexión con el servidor.', '2026-12-02 20:02:33.654'),
(14, 2, 2, NULL, 30, 'Válvula desconectada', 'La Válvula #30 perdió conexión con el servidor.', '2026-12-02 20:02:33.672'),
(15, 2, 2, NULL, 30, 'Válvula desconectada', 'La Válvula #30 perdió conexión con el servidor.', '2026-12-02 20:15:06.908'),
(16, 2, 2, 40, NULL, 'Sensor desconectado', 'El Sensor #40 perdió conexión con el servidor.', '2026-12-03 12:56:28.956'),
(17, 2, 2, NULL, 30, 'Válvula desconectada', 'La Válvula #30 perdió conexión con el servidor.', '2026-12-03 12:56:28.979');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cultivo`
--

CREATE TABLE `cultivo` (
  `id_cultivo` int(11) NOT NULL,
  `nombre_cultivo` varchar(50) NOT NULL,
  `humedad_min_req` double NOT NULL,
  `humedad_max_req` double NOT NULL,
  `info_cultivo` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `cultivo`
--

INSERT INTO `cultivo` (`id_cultivo`, `nombre_cultivo`, `humedad_min_req`, `humedad_max_req`, `info_cultivo`) VALUES
(13, 'acelga', 30, 100, 'la teresita toma su siesta en las acelgas'),
(18, 'Tomate limachino', 22, 50, 'tomates para uso personal'),
(19, 'berenjena', 19, 73, 'berenjenas para pruebas de nuevos dispositivos');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `lecturahumedad`
--

CREATE TABLE `lecturahumedad` (
  `id_lectura` int(11) NOT NULL,
  `id_sensor` int(11) NOT NULL,
  `porcentaje_humedad` double NOT NULL,
  `fecha_hora` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `lecturahumedad`
--

INSERT INTO `lecturahumedad` (`id_lectura`, `id_sensor`, `porcentaje_humedad`, `fecha_hora`) VALUES
(2043, 40, 58.6, '2026-12-02 16:02:50.951'),
(2044, 40, 58.8, '2026-12-02 16:02:53.958'),
(2045, 40, 58.5, '2026-12-02 16:02:56.937'),
(2046, 40, 58.5, '2026-12-02 16:02:59.929'),
(2047, 40, 58.7, '2026-12-02 16:03:02.958'),
(2048, 40, 58.7, '2026-12-02 16:03:05.944'),
(2049, 40, 58.6, '2026-12-02 16:03:08.951'),
(2050, 40, 58.4, '2026-12-02 16:03:11.962'),
(2051, 40, 57.9, '2026-12-02 16:03:14.982'),
(2052, 40, 57.6, '2026-12-02 16:03:17.992'),
(2053, 40, 57.2, '2026-12-02 16:03:21.008'),
(2054, 40, 56.9, '2026-12-02 16:03:24.018'),
(2055, 40, 56.8, '2026-12-02 16:03:27.020'),
(2056, 40, 57.1, '2026-12-02 16:03:30.027'),
(2057, 40, 57.2, '2026-12-02 16:03:33.036'),
(2058, 40, 57.4, '2026-12-02 16:03:36.045'),
(2059, 40, 57.5, '2026-12-02 16:03:39.072'),
(2060, 40, 57.1, '2026-12-02 16:03:42.040'),
(2061, 40, 57.2, '2026-12-02 16:03:45.064'),
(2062, 40, 57.2, '2026-12-02 16:03:48.060'),
(2063, 40, 57.3, '2026-12-02 16:03:51.093'),
(2064, 40, 57.2, '2026-12-02 16:03:54.103'),
(2065, 40, 57.2, '2026-12-02 16:03:57.089'),
(2066, 40, 20, '2026-12-02 16:04:00.127'),
(2067, 40, 19.7, '2026-12-02 16:04:03.128'),
(2068, 40, 19.6, '2026-12-02 16:04:06.152'),
(2069, 40, 19.1, '2026-12-02 16:04:09.147'),
(2070, 40, 19.1, '2026-12-02 16:04:12.153'),
(2071, 40, 19.3, '2026-12-02 16:04:15.181'),
(2072, 40, 19.1, '2026-12-02 16:04:18.191'),
(2073, 40, 19, '2026-12-02 16:04:21.199'),
(2074, 40, 19.1, '2026-12-02 16:04:24.206'),
(2075, 40, 18.6, '2026-12-02 16:04:27.182'),
(2076, 40, 18.5, '2026-12-02 16:04:30.215'),
(2077, 40, 18.1, '2026-12-02 16:04:33.215'),
(2078, 40, 18.2, '2026-12-02 16:04:36.223'),
(2079, 40, 18.3, '2026-12-02 16:04:39.212'),
(2080, 40, 18, '2026-12-02 16:04:42.232'),
(2081, 40, 18.1, '2026-12-02 16:04:45.234'),
(2082, 40, 17.7, '2026-12-02 16:04:48.254'),
(2083, 40, 17.3, '2026-12-02 16:04:51.235'),
(2084, 40, 17.5, '2026-12-02 16:04:54.239'),
(2085, 40, 17.2, '2026-12-02 16:04:57.268'),
(2086, 40, 16.7, '2026-12-02 16:05:00.270'),
(2087, 40, 16.9, '2026-12-02 16:05:03.274'),
(2088, 40, 16.7, '2026-12-02 16:05:06.294'),
(2089, 40, 16.9, '2026-12-02 16:05:09.311'),
(2090, 40, 16.8, '2026-12-02 16:05:12.302'),
(2091, 40, 16.5, '2026-12-02 16:05:15.323'),
(2092, 40, 16.4, '2026-12-02 16:05:18.309'),
(2093, 40, 16.1, '2026-12-02 16:05:21.320'),
(2094, 40, 16.4, '2026-12-02 16:05:24.316'),
(2095, 40, 16.2, '2026-12-02 16:05:27.307'),
(2096, 40, 16.5, '2026-12-02 16:05:30.319'),
(2097, 40, 16.1, '2026-12-02 16:05:33.342'),
(2098, 40, 15.6, '2026-12-02 16:05:36.346'),
(2099, 40, 15.8, '2026-12-02 16:05:39.358'),
(2100, 40, 15.6, '2026-12-02 16:05:42.354'),
(2101, 40, 15.9, '2026-12-02 16:05:45.551'),
(2102, 40, 16, '2026-12-02 16:05:48.371'),
(2103, 40, 15.6, '2026-12-02 16:05:51.383'),
(2104, 40, 15.7, '2026-12-02 16:05:54.404'),
(2105, 40, 16, '2026-12-02 16:05:57.436'),
(2106, 40, 15.5, '2026-12-02 16:06:00.422'),
(2107, 40, 15.5, '2026-12-02 16:06:03.412'),
(2108, 40, 15.5, '2026-12-02 16:06:06.420'),
(2109, 40, 15.3, '2026-12-02 16:06:09.427'),
(2110, 40, 15.2, '2026-12-02 16:06:12.427'),
(2111, 40, 15.5, '2026-12-02 16:06:15.437'),
(2112, 40, 15.4, '2026-12-02 16:06:18.453'),
(2113, 40, 14.9, '2026-12-02 16:06:21.445'),
(2114, 40, 14.7, '2026-12-02 16:06:24.560'),
(2115, 40, 15, '2026-12-02 16:06:27.465'),
(2116, 40, 14.9, '2026-12-02 16:06:30.491'),
(2117, 40, 14.6, '2026-12-02 16:06:33.489'),
(2118, 40, 14.4, '2026-12-02 16:06:36.502'),
(2119, 40, 14.3, '2026-12-02 16:06:39.507'),
(2120, 40, 13.8, '2026-12-02 16:06:42.512'),
(2121, 40, 13.7, '2026-12-02 16:06:45.535'),
(2122, 40, 13.7, '2026-12-02 16:06:48.525'),
(2123, 40, 13.4, '2026-12-02 16:06:51.626'),
(2124, 40, 13.3, '2026-12-02 16:06:55.226'),
(2125, 40, 13.2, '2026-12-02 16:06:57.639'),
(2126, 40, 13.3, '2026-12-02 16:07:00.648'),
(2127, 40, 13.4, '2026-12-02 16:07:03.759'),
(2128, 40, 13.3, '2026-12-02 16:07:06.660'),
(2129, 40, 13.1, '2026-12-02 16:07:09.674'),
(2130, 40, 13.2, '2026-12-02 16:07:12.692'),
(2131, 40, 12.8, '2026-12-02 16:07:15.674'),
(2132, 40, 12.9, '2026-12-02 16:07:18.701'),
(2133, 40, 12.4, '2026-12-02 16:07:21.714'),
(2134, 40, 12.4, '2026-12-02 16:07:24.706'),
(2135, 40, 12.6, '2026-12-02 16:07:27.717'),
(2136, 40, 12.2, '2026-12-02 16:07:30.715'),
(2137, 40, 12.3, '2026-12-02 16:07:33.747'),
(2138, 40, 12.1, '2026-12-02 16:07:36.738'),
(2139, 40, 12.2, '2026-12-02 16:07:39.767'),
(2140, 40, 12, '2026-12-02 16:07:42.752'),
(2141, 40, 11.5, '2026-12-02 16:07:45.776'),
(2142, 40, 11.7, '2026-12-02 16:07:48.779'),
(2143, 40, 11.7, '2026-12-02 16:07:51.762'),
(2144, 40, 11.7, '2026-12-02 16:07:54.778'),
(2145, 40, 11.6, '2026-12-02 16:07:57.783'),
(2146, 40, 11.9, '2026-12-02 16:08:00.820'),
(2147, 40, 11.4, '2026-12-02 16:08:03.814'),
(2148, 40, 11.4, '2026-12-02 16:08:06.798'),
(2149, 40, 11.4, '2026-12-02 16:08:09.803'),
(2150, 40, 11.4, '2026-12-02 16:08:12.812'),
(2151, 40, 11.4, '2026-12-02 16:08:15.820'),
(2152, 40, 11, '2026-12-02 16:08:18.941'),
(2153, 40, 10.8, '2026-12-02 16:08:21.860'),
(2154, 40, 10.9, '2026-12-02 16:08:24.858'),
(2155, 40, 10.7, '2026-12-02 16:29:49.972'),
(2156, 40, 10.4, '2026-12-02 16:29:52.955'),
(2157, 40, 10, '2026-12-02 16:29:55.987'),
(2158, 40, 9.5, '2026-12-02 16:29:58.979'),
(2159, 40, 9.1, '2026-12-02 16:30:01.991'),
(2160, 40, 8.9, '2026-12-02 16:30:04.994'),
(2161, 40, 9.1, '2026-12-02 16:30:07.999'),
(2162, 40, 9.3, '2026-12-02 16:30:11.013'),
(2163, 40, 8.9, '2026-12-02 16:30:14.007'),
(2164, 40, 8.8, '2026-12-02 16:30:17.012'),
(2165, 40, 9, '2026-12-02 16:30:20.013'),
(2166, 40, 9.3, '2026-12-02 16:30:23.018'),
(2167, 40, 8.9, '2026-12-02 16:30:26.026'),
(2168, 40, 9, '2026-12-02 16:30:29.028'),
(2169, 40, 9, '2026-12-02 16:51:35.427'),
(2170, 40, 8.7, '2026-12-02 16:51:38.378'),
(2171, 40, 8.4, '2026-12-02 16:51:41.363'),
(2172, 40, 8.2, '2026-12-02 16:51:44.390'),
(2173, 40, 8, '2026-12-02 16:51:47.387'),
(2174, 40, 7.6, '2026-12-02 16:51:50.393'),
(2175, 40, 7.2, '2026-12-02 16:51:53.407'),
(2176, 40, 6.8, '2026-12-02 16:51:56.417'),
(2177, 40, 6.8, '2026-12-02 16:51:59.407'),
(2178, 40, 6.8, '2026-12-02 16:52:02.398'),
(2179, 40, 6.6, '2026-12-02 16:52:05.423'),
(2180, 40, 6.8, '2026-12-02 16:52:08.427'),
(2181, 40, 6.4, '2026-12-02 16:52:11.428'),
(2182, 40, 6.4, '2026-12-02 16:52:14.432'),
(2183, 40, 6.5, '2026-12-02 16:52:17.441'),
(2184, 40, 53.3, '2026-12-02 18:44:53.566'),
(2185, 40, 53, '2026-12-02 18:44:56.572'),
(2186, 40, 52.6, '2026-12-02 18:45:11.619'),
(2187, 40, 52.2, '2026-12-02 18:45:15.195'),
(2188, 40, 52.3, '2026-12-02 18:45:17.632'),
(2189, 40, 52.2, '2026-12-02 18:54:28.010'),
(2190, 40, 51.9, '2026-12-02 18:54:31.014'),
(2191, 40, 51.6, '2026-12-02 19:03:47.552'),
(2192, 40, 51.3, '2026-12-02 19:03:50.552'),
(2193, 40, 51.1, '2026-12-02 19:03:53.559'),
(2194, 40, 50.8, '2026-12-02 19:03:56.552'),
(2195, 40, 50.4, '2026-12-02 19:03:59.562'),
(2196, 40, 50.2, '2026-12-02 19:04:26.659'),
(2197, 40, 50.1, '2026-12-02 19:04:29.668'),
(2198, 40, 49.9, '2026-12-02 19:04:32.671'),
(2199, 40, 49.6, '2026-12-02 19:04:35.669'),
(2200, 40, 49.1, '2026-12-02 19:04:38.660'),
(2201, 40, 48.6, '2026-12-02 19:04:41.686'),
(2202, 40, 48.2, '2026-12-02 19:04:44.707'),
(2203, 40, 48.2, '2026-12-02 19:05:14.729'),
(2204, 40, 47.8, '2026-12-02 19:05:17.760'),
(2205, 40, 47.4, '2026-12-02 19:05:20.778'),
(2206, 40, 47.4, '2026-12-02 19:05:23.768'),
(2207, 40, 47.5, '2026-12-02 19:05:26.797'),
(2208, 40, 47.2, '2026-12-02 19:05:29.776'),
(2209, 40, 47.1, '2026-12-02 19:05:32.807'),
(2210, 40, 46.9, '2026-12-02 19:05:35.811'),
(2211, 40, 46.9, '2026-12-02 19:05:38.789'),
(2212, 40, 46.7, '2026-12-02 19:05:41.815'),
(2213, 40, 46.9, '2026-12-02 19:05:44.800'),
(2214, 40, 47, '2026-12-02 19:05:47.829'),
(2215, 40, 46.5, '2026-12-02 19:05:50.808'),
(2216, 40, 46.4, '2026-12-02 19:05:53.825'),
(2217, 40, 46.1, '2026-12-02 19:05:56.852'),
(2218, 40, 45.8, '2026-12-02 19:05:59.849'),
(2219, 40, 45.5, '2026-12-02 19:06:02.853'),
(2220, 40, 45.7, '2026-12-02 19:06:05.921'),
(2221, 40, 45.7, '2026-12-02 19:06:08.847'),
(2222, 40, 45.3, '2026-12-02 19:06:11.873'),
(2223, 40, 45.1, '2026-12-02 19:06:14.908'),
(2224, 40, 45, '2026-12-02 19:06:17.885'),
(2225, 40, 44.8, '2026-12-02 19:06:20.943'),
(2226, 40, 44.3, '2026-12-02 19:06:23.891'),
(2227, 40, 44.3, '2026-12-02 19:06:26.903'),
(2228, 40, 43.9, '2026-12-02 19:06:29.940'),
(2229, 40, 44.1, '2026-12-02 19:06:32.929'),
(2230, 40, 44.1, '2026-12-02 19:06:35.926'),
(2231, 40, 43.8, '2026-12-02 19:06:38.933'),
(2232, 40, 44, '2026-12-02 19:06:41.954'),
(2233, 40, 43.5, '2026-12-02 19:06:44.960'),
(2234, 40, 43.4, '2026-12-02 19:06:47.972'),
(2235, 40, 43.7, '2026-12-02 19:06:50.966'),
(2236, 40, 43.9, '2026-12-02 19:06:53.992'),
(2237, 40, 44.1, '2026-12-02 19:06:56.992'),
(2238, 40, 44.2, '2026-12-02 19:07:00.019'),
(2239, 40, 44.5, '2026-12-02 19:07:02.986'),
(2240, 40, 44.2, '2026-12-02 19:07:05.996'),
(2241, 40, 44.1, '2026-12-02 19:07:09.026'),
(2242, 40, 44.3, '2026-12-02 19:07:12.031'),
(2243, 40, 44.5, '2026-12-02 19:07:15.050'),
(2244, 40, 44.2, '2026-12-02 19:07:18.064'),
(2245, 40, 44.3, '2026-12-02 19:07:21.045'),
(2246, 40, 44.5, '2026-12-02 19:07:24.065'),
(2247, 40, 44.4, '2026-12-02 19:07:27.054'),
(2248, 40, 44.5, '2026-12-02 19:07:30.081'),
(2249, 40, 44.2, '2026-12-02 19:07:33.080'),
(2250, 40, 44.4, '2026-12-02 19:07:36.090'),
(2251, 40, 44, '2026-12-02 19:07:39.095'),
(2252, 40, 44.2, '2026-12-02 19:07:42.093'),
(2253, 40, 44.2, '2026-12-02 19:07:45.086'),
(2254, 40, 44.3, '2026-12-02 19:07:48.099'),
(2255, 40, 44.1, '2026-12-02 19:07:51.103'),
(2256, 40, 43.9, '2026-12-02 19:07:54.111'),
(2257, 40, 44, '2026-12-02 19:07:57.115'),
(2258, 40, 43.6, '2026-12-02 19:08:00.145'),
(2259, 40, 43.8, '2026-12-02 19:08:03.144'),
(2260, 40, 43.8, '2026-12-02 19:08:06.148'),
(2261, 40, 43.6, '2026-12-02 19:08:09.174'),
(2262, 40, 43.5, '2026-12-02 19:08:12.177'),
(2263, 40, 43.7, '2026-12-02 19:08:15.182'),
(2264, 40, 43.5, '2026-12-02 19:08:18.199'),
(2265, 40, 43.7, '2026-12-02 19:08:21.206'),
(2266, 40, 43.3, '2026-12-02 19:08:24.223'),
(2267, 40, 43.5, '2026-12-02 19:08:27.230'),
(2268, 40, 43.3, '2026-12-02 19:08:30.239'),
(2269, 40, 42.9, '2026-12-02 19:08:33.255'),
(2270, 40, 43, '2026-12-02 19:08:36.279'),
(2271, 40, 42.9, '2026-12-02 19:08:39.261'),
(2272, 40, 42.5, '2026-12-02 19:08:42.286'),
(2273, 40, 42.5, '2026-12-02 19:08:45.275'),
(2274, 40, 42.3, '2026-12-02 19:08:48.307'),
(2275, 40, 42.2, '2026-12-02 19:08:51.317'),
(2276, 40, 41.9, '2026-12-02 19:08:54.310'),
(2277, 40, 41.5, '2026-12-02 19:08:57.329'),
(2278, 40, 41.6, '2026-12-02 19:09:00.338'),
(2279, 40, 41.5, '2026-12-02 19:09:03.341'),
(2280, 40, 41.2, '2026-12-02 19:09:06.348'),
(2281, 40, 40.9, '2026-12-02 19:09:09.327'),
(2282, 40, 40.4, '2026-12-02 19:09:12.352'),
(2283, 40, 40.3, '2026-12-02 19:09:16.130'),
(2284, 40, 40, '2026-12-02 19:09:18.379'),
(2285, 40, 40.1, '2026-12-02 19:09:21.421'),
(2286, 40, 40.1, '2026-12-02 19:09:24.381'),
(2287, 40, 40, '2026-12-02 19:09:27.425'),
(2288, 40, 40, '2026-12-02 19:09:33.429'),
(2289, 40, 40, '2026-12-02 19:09:36.437'),
(2290, 40, 40, '2026-12-02 19:09:39.444'),
(2291, 40, 40.1, '2026-12-02 19:09:42.467'),
(2292, 40, 39.7, '2026-12-02 19:09:45.443'),
(2293, 40, 39.5, '2026-12-02 19:09:48.464'),
(2294, 40, 39.1, '2026-12-02 19:09:51.477'),
(2295, 40, 39.1, '2026-12-02 19:09:54.465'),
(2296, 40, 38.8, '2026-12-02 19:09:57.491'),
(2297, 40, 38.5, '2026-12-02 19:10:00.499'),
(2298, 40, 38.3, '2026-12-02 19:10:03.502');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `riego`
--

CREATE TABLE `riego` (
  `id_riego` int(11) NOT NULL,
  `id_zona` int(11) DEFAULT NULL,
  `id_valvula` int(11) DEFAULT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `volumen_agua` double DEFAULT NULL,
  `tipo_activacion` int(11) NOT NULL DEFAULT 1,
  `fecha_hora_inicio` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `fecha_hora_termino` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `riego`
--

INSERT INTO `riego` (`id_riego`, `id_zona`, `id_valvula`, `id_usuario`, `volumen_agua`, `tipo_activacion`, `fecha_hora_inicio`, `fecha_hora_termino`) VALUES
(7, 2, NULL, 5, 14.1, 1, '2026-12-02 16:28:35.644', '2026-12-02 16:29:45.001'),
(9, 2, 30, 5, 1.79, 1, '2026-12-02 16:48:14.147', '2026-12-02 16:48:25.238'),
(10, 2, 30, 5, 6.87, 1, '2026-12-02 16:51:34.941', '2026-12-02 16:52:18.318'),
(11, 2, 30, 5, 0.46, 1, '2026-12-02 18:45:09.756', '2026-12-02 18:45:11.634'),
(12, 2, 30, 5, 0.28, 1, '2026-12-02 18:54:26.810', '2026-12-02 18:54:28.026');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sensor`
--

CREATE TABLE `sensor` (
  `id_sensor` int(11) NOT NULL,
  `id_zona_cultivo` int(11) NOT NULL,
  `estado_sensor` tinyint(4) NOT NULL,
  `nivel_humedad` double NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `sensor`
--

INSERT INTO `sensor` (`id_sensor`, `id_zona_cultivo`, `estado_sensor`, `nivel_humedad`) VALUES
(40, 3, 2, 38.3);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuario`
--

CREATE TABLE `usuario` (
  `id_usuario` int(11) NOT NULL,
  `nombre_completo` varchar(100) NOT NULL,
  `rol` tinyint(4) NOT NULL,
  `correo` varchar(100) NOT NULL,
  `contrasena` varchar(255) NOT NULL,
  `telefono` varchar(15) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuario`
--

INSERT INTO `usuario` (`id_usuario`, `nombre_completo`, `rol`, `correo`, `contrasena`, `telefono`, `activo`) VALUES
(2, 'Andres Ureta', 1, 'uretaandres52@gmail.com', '$2a$12$uQSZ0hJGhZjqeD3/bE9TlOPN5Xg62l6dzhOzziTwpfYse4uS1GD/W', '981387649', 1),
(3, 'Eland', 2, 'Eland@gmail.com', '$2a$12$BEGHYtbCWcVwthON6fDYLOew5Pp1nZ7q1t4Sdo2XOcoB9DT4pWJXC', '981387650', 1),
(4, 'cris', 2, 'cris@usm.cl', '$2a$12$JKKAhYfuPWoc9QfPu222M.CY65Sy2niqdYbZ1Up7hPgiU0b/QLnQG', '984292068', 1),
(5, 'crisadmin', 1, 'crisad@usm.cl', '$2a$12$vDJI/sqYnDWsKfanDJA86uLwz7HTWPt2CBeTwqSowTKyG/OlR8452', '984292067', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `valvula`
--

CREATE TABLE `valvula` (
  `id_valvula` int(11) NOT NULL,
  `id_zona_cultivo` int(11) NOT NULL,
  `lpm` double NOT NULL,
  `estado_valvula` tinyint(4) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `valvula`
--

INSERT INTO `valvula` (`id_valvula`, `id_zona_cultivo`, `lpm`, `estado_valvula`) VALUES
(30, 4, 0, 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `zonacultivo`
--

CREATE TABLE `zonacultivo` (
  `id_zona_cultivo` int(11) NOT NULL,
  `id_zona` int(11) NOT NULL,
  `id_cultivo` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `zonacultivo`
--

INSERT INTO `zonacultivo` (`id_zona_cultivo`, `id_zona`, `id_cultivo`) VALUES
(1, 1, 13),
(2, 1, 18),
(3, 2, 18),
(4, 3, 19);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `zonainvernadero`
--

CREATE TABLE `zonainvernadero` (
  `id_zona` int(11) NOT NULL,
  `resumen_zona` text DEFAULT NULL,
  `prioridad_riego` tinyint(4) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `zonainvernadero`
--

INSERT INTO `zonainvernadero` (`id_zona`, `resumen_zona`, `prioridad_riego`) VALUES
(1, 'invernadero 1', 3),
(2, 'Nave grande al fondo de la parcela', 3),
(3, 'Invernadero para vegetales fibrosos', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `_prisma_migrations`
--

CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) NOT NULL,
  `logs` text DEFAULT NULL,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `applied_steps_count` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `_prisma_migrations`
--

INSERT INTO `_prisma_migrations` (`id`, `checksum`, `finished_at`, `migration_name`, `logs`, `rolled_back_at`, `started_at`, `applied_steps_count`) VALUES
('02f4589f-7f54-4453-8c6e-c75090d42783', '4457204337a4fd31fcaea1111829f11dfdd9611c6751135e16efc167ca474e1d', '2026-09-26 17:47:07.249', '20260926174706_init', NULL, NULL, '2026-09-26 17:47:06.645', 1),
('2bef78aa-cbdc-4aa2-8746-c330b8e48120', '66dad82cf0ddecb6dd7b5e0b76004c41af872b77a6edd2d714f1f38d8441dacf', '2026-09-27 17:14:29.002', '20260927171428_agregar_estado_activo', NULL, NULL, '2026-09-27 17:14:28.989', 1),
('589d8fd0-e408-4edb-8d30-6106e2a97669', 'f57f3087db5ec2123177de0a6040a93b506f092323dacb5bc6940605de2a9353', '2026-09-27 17:18:09.479', '20260927171809_renombrar_campo_activo', NULL, NULL, '2026-09-27 17:18:09.461', 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `alerta`
--
ALTER TABLE `alerta`
  ADD PRIMARY KEY (`id_alerta`),
  ADD KEY `Alerta_id_zona_fkey` (`id_zona`),
  ADD KEY `Alerta_id_sensor_fkey` (`id_sensor`),
  ADD KEY `Alerta_id_valvula_fkey` (`id_valvula`),
  ADD KEY `Alerta_id_usuario_fkey` (`id_usuario`);

--
-- Indices de la tabla `cultivo`
--
ALTER TABLE `cultivo`
  ADD PRIMARY KEY (`id_cultivo`);

--
-- Indices de la tabla `lecturahumedad`
--
ALTER TABLE `lecturahumedad`
  ADD PRIMARY KEY (`id_lectura`),
  ADD KEY `LecturaHumedad_id_sensor_fkey` (`id_sensor`);

--
-- Indices de la tabla `riego`
--
ALTER TABLE `riego`
  ADD PRIMARY KEY (`id_riego`),
  ADD KEY `Riego_id_usuario_fkey` (`id_usuario`),
  ADD KEY `Riego_id_valvula_fkey` (`id_valvula`),
  ADD KEY `Riego_id_zona_fkey` (`id_zona`);

--
-- Indices de la tabla `sensor`
--
ALTER TABLE `sensor`
  ADD PRIMARY KEY (`id_sensor`),
  ADD KEY `Sensor_id_zona_cultivo_fkey` (`id_zona_cultivo`);

--
-- Indices de la tabla `usuario`
--
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `Usuario_correo_key` (`correo`);

--
-- Indices de la tabla `valvula`
--
ALTER TABLE `valvula`
  ADD PRIMARY KEY (`id_valvula`),
  ADD KEY `Valvula_id_zona_cultivo_fkey` (`id_zona_cultivo`);

--
-- Indices de la tabla `zonacultivo`
--
ALTER TABLE `zonacultivo`
  ADD PRIMARY KEY (`id_zona_cultivo`),
  ADD KEY `ZonaCultivo_id_zona_fkey` (`id_zona`),
  ADD KEY `ZonaCultivo_id_cultivo_fkey` (`id_cultivo`);

--
-- Indices de la tabla `zonainvernadero`
--
ALTER TABLE `zonainvernadero`
  ADD PRIMARY KEY (`id_zona`);

--
-- Indices de la tabla `_prisma_migrations`
--
ALTER TABLE `_prisma_migrations`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `alerta`
--
ALTER TABLE `alerta`
  MODIFY `id_alerta` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT de la tabla `cultivo`
--
ALTER TABLE `cultivo`
  MODIFY `id_cultivo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `lecturahumedad`
--
ALTER TABLE `lecturahumedad`
  MODIFY `id_lectura` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2299;

--
-- AUTO_INCREMENT de la tabla `riego`
--
ALTER TABLE `riego`
  MODIFY `id_riego` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de la tabla `usuario`
--
ALTER TABLE `usuario`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `zonacultivo`
--
ALTER TABLE `zonacultivo`
  MODIFY `id_zona_cultivo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `zonainvernadero`
--
ALTER TABLE `zonainvernadero`
  MODIFY `id_zona` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `alerta`
--
ALTER TABLE `alerta`
  ADD CONSTRAINT `Alerta_id_sensor_fkey` FOREIGN KEY (`id_sensor`) REFERENCES `sensor` (`id_sensor`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Alerta_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Alerta_id_valvula_fkey` FOREIGN KEY (`id_valvula`) REFERENCES `valvula` (`id_valvula`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Alerta_id_zona_fkey` FOREIGN KEY (`id_zona`) REFERENCES `zonainvernadero` (`id_zona`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `lecturahumedad`
--
ALTER TABLE `lecturahumedad`
  ADD CONSTRAINT `LecturaHumedad_id_sensor_fkey` FOREIGN KEY (`id_sensor`) REFERENCES `sensor` (`id_sensor`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `riego`
--
ALTER TABLE `riego`
  ADD CONSTRAINT `Riego_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Riego_id_valvula_fkey` FOREIGN KEY (`id_valvula`) REFERENCES `valvula` (`id_valvula`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Riego_id_zona_fkey` FOREIGN KEY (`id_zona`) REFERENCES `zonainvernadero` (`id_zona`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `sensor`
--
ALTER TABLE `sensor`
  ADD CONSTRAINT `Sensor_id_zona_cultivo_fkey` FOREIGN KEY (`id_zona_cultivo`) REFERENCES `zonacultivo` (`id_zona_cultivo`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `valvula`
--
ALTER TABLE `valvula`
  ADD CONSTRAINT `Valvula_id_zona_cultivo_fkey` FOREIGN KEY (`id_zona_cultivo`) REFERENCES `zonacultivo` (`id_zona_cultivo`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `zonacultivo`
--
ALTER TABLE `zonacultivo`
  ADD CONSTRAINT `ZonaCultivo_id_cultivo_fkey` FOREIGN KEY (`id_cultivo`) REFERENCES `cultivo` (`id_cultivo`) ON UPDATE CASCADE,
  ADD CONSTRAINT `ZonaCultivo_id_zona_fkey` FOREIGN KEY (`id_zona`) REFERENCES `zonainvernadero` (`id_zona`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
