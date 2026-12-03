"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { leerMuroMarco, type MuroMarco } from "@/lib/muro-marco";

export type FotoMuro = {
  id: string;
  url: string;
  tipo: string;
  nombre: string | null;
  mensaje: string | null;
  createdAt: string;
};

// El muro rota casi todo. Solo se filtra por extensión:
//   - foto .heic/.heif: Chrome no las renderiza (las nuevas se
//     convierten a JPEG al subir; las viejas quedan en álbum y panel).
//   - video .mov: SÍ rota — verificado 2 dic 2026: Chrome en Windows
//     reproduce el .mov de iPhone (H.264). Si algún navegador no lo
//     reproduce, el onError del <video> salta al siguiente sin congelar.
function esCompatibleParaMuro(f: FotoMuro): boolean {
  if (f.tipo === "mensaje") return true;
  const ext = f.url.split("?")[0].split(".").pop()?.toLowerCase() ?? "";
  if (f.tipo === "foto") return ext !== "heic" && ext !== "heif";
  return true;
}

// Marco del muro — DOS variantes, se elige desde el panel del anfitrión
// (GUEST PHOTOS) y se guarda en configPlantilla (muroMarco):
//   "vidrio"   → Opción A (Editorial / Glass): borde fino translúcido,
//                 sombra profunda y barra inferior de vidrio esmerilado
//                 con la dedicatoria integrada. Es el default.
//   "polaroid" → Opción B (Polaroid moderna): marco blanco marfil con
//                 espacio extra abajo, dedicatoria dentro del propio marco
//                 y ligera inclinación al entrar cada foto nueva.
// El muro lee la elección en cada ciclo de polling (15 s): al cambiarla
// en el panel, la TV cambia de marco sin recargar ni redesplegar.

// Oro rosa: acento de la dedicatoria y del borde del QR grande.
const ROSA = "#E8B4C4";

// Muro en vivo: vista web para TV/proyector/tablet (como el Photo Wall de
// Kululu, sin hardware especial). Avanza sola y se actualiza cada 15 s.
export default function MuroClient({
  slug,
  titulo,
  demoFotos,
  demoMarco,
}: {
  slug: string;
  titulo: string;
  // Solo para vista previa en dev: fotos fijas sin llamar a la API.
  demoFotos?: FotoMuro[];
  demoMarco?: MuroMarco;
}) {
  const [fotos, setFotos] = useState<FotoMuro[]>(demoFotos ?? []);
  const [marco, setMarco] = useState<MuroMarco>(demoMarco ?? "vidrio");
  const [idx, setIdx] = useState(0);
  const idxRef = useRef(0);
  const [qrGrande, setQrGrande] = useState("");
  const [qrMini, setQrMini] = useState("");
  const [enPantallaCompleta, setEnPantallaCompleta] = useState(false);

  const fotosUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/${slug}/fotos`
      : `/${slug}/fotos`;

  // Solo lo compatible rota en el carrusel (los .mov y HEIC quedan fuera
  // del muro pero siguen en el álbum y en el panel).
  const visibles = fotos.filter(esCompatibleParaMuro);

  // Avanza al siguiente elemento visible. La usa el temporizador de 8 s
  // y el onError del <video>: si un video falla, no se congela ni se
  // queda en negro, pasa al siguiente de inmediato.
  function avanzar() {
    if (visibles.length === 0) return;
    idxRef.current = (idxRef.current + 1) % visibles.length;
    setIdx(idxRef.current);
  }

  // QR para subir fotos (misma librería y patrón que el panel del anfitrión).
  useEffect(() => {
    QRCode.toDataURL(fotosUrl, { width: 240, margin: 1 })
      .then(setQrGrande)
      .catch(() => {});
    QRCode.toDataURL(fotosUrl, { width: 84, margin: 1 })
      .then(setQrMini)
      .catch(() => {});
  }, [fotosUrl]);

  useEffect(() => {
    if (demoFotos) return;
    let vivo = true;
    async function cargar() {
      try {
        const res = await fetch(`/api/eventos/${encodeURIComponent(slug)}/fotos`);
        const data = await res.json();
        if (!vivo || !res.ok) return;
        setFotos(data.fotos || []);
        // El marco se lee en cada ciclo: el cambio desde el panel llega
        // a la TV en ~15 s sin recargar.
        if (typeof data.muroMarco === "string") setMarco(leerMuroMarco({ muroMarco: data.muroMarco }));
      } catch {}
    }
    cargar();
    const t = setInterval(cargar, 15000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [slug, demoFotos]);

  useEffect(() => {
    if (visibles.length === 0) return;
    const t = setInterval(avanzar, 8000);
    return () => clearInterval(t);
  }, [visibles.length]);

  // Seguir el estado real de pantalla completa.
  useEffect(() => {
    function alCambiar() {
      setEnPantallaCompleta(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", alCambiar);
    return () => document.removeEventListener("fullscreenchange", alCambiar);
  }, []);

  const actual = visibles.length > 0 ? visibles[idx % visibles.length] : null;
  const vacio = visibles.length === 0;

  function pantallaCompleta() {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  // Inclinación de la Polaroid: alterna con cada foto nueva.
  const inclinacion = idx % 2 === 0 ? "rotate-1" : "-rotate-1";

  return (
    <main className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Fondo dinámico difuminado: la misma foto/video detrás, a pantalla completa */}
      {actual && actual.tipo === "foto" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`fondo-${actual.id}`}
          src={actual.url}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover blur-3xl scale-125 brightness-[0.4] pointer-events-none"
        />
      )}
      {actual && actual.tipo === "video" && (
        <video
          key={`fondo-${actual.id}`}
          src={actual.url}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover blur-3xl scale-125 brightness-[0.4] pointer-events-none"
        />
      )}
      {/* Sin foto que difuminar (vacío o solo dedicatoria): degradado cálido del tema */}
      {(!actual || actual.tipo === "mensaje") && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#3A1520_0%,#000000_65%)] pointer-events-none" />
      )}

      {/* Encabezado editorial centrado (solo con fotos) */}
      <header
        className={`absolute top-0 inset-x-0 z-20 transition-opacity duration-700 lg:hidden ${
          vacio ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <div className="flex flex-col items-center px-4 pt-14 pb-10 sm:px-20 sm:pt-5 bg-gradient-to-b from-black/70 to-transparent text-center">
          <h1 className="font-script text-[28px] sm:text-[32px] leading-none drop-shadow-md">{titulo}</h1>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-300">
            Live Photo Wall
          </p>
        </div>
      </header>

      {/* Columna izquierda en pantallas grandes (lg+): título arriba, QR abajo; en <lg manda el encabezado centrado */}
      <div
        className={`hidden lg:flex lg:fixed lg:left-8 lg:top-8 lg:bottom-8 z-20 flex-col justify-between transition-opacity duration-700 ${
          vacio ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <div>
          <h1 className="font-script text-3xl xl:text-4xl leading-none drop-shadow-md">{titulo}</h1>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-300">
            Live Photo Wall
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md px-3 py-2">
          {qrMini ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrMini}
              alt="QR para subir tu foto"
              className="h-[76px] w-[76px] rounded-lg bg-white p-1"
            />
          ) : (
            <div className="h-[76px] w-[76px] rounded-lg bg-white/20" />
          )}
          <div className="leading-tight">
            <p className="text-sm font-bold">Upload yours</p>
            <p className="text-xs text-stone-300">Scan and upload your photo</p>
            <p className="text-[11px] text-stone-400">ClickandLove.app</p>
          </div>
        </div>
      </div>

      {/* Controles superiores derechos: contador + pantalla completa (solo fuera de fullscreen; dentro se sale con Esc) */}
      {!enPantallaCompleta && (
      <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
        {!vacio && (
          <span className="text-xs text-stone-200 bg-white/10 backdrop-blur-md rounded-full px-3 py-1.5 border border-white/10">
            {visibles.length} {visibles.length === 1 ? "foto" : "fotos"}
          </span>
        )}
        <button
          onClick={pantallaCompleta}
          className="px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold border border-white/10 hover:bg-white/25"
        >
          Pantalla completa
        </button>
      </div>
      )}

      {/* Estado activo: carrusel, una foto a la vez */}
      <div
        className={`absolute inset-0 z-10 flex items-center justify-center px-4 pt-24 pb-28 lg:pt-16 lg:pb-36 transition-opacity duration-700 ${
          vacio ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        {actual && actual.tipo === "mensaje" && (
          <div className="max-w-2xl text-center space-y-4 px-6">
            <p className="font-cormorant italic text-3xl sm:text-5xl leading-snug">
              &ldquo;{actual.mensaje}&rdquo;
            </p>
            {actual.nombre && (
              <p className="font-semibold" style={{ color: ROSA }}>
                — Sent by {actual.nombre}
              </p>
            )}
          </div>
        )}

        {actual && actual.tipo === "foto" && marco === "vidrio" && (
          <div className="relative max-h-[74vh] [@media(min-width:1024px)_and_(max-height:849px)]:max-h-[71vh] [@media(min-width:1024px)_and_(min-height:850px)_and_(max-height:999px)]:max-h-[76vh] [@media(min-width:1024px)_and_(min-height:1000px)]:max-h-[82vh] max-w-full rounded-2xl border border-white/20 shadow-2xl overflow-hidden bg-white/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={actual.url} alt="" className="max-h-[74vh] [@media(min-width:1024px)_and_(max-height:849px)]:max-h-[71vh] [@media(min-width:1024px)_and_(min-height:850px)_and_(max-height:999px)]:max-h-[76vh] [@media(min-width:1024px)_and_(min-height:1000px)]:max-h-[82vh] max-w-full object-contain" />
            {(actual.mensaje || actual.nombre) && (
              <div className="absolute bottom-0 inset-x-0 backdrop-blur-md bg-black/35 border-t border-white/10 px-6 py-4 text-center">
                {actual.mensaje && (
                  <p className="font-cormorant italic text-[24px] leading-snug">
                    &ldquo;{actual.mensaje}&rdquo;
                  </p>
                )}
                {actual.nombre && (
                  <p className="mt-1 text-sm font-semibold" style={{ color: ROSA }}>
                    — Sent by {actual.nombre}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {actual && actual.tipo === "video" && marco === "vidrio" && (
          <div className="relative max-h-[74vh] [@media(min-width:1024px)_and_(max-height:849px)]:max-h-[71vh] [@media(min-width:1024px)_and_(min-height:850px)_and_(max-height:999px)]:max-h-[76vh] [@media(min-width:1024px)_and_(min-height:1000px)]:max-h-[82vh] max-w-full rounded-2xl border border-white/20 shadow-2xl overflow-hidden bg-white/5">
            <video
              key={actual.id}
              src={actual.url}
              autoPlay
              muted
              loop
              playsInline
              onError={avanzar}
              className="max-h-[74vh] [@media(min-width:1024px)_and_(max-height:849px)]:max-h-[71vh] [@media(min-width:1024px)_and_(min-height:850px)_and_(max-height:999px)]:max-h-[76vh] [@media(min-width:1024px)_and_(min-height:1000px)]:max-h-[82vh] max-w-full object-contain"
            />
            {(actual.mensaje || actual.nombre) && (
              <div className="absolute bottom-0 inset-x-0 backdrop-blur-md bg-black/35 border-t border-white/10 px-6 py-4 text-center">
                {actual.mensaje && (
                  <p className="font-cormorant italic text-[24px] leading-snug">
                    &ldquo;{actual.mensaje}&rdquo;
                  </p>
                )}
                {actual.nombre && (
                  <p className="mt-1 text-sm font-semibold" style={{ color: ROSA }}>
                    — Sent by {actual.nombre}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {actual && actual.tipo === "foto" && marco === "polaroid" && (
          <div
            className={`relative max-h-[78vh] [@media(min-width:1024px)_and_(max-height:849px)]:max-h-[71vh] [@media(min-width:1024px)_and_(min-height:850px)_and_(max-height:999px)]:max-h-[76vh] [@media(min-width:1024px)_and_(min-height:1000px)]:max-h-[82vh] max-w-full rounded-md bg-[#FAF6EF] text-stone-800 shadow-2xl p-3 pb-5 sm:p-4 sm:pb-6 ${inclinacion}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={actual.url} alt="" className="max-h-[58vh] [@media(min-width:1024px)_and_(max-height:849px)]:max-h-[52vh] [@media(min-width:1024px)_and_(min-height:850px)_and_(max-height:999px)]:max-h-[56vh] [@media(min-width:1024px)_and_(min-height:1000px)]:max-h-[60vh] max-w-full object-contain" />
            {(actual.mensaje || actual.nombre) && (
              <div className="w-0 min-w-full pt-3 px-1 text-center">
                {actual.mensaje && (
                  <p className="font-script text-[26px] leading-tight text-stone-700 break-words">
                    &ldquo;{actual.mensaje}&rdquo;
                  </p>
                )}
                {actual.nombre && (
                  <p className="mt-1 text-sm font-semibold text-[#B98A5A]">
                    — Sent by {actual.nombre}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {actual && actual.tipo === "video" && marco === "polaroid" && (
          <div
            className={`relative max-h-[78vh] [@media(min-width:1024px)_and_(max-height:849px)]:max-h-[71vh] [@media(min-width:1024px)_and_(min-height:850px)_and_(max-height:999px)]:max-h-[76vh] [@media(min-width:1024px)_and_(min-height:1000px)]:max-h-[82vh] max-w-full rounded-md bg-[#FAF6EF] text-stone-800 shadow-2xl p-3 pb-5 sm:p-4 sm:pb-6 ${inclinacion}`}
          >
            <video
              key={actual.id}
              src={actual.url}
              autoPlay
              muted
              loop
              playsInline
              onError={avanzar}
              className="max-h-[58vh] [@media(min-width:1024px)_and_(max-height:849px)]:max-h-[52vh] [@media(min-width:1024px)_and_(min-height:850px)_and_(max-height:999px)]:max-h-[56vh] [@media(min-width:1024px)_and_(min-height:1000px)]:max-h-[60vh] max-w-full object-contain"
            />
            {(actual.mensaje || actual.nombre) && (
              <div className="w-0 min-w-full pt-3 px-1 text-center">
                {actual.mensaje && (
                  <p className="font-script text-[26px] leading-tight text-stone-700 break-words">
                    &ldquo;{actual.mensaje}&rdquo;
                  </p>
                )}
                {actual.nombre && (
                  <p className="mt-1 text-sm font-semibold text-[#B98A5A]">
                    — Sent by {actual.nombre}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Estado vacío: bienvenida + QR protagonista */}
      <div
        className={`absolute inset-0 z-10 flex items-center justify-center px-4 py-10 transition-opacity duration-700 ${
          vacio ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="w-full max-w-xl rounded-3xl border border-white/20 bg-white/10 backdrop-blur-md p-8 text-center shadow-2xl">
          <h1 className="font-script text-5xl leading-tight drop-shadow-md">{titulo}</h1>
          <p className="mt-2 text-lg text-stone-200">Comparte tus fotos en vivo</p>
          <div
            className="mt-6 inline-block rounded-2xl bg-white p-3 border"
            style={{ borderColor: ROSA }}
          >
            {qrGrande ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrGrande} alt="QR para subir fotos" className="w-[240px] h-[240px]" />
            ) : (
              <div className="w-[240px] h-[240px]" />
            )}
          </div>
          <ol className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-sm text-stone-200">
            <li className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
                1
              </span>
              Escanea
            </li>
            <li className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
                2
              </span>
              Sube tu foto y dedicatoria
            </li>
            <li className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
                3
              </span>
              Mírala aquí en pantalla
            </li>
          </ol>
          <div className="mt-7 flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-white.png"
              alt="Click and Love"
              className="h-6 w-auto opacity-40"
            />
          </div>
        </div>
      </div>

      {/* QR compacto en esquina (solo con fotos) */}
      <div
        className={`absolute bottom-4 left-4 z-30 transition-opacity duration-700 lg:hidden ${
          vacio ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md px-3 py-2">
          {qrMini ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrMini}
              alt="QR para subir tu foto"
              className="h-[76px] w-[76px] rounded-lg bg-white p-1"
            />
          ) : (
            <div className="h-[76px] w-[76px] rounded-lg bg-white/20" />
          )}
          <div className="leading-tight">
            <p className="text-sm font-bold">Upload yours</p>
            <p className="text-xs text-stone-300">Scan and upload your photo</p>
            <p className="text-[11px] text-stone-400">ClickandLove.app</p>
          </div>
        </div>
      </div>

      {/* Tarjeta de crédito Click and Love al pie, a la derecha: oscura translúcida (sin enlace: se proyecta) */}
      <div className="absolute bottom-4 right-4 z-30 hidden lg:block lg:bottom-8 lg:right-8">
        <div className="flex flex-col items-center gap-1 px-5 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-lg">
          <span className="text-[0.68rem] tracking-wider uppercase font-medium text-[#E8B4C4]">
            Digital invitation crafted by
          </span>
          <span className="flex items-center gap-2">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0"
              fill="#E8B4C4"
              aria-hidden
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            <span className="font-script text-[22px] leading-none text-white">
              Click and Love
            </span>
          </span>
          <span className="text-xs font-semibold text-[#E8B4C4]">
            www.clickandlove.app
          </span>
        </div>
      </div>
    </main>
  );
}
