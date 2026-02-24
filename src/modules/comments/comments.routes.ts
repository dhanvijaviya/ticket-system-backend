import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import {
  createCommentHandler,
  getCommentsHandler,
  updateCommentHandler,
  deleteCommentHandler,
} from "./comments.controller";

const router = Router();

/**
 * @swagger
 * /tickets/{id}/comments:
 *   post:
 *     tags:
 *       - Comments
 *     summary: Create comment for ticket
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Comment created
 *       401:
 *         description: Unauthorized
 */
router.post("/tickets/:id/comments", authenticate, createCommentHandler);

/**
 * @swagger
 * /tickets/{id}/comments:
 *   get:
 *     tags:
 *       - Comments
 *     summary: Get comments for a ticket
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Comments fetched
 *       401:
 *         description: Unauthorized
 */
router.get("/tickets/:id/comments", authenticate, getCommentsHandler);

/**
 * @swagger
 * /comments/{id}:
 *   patch:
 *     tags:
 *       - Comments
 *     summary: Update a comment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Comment updated
 *       401:
 *         description: Unauthorized
 */
router.patch("/comments/:id", authenticate, updateCommentHandler);

/**
 * @swagger
 * /comments/{id}:
 *   delete:
 *     tags:
 *       - Comments
 *     summary: Delete a comment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Comment deleted
 *       401:
 *         description: Unauthorized
 */
router.delete("/comments/:id", authenticate, deleteCommentHandler);

export default router;
