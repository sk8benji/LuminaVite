"use client";

import { useState } from "react";
import { Check, Heart, ImagePlus, Loader2, X } from "lucide-react";

const TEXTOS = {
  es: {
    eyebrow: "Fotos de invitados",
    titulo: "Sube tus fotos de la fiesta",
    subtitulo: "Sin app y sin registro. Tus fotos van directo a la galería del anfitrión.",
    nombre: "Tu nombre (opcional)",
    nombrePh: "Ej. Familia López",
    mensaje: "Mensaje junto a tus fotos (opcional)",
    mensajePh: "Ej. ¡Qué noche tan hermosa!",
    elegir: "Elegir fotos o videos",
    subir: "Subir",
    subiendo: "Subiendo…",
    gracias: "¡Gracias! Tus fotos ya están en la galería.",
    subirMas: "Subir más fotos",
    soloMensaje: "O solo deja un mensaje de felicitación",
    enviarMensaje: "Enviar mensaje",
    mensajeEnviado: "¡Mensaje enviado! Gracias por tus buenos deseos.",
    verInvitacion: "Ver invitación",
    privacidad: "Tus fotos son tuyas. Solo el anfitrión verá la galería completa.",
    errorTipo: "Solo se aceptan fotos y videos cortos.",
    errorTamano: "supera el tamaño máximo (fotos 15 MB, videos 50 MB).",
    errorSubida: "No se pudo subir. Intenta de nuevo.",
    errorMensaje: "Escribe tu mensaje antes de enviar.",
    fotos: "fotos",
    videos: "videos",
  },
  en: {
    eyebrow: "Guest photos",
    titulo: "Upload your party photos",
    subtitulo: "No app, no sign-up. Your photos go straight to the host gallery.",
    nombre: "Your name (optional)",
    nombrePh: "E.g. Lopez Family",
    mensaje: "Message with your photos (optional)",
    mensajePh: "E.g. What a beautiful night!",
    elegir: "Choose photos or videos",
    subir: "Upload",
    subiendo: "Uploading…",
    gracias: "Thank you! Your photos are now in the gallery.",
    subirMas: "Upload more photos",
    soloMensaje: "Or just leave a congratulatory message",
    enviarMensaje: "Send message",
    mensajeEnviado: "Message sent! Thank you for your kind wishes.",
    verInvitacion: "View invitation",
    privacidad: "Your photos are yours. Only the host will see the full gallery.",
    errorTipo: "Only photos and short videos are accepted.",
    errorTamano: "exceeds the max size (photos 15 MB, videos 50 MB).",
    errorSubida: "Upload failed. Please try again.",
    errorMensaje: "Write your message before sending.",
    fotos: "photos",
    videos: "videos",
  },
};

// Mensajes NUEVOS, siempre en inglés (orden de Abraham, 2 dic 2026).
const EN = {
  retry: "Retry",
  errorConversion: "Couldn't convert this photo. Please try a JPEG instead.",
  errorConversionTamano: "Converted photo exceeds 15 MB. Please choose a smaller photo.",
  errorDemasiados: "Too many uploads at once. Please tap Retry in a moment.",
};

const MAX_FOTO_BYTES = 15 * 1024 * 1024;
const MAX_INTENTOS = 3;
const BACKOFF_MS = [1000, 2000];

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}


function esHeic(file: File) {
  return (
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    /\.hei[cf]$/i.test(file.name)
  );
}

type ErrorSubida = Error & { reintentable?: boolean };

function errorSubida(mensaje: string, reintentable: boolean): ErrorSubida {
  const e = new Error(mensaje) as ErrorSubida;
  e.reintentable = reintentable;
  return e;
}

type EstadoArchivo = {
  file: File;
  estado: "pendiente" | "subiendo" | "ok" | "error";
  error?: string;
};

export default function FotosUploadClient({
  slug,
  titulo,
  idiomaDefault,
}: {
  slug: string;
  titulo: string;
  idiomaDefault: "es" | "en";
}) {
  const [idioma, setIdioma] = useState<"es" | "en">(idiomaDefault);
  const t = TEXTOS[idioma];
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [archivos, setArchivos] = useState<EstadoArchivo[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const [exito, setExito] = useState(0);
  const [errorGeneral, setErrorGeneral] = useState("");
  const [mensajeEnviado, setMensajeEnviado] = useState(false);

  function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    setErrorGeneral("");
    const nuevos: EstadoArchivo[] = [];
    for (const f of files) {
      // Algunos navegadores no conocen .heic/.mov y reportan type vacío:
      // se acepta también por extensión para no rechazar el archivo antes
      // de la conversión HEIC.
      const ext = f.name.split(".").pop()?.toLowerCase() || "";
      const esVideo =
        f.type.startsWith("video/") || ext === "mov" || ext === "mp4" || ext === "webm";
      const esFoto =
        f.type.startsWith("image/") ||
        ["jpg", "jpeg", "png", "webp", "heic", "heif", "gif"].includes(ext);
      if (!esVideo && !esFoto) {
        setErrorGeneral(t.errorTipo);
        continue;
      }
      const max = esVideo ? 50 * 1024 * 1024 : MAX_FOTO_BYTES;
      if (f.size > max) {
        setErrorGeneral(`${f.name} ${t.errorTamano}`);
        continue;
      }
      nuevos.push({ file: f, estado: "pendiente" });
    }
    setArchivos((prev) => [...prev, ...nuevos]);
    e.target.value = "";
  }

  // HEIC/HEIF → JPEG en el navegador, antes de pedir la URL prefirmada.
  // heic2any se importa dinámico: solo se descarga cuando hace falta.
  async function convertirHeicSiHaceFalta(file: File): Promise<File> {
    if (!esHeic(file)) return file;
    let convertir: (opts: { blob: Blob; toType: string; quality: number }) => Promise<Blob | Blob[]>;
    try {
      const mod: any = await import("heic2any");
      convertir = mod.default ?? mod;
    } catch {
      throw errorSubida(EN.errorConversion, false);
    }
    let blob: Blob | Blob[];
    try {
      // Timeout de seguridad (15 s): si el Worker de conversión no
      // responde (p. ej. CSP), la promesa no se queda colgada para
      // siempre y el archivo pasa a error con reintento.
      blob = await Promise.race([
        convertir({ blob: file, toType: "image/jpeg", quality: 0.92 }),
        sleep(15000).then(() => {
          throw errorSubida(EN.errorConversion, false);
        }),
      ]);
    } catch (err) {
      if ((err as ErrorSubida)?.message === EN.errorConversion) throw err;
      throw errorSubida(EN.errorConversion, false);
    }
    const out = Array.isArray(blob) ? blob[0] : blob;
    if (!out) throw errorSubida(EN.errorConversion, false);
    const nombre = file.name.replace(/\.hei[cf]$/i, ".jpg");
    const convertido = new File([out], nombre, { type: "image/jpeg" });
    if (convertido.size > MAX_FOTO_BYTES) throw errorSubida(EN.errorConversionTamano, false);
    return convertido;
  }

  // Un intento completo: URL prefirmada → PUT a S3 → registro.
  // La URL prefirmada se pide NUEVA en cada intento (expira en 300 s).
  async function subirEnUnIntento(archivo: File): Promise<void> {
    let resUrl: Response;
    try {
      resUrl = await fetch(`/api/eventos/${encodeURIComponent(slug)}/fotos/upload-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: archivo.name,
          contentType: archivo.type,
          fileSize: archivo.size,
        }),
      });
    } catch {
      // Sin red / WiFi caído: reintentable.
      throw errorSubida(t.errorSubida, true);
    }
    let dataUrl: any = {};
    try {
      dataUrl = await resUrl.json();
    } catch {}
    if (!resUrl.ok || !dataUrl.uploadUrl) {
      const es429 = resUrl.status === 429;
      throw errorSubida(
        es429 ? EN.errorDemasiados : dataUrl.error || t.errorSubida,
        es429 || resUrl.status >= 500
      );
    }
    let resPut: Response;
    try {
      resPut = await fetch(dataUrl.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": archivo.type },
        body: archivo,
      });
    } catch {
      throw errorSubida(t.errorSubida, true);
    }
    if (!resPut.ok) {
      // 403 = URL prefirmada vencida (se pide una nueva al reintentar);
      // 429/5xx = transitorio.
      const reintentable =
        resPut.status === 403 || resPut.status === 429 || resPut.status >= 500;
      throw errorSubida(t.errorSubida, reintentable);
    }
    let resReg: Response;
    try {
      resReg = await fetch(`/api/eventos/${encodeURIComponent(slug)}/fotos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileKey: dataUrl.fileKey, nombre, mensaje }),
      });
    } catch {
      throw errorSubida(t.errorSubida, true);
    }
    let dataReg: any = {};
    try {
      dataReg = await resReg.json();
    } catch {}
    if (!resReg.ok || !dataReg.ok) {
      const es429 = resReg.status === 429;
      throw errorSubida(
        es429 ? EN.errorDemasiados : dataReg.error || t.errorSubida,
        es429 || resReg.status >= 500
      );
    }
  }

  // Sube un archivo con reintento automático (máx 3 intentos, backoff
  // 1 s → 2 s). La conversión HEIC se hace una sola vez, antes del
  // primer intento; el archivo convertido queda guardado en el estado.
  async function intentarSubida(item: EstadoArchivo): Promise<File> {
    const archivo = await convertirHeicSiHaceFalta(item.file);
    let ultimoError: ErrorSubida | null = null;
    for (let intento = 1; intento <= MAX_INTENTOS; intento++) {
      try {
        await subirEnUnIntento(archivo);
        return archivo;
      } catch (err: any) {
        ultimoError = err as ErrorSubida;
        const reintentable =
          (err as ErrorSubida)?.reintentable === true || err instanceof TypeError;
        if (!reintentable || intento === MAX_INTENTOS) throw err;
        await sleep(BACKOFF_MS[intento - 1] ?? 2000);
      }
    }
    throw ultimoError ?? errorSubida(t.errorSubida, false);
  }

  async function subirLista(items: EstadoArchivo[]) {
    if (items.length === 0 || subiendo) return;
    setSubiendo(true);
    setErrorGeneral("");
    let ok = 0;
    for (const item of items) {
      setArchivos((prev) =>
        prev.map((a) =>
          a.file === item.file ? { ...a, estado: "subiendo", error: undefined } : a
        )
      );
      try {
        const archivo = await intentarSubida(item);
        ok += 1;
        setArchivos((prev) =>
          prev.map((a) =>
            a.file === item.file ? { ...a, file: archivo, estado: "ok" } : a
          )
        );
      } catch (err: any) {
        setArchivos((prev) =>
          prev.map((a) =>
            a.file === item.file
              ? { ...a, estado: "error", error: err?.message || t.errorSubida }
              : a
          )
        );
      }
    }
    setSubiendo(false);
    if (ok > 0) setExito((v) => v + ok);
  }

  async function subirTodo() {
    await subirLista(archivos.filter((a) => a.estado === "pendiente" || a.estado === "error"));
  }

  async function reintentarArchivo(item: EstadoArchivo) {
    await subirLista([{ ...item, estado: "pendiente", error: undefined }]);
  }

  async function enviarSoloMensaje() {
    if (!mensaje.trim()) {
      setErrorGeneral(t.errorMensaje);
      return;
    }
    setErrorGeneral("");
    const res = await fetch(`/api/eventos/${encodeURIComponent(slug)}/fotos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo: "mensaje", mensaje, nombre }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErrorGeneral(data.error || t.errorSubida);
      return;
    }
    setMensajeEnviado(true);
    setMensaje("");
  }

  const pendientes = archivos.filter((a) => a.estado === "pendiente").length;
  const conError = archivos.filter((a) => a.estado === "error").length;
  const paraSubir = pendientes + conError;

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-5 py-8 sm:py-10">
      <div className="max-w-md mx-auto space-y-6">
        {/* Encabezado editorial: nombre del evento en script + selector ES | EN a la derecha */}
        <div className="flex items-start justify-between gap-4">
          <p className="font-script text-[32px] leading-none text-[#7A002A] pt-1">
            {titulo}
          </p>
          <div className="flex gap-1 bg-white border border-stone-200 rounded-full p-1 shadow-sm shrink-0">
            {(["es", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setIdioma(l)}
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  idioma === l ? "bg-[#7A002A] text-white" : "text-stone-500"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Detalle gráfico fino en vino/oro rosa */}
        <div className="flex items-center gap-3" aria-hidden>
          <span className="h-px flex-1 bg-[#C5A059]/50" />
          <span className="block h-1.5 w-1.5 rotate-45 bg-[#C5A059]" />
          <span className="h-px flex-1 bg-[#C5A059]/50" />
        </div>

        <div className="text-center space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-400">
            {t.eyebrow}
          </p>
          <h1 className="font-playfair text-[28px] leading-tight font-semibold text-stone-900">
            {t.titulo}
          </h1>
          <p className="text-[15px] text-stone-500">{t.subtitulo}</p>
        </div>

        {exito > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center space-y-3">
            <p className="font-semibold text-emerald-800">{t.gracias}</p>
            <button
              onClick={() => {
                setArchivos([]);
                setExito(0);
              }}
              className="px-5 py-2.5 rounded-full bg-emerald-700 text-white font-semibold text-sm"
            >
              {t.subirMas}
            </button>
          </div>
        )}

        {mensajeEnviado && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
            <p className="font-semibold text-emerald-800">{t.mensajeEnviado}</p>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 space-y-5 shadow-[0_2px_16px_rgba(122,0,42,0.06)]">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
              {t.nombre}
            </label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={t.nombrePh}
              className="w-full h-12 px-4 rounded-xl border border-stone-200 bg-white text-[15px] placeholder:text-stone-400 shadow-none focus:outline-none focus:border-[#7A002A] focus:ring-1 focus:ring-[#7A002A]/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
              {t.mensaje}
            </label>
            <input
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder={t.mensajePh}
              className="w-full h-12 px-4 rounded-xl border border-stone-200 bg-white text-[15px] placeholder:text-stone-400 shadow-none focus:outline-none focus:border-[#7A002A] focus:ring-1 focus:ring-[#7A002A]/20"
            />
          </div>

          <label className="flex items-center justify-center gap-2 w-full py-5 rounded-xl border border-[#E8B4C4]/70 bg-[#FDF7F8] text-center font-semibold text-[#7A002A] cursor-pointer transition hover:bg-[#FBEEF0]">
            <ImagePlus className="size-5" strokeWidth={1.5} />
            {t.elegir}
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={alElegir}
              className="hidden"
            />
          </label>

          {archivos.length > 0 && (
            <ul className="space-y-2 text-sm">
              {archivos.map((a, i) => (
                <li key={i} className="flex items-center justify-between gap-2 rounded-xl border border-stone-100 bg-stone-50/70 px-3 py-2.5">
                  <span className="truncate flex-1">{a.file.name}</span>
                  {a.estado === "ok" && <Check className="size-4 text-emerald-600 shrink-0" strokeWidth={3} />}
                  {a.estado === "subiendo" && <Loader2 className="size-4 text-stone-400 animate-spin shrink-0" />}
                  {a.estado === "error" && (
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="text-red-600 text-xs max-w-[160px] truncate">
                        {a.error || t.errorSubida}
                      </span>
                      <button
                        onClick={() => reintentarArchivo(a)}
                        disabled={subiendo}
                        className="px-3 py-1.5 rounded-full bg-[#7A002A] text-white text-xs font-bold disabled:opacity-50"
                      >
                        {EN.retry}
                      </button>
                    </span>
                  )}
                  {(a.estado === "pendiente" || a.estado === "error") && (
                    <button
                      onClick={() => setArchivos((prev) => prev.filter((x) => x.file !== a.file))}
                      className="text-stone-400 shrink-0"
                      aria-label="Remove"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {errorGeneral && <p className="text-sm font-semibold text-red-700">{errorGeneral}</p>}

          <button
            onClick={subirTodo}
            disabled={subiendo || paraSubir === 0}
            className="w-full h-12 rounded-full bg-[#7A002A] text-white font-semibold shadow-[0_8px_20px_rgba(122,0,42,0.25)] hover:bg-[#660022] disabled:opacity-50 disabled:shadow-none"
          >
            {subiendo ? t.subiendo : `${t.subir} (${paraSubir})`}
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-3 shadow-[0_2px_16px_rgba(122,0,42,0.06)]">
          <p className="font-semibold text-center text-stone-800">{t.soloMensaje}</p>
          <button
            onClick={enviarSoloMensaje}
            className="w-full h-12 rounded-full bg-white border border-[#7A002A]/30 text-[#7A002A] font-semibold hover:bg-[#FFF5F7]"
          >
            {t.enviarMensaje}
          </button>
        </div>

        <div className="space-y-3 pt-1">
          <p className="text-center text-xs text-stone-400">{t.privacidad}</p>
          <a
            href={`/${slug}`}
            className="block text-center text-sm font-semibold text-[#7A002A] underline underline-offset-4 decoration-[#7A002A]/30"
          >
            {t.verInvitacion}
          </a>
          <div className="flex items-center justify-center gap-1.5 pt-1">
            <Heart className="size-3.5 text-[#E8B4C4]" fill="#E8B4C4" />
            <span className="text-xs text-stone-400">
              Crafted by Click and Love · www.clickandlove.app
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
