import { Router } from "express";
import { bookmarkController } from "./bookmark.controller.js";

import { authentication } from "../../middlewares/auth.middleware.js";

const bookmarkRouter = Router();

bookmarkRouter.use(authentication);

bookmarkRouter.post("/", bookmarkController.createBookmark);

// Get the authenticated user's bookmarks
bookmarkRouter.get("/", bookmarkController.findBookmarksByUserId);

bookmarkRouter.get("/:id", bookmarkController.findBookmarkById);
bookmarkRouter.delete("/:id", bookmarkController.deleteBookmarkById);

export { bookmarkRouter };
