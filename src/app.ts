import "dotenv/config";
import path from "path";
import { loadConfig } from "./config";
import {AppError} from "./errors/AppError";
import express, { type Request, type Response, type NextFunction } from "express";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./docs/swagger";

import usersRoutes from "./users/users.routes";
import treinosRoutes from "./treinos/treinos.routes";
import suplementoRoutes from "./suplementos/suplementos.router";
import avaliacoesRoutes from "./avaliacoes/avaliacoes.routes";
import authRoutes from "./auth/auth.routes";
import { errorHandler } from "./errors/errorHandler";

const config = loadConfig();
const app = express();
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[REQUISIÇÃO CHEGOU] Método: ${req.method} | URL: ${req.url}`);
  next();
});
app.use(express.json())
app.use(express.static(path.join(process.cwd(), "web"))); 
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/api/health", (_req: Request, res: Response) => {
  return res.status(200).json({
    ok: true,
    service: "treina-mais-api",
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (req: Request, res: Response) => {
  res.redirect("/login.html");
});

app.use(usersRoutes);
app.use(treinosRoutes);
app.use(suplementoRoutes);
app.use(avaliacoesRoutes);
app.use(authRoutes);
app.use((req:Request, res:Response , next:NextFunction) => {
    const err: AppError = new AppError("A rota solicitada não existe.", 404, "ROUTE_NOT_FOUND");
    next(err);
});
app.use(errorHandler);


app.listen(config.port, "0.0.0.0", () => {
  console.log(`Servidor rodando em http://localhost:${config.port}`);
  console.log(`Acesso pela rede local: http://<IP-DO-PC>:${config.port}`);
});
