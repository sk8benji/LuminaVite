import type { Metadata } from "next";
import Link from "next/link";
import AuthorHeroOrbit from "@/components/author/AuthorHeroOrbit";
import { BLOG_POSTS } from "@/lib/blog-posts";

// Página de autora — ficha de identidad verificable (E-E-A-T).
// La foto es la misma que en /about-us (public/elena-samaniego-v2.webp).
// sameAs: solo /about-us por ahora — los perfiles personales de Elena
// (LinkedIn / Instagram profesional) van aquí cuando Abraham pase las URLs
// reales. NO inventar URLs de perfiles.

export const metadata: Metadata = {
  title: "Elena Samaniego — Founder & Event Etiquette Specialist | Click & Love",
  description:
    "Elena Samaniego is the founder of Click & Love in Los Angeles. She writes practical guides on bilingual quinceañera and wedding invitation wording, etiquette, and digital RSVP management.",
  metadataBase: new URL("https://clickandlove.app"),
  alternates: {
    canonical: "https://clickandlove.app/author/elena-samaniego",
  },
  openGraph: {
    title: "Elena Samaniego — Founder & Event Etiquette Specialist | Click & Love",
    description:
      "Elena Samaniego is the founder of Click & Love in Los Angeles. She writes practical guides on bilingual quinceañera and wedding invitation wording, etiquette, and digital RSVP management.",
    url: "https://clickandlove.app/author/elena-samaniego",
    siteName: "Click & Love",
    locale: "en_US",
    type: "profile",
    images: [
      {
        url: "https://clickandlove.app/assets/og-banner.png",
        width: 1200,
        height: 630,
        alt: "Elena Samaniego — Founder at Click & Love",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Elena Samaniego — Founder & Event Etiquette Specialist | Click & Love",
    description:
      "Elena Samaniego is the founder of Click & Love in Los Angeles. She writes practical guides on bilingual quinceañera and wedding invitation wording, etiquette, and digital RSVP management.",
    images: ["https://clickandlove.app/assets/og-banner.png"],
  },
};

const EXPERTISE: { title: string; text: string }[] = [
  {
    title: "Bilingual Quinceañera Etiquette",
    text: "English, Spanish, and dual-language phrasing for formal and family celebrations.",
  },
  {
    title: "Wedding Invitation Wording",
    text: "Formal, religious, and modern wording for weddings — from the Mass to the reception.",
  },
  {
    title: "Digital RSVP & Guest List Management",
    text: "Family pass limits, adults-only policies, and SMS confirmation tracking.",
  },
  {
    title: "Hispanic & Dual-Language Event Protocol",
    text: "Protocol for hosts, padrinos, dress codes, reserved colors, and gift messaging.",
  },
];

export default function ElenaSamaniegoAuthorPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": "https://clickandlove.app/author/elena-samaniego#webpage",
        url: "https://clickandlove.app/author/elena-samaniego",
        name: "Elena Samaniego — Founder at Click & Love",
        dateCreated: "2026-12-01",
        dateModified: "2026-12-01",
        mainEntity: {
          "@id": "https://clickandlove.app/author/elena-samaniego#person",
        },
      },
      {
        "@type": "Person",
        "@id": "https://clickandlove.app/author/elena-samaniego#person",
        name: "Elena Samaniego",
        jobTitle: "Founder & Event Etiquette Specialist",
        description:
          "Founder of Click & Love in Los Angeles, specializing in bilingual quinceañera and wedding invitation wording, event etiquette, and SMS RSVP management.",
        url: "https://clickandlove.app/author/elena-samaniego",
        image: "https://clickandlove.app/elena-samaniego-v2.webp",
        worksFor: {
          "@type": "Organization",
          "@id": "https://clickandlove.app/#organization",
          name: "Click & Love",
          url: "https://clickandlove.app/",
        },
        knowsAbout: [
          "Quinceañera etiquette",
          "Wedding invitation wording",
          "Bilingual event planning",
          "Digital RSVP management",
        ],
        knowsLanguage: ["en", "es"],
        sameAs: ["https://clickandlove.app/about-us"],
      },
    ],
  };

  const guides = [...BLOG_POSTS].sort((a, b) =>
    b.datePublished.localeCompare(a.datePublished),
  );

  return (
    <main className="bg-[#FAF8F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <AuthorHeroOrbit />

      {/* Áreas de especialización */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
        <h2 className="font-['Playfair_Display',serif] text-2xl sm:text-3xl font-bold text-[#2B0A18]">
          Areas of Expertise
        </h2>
        <ul className="mt-6 space-y-5">
          {EXPERTISE.map((item) => (
            <li key={item.title} className="flex gap-3">
              <span
                className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#7A002A]"
                aria-hidden="true"
              />
              <p className="leading-relaxed text-[#5A3C46]">
                <span className="font-bold text-[#2B0A18]">{item.title}:</span>{" "}
                {item.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Guías escritas por Elena */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
        <h2 className="font-['Playfair_Display',serif] text-2xl sm:text-3xl font-bold text-[#2B0A18]">
          Guides Written by Elena Samaniego
        </h2>
        <ul className="mt-6 space-y-6">
          {guides.map((post) => (
            <li
              key={post.slug}
              className="rounded-2xl border border-[#7A002A]/10 bg-white p-6"
            >
              <p className="text-xs tracking-[0.2em] uppercase text-[#8A6B76] font-semibold">
                {post.datePublished}
              </p>
              <h3 className="mt-2 text-xl font-bold text-[#2B0A18]">
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-[#7A002A] underline"
                >
                  {post.title}
                </Link>
              </h3>
              <p className="mt-2 leading-relaxed text-[#5A3C46]">
                {post.description}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Conectar */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
        <h2 className="font-['Playfair_Display',serif] text-2xl sm:text-3xl font-bold text-[#2B0A18]">
          Connect
        </h2>
        <ul className="mt-6 space-y-3">
          <li>
            <Link
              href="/about-us"
              className="font-semibold text-[#7A002A] underline"
            >
              About Click &amp; Love
            </Link>
          </li>
          <li>
            <Link href="/blog" className="font-semibold text-[#7A002A] underline">
              All guides on the Click &amp; Love blog
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
