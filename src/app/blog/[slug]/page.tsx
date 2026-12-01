import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPost, getBlogSlugs } from "@/lib/blog-posts";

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

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

// Renderiza enlaces inline [texto](url) dentro de un párrafo.
function renderInline(text: string, keyPrefix: string) {
  const parts = text.split(/\[([^\]]+)\]\(([^)]+)\)/g);
  return parts.map((part, i) => {
    if (i % 3 === 2) {
      const label = parts[i - 1];
      return (
        <a
          key={`${keyPrefix}-${i}`}
          href={part}
          className="text-[#7A002A] font-bold underline"
        >
          {label}
        </a>
      );
    }
    if (i % 3 === 0) return <span key={`${keyPrefix}-${i}`}>{part}</span>;
    return null;
  });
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
      name: "Click & Love",
      url: "https://clickandlove.app/",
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
      <header className="bg-[#7A002A] text-white">
        <div className="max-w-3xl mx-auto px-4 py-10">
          <p className="text-sm tracking-widest uppercase text-[#FFD166] font-bold">
            Click &amp; Love · Blog
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold leading-tight">
            {post.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-white/90">
            {post.description}
          </p>
          <p className="mt-4 text-sm text-white/80">
            {post.datePublished} · {post.readMinutes}{" "}
            {es ? "min de lectura" : "min read"}
          </p>
          <p className="mt-2 text-sm text-white/80">
            {es ? "Por " : "By "}
            <a
              href="/author/elena-samaniego"
              className="font-semibold text-white underline"
            >
              Elena Samaniego
            </a>
            {es
              ? " · Fundadora de Click & Love"
              : " · Founder at Click & Love"}
          </p>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-12">
        {post.intro && (
          <div className="space-y-4 text-lg leading-relaxed">
            {post.intro.map((p, i) => (
              <p key={i}>{renderInline(p, `intro-${i}`)}</p>
            ))}
          </div>
        )}
        <nav className="rounded-2xl border border-[#7A002A]/20 bg-white p-5">
          <p className="font-bold text-[#7A002A]">
            {es ? "En esta guía" : "In this guide"}
          </p>
          <ul className="mt-3 space-y-2 list-disc pl-5">
            {post.sections.map((s) => (
              <li key={s.heading}>
                <a
                  href={`#${slugify(s.heading)}`}
                  className="text-[#7A002A] font-bold underline"
                >
                  {s.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {post.sections.map((s) => (
          <section key={s.heading} id={slugify(s.heading)} className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-[#7A002A]">{s.heading}</h2>
            {s.paragraphs.map((p, i) => (
              <p key={i} className="mt-3 leading-relaxed">
                {renderInline(p, `${slugify(s.heading)}-${i}`)}
              </p>
            ))}
            {s.table && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr>
                      {s.table.headers.map((h) => (
                        <th key={h} className="border border-[#E7DCC8] bg-[#FDFBF8] px-3 py-2 text-left font-bold text-[#7A002A]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((row, i) => (
                      <tr key={i}>
                        {row.map((cell, j) => (
                          <td key={j} className="border border-[#E7DCC8] px-3 py-2 leading-relaxed">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {s.quotes && (
              <div className="mt-4 space-y-3">
                {s.quotes.map((q, qi) => (
                  <blockquote
                    key={qi}
                    className="border-l-4 border-[#7A002A]/30 bg-[#FDFBF8] px-4 py-3 italic leading-relaxed"
                  >
                    {renderInline(q, `${slugify(s.heading)}-q${qi}`)}
                  </blockquote>
                ))}
              </div>
            )}
            {s.bullets && (
              <ul className="mt-3 space-y-2 list-disc pl-5 leading-relaxed">
                {s.bullets.map((b) => (
                  <li key={b}>{renderInline(b, `${slugify(s.heading)}-b`)}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        {post.faqs?.length ? (
          <section className="rounded-2xl border border-[#E7DCC8] bg-white p-6">
            <h2 className="text-2xl font-bold text-[#7A002A]">
              {es ? "Preguntas frecuentes" : "Frequently asked questions"}
            </h2>
            <div className="mt-4 space-y-5">
              {post.faqs.map((f) => (
                <div key={f.question}>
                  <h3 className="font-bold">{f.question}</h3>
                  <p className="mt-1 leading-relaxed">{f.answer}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
        <section className="rounded-2xl bg-[#7A002A] text-white p-6 text-center">
          <h2 className="text-2xl font-bold">
            {es ? "¿Lista para enviar la tuya?" : "Ready to send yours?"}
          </h2>
          <p className="mt-3 text-white/90">
            {es
              ? "Mira las demos en vivo, elige tu diseño y comparte el enlace. Express $99. Asistido $199. VIP $279."
              : "See live demos, pick your design and share the link. Express $99. Assisted $199. VIP $279."}
          </p>
          <Link
            href={post.landing.href}
            className="mt-5 inline-block px-6 py-3 rounded-xl bg-white text-[#7A002A] font-extrabold"
          >
            {post.landing.label} →
          </Link>
        </section>
        <section className="rounded-2xl border border-[#E7DCC8] bg-white p-6">
          <p className="font-bold text-[#7A002A]">
            {es ? "Sobre la autora" : "About the author"}
          </p>
          <p className="mt-2 leading-relaxed">
            {es ? (
              <>
                Elena Samaniego, fundadora de Click & Love, escribe estas guías
                para que las familias bilingües copien el texto que funciona.{" "}
                <Link
                  href="/author/elena-samaniego"
                  className="text-[#7A002A] font-bold underline"
                >
                  Lee las guías de etiqueta de Elena →
                </Link>
              </>
            ) : (
              <>
                Elena Samaniego, Founder at Click & Love, writes these guides so
                bilingual families can copy wording that works.{" "}
                <Link
                  href="/author/elena-samaniego"
                  className="text-[#7A002A] font-bold underline"
                >
                  Read Elena&apos;s etiquette guides →
                </Link>
              </>
            )}
          </p>
        </section>
        <p className="text-center">
          <Link
            href={es ? "/es/" : "/"}
            className="text-[#7A002A] font-bold underline"
          >
            {es
              ? "invitaciones digitales en Los Ángeles"
              : "digital invitations in Los Angeles"}
          </Link>
        </p>
      </main>
    </>
  );
}
