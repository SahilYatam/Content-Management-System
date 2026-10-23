
import { HydratedDocument, model, Schema, Types } from "mongoose";

export interface IBookmark {
    userId: Types.ObjectId;
    articleId: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export type BookmarkDocument = HydratedDocument<IBookmark>;

const bookmarkSchema = new Schema<IBookmark>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        articleId: {
            type: Schema.Types.ObjectId,
            ref: "Article",
            required: true,
        },
    },
    { timestamps: true },
);

// Prevent the same user from bookmarking an article more than once.
bookmarkSchema.index({ userId: 1, articleId: 1 }, { unique: true });

// Efficiently fetch a user's bookmarks in reverse chronological order.
bookmarkSchema.index({ userId: 1, createdAt: -1 });

export const Bookmark = model<IBookmark>("Bookmark", bookmarkSchema);
