"use client";

import React, { useState } from "react";
import Link from "next/link";
import { track, getGaClientId } from "@/lib/analytics";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Flame,
  Globe,
  Heart,
  Loader2,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Music,
  Navigation,
  Phone,
  Play,
  QrCode,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Users,
  Volume2,
  Zap,
} from "lucide-react";

// ============================================================================
// CONSTANTS & ASSETS
// ============================================================================
const PHONE_DISPLAY = "(818) 918-2519";
const PHONE_TEL = "tel:+18189182519";
const PHONE_SMS = "sms:+18182994882";
const WHATSAPP_URL =
  "https://wa.me/18182994882?text=Hola%20Click%20%26%20Love!%20Quiero%20informaci%C3%B3n%20sobre%20invitaciones%20digitales%20por%20WhatsApp.";

export default function SmsLandingPageEs() {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [simulatedStatus, setSimulatedStatus] = useState<"delivered" | "read" | "confirmed">("confirmed");

  const handleCheckout = async (plan: "assisted" | "vip") => {
    // GA4: inicio de checkout (antes de salir a Stripe).
    track("begin_checkout", { paquete: plan });
    setCheckoutLoading(plan);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          gaClientId: getGaClientId(),
          templateSlug: "mariposas-xv",
          currency: "usd",
        }),
      });
      const data = await res.json();
      if (data?.url) {
        window.location.href = data.url;
      } else {
        window.location.href = WHATSAPP_URL;
      }
    } catch {
      window.location.href = WHATSAPP_URL;
    } finally {
      setCheckoutLoading(null);
    }
  };

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF8] text-[#2B0A18] font-['Montserrat',sans-serif] selection:bg-[#7A002A] selection:text-white">
      {/* ==================================================================== */}
      {/* 1. STICKY TOP NAVBAR */}
      {/* ==================================================================== */}
      {/* ==================================================================== */}
      {/* 2. HERO SECTION */}
      {/* ==================================================================== */}
      <section className="relative pt-12 pb-20 md:py-24 overflow-hidden">
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-[#7A002A]/10 via-[#B08D3C]/10 to-transparent blur-3xl rounded-full -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 text-xs font-semibold tracking-wide mb-6">
                <Flame className="w-3.5 h-3.5 text-emerald-600" />
                <span>Sin crear grupos • Sin app ni contraseña • Confirmación por SMS</span>
              </div>

              <h1 className="font-['Playfair_Display',serif] text-4xl sm:text-5xl lg:text-6xl font-bold text-[#2B0A18] leading-[1.12] tracking-tight mb-6">
                Invitaciones Digitales por WhatsApp y Mensaje de Texto
              </h1>

              <p className="text-lg sm:text-xl text-[#2B0A18]/80 leading-relaxed mb-8 max-w-2xl font-light">
                Envía tu invitación por WhatsApp sin crear grupos molestos: cada invitado recibe su enlace personal con vista previa elegante, sobre 3D con música, y confirma asistencia por SMS en un toque, sin descargar app ni crear contraseña.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-10 pb-8 border-b border-[#2B0A18]/10 w-full max-w-xl">
                <div className="flex items-center gap-1 text-[#B08D3C]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#B08D3C] text-[#B08D3C]" />
                  ))}
                </div>
                <span className="text-xs sm:text-sm font-semibold text-[#2B0A18]">
                  Invitaciones enviadas por WhatsApp y SMS
                </span>
                <span className="text-xs text-[#2B0A18]/60">
                  • Confirmaciones en tiempo real en tu panel
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
                <a
                  href="#comparison"
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-[#7A002A] to-[#9B113F] text-white text-base font-semibold shadow-xl shadow-[#7A002A]/25 hover:shadow-2xl hover:shadow-[#7A002A]/35 hover:-translate-y-0.5 active:translate-y-0 transition-all text-center"
                >
                  <Zap className="w-5 h-5 text-[#E5C158]" />
                  <span>Mira cómo funciona</span>
                </a>
                <a
                  href="#pricing"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border-2 border-[#2B0A18]/20 bg-white/70 text-[#2B0A18] text-base font-semibold hover:border-[#7A002A] hover:text-[#7A002A] hover:bg-white transition-all text-center"
                >
                  <span>Ver precios ($99 - $279)</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-[#2B0A18]/70">
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
                  Funciona en iPhone y Android
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
                  Panel de confirmaciones en vivo
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
                  Sin grupos de WhatsApp
                </span>
              </div>
            </div>

            {/* Right Column: Realistic SMS Messaging Chat Thread Simulator */}
            <div className="lg:col-span-5 flex justify-center items-center">
              <div className="relative w-full max-w-[340px] sm:max-w-[380px]">
                {/* iPhone Frame */}
                <div className="relative rounded-[44px] p-3.5 bg-gradient-to-b from-[#25282F] via-[#141519] to-[#0A0B0D] shadow-2xl shadow-black/50 border-4 border-[#3D404A]">
                  <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-end px-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#1e1e24] ring-1 ring-white/10" />
                  </div>

                  {/* Messages Canvas */}
                  <div className="relative rounded-[32px] overflow-hidden bg-[#ECE5DD] text-[#111B21] p-4 pt-12 pb-6 min-h-[580px] flex flex-col justify-between">
                    {/* Top iMessage Header */}
                    <div className="text-center pb-3 border-b border-black/10">
                      <div className="w-10 h-10 rounded-full bg-[#7A002A] text-white mx-auto flex items-center justify-center font-bold text-sm shadow">
                        C&amp;L
                      </div>
                      <p className="font-semibold text-xs text-black mt-1">Click &amp; Love</p>
                      <p className="text-[10px] text-black/50">WhatsApp</p>
                    </div>

                    {/* Chat Bubble Flow */}
                    <div className="space-y-3 my-auto py-2 text-xs">
                      {/* Outgoing Message from Host */}
                      <div className="flex flex-col items-end">
                        <div className="max-w-[85%] bg-[#DCF8C6] text-[#111B21] p-3 rounded-2xl rounded-tr-xs shadow-sm space-y-2">
                          <p className="leading-snug">
                            ¡Hola familia Morales! ✨ Están cordialmente invitados a nuestra celebración:
                          </p>
                          {/* Rich Card Attachment Preview */}
                          <div className="bg-white text-[#2B0A18] rounded-xl overflow-hidden shadow-inner border border-white/20">
                            <Image
                              src="/assets/home-real/blue-butterfly-real.webp"
                              alt="Vista previa de la invitación"
                              width={1600}
                              height={1066}
                              className="w-full h-24 object-cover"
                            />
                            <div className="p-2.5">
                              <p className="text-[10px] uppercase font-bold text-[#B08D3C]">
                                Invitación 3D
                              </p>
                              <p className="font-bold text-xs">Quinceañera de Valeria</p>
                              <p className="text-[10px] text-[#2B0A18]/60">
                                clickandlove.app/valeria-xv
                              </p>
                            </div>
                          </div>
                        </div>
                        <span className="text-[9px] text-black/40 mt-1 mr-1">Entregado • Ahora</span>
                      </div>

                      {/* Guest Instant Reply */}
                      <div className="flex flex-col items-start">
                        <div className="max-w-[80%] bg-[#E9E9EB] text-black p-3 rounded-2xl rounded-tl-xs shadow-sm">
                          <p className="leading-snug">
                            ¡Está hermosa! Abrimos el sobre 3D y confirmamos 4 pases 🎉
                          </p>
                        </div>
                        <span className="text-[9px] text-black/40 mt-1 ml-1">Leído 12:44 PM</span>
                      </div>

                      {/* Automated GPS Reminder Trigger */}
                      <div className="p-3 bg-white rounded-2xl border border-black/5 shadow-sm space-y-1.5">
                        <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirmación registrada en tu panel</span>
                        </div>
                        <p className="text-[10px] text-black/70">
                          Direcciones enviadas por SMS: <strong>Salón Rosewood</strong>
                        </p>
                        <div className="flex gap-2 pt-1">
                          <span className="text-[9px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">
                            Google Maps
                          </span>
                          <span className="text-[9px] px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-semibold">
                            Ruta en Google Maps
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Simulator Controller */}
                    <div className="bg-white/90 backdrop-blur-md rounded-2xl p-2.5 border border-black/10 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-black/80">Simula la respuesta:</span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setSimulatedStatus("read")}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold transition-all ${
                            simulatedStatus === "read"
                              ? "bg-[#25D366] text-white"
                              : "bg-black/5 text-black/70 hover:bg-black/10"
                          }`}
                        >
                          Leído
                        </button>
                        <button
                          onClick={() => setSimulatedStatus("confirmed")}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold transition-all ${
                            simulatedStatus === "confirmed"
                              ? "bg-emerald-600 text-white"
                              : "bg-black/5 text-black/70 hover:bg-black/10"
                          }`}
                        >
                          Confirmado
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ==================================================================== */}
      {/* 2B. INTRO ANSWER FIRST */}
      {/* ==================================================================== */}
      <section className="py-14 md:py-16 bg-[#FDFBF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl font-bold text-[#2B0A18] mb-5">
                ¿Qué es una invitación digital por WhatsApp?
              </h2>
              <p className="text-base sm:text-lg text-[#2B0A18]/80 leading-relaxed font-light">
                Una invitación digital por WhatsApp es un enlace personal que envías a cada invitado en su chat privado, sin crear grupos. Al tocarlo, tu invitado ve una vista previa con tu foto, abre un sobre 3D con música, revisa la fecha, el lugar y la ruta GPS, y confirma su asistencia por SMS en un toque, sin descargar ninguna app ni crear contraseña. Tú ves cada confirmación en tiempo real en tu panel, con los pases exactos de cada familia. Así evitas el papel perdido, los grupos molestos y las llamadas para confirmar.
              </p>
              <p className="text-base text-[#2B0A18]/70 leading-relaxed mt-5">
                Funciona para{" "}
                <Link href="/es/invitaciones-de-quinceanera" className="font-semibold text-[#7A002A] underline">
                  quinceañeras
                </Link>
                , bodas y galas. Si quieres el paso a paso de cómo mandarla sin crear grupos, lee nuestra{" "}
                <Link href="/blog/como-mandar-invitaciones-por-whatsapp" className="font-semibold text-[#7A002A] underline">
                  guía para mandar invitaciones por WhatsApp
                </Link>
                .
              </p>
            </div>
            <div className="lg:col-span-5">
              <Image
                src="/blog/xv-melisa-103.jpg"
                alt="Quinceañera con corona y ramo rojo, foto real de una invitación digital de Click and Love"
                width={1440}
                height={960}
                className="w-full h-auto rounded-3xl shadow-xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 3. BENTO GRID: WHY SMS BEATS PAPER & EMAIL */}
      {/* ==================================================================== */}
      <section id="comparison" className="py-20 md:py-24 bg-white border-y border-[#2B0A18]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-[#B08D3C] font-bold">
              La ventaja de WhatsApp + SMS
            </span>
            <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B0A18] mt-2 mb-4">
              Por qué enviar por WhatsApp y confirmar por SMS
            </h2>
            <p className="text-base sm:text-lg text-[#2B0A18]/70 font-light">
              WhatsApp es donde tu familia ya está. El SMS es donde confirman sin fricción. Así se combinan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {/* Card 1 (Large 2-col): 3-Way Channel Comparison */}
            <div className="md:col-span-2 rounded-3xl p-8 bg-[#FDFBF8] border border-[#2B0A18]/10 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-6">
                  <Zap className="w-6 h-6" />
                </div>
                <span className="text-xs uppercase font-bold text-[#B08D3C] tracking-wider">
                  Sin grupos, sin spam
                </span>
                <h3 className="font-['Playfair_Display',serif] text-2xl sm:text-3xl font-bold text-[#2B0A18] mt-1 mb-3">
                  WhatsApp personal vs. grupo vs. papel
                </h3>
                <p className="text-[#2B0A18]/75 text-sm sm:text-base leading-relaxed mb-6">
                  Crear un grupo de WhatsApp con 150 invitados termina en cadenas, stickers y gente saliéndose. Con Click &amp; Love cada invitado recibe su enlace personal en su chat privado, con vista previa de tu foto y fecha, y nadie ve los números de los demás.
                </p>

                {/* Technical Metric Bars */}
                <div className="space-y-4 bg-white p-5 rounded-2xl border border-[#2B0A18]/10 shadow-xs">
                  {/* SMS Bar */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-[#7A002A] flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5" />
                        WhatsApp personal con Click &amp; Love
                      </span>
                      <span className="text-emerald-700">Chat privado, sin grupo</span>
                    </div>
                    <div className="w-full h-3 bg-neutral-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#7A002A] to-emerald-600 rounded-full w-[98%]" />
                    </div>
                  </div>

                  {/* Email Bar */}
                  <div>
                    <div className="flex justify-between text-xs font-medium text-[#2B0A18]/70 mb-1">
                      <span className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" />
                        Grupo de WhatsApp con todos los invitados
                      </span>
                      <span>Cadenas y salidas del grupo</span>
                    </div>
                    <div className="w-full h-3 bg-neutral-100 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full w-[21%]" />
                    </div>
                  </div>

                  {/* Paper Bar */}
                  <div>
                    <div className="flex justify-between text-xs font-medium text-[#2B0A18]/70 mb-1">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Papel impreso y correo postal
                      </span>
                      <span>Semanas de espera y gasto de envío</span>
                    </div>
                    <div className="w-full h-3 bg-neutral-100 rounded-full overflow-hidden">
                      <div className="h-full bg-neutral-400 rounded-full w-[42%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: 1-Click Zero-Password Confirmation */}
            <div className="rounded-3xl p-8 bg-[#FDFBF8] border border-[#2B0A18]/10 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#B08D3C]/10 text-[#B08D3C] flex items-center justify-center mb-6">
                  <Lock className="w-6 h-6" />
                </div>
                <span className="text-xs uppercase font-bold text-[#B08D3C] tracking-wider">
                  El diferenciador
                </span>
                <h3 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#2B0A18] mt-1 mb-3">
                  Confirman por SMS, sin app ni contraseña
                </h3>
                <p className="text-[#2B0A18]/75 text-sm leading-relaxed mb-6">
                  Pedirle a los abuelos que instalen una app o recuerden una contraseña mata tus confirmaciones. Aquí el invitado toca el enlace, abre el sobre 3D en su navegador y confirma por SMS en un toque. Sin cuentas, sin descargas, sin contraseñas.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#2B0A18]/10 text-xs">
                <p className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  ¿Y si un invitado no usa WhatsApp?
                </p>
                <p className="text-[11px] text-[#2B0A18]/70 mt-1">
                  Recibe el mismo enlace por mensaje de texto (SMS) y confirma igual de fácil.
                </p>
              </div>
            </div>

            {/* Card 3: Automated Route & Driving Directions */}
            <div className="rounded-3xl p-8 bg-[#FDFBF8] border border-[#2B0A18]/10 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#7A002A]/10 text-[#7A002A] flex items-center justify-center mb-6">
                  <Navigation className="w-6 h-6" />
                </div>
                <span className="text-xs uppercase font-bold text-[#B08D3C] tracking-wider">
                  Logística inteligente
                </span>
                <h3 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#2B0A18] mt-1 mb-3">
                  Recordatorios con GPS por SMS
                </h3>
                <p className="text-[#2B0A18]/75 text-sm leading-relaxed mb-6">
                  No respondas &quot;¿cuál era la dirección?&quot; mientras te arreglas. Los invitados confirmados reciben un recordatorio por SMS con la ruta en Google Maps en un toque.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white border border-[#2B0A18]/10 flex items-center justify-between">
                  <span className="font-semibold">Recordatorio 3 días antes</span>
                  <span className="text-emerald-700 font-bold">Automático</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#2B0A18]/10 flex items-center justify-between">
                  <span className="font-semibold">Ruta al salón el día del evento</span>
                  <span className="text-emerald-700 font-bold">1-Tap GPS</span>
                </div>
              </div>
            </div>

            {/* Card 4 (Spans 2-col): Rich Unboxing Experience */}
            <div className="md:col-span-2 rounded-3xl p-8 bg-gradient-to-br from-[#2B0A18] to-[#1A050E] text-white shadow-xl flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white/10 text-[#E5C158] flex items-center justify-center mb-6 border border-white/10">
                  <Sparkles className="w-6 h-6" />
                </div>
                <span className="text-xs uppercase font-bold text-[#E5C158] tracking-wider">
                  Presentación de lujo
                </span>
                <h3 className="font-['Playfair_Display',serif] text-2xl sm:text-3xl font-bold text-white mt-1 mb-3">
                  Vista previa elegante y sobre 3D con sello de cera
                </h3>
                <p className="text-white/80 text-sm sm:text-base leading-relaxed max-w-2xl mb-6">
                  Al enviar tu enlace por WhatsApp, el chat muestra una vista previa con tu foto, el nombre del evento y la fecha. Al tocarla, el invitado abre el sobre 3D con música y confirma ahí mismo.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <p className="font-bold text-[#E5C158] mb-1">Vista previa en WhatsApp</p>
                    <p className="text-white/70 text-[11px]">Tu foto y fecha se ven en el chat antes de abrir.</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <p className="font-bold text-[#E5C158] mb-1">Música al abrir</p>
                    <p className="text-white/70 text-[11px]">Tu canción suena al abrir el sobre 3D.</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <p className="font-bold text-[#E5C158] mb-1">Pases por familia</p>
                    <p className="text-white/70 text-[11px]">Cada familia confirma solo sus pases asignados.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ==================================================================== */}
      {/* 3B. TABLA COMPARATIVA */}
      {/* ==================================================================== */}
      <section className="py-20 md:py-24 bg-[#FDFBF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-widest text-[#B08D3C] font-bold">
              Compara antes de decidir
            </span>
            <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B0A18] mt-2 mb-4">
              Click and Love vs. grupo de WhatsApp vs. invitación impresa
            </h2>
          </div>
          <div className="overflow-x-auto rounded-3xl border border-[#2B0A18]/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#2B0A18] text-white">
                  <th className="p-4 font-semibold"></th>
                  <th className="p-4 font-semibold">Click and Love</th>
                  <th className="p-4 font-semibold">Grupo de WhatsApp</th>
                  <th className="p-4 font-semibold">Invitación impresa</th>
                </tr>
              </thead>
              <tbody className="text-[#2B0A18]/80">
                <tr className="border-t border-[#2B0A18]/10">
                  <td className="p-4 font-semibold text-[#2B0A18]">Confirmación de asistencia</td>
                  <td className="p-4">Por SMS en un toque, directo en tu panel</td>
                  <td className="p-4">Respuestas sueltas entre cadenas y stickers</td>
                  <td className="p-4">Tarjeta de respuesta por correo, semanas después</td>
                </tr>
                <tr className="border-t border-[#2B0A18]/10">
                  <td className="p-4 font-semibold text-[#2B0A18]">Pases por familia</td>
                  <td className="p-4">Exactos: cada familia confirma solo los suyos</td>
                  <td className="p-4">Sin control, cualquiera reenvía el mensaje</td>
                  <td className="p-4">Difícil de controlar quién viene</td>
                </tr>
                <tr className="border-t border-[#2B0A18]/10">
                  <td className="p-4 font-semibold text-[#2B0A18]">Cambios de última hora</td>
                  <td className="p-4">Editas el enlace y todos ven lo nuevo</td>
                  <td className="p-4">Mensaje nuevo que se pierde en el chat</td>
                  <td className="p-4">Imposible, ya se imprimió</td>
                </tr>
                <tr className="border-t border-[#2B0A18]/10">
                  <td className="p-4 font-semibold text-[#2B0A18]">Costo</td>
                  <td className="p-4">Desde $99 pago único, invitados ilimitados</td>
                  <td className="p-4">Gratis, pero sin diseño ni control</td>
                  <td className="p-4">Impresión y envío por cada invitado</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 4. THREE-STEP WORKFLOW */}
      {/* ==================================================================== */}
      <section id="how-it-works" className="py-20 md:py-24 bg-[#FAF5EC]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-[#B08D3C] font-bold">
              Así de fácil
            </span>
            <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B0A18] mt-2 mb-4">
              Cómo funcionan las invitaciones por WhatsApp
            </h2>
            <p className="text-base sm:text-lg text-[#2B0A18]/70 font-light">
              Envía a 20 o 200 invitados en minutos, sin direcciones postales ni estampillas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-white border border-[#2B0A18]/10 shadow-sm flex flex-col justify-between group hover:border-[#7A002A]/40 transition-colors">
              <div>
                <span className="font-['Playfair_Display',serif] text-5xl font-bold text-[#B08D3C]/30 group-hover:text-[#B08D3C] transition-colors">
                  01
                </span>
                <h3 className="font-['Playfair_Display',serif] text-xl font-bold text-[#2B0A18] mt-4 mb-2">
                  Creamos tu enlace de invitación
                </h3>
                <p className="text-sm text-[#2B0A18]/75 leading-relaxed">
                  Elige tu diseño 3D favorito. Cargamos tus fotos, horarios de ceremonia y recepción, música y pases por familia en tu enlace personal.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#2B0A18]/10 text-xs font-semibold text-[#7A002A] flex items-center gap-1">
                <span>Lista en 48 horas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-[#2B0A18]/10 shadow-sm flex flex-col justify-between group hover:border-[#7A002A]/40 transition-colors">
              <div>
                <span className="font-['Playfair_Display',serif] text-5xl font-bold text-[#B08D3C]/30 group-hover:text-[#B08D3C] transition-colors">
                  02
                </span>
                <h3 className="font-['Playfair_Display',serif] text-xl font-bold text-[#2B0A18] mt-4 mb-2">
                  Envías por WhatsApp, sin grupos
                </h3>
                <p className="text-sm text-[#2B0A18]/75 leading-relaxed">
                  Desde tu teléfono, a cada contacto en su chat privado. Nada de grupos molestos: cada invitado ve la vista previa con tu foto y toca para abrir.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#2B0A18]/10 text-xs font-semibold text-[#7A002A] flex items-center gap-1">
                <span>Sin app ni cuenta para tus invitados</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-[#2B0A18]/10 shadow-sm flex flex-col justify-between group hover:border-[#7A002A]/40 transition-colors">
              <div>
                <span className="font-['Playfair_Display',serif] text-5xl font-bold text-[#B08D3C]/30 group-hover:text-[#B08D3C] transition-colors">
                  03
                </span>
                <h3 className="font-['Playfair_Display',serif] text-xl font-bold text-[#2B0A18] mt-4 mb-2">
                  Confirmaciones en vivo por SMS
                </h3>
                <p className="text-sm text-[#2B0A18]/75 leading-relaxed">
                  Abre tu panel privado desde el teléfono y mira quién confirmó por SMS, cuántos pases tomó y sus elecciones, en tiempo real.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#2B0A18]/10 text-xs font-semibold text-[#7A002A] flex items-center gap-1">
                <span>Conteo de invitados en tiempo real</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ==================================================================== */}
      {/* 4B. GUÍA PAA */}
      {/* ==================================================================== */}
      <section className="py-20 md:py-24 bg-white border-y border-[#2B0A18]/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-widest text-[#B08D3C] font-bold">
              Guía rápida
            </span>
            <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B0A18] mt-2 mb-4">
              Cómo enviar tu invitación por WhatsApp, paso a paso
            </h2>
          </div>

          <div className="space-y-12">
            <div>
              <h3 className="font-['Playfair_Display',serif] text-2xl sm:text-3xl font-bold text-[#2B0A18] mb-3">
                ¿Cómo enviar una invitación por WhatsApp?
              </h3>
              <p className="text-base text-[#2B0A18]/80 leading-relaxed">
                Se envía como un enlace personal en el chat privado de cada invitado, no en un grupo. Pegas el enlace, WhatsApp muestra la vista previa con tu foto y la fecha, y tu invitado toca para abrir el sobre 3D y confirmar por SMS.
              </p>
              <p className="text-base text-[#2B0A18]/70 leading-relaxed mt-3">
                Puedes mandarlo uno por uno o con lista de difusión para que cada quien lo reciba en su chat privado. Nadie ve los números de los demás y no se forma el grupo que todos terminan silenciando.
              </p>
            </div>

            <div>
              <h3 className="font-['Playfair_Display',serif] text-2xl sm:text-3xl font-bold text-[#2B0A18] mb-3">
                ¿Qué mensaje poner para enviar una invitación digital?
              </h3>
              <p className="text-base text-[#2B0A18]/80 leading-relaxed">
                Un mensaje corto y cálido, con el enlace al final y la petición de confirmar. Copia este ejemplo y cambia los datos por los de tu evento:
              </p>
              <blockquote className="mt-4 p-5 rounded-2xl bg-[#DCF8C6]/60 border border-[#25D366]/30 text-sm sm:text-base text-[#111B21] leading-relaxed">
                ¡Hola, familia! Con mucha alegría los invitamos a los XV años de Valeria, el sábado 12 de junio de 2027. Aquí está su invitación digital con todos los detalles y la ubicación: [tu enlace]. Por favor confirmen su asistencia tocando el botón de la invitación. ¡Los esperamos!
              </blockquote>
            </div>

            <div>
              <h3 className="font-['Playfair_Display',serif] text-2xl sm:text-3xl font-bold text-[#2B0A18] mb-3">
                ¿Cómo hacer una invitación digital para enviar por WhatsApp?
              </h3>
              <p className="text-base text-[#2B0A18]/80 leading-relaxed">
                Eliges un diseño, nos pasas tus fotos, fecha, lugar y lista de invitados con pases por familia, y en 48 horas recibes tu enlace listo para enviar. No diseñas nada ni peleas con plantillas: nosotros la armamos y tú solo la compartes.
              </p>
              <p className="text-base text-[#2B0A18]/70 leading-relaxed mt-3">
                Mira los diseños en las{" "}
                <Link href="/es/demo" className="font-semibold text-[#7A002A] underline">
                  demos en vivo
                </Link>
                {" "}y elige el que va con tu fiesta.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 5. PRICING TABLE */}
      {/* ==================================================================== */}
      <section id="pricing" className="py-20 md:py-24 bg-white border-y border-[#2B0A18]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-[#B08D3C] font-bold">
              Precio fijo, sin sorpresas
            </span>
            <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B0A18] mt-2 mb-4">
              Invitados ilimitados, sin cobro por mensaje
            </h2>
            <p className="text-base sm:text-lg text-[#2B0A18]/70 font-light">
              Otras plataformas cobran por cada mensaje o por invitado. En Click &amp; Love pagas una sola vez e invitas a quien quieras.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {/* Plan Express */}
            <div className="rounded-3xl p-8 bg-[#FDFBF8] border border-[#2B0A18]/15 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#2B0A18]">
                    Plan Express
                  </h3>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#B08D3C] bg-[#B08D3C]/10 px-2.5 py-1 rounded-full">
                    Esencial
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-4xl sm:text-5xl font-bold text-[#2B0A18]">$99</span>
                  <span className="text-xs text-[#2B0A18]/60 uppercase tracking-wider font-medium">
                    Pago único
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#2B0A18]/70 mb-6">
                  Tu invitación digital lista para compartir por WhatsApp a tu ritmo, con confirmación por SMS.
                </p>
                <ul className="space-y-3 text-xs sm:text-sm text-[#2B0A18]/85 mb-8">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>Enlace personal con vista previa en WhatsApp</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>Sobre 3D interactivo con música</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>Confirmación por SMS sin descargar app</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>Invitados ilimitados, sin cobro por contacto</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/es/precios"
                className="w-full py-3.5 rounded-xl border-2 border-[#7A002A] text-[#7A002A] font-bold text-sm hover:bg-[#7A002A] hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <span>Ver Plan Express ($99)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Plan Assisted */}
            <div className="rounded-3xl p-8 bg-[#FDFBF8] border border-[#2B0A18]/15 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#2B0A18]">
                    Plan Assisted
                  </h3>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#B08D3C] bg-[#B08D3C]/10 px-2.5 py-1 rounded-full">
                    Para empezar
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-4xl sm:text-5xl font-bold text-[#2B0A18]">$199</span>
                  <span className="text-xs text-[#2B0A18]/60 uppercase tracking-wider font-medium">
                    Pago único
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#2B0A18]/70 mb-6">
                  Ideal si quieres compartir tu enlace por WhatsApp y controlar las confirmaciones en tu panel en tiempo real.
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-[#2B0A18]/85 mb-8">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>Vista previa elegante en WhatsApp con tu foto</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>Sobre 3D interactivo con música</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>Confirmación por SMS sin descargar app</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>Panel de confirmaciones en vivo</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>Invitados ilimitados, sin cobro por contacto</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleCheckout("assisted")}
                disabled={checkoutLoading === "assisted"}
                className="w-full py-3.5 rounded-xl border-2 border-[#7A002A] text-[#7A002A] font-bold text-sm hover:bg-[#7A002A] hover:text-white transition-all flex items-center justify-center gap-2"
              >
                {checkoutLoading === "assisted" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Elegir Plan Assisted ($199)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Plan VIP */}
            <div className="rounded-3xl p-8 bg-gradient-to-b from-[#2B0A18] to-[#1A050E] text-white border-2 border-[#B08D3C] shadow-2xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-gradient-to-r from-[#B08D3C] to-[#E5C158] text-[#2B0A18] text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-md">
                El más pedido
              </div>

              <div>
                <div className="mb-4">
                  <h3 className="font-['Playfair_Display',serif] text-2xl font-bold text-white">
                    Plan VIP Concierge
                  </h3>
                  <span className="text-xs text-[#E5C158] font-semibold">
                    Acompañamiento total y recordatorios automáticos
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-4xl sm:text-5xl font-bold text-white">$279</span>
                  <span className="text-xs text-white/60 uppercase tracking-wider font-medium">
                    Pago único
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-white/70 mb-6">
                  Nos encargamos de todo: recordatorios automáticos por SMS, muro de fotos de invitados y atención prioritaria por WhatsApp.
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-white/90 mb-8">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#E5C158] mt-0.5 shrink-0" />
                    <span className="font-semibold text-white">Todo lo del Plan Assisted, MÁS:</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#E5C158] mt-0.5 shrink-0" />
                    <span>Recordatorios automáticos por SMS antes de la fecha límite</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#E5C158] mt-0.5 shrink-0" />
                    <span>Recordatorio con ruta GPS el día del evento</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#E5C158] mt-0.5 shrink-0" />
                    <span>Muro de fotos de invitados con código QR</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#E5C158] mt-0.5 shrink-0" />
                    <span>Save the Date digital incluido</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#E5C158] mt-0.5 shrink-0" />
                    <span>Atención directa por WhatsApp con nuestro equipo</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleCheckout("vip")}
                disabled={checkoutLoading === "vip"}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[#B08D3C] to-[#E5C158] text-[#2B0A18] font-bold text-sm shadow-lg hover:brightness-105 active:scale-98 transition-all flex items-center justify-center gap-2"
              >
                {checkoutLoading === "vip" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 fill-current" />
                    <span>Quiero el Plan VIP ($279)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-[#2B0A18]/70 mt-10">
            ¿Quieres comparar todos los planes?{" "}
            <Link href="/es/precios" className="font-semibold text-[#7A002A] underline">
              Ver precios completos
            </Link>
            {" "}o{" "}
            <Link href="/es/demo" className="font-semibold text-[#7A002A] underline">
              explorar las demos en vivo
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 6. FAQ SECTION */}
      {/* ==================================================================== */}
      <section id="faq" className="py-20 md:py-24 bg-[#FAF5EC]/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-[#B08D3C] font-bold">
              ¿Dudas?
            </span>
            <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B0A18] mt-2 mb-4">
              Preguntas frecuentes sobre invitaciones por WhatsApp
            </h2>
            <p className="text-base text-[#2B0A18]/70 font-light">
              Respuestas claras sobre el envío, los grupos y cómo confirman tus invitados.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "¿Necesito crear un grupo de WhatsApp para enviar mi invitación?",
                a: "No, y esa es la idea. Cada invitado recibe su enlace personal en su chat privado de WhatsApp, con vista previa de tu foto y la fecha. Nadie ve los números de los demás, no hay cadenas ni gente saliéndose del grupo.",
              },
              {
                q: "¿Mis invitados necesitan descargar una app o crear una cuenta?",
                a: "No. El enlace abre la invitación directo en el navegador del teléfono, con el sobre 3D y la música, y la confirmación se hace por SMS en un toque. Sin app, sin cuenta y sin contraseña.",
              },
              {
                q: "¿Y si un invitado no usa WhatsApp?",
                a: "Recibe el mismo enlace por mensaje de texto (SMS) y confirma igual de fácil. También funciona para familia fuera del país: el enlace abre en cualquier teléfono con internet.",
              },
              {
                q: "¿Cómo sé quién ya confirmó?",
                a: "Tienes un panel privado donde cada confirmación por SMS aparece al instante: nombre, teléfono y pases tomados, en tiempo real desde tu teléfono.",
              },
              {
                q: "¿Qué pasa si un invitado no responde?",
                a: "En el Plan VIP enviamos recordatorios automáticos por SMS antes de tu fecha límite, para cerrar tu lista sin perseguir a nadie por WhatsApp.",
              },
              {
                q: "¿Dónde puedo hacer mi invitación digital gratis?",
                a: "En Canva y otras plantillas gratis puedes armarla tú misma, y para algo sencillo funciona. Lo que lo gratis no te da es la confirmación automática: no sabes quién viene, no controlas los pases por familia y cada cambio lo tienes que reenviar. Aquí pagas porque te la hacemos nosotros, tus invitados confirman por SMS sin app y ves todo en tu panel en tiempo real.",
              },
            ].map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#2B0A18]/10 bg-white overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 focus:outline-none"
                >
                  <span className="font-semibold text-sm sm:text-base text-[#2B0A18]">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#B08D3C] shrink-0 transition-transform duration-300 ${
                      activeFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {activeFaq === idx && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-sm text-[#2B0A18]/75 leading-relaxed border-t border-[#2B0A18]/5 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 7. DARK LUXURY CONVERSION BANNER */}
      {/* ==================================================================== */}
      <section className="py-20 md:py-24 bg-gradient-to-b from-[#1A050E] to-[#100308] text-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="text-xs uppercase tracking-widest text-[#E5C158] font-bold">
            Lista en 48 horas
          </span>
          <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-3 mb-6">
            Empieza a recibir confirmaciones hoy
          </h2>
          <p className="text-base sm:text-lg text-white/75 font-light max-w-2xl mx-auto mb-10">
            ¿Quieres ver una demo en tu propio WhatsApp antes de decidir? Escríbenos y te la mandamos a tu teléfono.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <a
              href={WHATSAPP_URL} onClick={() => track("click_whatsapp", { origen: "landing", pagina: "es-invitaciones-por-texto" })}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-[#B08D3C] to-[#E5C158] text-[#2B0A18] font-bold text-sm shadow-xl hover:brightness-105 transition-all"
            >
              <MessageSquare className="w-4 h-4 fill-current" />
              <span>Quiero la demo en mi WhatsApp</span>
            </a>
            <a
              href={PHONE_TEL} onClick={() => track("click_llamar", { origen: "landing", pagina: "es-invitaciones-por-texto" })}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-white/20 bg-white/5 text-white font-semibold text-sm hover:bg-white/10 transition-all"
            >
              <Phone className="w-4 h-4 text-[#E5C158]" />
              <span>Llamar al {PHONE_DISPLAY}</span>
            </a>
          </div>

          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-white/50">
            <a href={PHONE_SMS} onClick={() => track("click_sms", { origen: "landing", pagina: "es-invitaciones-por-texto" })} className="hover:text-white transition-colors underline">
              O mándanos un SMS: (818) 299-4882
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
