import { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog-posts";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://clickandlove.app";
  const lastModified = new Date();

  return [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: "daily",
      priority: 1.0,
      alternates: {
        languages: {
          en: `${baseUrl}/`,
          es: `${baseUrl}/es`,
          "x-default": `${baseUrl}/`,
        },
      },
    },
    {
      url: `${baseUrl}/es`,
      lastModified,
      changeFrequency: "daily",
      priority: 1.0,
      alternates: {
        languages: {
          en: `${baseUrl}/`,
          es: `${baseUrl}/es`,
          "x-default": `${baseUrl}/`,
        },
      },
    },
    // About Us (EN + ES; estaban en vivo pero fuera del sitemap)
    {
      url: `${baseUrl}/about-us`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: {
        languages: {
          en: `${baseUrl}/about-us`,
          es: `${baseUrl}/es/nosotros`,
          "x-default": `${baseUrl}/about-us`,
        },
      },
    },
    {
      url: `${baseUrl}/es/nosotros`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: {
        languages: {
          en: `${baseUrl}/about-us`,
          es: `${baseUrl}/es/nosotros`,
          "x-default": `${baseUrl}/about-us`,
        },
      },
    },
    // Página de autora (E-E-A-T, 1 dic 2026): ficha de identidad de Elena
    {
      url: `${baseUrl}/author/elena-samaniego`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/demo`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: {
        languages: {
          en: `${baseUrl}/demo`,
          es: `${baseUrl}/es/demo`,
          "x-default": `${baseUrl}/demo`,
        },
      },
    },
    {
      url: `${baseUrl}/es/demo`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: {
        languages: {
          en: `${baseUrl}/demo`,
          es: `${baseUrl}/es/demo`,
          "x-default": `${baseUrl}/demo`,
        },
      },
    },
    // Pricing (landing /pricing + /es/precios, keyword research 2026-11-15)
    {
      url: `${baseUrl}/pricing`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          en: `${baseUrl}/pricing`,
          es: `${baseUrl}/es/precios`,
          "x-default": `${baseUrl}/pricing`,
        },
      },
    },
    {
      url: `${baseUrl}/es/precios`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          en: `${baseUrl}/pricing`,
          es: `${baseUrl}/es/precios`,
          "x-default": `${baseUrl}/pricing`,
        },
      },
    },
    // Landings transaccionales (estrategia de contenido 2026-10-30)
    {
      url: `${baseUrl}/quince-invitations`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          en: `${baseUrl}/quince-invitations`,
          es: `${baseUrl}/es/invitaciones-de-quinceanera`,
          "x-default": `${baseUrl}/quince-invitations`,
        },
      },
    },
    {
      url: `${baseUrl}/es/invitaciones-de-quinceanera`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          en: `${baseUrl}/quince-invitations`,
          es: `${baseUrl}/es/invitaciones-de-quinceanera`,
          "x-default": `${baseUrl}/quince-invitations`,
        },
      },
    },
    {
      url: `${baseUrl}/text-message-invitations`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/es/invitaciones-por-texto`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          en: `${baseUrl}/whatsapp-invitations`,
          es: `${baseUrl}/es/invitaciones-por-texto`,
          "x-default": `${baseUrl}/whatsapp-invitations`,
        },
      },
    },
    {
      url: `${baseUrl}/rsvp-tracking`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/whatsapp-invitations`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          en: `${baseUrl}/whatsapp-invitations`,
          es: `${baseUrl}/es/invitaciones-por-texto`,
          "x-default": `${baseUrl}/whatsapp-invitations`,
        },
      },
    },
    {
      url: `${baseUrl}/save-the-date`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          en: `${baseUrl}/save-the-date`,
          es: `${baseUrl}/es/save-the-date`,
          "x-default": `${baseUrl}/save-the-date`,
        },
      },
    },
    {
      url: `${baseUrl}/es/save-the-date`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          en: `${baseUrl}/save-the-date`,
          es: `${baseUrl}/es/save-the-date`,
          "x-default": `${baseUrl}/save-the-date`,
        },
      },
    },
    {
      url: `${baseUrl}/wedding-invitations-los-angeles`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/wedding-invitations-las-vegas`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // Legal (EN; en vivo pero fuera del sitemap — /privacy ya recibe impresiones en GSC)
    {
      url: `${baseUrl}/privacy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    // Blog (arquitectura 2026-11-02)
    {
      url: `${baseUrl}/blog`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...BLOG_POSTS.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.datePublished),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
