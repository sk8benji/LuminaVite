import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BLOG_POSTS, getBlogPost, getBlogSlugs } from "@/lib/blog-posts";
import { ArticleLayout } from "@/components/blog/ArticleLayout";

export function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Blog | Click & Love" };
  return {
    title: `${post.title} | Click & Love`,
    description: post.description,
    metadataBase: new URL("https://clickandlove.app"),
    alternates: {
      canonical: `https://clickandlove.app/blog/${post.slug}`,
    },
    openGraph: {
      title: `${post.title} | Click & Love`,
      description: post.description,
      url: `https://clickandlove.app/blog/${post.slug}`,
      siteName: "Click & Love",
      locale: post.lang === "es" ? "es_ES" : "en_US",
      type: "article",
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const canonical = `https://clickandlove.app/blog/${post.slug}`;
  const es = post.lang === "es";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.datePublished,
    ...(post.dateModified ? { dateModified: post.dateModified } : {}),
    inLanguage: es ? "es" : "en",
    author: {
      "@type": "Person",
      "@id": "https://clickandlove.app/author/elena-samaniego#person",
      name: "Elena Samaniego",
      url: "https://clickandlove.app/author/elena-samaniego",
    },
    publisher: {
      "@type": "Organization",
      "@id": "https://clickandlove.app/#organization",
      name: "Digital Invitations Click and Love",
      alternateName: "Click & Love",
      url: "https://clickandlove.app/",
      telephone: "+1-818-918-2519",
      logo: {
        "@type": "ImageObject",
        url: "https://clickandlove.app/logo.png",
      },
      sameAs: ["https://maps.app.goo.gl/me9AFmejerUwaY6K6"],
    },
    mainEntityOfPage: canonical,
  };
  const faqJsonLd = post.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;
  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug)
    .sort((a, b) => b.datePublished.localeCompare(a.datePublished))
    .slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <ArticleLayout post={post} related={related} />
    </>
  );
}
