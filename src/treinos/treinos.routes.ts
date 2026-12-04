import { Router } from "express";
import * as treinosController from "./treinos.controller";
import { middlewareAutorizarJwT } from "../auth/auth.middleware";

const router = Router();

/**
 * @swagger
 * /api/treinos/{id}:
 *   get:
 *     summary: Lista os treinos de um usuário pelo ID do usuário
 *     tags: [Treinos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID do usuário
 *     responses:
 *       200:
 *         description: Lista de treinos retornada com sucesso
 *       401:
 *         description: Não autorizado (token ausente ou inválido)
 */
router.get("/api/treinos/:id", middlewareAutorizarJwT, treinosController.GetAllTreinosbyID);

/**
 * @swagger
 * /api/treinos:
 *   post:
 *     summary: Cria um novo treino com exercícios e séries
 *     tags: [Treinos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - titulo
 *               - duracao_treino
 *               - usuarioId
 *               - exercicios
 *             properties:
 *               titulo:
 *                 type: string
 *               duracao_treino:
 *                 type: number
 *               usuarioId:
 *                 type: string
 *               exercicios:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     nome:
 *                       type: string
 *                     descanso:
 *                       type: number
 *                     series:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           repeticoes:
 *                             type: number
 *                           carga:
 *                             type: number
 *     responses:
 *       200:
 *         description: Treino criado com sucesso
 *       401:
 *         description: Não autorizado (token ausente ou inválido)
 */
router.post("/api/treinos", middlewareAutorizarJwT, treinosController.create);

export default router;