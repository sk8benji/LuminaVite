import type { Metadata } from "next";
import SmsLandingPageEs from "@/components/SmsLandingPageEs";

// Par en español de /whatsapp-invitations (no de /text-message-invitations:
// la intención SMS no existe en español según los datos). Ángulo distinto a propósito
// (DataForSEO ES/US, dic 2026): en español la intención es WhatsApp, no SMS.
// La landing lidera con enviar por WhatsApp sin crear grupos y el SMS va
// como diferenciador de confirmación. La URL es la que Google ya indexó.
export const metadata: Metadata = {
  title: "Invitaciones Digitales por WhatsApp | Click & Love",
  description:
    "Invitaciones digitales por WhatsApp sin crear grupos: sobre 3D con música y confirmación por SMS sin app. Planes desde $99, pago único.",
  metadataBase: new URL("https://clickandlove.app"),
  alternates: {
    canonical: "https://clickandlove.app/es/invitaciones-por-texto",
    languages: {
      en: "https://clickandlove.app/whatsapp-invitations",
      es: "https://clickandlove.app/es/invitaciones-por-texto",
      "x-default": "https://clickandlove.app/whatsapp-invitations",
    },
  },
  openGraph: {
    title: "Invitaciones Digitales por WhatsApp | Click & Love",
    description:
      "Invitaciones 3D que se envían por WhatsApp sin crear grupos, con vista previa elegante y confirmación por SMS en un toque. Desde $99.",
    url: "https://clickandlove.app/es/invitaciones-por-texto",
    siteName: "Click & Love",
    locale: "es_US",
    type: "website",
    images: [
      {
        url: "https://clickandlove.app/assets/og-banner.png",
        width: 1200,
        height: 630,
        alt: "Invitaciones Digitales por WhatsApp con Confirmación por SMS - Click & Love",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Invitaciones Digitales por WhatsApp | Click & Love",
    description:
      "Sin grupos de WhatsApp y sin papel perdido: sobre 3D con música y confirmación por SMS en tiempo real. Planes desde $99.",
    images: ["https://clickandlove.app/assets/og-banner.png"],
  },
};

export default function SmsPageEs() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: "Invitaciones Digitales por WhatsApp y Mensaje de Texto",
        image: "https://clickandlove.app/assets/og-banner.png",
        description:
          "Invitaciones digitales que se envían por WhatsApp sin crear grupos, con sobre 3D y sello de cera, música, confirmación por SMS en tiempo real y recordatorios con ruta GPS.",
        brand: {
          "@type": "Brand",
          name: "Click & Love",
        },
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: "99",
          highPrice: "279",
          offerCount: "3",
          offers: [
            {
              "@type": "Offer",
              name: "Plan Express",
              price: "99",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
            },
            {
              "@type": "Offer",
              name: "Plan Assisted",
              price: "199",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
            },
            {
              "@type": "Offer",
              name: "Plan VIP Concierge",
              price: "279",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
            },
          ],
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "¿Necesito crear un grupo de WhatsApp para enviar mi invitación?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No, y esa es la idea. Cada invitado recibe su enlace personal en su chat privado de WhatsApp, con vista previa de tu foto y la fecha. Nadie ve los números de los demás, no hay cadenas ni gente saliéndose del grupo.",
            },
          },
          {
            "@type": "Question",
            name: "¿Mis invitados necesitan descargar una app o crear una cuenta?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. El enlace abre la invitación directo en el navegador del teléfono, con el sobre 3D y la música, y la confirmación se hace por SMS en un toque. Sin app, sin cuenta y sin contraseña.",
            },
          },
          {
            "@type": "Question",
            name: "¿Y si un invitado no usa WhatsApp?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Recibe el mismo enlace por mensaje de texto (SMS) y confirma igual de fácil. También funciona para familia fuera del país: el enlace abre en cualquier teléfono con internet.",
            },
          },
          {
            "@type": "Question",
            name: "¿Cómo sé quién ya confirmó?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Tienes un panel privado donde cada confirmación por SMS aparece al instante: nombre, teléfono y pases tomados, en tiempo real desde tu teléfono.",
            },
          },
          {
            "@type": "Question",
            name: "¿Qué pasa si un invitado no responde?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "En el Plan VIP enviamos recordatorios automáticos por SMS antes de tu fecha límite, para cerrar tu lista sin perseguir a nadie por WhatsApp.",
            },
          },
          {
            "@type": "Question",
            name: "¿Dónde puedo hacer mi invitación digital gratis?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "En Canva y otras plantillas gratis puedes armarla tú misma, y para algo sencillo funciona. Lo que lo gratis no te da es la confirmación automática: no sabes quién viene, no controlas los pases por familia y cada cambio lo tienes que reenviar. Aquí pagas porque te la hacemos nosotros, tus invitados confirman por SMS sin app y ves todo en tu panel en tiempo real.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SmsLandingPageEs />
    </>
  );
}
