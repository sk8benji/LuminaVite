"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";

type FotoGaleria = {
  id: string;
  url: string;
  tipo: string;
  nombre: string | null;
  mensaje: string | null;
  createdAt: string;
  visibleEnMuro: boolean;
};

// Galería grande para la anfitriona: revisa TODAS las fotos de invitados
// y con UN CLIC oculta/muestra cada una en el muro en vivo (si algo sale
// roto o no debe verse). La foto oculta sigue en el álbum y en el ZIP;
// solo deja de rotar en el muro. Bilingüe ES/EN como el panel (mismo
// idioma guardado en localStorage: "panel_lang").
export default function GaleriaClient({
  slug,
  titulo,
  panelKey,
  demoFotos,
}: {
  slug: string;
  titulo: string;
  panelKey: string;
  // Solo para vista previa en dev: fotos fijas sin llamar a la API.
  demoFotos?: FotoGaleria[];
}) {
  const [fotos, setFotos] = useState<FotoGaleria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [cambiando, setCambiando] = useState<string | null>(null);
  const [lang, setLang] = useState<"es" | "en">("es");
  // Cambios en vuelo: el sondeo no pisa el cambio optimista.
  const cambiandoRef = useRef(0);

  const es = lang === "es";

  useEffect(() => {
    try {
      const saved = localStorage.getItem("panel_lang");
      if (saved === "en" || saved === "es") setLang(saved);
    } catch {}
  }, []);

  useEffect(() => {
    if (demoFotos) {
      setFotos(demoFotos);
      setCargando(false);
      return;
    }
    let vivo = true;
    async function cargar() {
      try {
        const res = await fetch(
          `/api/eventos/${encodeURIComponent(slug)}/fotos?todas=1`
        );
        const data = await res.json();
        if (vivo && res.ok && cambiandoRef.current === 0) {
          setFotos(
            (data.fotos || []).map((f: any) => ({
              ...f,
              visibleEnMuro: f.visibleEnMuro !== false,
            }))
          );
        }
      } catch {}
      if (vivo) setCargando(false);
    }
    cargar();
    const t = setInterval(cargar, 30000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [slug, demoFotos]);

  async function cambiarVisibilidad(id: string, visible: boolean) {
    const anterior = fotos.find((f) => f.id === id)?.visibleEnMuro;
    setFotos((prev) => prev.map((f) => (f.id === id ? { ...f, visibleEnMuro: visible } : f)));
    setCambiando(id);
    cambiandoRef.current += 1;
    try {
      const res = await fetch(
        `/api/eventos/${encodeURIComponent(slug)}/fotos/${encodeURIComponent(id)}?key=${encodeURIComponent(panelKey)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visibleEnMuro: visible }),
        }
      );
      if (!res.ok) throw new Error("No se pudo guardar.");
    } catch {
      // Revertir si el servidor no lo guardó.
      setFotos((prev) =>
        prev.map((f) => (f.id === id ? { ...f, visibleEnMuro: anterior !== false } : f))
      );
    } finally {
      setCambiando(null);
      cambiandoRef.current -= 1;
    }
  }

  const visibles = fotos.filter((f) => f.visibleEnMuro).length;

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <a
              href={`/${slug}/panel?key=${encodeURIComponent(panelKey)}`}
              className="inline-flex items-center gap-1 text-sm font-bold text-[#7A002A]"
            >
              <ArrowLeft className="w-4 h-4" />
              {es ? "Volver al panel" : "Back to panel"}
            </a>
            <h1 className="mt-2 text-2xl font-serif font-bold text-[#2C1F1B]">
              {es ? "Galería de fotos" : "Photo gallery"}
            </h1>
            <p className="text-sm text-stone-500">{titulo}</p>
          </div>
          <div className="flex gap-1 bg-white border border-stone-200 rounded-full p-1">
            {(["es", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => {
                  setLang(l);
                  try {
                    localStorage.setItem("panel_lang", l);
                  } catch {}
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  lang === l ? "bg-[#7A002A] text-white" : "text-stone-500"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8E3D9] shadow-xs space-y-1">
          <p className="text-sm font-bold text-[#2C1F1B]">
            {cargando
              ? es
                ? "Cargando fotos…"
                : "Loading photos…"
              : es
                ? `${visibles} de ${fotos.length} visibles en el muro`
                : `${visibles} of ${fotos.length} visible on the wall`}
          </p>
          <p className="text-sm text-stone-600">
            {es
              ? "Si una foto sale rota o no debe verse en la pantalla del salón, ocúltala con un clic. La foto sigue guardada en el álbum y en el ZIP; solo deja de salir en vivo."
              : "If a photo is broken or should not show on the party screen, hide it with one tap. The photo stays saved in the album and ZIP; it just stops showing live."}
          </p>
        </div>

        {!cargando && fotos.length === 0 && (
          <div className="bg-white p-8 rounded-2xl border border-[#E8E3D9] text-center">
            <p className="text-stone-500">
              {es ? "Aún no hay fotos de invitados." : "No guest photos yet."}
            </p>
          </div>
        )}

        {fotos.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {fotos.map((f) => (
              <div
                key={f.id}
                className={`relative rounded-2xl overflow-hidden border bg-white shadow-xs ${
                  f.visibleEnMuro ? "border-[#E8E3D9]" : "border-stone-300 opacity-60"
                }`}
              >
                <div className="relative">
                  {f.tipo === "video" ? (
                    <video
                      src={f.url}
                      muted
                      controls
                      preload="metadata"
                      className="w-full aspect-[4/3] object-cover bg-black"
                    />
                  ) : f.tipo === "mensaje" ? (
                    <div className="w-full aspect-[4/3] flex items-center justify-center p-5 text-center bg-[#FDF9F4]">
                      <p className="text-lg font-serif leading-snug">“{f.mensaje}”</p>
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={f.url}
                      alt=""
                      className="w-full aspect-[4/3] object-cover bg-stone-100"
                    />
                  )}
                  {!f.visibleEnMuro && (
                    <span className="absolute top-2 left-2 px-2 py-1 rounded-full bg-black/70 text-white text-xs font-bold">
                      {es ? "Oculta del live" : "Hidden from wall"}
                    </span>
                  )}
                </div>
                <div className="p-3 space-y-2">
                  {(f.nombre || f.mensaje) && f.tipo !== "mensaje" && (
                    <p className="text-sm text-stone-700">
                      {f.nombre ? <span className="font-bold">{f.nombre}</span> : null}
                      {f.nombre && f.mensaje ? " · " : ""}
                      {f.mensaje || ""}
                    </p>
                  )}
                  {f.tipo === "mensaje" && f.nombre && (
                    <p className="text-sm text-stone-700">
                      <span className="font-bold">{f.nombre}</span>
                    </p>
                  )}
                  <button
                    onClick={() => cambiarVisibilidad(f.id, !f.visibleEnMuro)}
                    disabled={cambiando === f.id}
                    className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-bold disabled:opacity-50 ${
                      f.visibleEnMuro
                        ? "bg-white border-2 border-[#7A002A] text-[#7A002A]"
                        : "bg-black text-white"
                    }`}
                  >
                    {cambiando === f.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : f.visibleEnMuro ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                    {cambiando === f.id
                      ? es
                        ? "Guardando…"
                        : "Saving…"
                      : f.visibleEnMuro
                        ? es
                          ? "Ocultar del live"
                          : "Hide from wall"
                        : es
                          ? "Mostrar en el live"
                          : "Show on wall"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
