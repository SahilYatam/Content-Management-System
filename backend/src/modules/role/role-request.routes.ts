import { Router } from "express";

import { authentication } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.js";

import { roleRequestController } from "./role-request.controller.js";

import {
    createRoleRequestSchema,
    reviewRoleRequestSchema,
} from "./role-request.validation.js";

const roleRequestRouter = Router();

// All role-request endpoints require authentication.
roleRequestRouter.use(authentication);

// Submit a role request.
roleRequestRouter.post(
    "/",
    validate(createRoleRequestSchema),
    roleRequestController.createRequest,
);

// Get the authenticated user's request history.
roleRequestRouter.get("/me", roleRequestController.getMyRequests);

// Get the admin's pending review queue.
roleRequestRouter.get("/", roleRequestController.getPendingRequests);

// Approve or reject a role request.
roleRequestRouter.patch(
    "/:id/review",
    validate(reviewRoleRequestSchema),
    roleRequestController.reviewRequest,
);

export { roleRequestRouter };
