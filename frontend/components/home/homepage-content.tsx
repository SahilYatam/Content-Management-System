
"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { ArticleCard } from "@/components/articles/article-card";
import { SectionHeading } from "../section-heading";

import { useGetPublishedArticlesQuery } from "@/lib/api/articleAPI";
import { toCardArticle } from "@/lib/utils/article-adapter";

const categories = ["Design", "Culture", "Ideas", "Perspective"];

export function HomepageContent() {
    const {
        data,
        isLoading,
        isError,
    } = useGetPublishedArticlesQuery();

    const articles = (data?.data.articles ?? []).map(toCardArticle);
    const featuredArticle = articles[0];

    return (
        <>
            <section className="home-intro public-container">
                <div className="eyebrow accent-eyebrow">
                    AN INDEPENDENT PUBLICATION
                    <span className="intro-line" />
                    ISSUE NO. 01
                </div>

                <h1>
                    Ideas worth
                    <br />
                    <em>your time.</em>
                </h1>

                <p>
                    A considered space for stories that make you pause, think,
                    and see things differently.
                </p>
            </section>

            <section className="public-container home-feature">
                {isLoading ? (
                    <div className="feature-image animate-pulse" />
                ) : isError ? (
                    <p className="page-subtitle" role="alert">
                        Unable to load the featured story. Please try again.
                    </p>
                ) : featuredArticle ? (
                    <Link
                        href={`/articles/${featuredArticle.slug}`}
                        className="feature-link"
                    >
                        <div className="feature-image">
                            <Image
                                src={featuredArticle.image}
                                alt={featuredArticle.title}
                                width={1536}
                                height={1024}
                                priority
                            />
                        </div>

                        <div className="feature-caption">
                            <div>
                                <span className="eyebrow accent-eyebrow">
                                    FEATURED STORY
                                    <span className="caption-rule" />
                                    {featuredArticle.category}
                                </span>

                                <h2>{featuredArticle.title}</h2>

                                <p>{featuredArticle.description}</p>

                                <div className="article-meta">
                                    <span>By {featuredArticle.author}</span>
                                    <span className="meta-dot">·</span>
                                    <span>{featuredArticle.readTime}</span>
                                </div>
                            </div>

                            <span className="feature-arrow">
                                <ArrowUpRight size={22} />
                            </span>
                        </div>
                    </Link>
                ) : (
                    <p className="page-subtitle">
                        No published stories yet. Check back soon.
                    </p>
                )}
            </section>

            <section className="public-container home-latest">
                <SectionHeading title="The latest" href="/articles" />

                {isLoading ? (
                    <p className="page-subtitle">Loading stories...</p>
                ) : isError ? (
                    <p className="page-subtitle" role="alert">
                        Unable to load the latest stories.
                    </p>
                ) : articles.length > 1 ? (
                    <div className="article-grid">
                        {articles.slice(1, 4).map((article) => (
                            <ArticleCard
                                key={article.slug}
                                article={article}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="page-subtitle">
                        More stories are coming soon.
                    </p>
                )}
            </section>

            <section className="category-band">
                <div className="public-container category-content">
                    <div>
                        <span className="eyebrow accent-eyebrow">
                            FIND YOUR INTEREST
                        </span>

                        <h2>Follow your curiosity.</h2>
                    </div>

                    <div className="category-list">
                        {categories.map((category, index) => (
                            <Link
                                key={category}
                                href={`/articles?category=${encodeURIComponent(category)}`}
                            >
                                <span>
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                                {category}

                                <ArrowRight size={20} />
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
