import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { categoryController } from "./category.controller.js";
import { authentication } from "../../middlewares/auth.middleware.js";
import {
    createCategorySchema,
    updateCategorySchema,
} from "./category.validation.js";

const categoryRouter = Router();

categoryRouter.post(
    "/",
    authentication,
    validate(createCategorySchema),
    categoryController.createCategory,
);

categoryRouter.patch(
    "/:id",
    authentication,
    validate(updateCategorySchema),
    categoryController.updateCategory,
);

categoryRouter.delete(
    "/:id",
    authentication,
    categoryController.deleteCategory,
);

categoryRouter.get("/", categoryController.getAllCategories);

categoryRouter.get("/:id", categoryController.getCategoryById);

categoryRouter.get("/slug/:slug", categoryController.getCategoryBySlug);

export { categoryRouter };
