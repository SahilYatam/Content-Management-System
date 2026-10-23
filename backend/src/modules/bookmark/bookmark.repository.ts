
import { Types } from "mongoose";
import { Bookmark, BookmarkDocument, IBookmark } from "./bookmark.model.js";

export type BookmarkLean = IBookmark & {
    _id: Types.ObjectId;
};

export interface CreateBookmarkInput {
    userId: Types.ObjectId;
    articleId: Types.ObjectId;
}

const createBookmark = async (
    input: CreateBookmarkInput,
): Promise<BookmarkDocument> => {
    return Bookmark.create(input);
};

const findBookmarkById = async (
    id: Types.ObjectId | string,
    userId: Types.ObjectId | string,
): Promise<BookmarkLean | null> => {
    return Bookmark.findOne({ _id: id, userId })
        .lean<BookmarkLean>()
        .exec();
};

const findBookmarkByUserAndArticle = async (
    userId: Types.ObjectId | string,
    articleId: Types.ObjectId | string,
): Promise<BookmarkLean | null> => {
    return Bookmark.findOne({ userId, articleId })
        .lean<BookmarkLean>()
        .exec();
};

const findBookmarksByUserId = async (
    userId: Types.ObjectId | string,
): Promise<BookmarkLean[]> => {
    return Bookmark.find({ userId })
        .sort({ createdAt: -1 })
        .lean<BookmarkLean[]>()
        .exec();
};

const deleteBookmarkById = async (
    id: Types.ObjectId | string,
    userId: Types.ObjectId | string,
): Promise<BookmarkDocument | null> => {
    return Bookmark.findOneAndDelete({ _id: id, userId }).exec();
};

export const bookmarkRepo = {
    createBookmark,
    findBookmarkById,
    findBookmarkByUserAndArticle,
    findBookmarksByUserId,
    deleteBookmarkById,
};
