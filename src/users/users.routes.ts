import { Router } from "express";
import * as usersController from "./users.controller";
import { middlewareAutorizarJwT } from "../auth/auth.middleware";
import multer from "multer";
const storage = multer.memoryStorage()
export const upload = multer({
    storage, limits:{
        fileSize: 2 * 1024 * 1024,
    },
});

const router = Router();

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Retorna a lista de todos os usuários
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuários retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         description: Não autorizado (token ausente ou inválido)
 */
router.get("/api/users", middlewareAutorizarJwT, usersController.getAll);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Retorna um usuário pelo ID
 *     tags: [Users]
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
 *         description: Usuário encontrado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Não autorizado (token ausente ou inválido)
 *       404:
 *         description: Usuário não encontrado
 */
router.get("/api/users/:id", middlewareAutorizarJwT, usersController.findByID);

/**
 * @swagger
 * /api/users/{id}/avatar:
 *   get:
 *     summary: Retorna a imagem de avatar de um usuário
 *     tags: [Users]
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
 *         description: Imagem do avatar retornada com sucesso
 *       401:
 *         description: Não autorizado (token ausente ou inválido)
 *       404:
 *         description: Usuário ou avatar não encontrado
 */
router.get("/api/users/:id/avatar", middlewareAutorizarJwT, usersController.getAvatar);

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Cria um novo usuário
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserInput'
 *     responses:
 *       201:
 *         description: Usuário criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: Erro de validação nos dados enviados
 *       409:
 *         description: E-mail ou username já cadastrado
 */
router.post("/api/users", usersController.create);

/**
 * @swagger
 * /api/users/{id}:
 *   patch:
 *     summary: Atualiza parcialmente um usuário pelo ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID do usuário
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               avatar:
 *                 type: string
 *                 format: binary
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Usuário atualizado com sucesso
 *       400:
 *         description: Erro nos dados fornecidos
 *       401:
 *         description: Não autorizado (token ausente ou inválido)
 *       404:
 *         description: Usuário não encontrado
 *       409:
 *         description: E-mail ou username já em uso
 */
router.patch("/api/users/:id", middlewareAutorizarJwT, upload.single("avatar"), usersController.AtualizarUser);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Remove um usuário pelo ID
 *     tags: [Users]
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
 *         description: Usuário removido com sucesso
 *       401:
 *         description: Não autorizado (token ausente ou inválido)
 *       404:
 *         description: Usuário não encontrado
 */
router.delete("/api/users/:id", middlewareAutorizarJwT, usersController.Delete);

export default router;