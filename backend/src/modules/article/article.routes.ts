import { Router } from "express";
import { articleController } from "./article.controller.js";

const articleRouter = Router();

articleRouter.post("/", articleController.createArticle);

articleRouter.get("/", articleController.findPublishedArticles);
articleRouter.get("/author", articleController.findArticlesByAuthor);
articleRouter.get("/status", articleController.findArticleByStatus);
articleRouter.get("/slug", articleController.findArticleBySlug);
articleRouter.get("/:id", articleController.findArticleById);

articleRouter.patch("/:id", articleController.updateArticle);

articleRouter.delete("/:id", articleController.deleteArticleById);

export { articleRouter };
