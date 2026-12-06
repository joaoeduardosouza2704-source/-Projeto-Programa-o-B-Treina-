import { Router } from "express";
import * as avaliacoesController from "./avaliacoes.controller";
import { middlewareAutorizarJwT } from "../auth/auth.middleware";

const router = Router();

/**
 * @swagger
 * /api/usuarios/{id}/avaliacoes:
 *   get:
 *     summary: Lista as avaliações físicas de um usuário
 *     tags: [Avaliacoes]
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
 *         description: Lista de avaliações retornada com sucesso
 */
router.get("/api/usuarios/:id/avaliacoes", middlewareAutorizarJwT, avaliacoesController.listarPorUsuario);

/**
 * @swagger
 * /api/avaliacoes:
 *   post:
 *     summary: Cria uma nova avaliação física
 *     tags: [Avaliacoes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - peso_corporal
 *               - gordura_corporal
 *               - idade
 *               - peso_desejado
 *               - gordura_corporal_desejada
 *             properties:
 *               peso_corporal:
 *                 type: number
 *               gordura_corporal:
 *                 type: number
 *               idade:
 *                 type: integer
 *               peso_desejado:
 *                 type: number
 *               gordura_corporal_desejada:
 *                 type: number
 *               usuarioID:
 *                 type: string
 *     responses:
 *       201:
 *         description: Avaliação física criada com sucesso
 */
router.post("/api/avaliacoes", middlewareAutorizarJwT, avaliacoesController.create);

/**
 * @swagger
 * /api/avaliacoes/{id}:
 *   patch:
 *     summary: Atualiza parcialmente uma avaliação física
 *     tags: [Avaliacoes]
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
 *         description: Avaliação física atualizada com sucesso
 */
router.patch("/api/avaliacoes/:id", middlewareAutorizarJwT, avaliacoesController.update);

/**
 * @swagger
 * /api/avaliacoes/{id}:
 *   delete:
 *     summary: Remove uma avaliação física
 *     tags: [Avaliacoes]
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
 *         description: Avaliação física removida com sucesso
 */
router.delete("/api/avaliacoes/:id", middlewareAutorizarJwT, avaliacoesController.remove);

export default router;
