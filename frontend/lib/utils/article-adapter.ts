import type { CardArticle } from "@/lib/types/mock-content";
import type { PublicApiArticle } from "@/lib/api/articleAPI";

const FALLBACK_ARTICLE_IMAGE = "/img/editorial-architecture.jpg";

function formatArticleDate(date: string | null): string {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "";
    }

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(parsedDate);
}

function calculateReadTime(content: string): string {
    const wordCount = content.trim().split(/\s+/).filter(Boolean).length;

    const minutes = Math.max(1, Math.ceil(wordCount / 200));

    return `${minutes} min read`;
}

export function toCardArticle(article: PublicApiArticle): CardArticle {
    return {
        slug: article.slug,
        title: article.title,
        description: article.description,
        category: article.categoryId?.name ?? "Uncategorized",
        author:
            article.userId?.name ??
            article.userId?.username ??
            "Folio contributor",
        date: formatArticleDate(
            article.publishedAt ?? article.createdAt,
        ),
        readTime: calculateReadTime(article.content),
        image: article.coverImage?.trim() || FALLBACK_ARTICLE_IMAGE,
        status: "Published",
    };
}