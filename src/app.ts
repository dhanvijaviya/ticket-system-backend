import express from "express";
import cors from "cors";
import { prisma } from "./config/db";
import swaggerUi from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", async (_, res) => {
  res.json({ message: "Ticket API Running" });
});

/**
 * @swagger
 * /health:
 *   get:
 *     tags:
 *       - System
 *     summary: Health check
 *     responses:
 *       200:
 *         description: API health status
 */
app.get("/health", async (_, res) => {
  res.json({ message: "Ticket API is up and running" });
});

import authRoutes from "./modules/auth/auth.routes";
import usersRoutes from "./modules/users/users.routes";
import ticketsRoutes from "./modules/tickets/tickets.routes";
import commentsRoutes from "./modules/comments/comments.routes";

const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Ticket API",
      version: "1.0.0",
      description: "Ticket management backend API",
    },
    servers: [{ url: "http://localhost:5000" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./src/modules/**/*.routes.ts", "./src/app.ts"],
});

/**
 * @swagger
 * /:
 *   get:
 *     tags:
 *       - System
 *     summary: API root status
 *     responses:
 *       200:
 *         description: API is running
 */

app.use("/auth", authRoutes);
app.use("/users", usersRoutes);
app.use("/tickets", ticketsRoutes);
app.use("/", commentsRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default app;
