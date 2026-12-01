import type { Metadata } from "next";
import AboutContent from "@/components/about/AboutContent";

export const metadata: Metadata = {
  title: "Nosotros | Click & Love",
  description:
    "Click & Love es un estudio en Los Ángeles que crea invitaciones digitales interactivas para quinceañeras y bodas — sobres 3D, música, RSVP por SMS y soporte en vivo. Conoce a nuestra fundadora, Elena Samaniego.",
  metadataBase: new URL("https://clickandlove.app"),
  alternates: {
    canonical: "https://clickandlove.app/es/nosotros",
    languages: {
      en: "https://clickandlove.app/about-us",
      es: "https://clickandlove.app/es/nosotros",
      "x-default": "https://clickandlove.app/about-us",
    },
  },
  openGraph: {
    title: "Nosotros | Click & Love",
    description:
      "Click & Love es un estudio en Los Ángeles que crea invitaciones digitales interactivas para quinceañeras y bodas — sobres 3D, música, RSVP por SMS y soporte en vivo. Conoce a nuestra fundadora, Elena Samaniego.",
    url: "https://clickandlove.app/es/nosotros",
    siteName: "Click & Love",
    locale: "es_US",
    type: "website",
    images: [
      {
        url: "https://clickandlove.app/assets/og-banner.png",
        width: 1200,
        height: 630,
        alt: "Nosotros - Click & Love",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nosotros | Click & Love",
    description:
      "Click & Love es un estudio en Los Ángeles que crea invitaciones digitales interactivas para quinceañeras y bodas — sobres 3D, música, RSVP por SMS y soporte en vivo. Conoce a nuestra fundadora, Elena Samaniego.",
    images: ["https://clickandlove.app/assets/og-banner.png"],
  },
};

export default function NosotrosPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": "https://clickandlove.app/es/nosotros#webpage",
        url: "https://clickandlove.app/es/nosotros",
        name: "Nosotros | Click & Love",
        mainEntity: { "@id": "https://clickandlove.app/#organization" },
      },
      {
        "@type": "Organization",
        "@id": "https://clickandlove.app/#organization",
        name: "Click & Love",
        legalName: "Click & Love LLC",
        url: "https://clickandlove.app/",
        logo: "https://clickandlove.app/logo.png",
        telephone: "+1-818-918-2519",
        areaServed: { "@type": "Country", name: "United States" },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Los Angeles",
          addressRegion: "CA",
          addressCountry: "US",
        },
        founder: { "@id": "https://clickandlove.app/author/elena-samaniego#person" },
        knowsLanguage: ["en", "es"],
      },
      {
        "@type": "Person",
        "@id": "https://clickandlove.app/author/elena-samaniego#person",
        name: "Elena Samaniego",
        jobTitle: "Founder",
        image: "https://clickandlove.app/elena-samaniego-v2.webp",
        worksFor: { "@id": "https://clickandlove.app/#organization" },
        url: "https://clickandlove.app/author/elena-samaniego",
        knowsLanguage: ["en", "es"],
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AboutContent lang="es" />
    </>
  );
}
