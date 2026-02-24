import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/rbac.middleware";
import {
  createTicketHandler,
  getTicketsHandler,
  assignTicketHandler,
  updateStatusHandler,
  deleteTicketHandler,
} from "./tickets.controller";

const router = Router();

/**
 * @swagger
 * /tickets:
 *   post:
 *     tags:
 *       - Tickets
 *     summary: Create a ticket
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Ticket created
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.post(
  "/",
  authenticate,
  authorize("USER", "MANAGER"),
  createTicketHandler,
);

/**
 * @swagger
 * /tickets:
 *   get:
 *     tags:
 *       - Tickets
 *     summary: Get tickets
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tickets fetched
 *       401:
 *         description: Unauthorized
 */
router.get("/", authenticate, getTicketsHandler);

/**
 * @swagger
 * /tickets/{id}/assign:
 *   patch:
 *     tags:
 *       - Tickets
 *     summary: Assign ticket to support user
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
 *         description: Ticket assigned
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.patch(
  "/:id/assign",
  authenticate,
  authorize("MANAGER", "SUPPORT"),
  assignTicketHandler,
);

/**
 * @swagger
 * /tickets/{id}/status:
 *   patch:
 *     tags:
 *       - Tickets
 *     summary: Update ticket status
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
 *         description: Ticket status updated
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.patch(
  "/:id/status",
  authenticate,
  authorize("MANAGER", "SUPPORT"),
  updateStatusHandler,
);

/**
 * @swagger
 * /tickets/{id}:
 *   delete:
 *     tags:
 *       - Tickets
 *     summary: Delete a ticket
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
 *         description: Ticket deleted
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.delete("/:id", authenticate, authorize("MANAGER"), deleteTicketHandler);

export default router;
