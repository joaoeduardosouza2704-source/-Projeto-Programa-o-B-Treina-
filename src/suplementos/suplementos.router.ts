import { Router } from "express";
import * as suplementosController from "./suplementos.controller";
import { middlewareAutorizarJwT } from "../auth/auth.middleware";

const router = Router();

/**
 * @swagger
 * /api/usuarios/{id}/suplementos:
 *   get:
 *     summary: Lista os suplementos cadastrados de um usuário
 *     tags: [Suplementos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do usuário
 *     responses:
 *       200:
 *         description: Lista de suplementos retornada com sucesso
 *       401:
 *         description: Não autorizado
 */
router.get("/api/usuarios/:id/suplementos", middlewareAutorizarJwT, suplementosController.listarPorUsuario);

/**
 * @swagger
 * /api/usuarios/suplementos:
 *   post:
 *     summary: Cadastra um suplemento para o usuário
 *     tags: [Suplementos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - dosagem
 *               - usuarioID
 *             properties:
 *               nome:
 *                 type: string
 *               dosagem:
 *                 type: string
 *               horario:
 *                 type: string
 *               usuarioID:
 *                 type: string
 *     responses:
 *       201:
 *         description: Suplemento cadastrado com sucesso
 *       401:
 *         description: Não autorizado (token ausente ou inválido)
 */
router.post("/api/usuarios/suplementos", middlewareAutorizarJwT, suplementosController.new_Suplemento);

/**
 * @swagger
 * /api/suplementos/{id}:
 *   patch:
 *     summary: Atualiza parcialmente um suplemento
 *     tags: [Suplementos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *               dosagem:
 *                 type: string
 *               horario:
 *                 type: string
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Suplemento atualizado com sucesso
 *       404:
 *         description: Suplemento não encontrado
 */
router.patch("/api/suplementos/:id", middlewareAutorizarJwT, suplementosController.atualizarSuplemento);

/**
 * @swagger
 * /api/suplementos/{id}:
 *   delete:
 *     summary: Remove um suplemento
 *     tags: [Suplementos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Suplemento removido com sucesso
 *       404:
 *         description: Suplemento não encontrado
 */
router.delete("/api/suplementos/:id", middlewareAutorizarJwT, suplementosController.deletarSuplemento);

export default router;