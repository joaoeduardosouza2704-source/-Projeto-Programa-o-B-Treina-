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

/**
 * @swagger
 * /api/treinos/{id}:
 *   patch:
 *     summary: Atualiza parcialmente um treino
 *     tags: [Treinos]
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
 *               titulo:
 *                 type: string
 *               duracao_treino:
 *                 type: number
 *               descricao:
 *                 type: string
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Treino atualizado com sucesso
 *       404:
 *         description: Treino não encontrado
 */
router.patch("/api/treinos/:id", middlewareAutorizarJwT, treinosController.updateTreino);

/**
 * @swagger
 * /api/treinos/{id}:
 *   delete:
 *     summary: Remove um treino e seus exercícios e séries
 *     tags: [Treinos]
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
 *         description: Treino removido com sucesso
 */
router.delete("/api/treinos/:id", middlewareAutorizarJwT, treinosController.deleteTreino);

/**
 * @swagger
 * /api/treinos/{treinoId}/exercicios:
 *   post:
 *     summary: Adiciona um exercício com séries a um treino existente
 *     tags: [Exercicios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: treinoId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Exercício adicionado com sucesso
 */
router.post("/api/treinos/:treinoId/exercicios", middlewareAutorizarJwT, treinosController.addExercicio);

/**
 * @swagger
 * /api/exercicios/{id}:
 *   patch:
 *     summary: Atualiza parcialmente um exercício
 *     tags: [Exercicios]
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
 *               descanso:
 *                 type: number
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Exercício atualizado com sucesso
 */
router.patch("/api/exercicios/:id", middlewareAutorizarJwT, treinosController.updateExercicio);

/**
 * @swagger
 * /api/exercicios/{id}:
 *   delete:
 *     summary: Remove um exercício e suas séries
 *     tags: [Exercicios]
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
 *         description: Exercício removido com sucesso
 */
router.delete("/api/exercicios/:id", middlewareAutorizarJwT, treinosController.deleteExercicio);

/**
 * @swagger
 * /api/exercicios/{exercicioId}/series:
 *   post:
 *     summary: Adiciona uma nova série a um exercício existente
 *     tags: [Series]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: exercicioId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Série adicionada com sucesso
 */
router.post("/api/exercicios/:exercicioId/series", middlewareAutorizarJwT, treinosController.addSerie);

/**
 * @swagger
 * /api/series/{id}:
 *   patch:
 *     summary: Atualiza parcialmente uma série
 *     tags: [Series]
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
 *               numero_serie:
 *                 type: number
 *               repeticoes:
 *                 type: number
 *               carga:
 *                 type: number
 *     responses:
 *       200:
 *         description: Série atualizada com sucesso
 */
router.patch("/api/series/:id", middlewareAutorizarJwT, treinosController.updateSerie);

/**
 * @swagger
 * /api/series/{id}:
 *   delete:
 *     summary: Remove uma série
 *     tags: [Series]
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
 *         description: Série removida com sucesso
 */
router.delete("/api/series/:id", middlewareAutorizarJwT, treinosController.deleteSerie);

export default router;