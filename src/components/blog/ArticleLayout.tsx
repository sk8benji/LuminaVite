"use client";

/**
 * Layout del artículo del blog — adaptación del diseño CMS de referencia
 * a los tokens de Click & Love (vino #7A002A, crema #FDFBF8, Montserrat
 * para texto, Playfair Display para H1/H2). Tres bloques:
 * 1. Hero: grid 2 col — título + metadatos a la izquierda, foto grande
 *    a la derecha, con flecha que baja al cuerpo.
 * 2. Cuerpo: columna centrada (max 755px) con intro, índice, secciones,
 *    citas, figuras con pie, FAQs, CTA y caja de autora; divisor inferior
 *    que anima su ancho de 0 a 100% al entrar en pantalla.
 * 3. Relacionados: "Latest articles" + grid de 3 tarjetas.
 */

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/blog-posts";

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

function formatDate(iso: string, lang?: "es" | "en"): string {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString(lang === "es" ? "es-ES" : "en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function ArticleLayout({
  post,
  related,
}: {
  post: BlogPost;
  related: BlogPost[];
}) {
  const es = post.lang === "es";

  // Divisor inferior: anima de 0 a 100% de ancho al entrar en pantalla.
  const dividerRef = React.useRef<HTMLDivElement>(null);
  const [dividerVisible, setDividerVisible] = React.useState(false);

  React.useEffect(() => {
    const el = dividerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDividerVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-[#FDFBF8] font-[Montserrat,sans-serif] text-[#2B0A18]">
      {/* Hero */}
      <section className="relative pt-20 pb-20 max-[991px]:pt-16 max-[991px]:pb-16 max-[479px]:pt-12 max-[479px]:pb-12">
        <div className="relative z-[2] w-full max-w-[1440px] mx-auto px-6 md:px-12">
          <div
            className="grid gap-7 items-start"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gridTemplateRows: "auto",
            }}
          >
            {/* Izquierda: metadatos + título */}
            <div className="z-[1] flex flex-col gap-6 justify-between items-start max-[767px]:col-span-2">
              <div className="flex flex-col gap-6 items-start">
                <div className="flex flex-row items-center gap-2">
                  <span className="text-sm font-semibold leading-[142%] text-[#7A002A]">
                    {post.category}
                  </span>
                  <span className="text-sm leading-[142%] text-[#8A6B76]">
                    ·
                  </span>
                  <span className="text-sm leading-[142%] text-[#8A6B76]">
                    {formatDate(post.datePublished, post.lang)}
                  </span>
                </div>
                <h1 className="font-playfair m-0 font-semibold leading-[1.05] tracking-[-0.02em] text-[#2B0A18] text-[64px] max-[991px]:text-5xl max-[767px]:text-[40px] max-[479px]:text-[34px]">
                  {post.title}
                </h1>
                <p className="text-lg leading-relaxed text-[#5A3C46]">
                  {post.description}
                </p>
                <p className="text-sm text-[#8A6B76]">
                  {es ? "Por " : "By "}
                  <Link
                    href="/author/elena-samaniego"
                    className="text-[#7A002A] font-bold underline"
                  >
                    Elena Samaniego
                  </Link>
                  {es
                    ? " · Fundadora de Click & Love"
                    : " · Founder at Click & Love"}
                </p>
              </div>
              {/* Flecha hacia el cuerpo */}
              <a
                href="#article"
                aria-label={es ? "Bajar al artículo" : "Scroll to article"}
                className="border border-[#7A002A]/25 rounded-full text-[#7A002A] flex justify-center items-center w-16 h-16 overflow-hidden max-[991px]:w-12 max-[991px]:h-12"
              >
                <div className="flex justify-center items-center w-7 max-[991px]:w-4">
                  <svg
                    width="22"
                    height="21"
                    viewBox="0 0 22 21"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M11 0.666992L11 19.3337"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M20.334 10L11.0007 19.3333L1.66732 10"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </a>
            </div>

            {/* Derecha: foto grande */}
            <div className="relative rounded-2xl overflow-hidden w-full h-[640px] max-[991px]:h-[400px] max-[767px]:h-[300px] max-[767px]:col-span-2 max-[479px]:h-[200px]">
              <Image
                src={post.image}
                alt={post.title}
                fill
                priority
                sizes="(max-width: 767px) 100vw, (max-width: 991px) 728px, 660px"
                className="object-cover"
                style={{ objectPosition: "center 20%" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Cuerpo del artículo */}
      <section id="article" className="relative pt-0 pb-0 scroll-mt-24">
        <div className="relative z-[2] w-full max-w-[1440px] mx-auto px-6 md:px-12">
          {/* Divisor superior */}
          <div className="bg-[#7A002A]/15 w-full h-px mr-auto mb-16 max-[479px]:mb-12" />

          {/* Contenedor centrado */}
          <div className="relative z-[2] w-full max-w-[755px] mx-auto px-0">
            <div className="flex flex-col gap-12 justify-center items-center">
              <div className="max-w-[866px] w-full">
                {/* Intro (Answer First) */}
                {post.intro && (
                  <div className="space-y-4 text-lg leading-relaxed">
                    {post.intro.map((p, i) => (
                      <p key={i}>{renderInline(p, `intro-${i}`)}</p>
                    ))}
                  </div>
                )}

                {/* Índice */}
                <nav className="mt-10 rounded-2xl border border-[#7A002A]/20 bg-white p-5">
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

                {/* Secciones */}
                {post.sections.map((s) => (
                  <section
                    key={s.heading}
                    id={slugify(s.heading)}
                    className="scroll-mt-24 mt-12"
                  >
                    <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#7A002A] max-[479px]:text-2xl">
                      {s.heading}
                    </h2>
                    {s.paragraphs.map((p, i) => (
                      <p
                        key={i}
                        className="mt-4 text-lg leading-relaxed"
                      >
                        {renderInline(p, `${slugify(s.heading)}-${i}`)}
                      </p>
                    ))}
                    {s.table && (
                      <div className="mt-6 overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                          <thead>
                            <tr>
                              {s.table.headers.map((h) => (
                                <th
                                  key={h}
                                  className="border border-[#E7DCC8] bg-[#FDFBF8] px-3 py-2 text-[#7A002A] font-bold"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {s.table.rows.map((row, ri) => (
                              <tr key={ri}>
                                {row.map((cell, ci) => (
                                  <td
                                    key={ci}
                                    className="border border-[#E7DCC8] px-3 py-2 align-top"
                                  >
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
                            className="border-l-4 border-[#7A002A]/30 bg-white px-4 py-3 italic leading-relaxed"
                          >
                            {renderInline(q, `${slugify(s.heading)}-q${qi}`)}
                          </blockquote>
                        ))}
                      </div>
                    )}
                    {s.figure && (
                      <figure className="mt-8 mb-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={s.figure.src}
                          alt={s.figure.alt}
                          loading="lazy"
                          className="rounded-2xl w-full h-auto"
                        />
                        <figcaption className="text-sm text-center leading-[150%] text-[#8A6B76] mt-3">
                          {s.figure.caption}
                        </figcaption>
                      </figure>
                    )}
                    {s.bullets && (
                      <ul className="mt-4 space-y-2 list-disc pl-5 leading-relaxed">
                        {s.bullets.map((b, bi) => (
                          <li key={bi}>
                            {renderInline(b, `${slugify(s.heading)}-b${bi}`)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}

                {/* FAQs */}
                {post.faqs?.length ? (
                  <section className="mt-12 rounded-2xl border border-[#E7DCC8] bg-white p-6">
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

                {/* CTA */}
                <section className="mt-12 rounded-2xl bg-[#7A002A] text-white p-6 text-center">
                  <p className="text-2xl font-bold">
                    {es ? "¿Lista para enviar la tuya?" : "Ready to send yours?"}
                  </p>
                  <p className="mt-2">
                    {es
                      ? "Mira las demos en vivo, elige tu diseño y comparte el enlace. Express $99. Asistido $199. VIP $279."
                      : "See live demos, pick your design and share the link. Express $99. Assisted $199. VIP $279."}
                  </p>
                  <Link
                    href={post.landing.href}
                    className="inline-block mt-4 rounded-full bg-white text-[#7A002A] font-bold px-6 py-3"
                  >
                    {post.landing.label}
                  </Link>
                </section>

                {/* Caja de autora */}
                <section className="mt-12 rounded-2xl border border-[#E7DCC8] bg-white p-6">
                  <p className="font-bold text-[#7A002A]">
                    {es ? "Sobre la autora" : "About the author"}
                  </p>
                  <p className="mt-2 leading-relaxed">
                    {es ? (
                      <>
                        Elena Samaniego, fundadora de Click & Love, escribe
                        estas guías para que las familias bilingües copien el
                        texto que funciona.{" "}
                        <Link
                          href="/author/elena-samaniego"
                          className="text-[#7A002A] font-bold underline"
                        >
                          Lee las guías de etiqueta de Elena →
                        </Link>
                      </>
                    ) : (
                      <>
                        Elena Samaniego, Founder at Click & Love, writes these
                        guides so bilingual families can copy wording that
                        works.{" "}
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

                <p className="mt-12 text-center">
                  <Link
                    href="/blog"
                    className="text-[#7A002A] font-bold underline"
                  >
                    {es ? "← Ver todas las guías" : "← Back to all guides"}
                  </Link>
                </p>
              </div>
            </div>
          </div>

          {/* Divisor inferior — anima de 0 a 100% al entrar en pantalla */}
          <div
            ref={dividerRef}
            className="bg-[#7A002A]/15 h-px mr-auto mt-[160px] max-[991px]:mt-[100px] max-[767px]:mt-16 max-[479px]:mt-16 transition-all duration-700 ease-out"
            style={{ width: dividerVisible ? "100%" : "0%" }}
          />
        </div>
      </section>

      {/* Artículos relacionados */}
      {related.length > 0 && (
        <section className="relative pt-20 pb-[120px] max-[991px]:pt-16 max-[991px]:pb-16 max-[479px]:pt-12 max-[479px]:pb-12">
          <div className="relative z-[2] w-full max-w-[1440px] mx-auto px-6 md:px-12">
            <div className="flex flex-col justify-start items-start mb-20 max-[991px]:mb-16 max-[767px]:mb-12 max-[479px]:mb-8">
              <h2 className="font-playfair m-0 font-semibold leading-[1.05] tracking-[-0.02em] text-[#2B0A18] text-[48px] max-[991px]:text-4xl max-[767px]:text-[32px] max-[479px]:text-[28px]">
                {es ? "Más guías" : "Latest articles"}
              </h2>
            </div>
            <div>
              <div
                className="grid gap-x-[25px] gap-y-10 max-[767px]:grid-cols-2 max-[479px]:grid-cols-1"
                style={{
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gridTemplateRows: "auto",
                }}
              >
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/blog/${r.slug}`}
                    className="flex flex-col gap-4 w-full"
                  >
                    <div className="rounded-lg w-full h-60 relative overflow-hidden">
                      <Image
                        src={r.image}
                        alt={r.title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 767px) 100vw, (max-width: 991px) 728px, 400px"
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-row items-center gap-2">
                        <span className="text-sm font-semibold leading-[142%] text-[#7A002A]">
                          {r.category}
                        </span>
                        <span className="text-sm leading-[142%] text-[#8A6B76]">
                          ·
                        </span>
                        <span className="text-sm leading-[142%] text-[#8A6B76]">
                          {formatDate(r.datePublished, r.lang)}
                        </span>
                      </div>
                      <div className="text-2xl font-semibold leading-[1.2] tracking-[-0.02em] text-[#2B0A18] max-[479px]:text-xl">
                        {r.title}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default ArticleLayout;
