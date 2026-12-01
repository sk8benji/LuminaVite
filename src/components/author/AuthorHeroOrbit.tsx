"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";

// Hero de autora estilo "About Us 05 Orbit", adaptado a Elena Samaniego.
// La foto es la real de /about-us (public/elena-samaniego-v2.webp), NO la de
// Unsplash del diseño original. Los stats son las cifras que ya publica el
// sitio (1,200+ familias, 99% RSVP, 48h) — NO seguidores inventados.
// El marquee no lleva logos falsos de partners: son las colecciones reales
// de invitaciones de Click & Love. Sociales: solo los perfiles verificados
// del negocio (Instagram + Facebook); sin TikTok ni YouTube sin verificar.

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const COLLECTIONS = [
  "Vintage Quinceanera",
  "Celestial Butterfly",
  "Fairytale Castle",
  "Elegant Rose",
  "Coquette Pink",
  "Quince Rosado",
];

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e0306c" strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="17.5" cy="6.5" r="1.5" fill="#e0306c" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="#1877f2">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047v-2.66c0-3.025 1.792-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

export default function AuthorHeroOrbit() {
  return (
    <section
      className="w-full bg-[#f3f3f2] py-[120px] px-[20px] md:px-[60px]"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
        rel="stylesheet"
      />
      <style>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-marquee { display: flex; width: max-content; animation: marquee 20s linear infinite; }
        .animate-marquee:hover { animation-play-state: paused; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-[32px] items-stretch">
        {/* Columna izquierda — tarjeta de foto */}
        <motion.div
          className="relative h-[600px] lg:h-auto lg:min-h-[600px] rounded-[24px] overflow-hidden border border-white/60 shadow-sm"
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src="/elena-samaniego-v2.webp"
            alt="Elena Samaniego"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 660px"
            className="object-cover object-center"
          />
          <div className="absolute bottom-[16px] left-[16px] right-[16px] bg-white rounded-[16px] p-[16px_20px] flex items-center justify-between shadow-lg">
            <div>
              <h1 className="text-[17px] font-[700] text-[#111] leading-tight">
                Elena Samaniego
              </h1>
              <p className="text-[13px] text-[#888] mt-0.5">
                Founder &amp; Event Etiquette Specialist at Click &amp; Love
              </p>
            </div>
            <div className="flex items-center gap-[8px]">
              <a
                href="https://www.instagram.com/clickandlove.app"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Click & Love on Instagram"
                className="w-[36px] h-[36px] bg-[#f4f4f4] rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61595810915722"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Click & Love on Facebook"
                className="w-[36px] h-[36px] bg-[#f4f4f4] rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <FacebookIcon />
              </a>
            </div>
          </div>
        </motion.div>

        {/* Columna derecha — panel de historia */}
        <motion.div
          className="bg-white rounded-[24px] p-[40px_44px] relative overflow-hidden flex flex-col justify-between shadow-sm h-auto lg:min-h-[600px]"
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <span className="text-[12px] text-[#aaa] font-[500] tracking-[0.08em] uppercase">
              Expertise
            </span>
            <h2 className="text-[40px] font-[800] text-[#0d0d0c] mt-[6px] leading-tight">
              My story
            </h2>
            <div className="mt-[20px] space-y-[20px]">
              <p className="text-[15px] text-[#555] leading-[1.7]">
                Elena Samaniego founded{" "}
                <Link
                  href="/about-us"
                  className="font-semibold text-[#7A002A] underline"
                >
                  Click &amp; Love
                </Link>{" "}
                in Los Angeles to help bilingual families design custom 3D
                digital invitations and manage guest lists without stress.
                Working directly with hundreds of hosts each month, she reviews
                invitation wording, ceremony schedules, and family pass setups
                for{" "}
                <Link
                  href="/quince-invitations"
                  className="font-semibold text-[#7A002A] underline"
                >
                  quinceañera invitations
                </Link>{" "}
                and{" "}
                <Link
                  href="/wedding-invitations-los-angeles"
                  className="font-semibold text-[#7A002A] underline"
                >
                  wedding invitations
                </Link>{" "}
                across the United States.
              </p>
              <p className="text-[15px] text-[#555] leading-[1.7]">
                Her writing focuses on clear, copy-and-paste etiquette for
                dual-language celebrations — covering traditional Catholic Mass
                phrasing, <em>padrinos de honor</em> credits,{" "}
                <em>lluvia de sobres</em> wording, and SMS RSVP workflows — so
                bilingual families can copy wording that works — formal Mass
                phrasing, padrinos credits, gift lines and SMS confirmations —
                instead of guessing what to write.
              </p>
            </div>
          </div>

          <div>
            <div className="h-[1px] bg-[#ebebeb] my-[28px]" />
            <span className="text-[12px] text-[#aaa] font-[500] tracking-[0.06em] uppercase">
              At a glance
            </span>
            <div className="flex flex-wrap items-center gap-[24px] mt-[12px]">
              <div>
                <p className="text-[16px] font-[700] text-[#111]">1,200+</p>
                <p className="text-[13px] text-[#888]">families confirmed / month</p>
              </div>
              <div>
                <p className="text-[16px] font-[700] text-[#111]">99%</p>
                <p className="text-[13px] text-[#888]">on-time RSVP</p>
              </div>
              <div>
                <p className="text-[16px] font-[700] text-[#111]">48h</p>
                <p className="text-[13px] text-[#888]">delivery guarantee</p>
              </div>
            </div>
            <div className="h-[1px] bg-[#ebebeb] my-[20px]" />
            <span className="text-[12px] text-[#aaa] font-[500] uppercase">
              Signature Collections
            </span>
            <div className="overflow-hidden mt-[12px]">
              <div className="flex items-center gap-[48px] animate-marquee whitespace-nowrap">
                {[...COLLECTIONS, ...COLLECTIONS].map((name, i) => (
                  <span
                    key={`${name}-${i}`}
                    className="text-[11px] font-bold text-[#aaa] uppercase tracking-wider whitespace-nowrap opacity-70"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
