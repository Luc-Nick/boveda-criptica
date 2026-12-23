-- Esquema MySQL para "La Bóveda de los 9 Sellos"
-- Compatible con XAMPP / MariaDB / MySQL 8+

CREATE DATABASE IF NOT EXISTS `boveda_criptica`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `boveda_criptica`;

CREATE TABLE IF NOT EXISTS `seals` (
  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  `date_label` VARCHAR(20) NOT NULL,
  `unlock_at` VARCHAR(35) NOT NULL COMMENT 'ISO 8601 con offset estricto -03:00 (Argentina)',
  `title` VARCHAR(150) NOT NULL,
  `riddle` TEXT NOT NULL,
  `answer` VARCHAR(255) NOT NULL COMMENT 'Respuesta normalizada (acepta alternativas separadas por |)',
  `explanation` TEXT NOT NULL COMMENT 'Desglose del acertijo críptico (oculta hasta resolver)',
  `is_solved` TINYINT(1) NOT NULL DEFAULT 0,
  `solved_at` DATETIME NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
