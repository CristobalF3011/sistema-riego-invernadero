/*
  Warnings:

  - You are about to drop the column `Activo` on the `usuario` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `usuario` DROP COLUMN `Activo`,
    ADD COLUMN `activo` BOOLEAN NOT NULL DEFAULT true;
