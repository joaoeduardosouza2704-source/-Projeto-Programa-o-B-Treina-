import { Router } from "express";
import * as suplementosController from "./suplementos.controller";
import { middlewareAutorizarJwT } from "../auth/auth.middleware";

const router = Router();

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
 *       200:
 *         description: Suplemento cadastrado com sucesso
 *       401:
 *         description: Não autorizado (token ausente ou inválido)
 */
router.post("/api/usuarios/suplementos", middlewareAutorizarJwT, suplementosController.new_Suplemento);

export default router;