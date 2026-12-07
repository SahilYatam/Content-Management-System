import { Router } from "express";
import { auditLogController } from "./auditLog.controller.js";

const auditLogRouter = Router();

auditLogRouter.get("/", auditLogController.findAuditLogs);
auditLogRouter.get("/:id", auditLogController.findAuditLogById);

export { auditLogRouter };
