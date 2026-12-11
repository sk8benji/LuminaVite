"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Calendar,
  Heart,
  Users,
  MapPin,
  Sliders,
  Gift,
  Clock,
  Crown,
  Hourglass,
  Video,
  Music,
  Upload,
  Loader2,
  Languages,
  Check,
  Plus,
  Trash2,
  Info,
  PhoneCall,
  Eye,
  Image as ImageIcon,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  Link2,
  Palette,
} from "lucide-react";
import { extractCleanMapUrl } from "@/lib/mapsUrlCleaner";
import { InvitationData } from "@/components/invitation/InvitationMobileView";
import { SECCIONES_QUINCE_ROSADO, SeccionId, isSectionEnabledInEvent, seccionesSoportadas, SECCIONES_SAVE_THE_DATE, esEstiloSaveTheDate, seccionesSoportadasStd, ordenSeccionesVisual, moverSeccionEnOrden, GRUPOS_QUINCE_ROSADO } from "@/config/templateSections";
import { TEMPLATES, TemplateId } from "@/lib/templates";
import { ELEGANT_ROSE_HITOS_DEFAULTS } from "@/lib/templates/elegantRoseAssets";
import MiniaturaConMeta from "@/components/admin/MiniaturaConMeta";
import RsvpTextosEditor from "@/components/dashboard/RsvpTextosEditor";

// Hora 12h ("6:19 PM") <-> 24h ("18:19") para el input type="time" de la
// hora de recepcion (se guarda en 12h, como la hora de la placa).
function hora12To24(h12: string): string {
  const m = h12.match(/(\d{1,2}):(\d{2})\s*([AP]M)?/i);
  if (!m) return "";
  let h = parseInt(m[1], 10);
  const min = m[2];
  const ap = (m[3] || "PM").toUpperCase();
  if (ap === "PM" && h < 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${min}`;
}
function hora24To12(h24: string): string {
  const m = h24.match(/(\d{1,2}):(\d{2})/);
  if (!m) return "";
  let h = parseInt(m[1], 10);
  const min = m[2];
  const ap = h >= 12 ? "PM" : "AM";
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${h}:${min} ${ap}`;
}

interface TemplateSectionBuilderProps {
  formData: InvitationData;
  updateField: (field: keyof InvitationData, value: any) => void;
  setFormData: React.Dispatch<React.SetStateAction<InvitationData>>;
  handleFileUpload: (
    e: React.ChangeEvent<HTMLInputElement>,
    field:
      | "fotoPortadaUrl"
      | "fotoInfanciaUrl"
      | "fotoActualUrl"
      | "musicaUrl"
      | "fotoCierreUrl"
      | "fotoZapato1Url"
      | "fotoZapato2Url"
      | "corteFotoDamas"
      | "corteFotoChambelanes"
      | "fotoFondoSobre"
      | "musicaFondoImagen"
      | "dedicatoriaFondoImagen"
      | "historiaFondoImagen"
      | "countdownFondoImagen"
      | "itinerarioFondoImagen"
      | "corteFondoImagen"
      | "detailsFondoImagen"
      | "rsvpFondoImagen"
      | `hitoFoto_${number}`,
    mediaType?: "images" | "audio"
  ) => Promise<void>;
  uploadingS3: boolean;
  uploadingField: string | null;
  uploadEstado?: { field: string; estado: "ok" | "error"; mensaje?: string } | null;
  formatFormalDate: (dateInput: string | Date, lang?: string) => any;
  computeRsvpPhrases: (eventDateInput: string | Date, dias: number) => any;
  // Cambio de fecha/hora: re-deriva fechaPlacaHora ES/EN, mes y fecha límite RSVP.
  onDateChange?: (newDateStr: string) => void;
  onOpenTemplatePicker?: () => void;
  // Sección activa controlada desde fuera (para sincronizar el preview del
  // teléfono). Si no se pasa, el builder usa su estado interno de siempre.
  activeSection?: string;
  onActiveSectionChange?: (id: string) => void;
}

function MapShortLinkTester({
  rawUrl,
  name,
  address,
  label,
  onAutoClean,
}: {
  rawUrl?: string | null;
  name?: string | null;
  address?: string | null;
  label: string;
  onAutoClean?: (cleaned: string) => void;
}) {
  const [shortUrl, setShortUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Auto-limpieza inmediata de iframes
  useEffect(() => {
    if (rawUrl && (rawUrl.includes("<iframe") || rawUrl.includes("<IFRAME")) && onAutoClean) {
      const cleaned = extractCleanMapUrl(rawUrl, name, address);
      if (cleaned && cleaned !== rawUrl) {
        onAutoClean(cleaned);
      }
    }
  }, [rawUrl, name, address, onAutoClean]);

  // Carga automática / sincronización del enlace corto
  useEffect(() => {
    if (!rawUrl && !name && !address) {
      setShortUrl("");
      return;
    }

    let isMounted = true;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/shorten", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: rawUrl, name, address }),
        });
        const data = await res.json();
        if (isMounted && data.shortUrl) {
          setShortUrl(data.shortUrl);
          if (data.cleanUrl && onAutoClean && rawUrl && (rawUrl.includes("<iframe") || rawUrl.includes("<IFRAME"))) {
            onAutoClean(data.cleanUrl);
          }
        }
      } catch (err) {
        console.warn("Aviso al auto-generar enlace corto:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [rawUrl, name, address, onAutoClean]);

  const handleManualRegenerate = async () => {
    if (!rawUrl && !name && !address) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: rawUrl, name, address }),
      });
      const data = await res.json();
      if (data.shortUrl) {
        setShortUrl(data.shortUrl);
        if (data.cleanUrl && onAutoClean && rawUrl && (rawUrl.includes("<iframe") || rawUrl.includes("<IFRAME"))) {
          onAutoClean(data.cleanUrl);
        }
      }
    } catch (err) {
      console.error("Error al generar short link:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!shortUrl) return;
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-3 p-3 rounded-xl bg-white border border-stone-200 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#7A002A]">
          <Link2 className="w-3.5 h-3.5 text-[#7A002A]" />
          <span>Enlace Corto para SMS ({label})</span>
        </div>
        <button
          type="button"
          onClick={handleManualRegenerate}
          disabled={loading || (!rawUrl && !name && !address)}
          className="px-2.5 py-1 rounded-lg bg-[#7A002A] hover:bg-[#600020] text-white text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer shadow-2xs"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-white" />
          )}
          <span>{shortUrl ? "Regenerar Enlace" : "Generar Enlace Corto"}</span>
        </button>
      </div>

      {shortUrl ? (
        <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 p-2.5 rounded-lg">
          <span className="font-mono text-stone-800 text-xs font-medium truncate flex-1 select-all">
            {shortUrl}
          </span>
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded-md bg-[#7A002A] hover:bg-[#600020] text-white text-xs font-bold flex items-center gap-1 transition shadow-2xs flex-shrink-0"
            title="Probar en Google Maps"
          >
            <span>Probar Enlace</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="px-2.5 py-1 rounded-md bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 text-xs font-semibold transition flex-shrink-0 cursor-pointer shadow-2xs"
          >
            {copied ? "¡Copiado!" : "Copiar"}
          </button>
        </div>
      ) : (
        <p className="text-[11px] text-gray-500 italic">
          {loading
            ? "Generando enlace corto optimizado..."
            : "Escribe la dirección, nombre o enlace para generar el link de mapas para SMS."}
        </p>
      )}
    </div>
  );
}

// Editor del fondo de una sección (Elegant Rose, Abraham 1 dic 2026):
// color (picker + hex) e imagen (subida a S3 + URL + miniatura). Sin tocar =
// el fondo de hoy; "Quitar" vacía el campo y vuelve el default. Con soloColor
// solo se edita el color (fondo general de la invitación).
function FondoSeccionEditor({
  titulo,
  descripcion,
  colorValue,
  onColorChange,
  imagenValue,
  onImagenChange,
  uploadKey,
  uploadingS3,
  uploadingField,
  uploadEstado,
  handleFileUpload,
  soloColor = false,
}: {
  titulo: string;
  descripcion: string;
  colorValue?: string;
  onColorChange: (v: string) => void;
  imagenValue?: string;
  onImagenChange?: (v: string) => void;
  uploadKey?:
    | "musicaFondoImagen"
    | "dedicatoriaFondoImagen"
    | "historiaFondoImagen"
    | "countdownFondoImagen"
    | "itinerarioFondoImagen"
    | "corteFondoImagen"
    | "detailsFondoImagen"
    | "rsvpFondoImagen";
  uploadingS3: boolean;
  uploadingField: string | null;
  uploadEstado?: { field: string; estado: "ok" | "error"; mensaje?: string } | null;
  handleFileUpload: (
    e: React.ChangeEvent<HTMLInputElement>,
    field:
      | "musicaFondoImagen"
      | "dedicatoriaFondoImagen"
      | "historiaFondoImagen"
      | "countdownFondoImagen"
      | "itinerarioFondoImagen"
      | "corteFondoImagen"
      | "detailsFondoImagen"
      | "rsvpFondoImagen"
  ) => Promise<void>;
  soloColor?: boolean;
}) {
  const pickerColor = /^#[0-9a-fA-F]{6}$/.test(colorValue || "")
    ? (colorValue as string)
    : "#1C1016";
  const subiendo = uploadingS3 && uploadingField === uploadKey;
  return (
    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
      <p className="text-xs font-bold text-gray-700">{titulo}</p>
      <p className="text-[11px] text-gray-500">{descripcion}</p>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={pickerColor}
          onChange={(e) => onColorChange(e.target.value)}
          className="w-10 h-10 rounded-xl border border-stone-300 cursor-pointer p-0.5 bg-white shrink-0"
        />
        <input
          type="text"
          value={colorValue || ""}
          onChange={(e) => onColorChange(e.target.value)}
          placeholder="#1C1016 (vacío = fondo de hoy)"
          className="px-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-mono uppercase w-36"
        />
        {colorValue && (
          <button
            type="button"
            onClick={() => onColorChange("")}
            className="text-[11px] font-bold text-red-600 hover:underline"
          >
            Quitar color
          </button>
        )}
      </div>
      {!soloColor && uploadKey && (
        <div className="flex flex-wrap items-center gap-2">
          {imagenValue ? (
            // eslint-disable-next-line @next/next/no-img-element
            <MiniaturaConMeta url={imagenValue} alt={titulo} imgClassName="w-20 h-14 object-cover rounded-xl border-2 border-white shadow-md shrink-0" />
          ) : (
            <div className="w-20 h-14 rounded-xl bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
              <ImageIcon className="w-6 h-6" />
            </div>
          )}
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer shadow-xs">
            {subiendo ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{subiendo ? "Subiendo..." : "Cambiar imagen"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, uploadKey)}
              disabled={uploadingS3}
              className="hidden"
            />
          </label>
          {uploadEstado?.field === uploadKey && uploadEstado.estado === "ok" && (
            <span className="text-[11px] font-bold text-emerald-700">✓ Imagen subida</span>
          )}
          {uploadEstado?.field === uploadKey && uploadEstado.estado === "error" && (
            <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
          )}
          <input
            type="text"
            value={imagenValue || ""}
            onChange={(e) => onImagenChange?.(e.target.value)}
            placeholder="O pega un enlace de imagen..."
            className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
          />
          {imagenValue && (
            <button
              type="button"
              onClick={() => onImagenChange?.("")}
              className="text-[11px] font-bold text-red-600 hover:underline"
            >
              Quitar imagen
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function TemplateSectionBuilder({
  formData,
  updateField,
  setFormData,
  handleFileUpload,
  uploadingS3,
  uploadingField,
  uploadEstado,
  formatFormalDate,
  computeRsvpPhrases,
  onDateChange,
  onOpenTemplatePicker,
  activeSection: activeSectionProp,
  onActiveSectionChange,
}: TemplateSectionBuilderProps) {
  // Una sección a la vez con menú vertical (igual que el editor de templates):
  // se acabó la pared de acordeones que abrumaba.
  const [internalSection, setInternalSection] = useState<string>(
    SECCIONES_QUINCE_ROSADO[0]?.id ?? "portada"
  );
  // Máster de secciones según el tipo de plantilla: el Save the Date tiene
  // su propio máster (6 secciones) y NUNCA se le ofrecen las 15 de
  // invitaciones. La sección activa siempre pertenece al máster vigente.
  const esStd = esEstiloSaveTheDate((formData as any).estiloPlantilla);
  const seccionesMaster = esStd ? SECCIONES_SAVE_THE_DATE : SECCIONES_QUINCE_ROSADO;
  const activeSectionRaw = activeSectionProp ?? internalSection;
  const activeSection = esStd
    ? SECCIONES_SAVE_THE_DATE.some((s) => s.id === activeSectionRaw)
      ? activeSectionRaw
      : "sobre"
    : activeSectionRaw;
  const setActiveSection = onActiveSectionChange ?? setInternalSection;
  // Sincronización plantilla-secciones: la plantilla actual solo soporta
  // algunos bloques; el resto se muestra desactivado y no se puede editar,
  // porque la plantilla nunca los mostraría aunque se suba una foto.
  const seccionesSoportadasIds = esStd
    ? seccionesSoportadasStd((formData as any).estiloPlantilla)
    : seccionesSoportadas((formData as any).estiloPlantilla);
  const esSeccionSoportada = (id: string) =>
    (seccionesSoportadasIds as string[]).includes(id);
  // Orden de secciones (paso 6): solo Quince Rosado lo aplica hoy — los
  // demás templates muestran el orden de máster y no ofrecen subir/bajar.
  // La portada va fija arriba; las secciones que comparten envoltorio en
  // el JSX se mueven juntas (su grupo).
  const admiteReorden = !esStd && (formData as any).estiloPlantilla === "QUINCE_ROSADO";
  const seccionesOrdenadas = admiteReorden
    ? ordenSeccionesVisual((formData as any).estiloPlantilla, formData.configPlantilla)
        .map((id) => seccionesMaster.find((s) => s.id === id))
        .filter((s): s is (typeof seccionesMaster)[number] => Boolean(s))
    : [...seccionesMaster];
  const grupoDeSeccion = (id: string) =>
    GRUPOS_QUINCE_ROSADO.findIndex((g) => g.includes(id as SeccionId));
  const moverSeccion = (id: string, dir: -1 | 1) => {
    const ordenActual = ordenSeccionesVisual((formData as any).estiloPlantilla, formData.configPlantilla);
    const next = moverSeccionEnOrden((formData as any).estiloPlantilla, ordenActual, id as SeccionId, dir);
    if (!next) return;
    updateField("configPlantilla", { ...(formData.configPlantilla || {}), ordenSecciones: next });
  };
  const activeSectionIndex = Math.max(
    0,
    seccionesOrdenadas.findIndex((s) => s.id === activeSection)
  );
  const activeSectionDef =
    seccionesOrdenadas[activeSectionIndex] ?? seccionesOrdenadas[0];

  // Historia / Growing Up (Elegant Rose): lista editable de hitos.
  // Sin hitos guardados se muestran los 5 por defecto del template; la
  // primera edición materializa la lista en configPlantilla.hitosVida.
  const hitosGuardadosEditor = ((formData.configPlantilla as any)?.hitosVida as
    | Array<{
        anio: string;
        titulo: string;
        tituloEn?: string;
        texto: string;
        textoEn?: string;
        fotoUrl?: string;
      }>
    | undefined);
  // hitosVida undefined (nunca tocado) = los 5 originales; [] explícito
  // = lista vacía (la sección Historia no se muestra en la invitación).
  // Antes el [] volvía a los defaults en el editor y el invitado veía
  // hitos aunque se hubieran borrado todos.
  const hitosEditor =
    hitosGuardadosEditor !== undefined
      ? hitosGuardadosEditor
      : ELEGANT_ROSE_HITOS_DEFAULTS.map((d) => ({
          anio: d.fecha,
          titulo: d.tituloEs,
          tituloEn: d.tituloEn,
          texto: d.textoEs,
          textoEn: d.textoEn,
          fotoUrl: d.foto,
        }));
  const setHitosEditor = (
    next: Array<{
      anio: string;
      titulo: string;
      tituloEn?: string;
      texto: string;
      textoEn?: string;
      fotoUrl?: string;
    }>
  ) => {
    const cp = { ...((formData as any).configPlantilla || {}) };
    cp.hitosVida = next;
    updateField("configPlantilla", cp);
  };

  // Auto-limpieza en carga de URLs de mapas si contienen código <iframe> residual
  useEffect(() => {
    if (
      formData.ceremoniaMapUrl &&
      (formData.ceremoniaMapUrl.includes("<iframe") || formData.ceremoniaMapUrl.includes("<IFRAME"))
    ) {
      const cleanMisa = extractCleanMapUrl(
        formData.ceremoniaMapUrl,
        formData.ceremoniaNombre,
        formData.ceremoniaDireccion
      );
      if (cleanMisa && cleanMisa !== formData.ceremoniaMapUrl) {
        updateField("ceremoniaMapUrl", cleanMisa);
      }
    }
    if (
      formData.recepcionMapUrl &&
      (formData.recepcionMapUrl.includes("<iframe") || formData.recepcionMapUrl.includes("<IFRAME"))
    ) {
      const cleanSalon = extractCleanMapUrl(
        formData.recepcionMapUrl,
        formData.recepcionNombre,
        formData.recepcionDireccion
      );
      if (cleanSalon && cleanSalon !== formData.recepcionMapUrl) {
        updateField("recepcionMapUrl", cleanSalon);
      }
    }
  }, [
    formData.ceremoniaMapUrl,
    formData.recepcionMapUrl,
    formData.ceremoniaNombre,
    formData.ceremoniaDireccion,
    formData.recepcionNombre,
    formData.recepcionDireccion,
    updateField,
  ]);

  const [translatingField, setTranslatingField] = useState<string | null>(null);

  // Helper para traducir cualquier texto usando OpenAI o servicio de traducción con fallback
  const translateWithAi = async (
    text: string,
    targetField: keyof InvitationData,
    targetLang: "en" | "es" = "en"
  ) => {
    let sourceText = (text || "").trim();

    // Si el texto de origen está vacío, sugerir texto temático predeterminado
    if (!sourceText) {
      if (targetField === "frasePersonalizadaEn") {
        sourceText =
          formData.frasePersonalizada ||
          "Hoy comienzo a escribir un nuevo capítulo al dejar atrás mi niñez para convertirme en mujer. En este día tan especial, rodeada del cariño de quienes más quiero, sería un honor contar con tu presencia para celebrar un momento que guardaré por siempre en mi corazón.";
        if (!formData.frasePersonalizada) {
          updateField("frasePersonalizada", sourceText);
        }
      } else if (targetField === "dressCodeNotaEn") {
        sourceText =
          formData.dressCodeNota ||
          "Nos encantaría contar con tu presencia vistiendo de rigurosa etiqueta formal.";
        if (!formData.dressCodeNota) {
          updateField("dressCodeNota", sourceText);
        }
      } else if (targetField === "regalosMensajeEn") {
        sourceText =
          formData.regalosMensaje ||
          "Tu presencia es nuestro mejor regalo. Disponemos de un cofre para lluvia de sobres en la recepción.";
        if (!formData.regalosMensaje) {
          updateField("regalosMensaje", sourceText);
        }
      }
    }

    if (!sourceText) return;
    setTranslatingField(String(targetField));

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sourceText, targetLang }),
      });
      const data = await res.json();
      if (data.translatedText) {
        updateField(targetField, data.translatedText);
      } else if (targetField === "frasePersonalizadaEn") {
        updateField(
          "frasePersonalizadaEn",
          "Today I begin to write a new chapter as I leave childhood behind to become a young woman. On this special day, surrounded by the love of those I cherish most, it would be an honor to have your presence to celebrate a moment I will keep in my heart forever."
        );
      }
    } catch (err) {
      console.error("Error al traducir con IA:", err);
      if (targetField === "frasePersonalizadaEn") {
        updateField(
          "frasePersonalizadaEn",
          "Today I begin to write a new chapter as I leave childhood behind to become a young woman. On this special day, surrounded by the love of those I cherish most, it would be an honor to have your presence to celebrate a moment I will keep in my heart forever."
        );
      }
    } finally {
      setTranslatingField(null);
    }
  };

  // Helper para traducir todos los títulos del itinerario en lote
  const [translatingAllItinerario, setTranslatingAllItinerario] = useState(false);
  const handleTranslateAllItinerario = async () => {
    const list = formData.itinerarioJson || [];
    if (!Array.isArray(list) || list.length === 0) return;
    setTranslatingAllItinerario(true);
    try {
      const updatedList = await Promise.all(
        list.map(async (item: any) => {
          if (!item.titulo) return item;
          try {
            const res = await fetch("/api/translate", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text: item.titulo, targetLang: "en" }),
            });
            const data = await res.json();
            return { ...item, tituloEn: data.translatedText || item.tituloEn || item.titulo };
          } catch {
            return item;
          }
        })
      );
      updateField("itinerarioJson", updatedList);
    } finally {
      setTranslatingAllItinerario(false);
    }
  };

  // Hospedaje (Sec. 18): inserta etiquetas HTML en el textarea (ES o EN),
  // en la posición del cursor o envolviendo el texto seleccionado — como el
  // editor de WordPress. El texto se guarda tal cual y la invitación lo
  // muestra formateado (se limpia con DOMPurify al renderizar).
  const insertarEtiquetaHospedaje = (
    campo: "accommodationTexto" | "accommodationTextoEn",
    apertura: string,
    cierre: string
  ) => {
    const id = campo === "accommodationTexto" ? "hospedaje-es" : "hospedaje-en";
    const valor = ((formData.configPlantilla as any)?.[campo] ?? "") as string;
    const ta = document.getElementById(id) as HTMLTextAreaElement | null;
    const ini = ta?.selectionStart ?? valor.length;
    const fin = ta?.selectionEnd ?? valor.length;
    const cp = { ...((formData as any).configPlantilla || {}) };
    cp[campo] =
      valor.slice(0, ini) + apertura + valor.slice(ini, fin) + cierre + valor.slice(fin);
    updateField("configPlantilla", cp);
    requestAnimationFrame(() => {
      const t2 = document.getElementById(id) as HTMLTextAreaElement | null;
      if (t2) {
        t2.focus();
        t2.setSelectionRange(ini + apertura.length, fin + apertura.length);
      }
    });
  };

  // Barra de formato (negrita, cursiva, salto, párrafo, alineación) para un
  // campo de Hospedaje. Los botones insertan la etiqueta en el cursor.
  const renderBarraFormatoHospedaje = (
    campo: "accommodationTexto" | "accommodationTextoEn"
  ) => {
    const btn =
      "px-2 py-1 text-xs rounded-md border border-gray-200 bg-white text-gray-700 hover:bg-gray-50";
    return (
      <div className="flex flex-wrap gap-1 mb-1.5">
        <button type="button" title="Negrita (envuelve el texto seleccionado)" className={`${btn} font-bold`} onClick={() => insertarEtiquetaHospedaje(campo, "<b>", "</b>")}>B</button>
        <button type="button" title="Cursiva (envuelve el texto seleccionado)" className={`${btn} italic`} onClick={() => insertarEtiquetaHospedaje(campo, "<i>", "</i>")}>I</button>
        <button type="button" title="Salto de línea (espacio entre renglones)" className={btn} onClick={() => insertarEtiquetaHospedaje(campo, "<br>", "")}>Salto</button>
        <button type="button" title="Párrafo (bloque con espacio debajo)" className={btn} onClick={() => insertarEtiquetaHospedaje(campo, "<p>", "</p>")}>Párrafo</button>
        <button type="button" title="Alinear a la izquierda" className={btn} onClick={() => insertarEtiquetaHospedaje(campo, '<p style="text-align:left">', "</p>")}>Izq.</button>
        <button type="button" title="Centrar" className={btn} onClick={() => insertarEtiquetaHospedaje(campo, '<p style="text-align:center">', "</p>")}>Centro</button>
        <button type="button" title="Alinear a la derecha" className={btn} onClick={() => insertarEtiquetaHospedaje(campo, '<p style="text-align:right">', "</p>")}>Der.</button>
      </div>
    );
  };

  // Helper para verificar si una sección está activa
  const checkSectionEnabled = (sectionId: SeccionId): boolean => {
    return isSectionEnabledInEvent(sectionId, formData.configPlantilla, {
      mostrarFrasePersonalizada: formData.mostrarFrasePersonalizada,
      mostrarFechaPlacaHora: formData.mostrarFechaPlacaHora,
      mostrarDressCode: formData.mostrarDressCode,
      mostrarMesaRegalos: formData.mostrarMesaRegalos,
      permitirConfirmacionTelefono: formData.permitirConfirmacionTelefono,
    });
  };

  // Helper para alternar switch de una sección
  const toggleSectionSwitch = (sectionId: SeccionId) => {
    const currentEnabled = checkSectionEnabled(sectionId);
    const nextEnabled = !currentEnabled;

    setFormData((prev) => {
      const currentConfig = prev.configPlantilla || {};
      const currentSec = (currentConfig as any).secciones || {};

      const nextConfig = {
        ...currentConfig,
        secciones: {
          ...currentSec,
          [sectionId]: { enabled: nextEnabled },
        },
      };

      const updates: Partial<InvitationData> = {
        configPlantilla: nextConfig,
      };

      // Sincronizar columnas nativas existentes para compatibilidad total
      if (sectionId === "dedicatoria") {
        updates.mostrarFrasePersonalizada = nextEnabled;
      }
      if (sectionId === "medallonFecha") {
        updates.mostrarFechaPlacaHora = nextEnabled;
      }
      if (sectionId === "dressCode") {
        updates.mostrarDressCode = nextEnabled;
      }
      if (sectionId === "mesaRegalos") {
        updates.mostrarMesaRegalos = nextEnabled;
      }

      return {
        ...prev,
        ...updates,
      };
    });
  };

  // Helper de iconos
  const renderIcon = (icono: string, className = "w-5 h-5") => {
    switch (icono) {
      case "Sparkles":
        return <Sparkles className={className} />;
      case "Calendar":
        return <Calendar className={className} />;
      case "Heart":
        return <Heart className={className} />;
      case "Users":
        return <Users className={className} />;
      case "MapPin":
        return <MapPin className={className} />;
      case "Sliders":
        return <Sliders className={className} />;
      case "Gift":
        return <Gift className={className} />;
      case "Clock":
        return <Clock className={className} />;
      case "Crown":
        return <Crown className={className} />;
      case "Hourglass":
        return <Hourglass className={className} />;
      case "Video":
        return <Video className={className} />;
      case "Music":
        return <Music className={className} />;
      case "Image":
        return <ImageIcon className={className} />;
      default:
        return <Sparkles className={className} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* ── BANNER DE PLANTILLA ACTIVA Y SELECTOR VISUAL ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 rounded-2xl bg-white border border-stone-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#7A002A] text-white flex items-center justify-center shadow-xs shrink-0">
            <Palette className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                Diseño / Plantilla en Edición
              </span>
              <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-stone-100 text-stone-600 border border-stone-200">
                {formData.estiloPlantilla || "QUINCE_ROSADO"}
              </span>
            </div>
            <p className="text-sm font-bold text-stone-900 mt-0.5">
              {TEMPLATES[formData.estiloPlantilla as TemplateId]?.name || formData.estiloPlantilla}
            </p>
          </div>
        </div>

        {onOpenTemplatePicker && (
          <button
            type="button"
            onClick={onOpenTemplatePicker}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7A002A] hover:bg-[#600020] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>Cambiar Plantilla</span>
          </button>
        )}
      </div>

      {/* ── ENCABEZADO DISCRETO DEL ORGANIZADOR + ACCIONES ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-stone-900">
            Secciones de la invitación
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Activa o desactiva cada bloque con el interruptor y edita sus contenidos en español e inglés. Las secciones que tu plantilla no incluye aparecen marcadas y no se pueden editar.
          </p>
        </div>

        {/* Indicador de paso (como el editor de templates) */}
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-xs font-bold text-stone-700 bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-lg">
            Paso {activeSectionIndex + 1} de {seccionesOrdenadas.length}:{" "}
            {activeSectionDef?.label}
          </span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          LISTADO ORDENADO DE LAS 14 SECCIONES
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Menú vertical de secciones (como el editor de templates) */}
        <div className="md:col-span-4 xl:col-span-3 space-y-1.5 bg-stone-100 p-2 rounded-2xl border border-stone-200">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-3 py-1 block">
            Secciones de la Invitación
          </span>
          {seccionesOrdenadas.map((sec, idx) => {
            // En STD no hay interruptor en este editor: las secciones se
            // prenden/apagan en el tablero de Save the Date.
            const isEnabled = esStd ? true : checkSectionEnabled(sec.id as SeccionId);
            const isActive = activeSection === sec.id;
            const isSupported = esSeccionSoportada(sec.id);
            const grupoIdx = admiteReorden ? grupoDeSeccion(sec.id) : -1;
            const puedeSubir = admiteReorden && grupoIdx > 0;
            const puedeBajar = admiteReorden && grupoIdx >= 0 && grupoIdx < GRUPOS_QUINCE_ROSADO.length - 1;
            return (
              <div key={sec.id} className="flex items-center gap-1">
              <button
                type="button"
                disabled={!isSupported}
                onClick={() => { if (isSupported) setActiveSection(sec.id); }}
                className={`flex-1 min-w-0 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition text-left ${
                  isSupported ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                } ${
                  isActive
                    ? "bg-white shadow-sm border border-stone-200 text-stone-900"
                    : "text-stone-600 hover:bg-white/70"
                } ${isEnabled ? "" : "opacity-60"}`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive
                      ? "bg-[#7A002A] text-white"
                      : "bg-white text-stone-500 border border-stone-200"
                  }`}
                >
                  {renderIcon(sec.icono, "w-4 h-4")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">
                    {idx + 1}. {sec.label}
                  </span>
                  {!isEnabled && (
                    <span className="block text-[10px] font-medium text-stone-400">
                      Desactivada
                    </span>
                  )}
                  {!isSupported && (
                    <span className="block text-[10px] font-medium text-stone-400">
                      No incluida en esta plantilla
                    </span>
                  )}
                </span>
              </button>
              {admiteReorden && isSupported && (
                <span className="flex flex-col shrink-0">
                  <button
                    type="button"
                    title="Subir sección"
                    aria-label={`Subir ${sec.label}`}
                    disabled={!puedeSubir}
                    onClick={(e) => { e.stopPropagation(); moverSeccion(sec.id, -1); }}
                    className="p-0.5 rounded text-stone-500 hover:bg-white hover:text-stone-900 disabled:opacity-25 disabled:cursor-not-allowed"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    title="Bajar sección"
                    aria-label={`Bajar ${sec.label}`}
                    disabled={!puedeBajar}
                    onClick={(e) => { e.stopPropagation(); moverSeccion(sec.id, 1); }}
                    className="p-0.5 rounded text-stone-500 hover:bg-white hover:text-stone-900 disabled:opacity-25 disabled:cursor-not-allowed"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </span>
              )}
              </div>
            );
          })}
        </div>

        {/* Formulario de la sección activa (una a la vez, sin pared de acordeones) */}
        <div className="md:col-span-8 xl:col-span-9 space-y-4">
        {seccionesOrdenadas.map((sec) => {
          if (sec.id !== activeSection) return null;
          if (esStd) {
            // Save the Date: este editor es de invitaciones, no de STDs.
            // La sección se edita en el tablero → pestaña Save the Date.
            const metaStd = sec as unknown as { campoModelo?: string };
            return (
              <div
                key={sec.id}
                id={`section-card-${sec.id}`}
                className="rounded-2xl border border-stone-200 bg-white overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border bg-[#7A002A] text-white border-[#600021] shadow-xs">
                    {renderIcon(sec.icono, "w-5 h-5")}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-black uppercase tracking-wider text-stone-400">
                      Sección {sec.numero} • Save the Date
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                      {sec.label}
                    </h3>
                    <p className="text-xs text-gray-500 hidden sm:block">
                      {sec.descripcion}
                    </p>
                  </div>
                </div>
                <div className="p-4 sm:p-6 border-t border-stone-200 bg-white">
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Esta sección pertenece a un Save the Date y se edita en el
                    tablero, pestaña <strong>Save the Date</strong> (ahí están
                    sus fotos, su música y sus interruptores), no en este
                    editor de invitaciones.
                  </p>
                  {metaStd.campoModelo && (
                    <p className="text-xs text-stone-500 mt-2">
                      Se controla con el campo <code className="px-1 py-0.5 bg-stone-100 rounded font-mono">{metaStd.campoModelo}</code> del Save the Date.
                    </p>
                  )}
                </div>
              </div>
            );
          }
          if (!esSeccionSoportada(sec.id)) {
            return (
              <div
                key={sec.id}
                className="rounded-2xl border border-amber-200 bg-amber-50 p-5"
              >
                <h3 className="text-base font-bold text-gray-900">
                  Esta plantilla no incluye esta sección
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  La sección «{sec.label}» no existe en esta plantilla, por eso
                  no aparece en la invitación aunque esté activada. Lo que se
                  suba o escriba aquí no se mostraría.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection(seccionesSoportadasIds[0] ?? "portada")}
                  className="mt-3 px-3 py-2 rounded-xl bg-[#7A002A] text-white text-xs font-bold hover:opacity-90 transition cursor-pointer"
                >
                  Ir a la primera sección disponible
                </button>
              </div>
            );
          }
          // (Las secciones STD ya retornaron arriba: aquí sec.id es de invitaciones.)
          const isEnabled = checkSectionEnabled(sec.id as SeccionId);
          const isExpanded = true;

          return (
            <div
              key={sec.id}
              id={`section-card-${sec.id}`}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isEnabled
                  ? "bg-white border-stone-200"
                  : "bg-stone-50 border-stone-200 opacity-75"
              }`}
            >
              {/* ENCABEZADO DEL ACORDEÓN DE LA SECCIÓN */}
              <div
                className={`p-4 sm:p-5 flex items-center justify-between gap-3 select-none transition-colors ${
                  isEnabled ? "hover:bg-stone-50" : "hover:bg-stone-100/60"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Número y Badge de Ícono */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isEnabled
                        ? "bg-[#7A002A] text-white border-[#600021] shadow-xs"
                        : "bg-stone-200 text-stone-400 border-stone-300"
                    }`}
                  >
                    {renderIcon(sec.icono, "w-5 h-5")}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-black uppercase tracking-wider text-stone-400">
                        Sección {sec.numero}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                      {sec.label}
                    </h3>
                    <p className="text-xs text-gray-500 truncate hidden sm:block">
                      {sec.descripcion}
                    </p>
                  </div>
                </div>

                {/* CONTROLES DERECHA: INTERRUPTOR ON/OFF + FLECHA */}
                <div
                  className="flex items-center gap-3 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <label className="flex items-center gap-2 cursor-pointer">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isEnabled}
                      aria-label={isEnabled ? "Sección visible" : "Sección oculta"}
                      onClick={() => toggleSectionSwitch(sec.id as SeccionId)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer focus:outline-none ${
                        isEnabled ? "bg-[#7A002A]" : "bg-stone-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                          isEnabled ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </label>

                </div>
              </div>

              {/* CONTENIDO INTERNO DE LA SECCIÓN (CAMPOS EDITABLES) */}
              {isExpanded && (
                <div
                  className={`p-4 sm:p-6 border-t ${
                    isEnabled
                      ? "border-stone-200 bg-white"
                      : "border-stone-200 bg-stone-50/50"
                  }`}
                >
                  {!isEnabled && (
                    <div className="mb-5 p-3 rounded-xl bg-stone-100 border border-stone-200 text-stone-600 text-xs flex items-center gap-2">
                      <Info className="w-4 h-4 shrink-0 text-stone-400" />
                      <span>
                        Esta sección está desactivada. Sus datos se mantendrán guardados pero no se mostrarán a los invitados en la invitación final.
                      </span>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 1: PORTADA & ENCABEZADO PRINCIPAL
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "portada" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <FondoSeccionEditor
                          titulo="Fondo general de la invitación"
                          descripcion="El color de fondo de toda la invitación (hoy #1C1016). La foto del héroe se cambia en la foto de portada de arriba. Vaciar vuelve al color de hoy."
                          colorValue={(formData.configPlantilla as any)?.fondoGeneral}
                          onColorChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.fondoGeneral = v;
                            updateField("configPlantilla", cp);
                          }}
                          soloColor
                          uploadingS3={uploadingS3}
                          uploadingField={uploadingField}
                          uploadEstado={uploadEstado}
                          handleFileUpload={handleFileUpload}
                        />
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div className="p-4 rounded-xl border border-rose-200/60 bg-rose-50/50 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-bold text-gray-800">
                                Destinatario del sobre ("Para: ...")
                              </p>
                              <p className="text-[11px] text-gray-500">
                                La línea de arriba del sobre cerrado. Apágala si no quieres que aparezca.
                              </p>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={(formData.configPlantilla as any)?.mostrarPara !== false}
                              onClick={() => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.mostrarPara = (formData.configPlantilla as any)?.mostrarPara === false ? true : false;
                                updateField("configPlantilla", cp);
                              }}
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                (formData.configPlantilla as any)?.mostrarPara !== false ? "bg-[#7A002A]" : "bg-gray-300"
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  (formData.configPlantilla as any)?.mostrarPara !== false
                                    ? "translate-x-6"
                                    : "translate-x-1"
                                }`}
                              />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Destinatario (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.paraTexto || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.paraTexto = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Familia & Amigos"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Destinatario (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.paraTextoEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.paraTextoEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Family & Friends"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500">
                            Sin tocar = Familia & Amigos / Family & Friends (en inglés la etiqueta dice "For:"). Borrar el texto oculta la línea en ese idioma. El enlace personalizado ?para= sigue ganando.
                          </p>
                          {/* Color del texto de la invitación (Elegant Rose):
                              el original es todo blanco; cambiarlo pinta TODO
                              el texto (títulos, párrafos, horas) de ese color
                              para que siga siendo uniforme. */}
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Color del texto
                            </label>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="color"
                                value={/^#[0-9a-fA-F]{6}$/.test((formData.configPlantilla as any)?.colorTexto || "") ? (formData.configPlantilla as any).colorTexto : "#FFFFFF"}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.colorTexto = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                className="w-10 h-10 rounded-xl border border-stone-300 cursor-pointer p-0.5 bg-white shrink-0"
                              />
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.colorTexto || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.colorTexto = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="#FFFFFF (vacío = blanco)"
                                className="px-2.5 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-mono uppercase w-36"
                              />
                              {["#FFFFFF", "#F9A8D4", "#E8C872"].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => {
                                    const cp = { ...((formData as any).configPlantilla || {}) };
                                    cp.colorTexto = preset === "#FFFFFF" ? "" : preset;
                                    updateField("configPlantilla", cp);
                                  }}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white text-[11px] font-bold text-gray-700 hover:border-[#7A002A]"
                                >
                                  <span className="inline-block w-3.5 h-3.5 rounded-full border border-gray-300" style={{ backgroundColor: preset }} />
                                  {preset === "#FFFFFF" ? "Blanco" : preset === "#F9A8D4" ? "Rosa" : "Dorado"}
                                </button>
                              ))}
                            </div>
                            <p className="text-[11px] text-gray-500 mt-1">
                              Sin tocar = blanco, como el original. Cambiarlo pinta todo el texto de la invitación de ese color (títulos, párrafos y horas), para que siga siendo uniforme.
                            </p>
                          {/* Fuente de caligrafía (Elegant Rose): Malibu Ring
                              (la del original) o Alex Brush (la anterior). */}
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Fuente de caligrafía
                            </label>
                            <select
                              value={(formData.configPlantilla as any)?.fuenteScript || "malibu"}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.fuenteScript = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm bg-white focus:outline-none focus:border-[#7A002A]"
                            >
                              <option value="malibu">Malibu Ring (nueva, la del original)</option>
                              <option value="alex">Alex Brush (anterior)</option>
                            </select>
                            <p className="text-[11px] text-gray-500 mt-1">
                              La caligrafía de los títulos (Quinceañera, nombre, Padrinos, Growing Up...). Sin tocar = Malibu Ring. Cambia toda la invitación junta para que siga uniforme.
                            </p>
                          {/* Texto de Details (Elegant Rose): fuente y tamaño
                              del cuerpo de Vestimenta, Regalos y Hospedaje. */}
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Texto de Details — Fuente
                            </label>
                            <select
                              value={(formData.configPlantilla as any)?.detallesFuente || "lora"}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.detallesFuente = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm bg-white focus:outline-none focus:border-[#7A002A]"
                            >
                              <option value="lora">Lora (actual, serif)</option>
                              <option value="montserrat">Montserrat (sin serifa, más limpia)</option>
                              <option value="cormorant">Cormorant Garamond (serif fina y elegante)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Texto de Details — Tamaño
                            </label>
                            <select
                              value={(formData.configPlantilla as any)?.detallesTamano || "normal"}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.detallesTamano = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm bg-white focus:outline-none focus:border-[#7A002A]"
                            >
                              <option value="chico">Pequeño (12px teléfono / 13px escritorio)</option>
                              <option value="normal">Normal (14px teléfono / 16px escritorio)</option>
                              <option value="grande">Grande (16px teléfono / 18px escritorio)</option>
                            </select>
                            <p className="text-[11px] text-gray-500 mt-1">
                              El cuerpo de Details: la nota de vestimenta, el mensaje de regalos y el texto de hospedaje. Sin tocar = Lora y Normal. Los títulos (CÓDIGO DE VESTIMENTA, REGALO, ALOJAMIENTO) siguen en Cinzel.
                            </p>
                          </div>
                          </div>
                          </div>
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Nombre de la Festejada (Título Principal)
                        </label>
                        <input
                          type="text"
                          value={formData.titulo}
                          onChange={(e) => updateField("titulo", e.target.value)}
                          placeholder="Ej. Magdalena"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:border-[#7A002A] focus:ring-1 focus:ring-[#7A002A] text-sm"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          Aparece con tipografía caligráfica curva dentro del arco floral.
                        </p>
                      </div>

                      {/* Subtítulo / Rol en español e inglés: EN vacío = usa el texto en español. */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Subtítulo / Rol (🇲🇽 ES)
                          </label>
                          <input
                            type="text"
                            value={formData.subtitulo || ""}
                            onChange={(e) => updateField("subtitulo", e.target.value)}
                            placeholder="Ej. Quinceañera"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:border-[#7A002A] focus:ring-1 focus:ring-[#7A002A] text-sm"
                          />
                          <p className="text-[11px] text-gray-400 mt-1">
                            Texto en mayúsculas espaciadas debajo del nombre.
                          </p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                              Subtítulo / Rol (🇺🇸 EN)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                translateWithAi(
                                  formData.subtitulo || "Quinceañera",
                                  "subtituloEn",
                                  "en"
                                )
                              }
                              disabled={translatingField === "subtituloEn"}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A002A] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {translatingField === "subtituloEn" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>
                                {translatingField === "subtituloEn"
                                  ? "Traduciendo..."
                                  : "Traducir con IA"}
                              </span>
                            </button>
                          </div>
                          <input
                            type="text"
                            value={formData.subtituloEn || ""}
                            onChange={(e) => updateField("subtituloEn", e.target.value)}
                            placeholder="Ej. Sweet Fifteen"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:border-[#7A002A] focus:ring-1 focus:ring-[#7A002A] text-sm"
                          />
                          <p className="text-[11px] text-gray-400 mt-1">
                            Se muestra cuando la invitación está en inglés. Vacío = usa el texto en español.
                          </p>
                        </div>
                      </div>

                      {/* Título encima del sobre (SOLO Gatsby 20's): el lema y el
                          título que se ven sobre el sobre cerrado. Antes solo se
                          podían cambiar en el editor del template maestro; ahora
                          también por invitación. Se guardan en configPlantilla,
                          que ya viaja al template. Vacío = texto del template. */}
                      {((formData as any).estiloPlantilla === "GATSBY_20S" ||
                        (formData as any).estiloPlantilla === "GYBSY_20S" ||
                        (formData as any).estiloPlantilla === "GYPSY_BURGUNDY") && (
                        <div className="p-4 rounded-xl border border-amber-200/60 bg-amber-50/50 space-y-3">
                          <div>
                            <p className="text-xs font-bold text-gray-800">Título encima del sobre</p>
                            <p className="text-[11px] text-gray-500">
                              El lema y el título que se ven sobre el sobre cerrado, en español e inglés. Si lo dejas vacío se usa el texto del template.
                            </p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Lema superior (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.fraseApertura || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.fraseApertura = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Una Celebración Años 20"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Lema superior (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.fraseAperturaEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.fraseAperturaEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="A Roaring Twenties Celebration"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título principal (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.subtitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.subtitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Mis Quince Años"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título principal (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.subtituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.subtituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="My Sweet Fifteen"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Texto de bienvenida de la portada (SOLO Gatsby 20's): la línea
                          dorada "WELCOME TO THE" / "BIENVENIDOS A" encima del nombre.
                          Vacío = la línea no aparece. */}
                      {((formData as any).estiloPlantilla === "GATSBY_20S" ||
                        (formData as any).estiloPlantilla === "GYBSY_20S" ||
                        (formData as any).estiloPlantilla === "GYPSY_BURGUNDY") && (
                        <div className="p-4 rounded-xl border border-amber-200/60 bg-amber-50/50 space-y-3">
                          <div>
                            <p className="text-xs font-bold text-gray-800">Texto de bienvenida (encima del nombre)</p>
                            <p className="text-[11px] text-gray-500">
                              La línea dorada encima del nombre en la portada. Si la dejas vacía, la línea no aparece.
                            </p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Bienvenida (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.portadaBienvenida || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.portadaBienvenida = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="BIENVENIDOS A"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Bienvenida (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.portadaBienvenidaEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.portadaBienvenidaEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="WELCOME TO THE"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Foto Portada con S3 */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Fotografía de Portada (Marco de Arco)
                        </label>
                        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-stone-200 bg-stone-50">
                          {formData.fotoPortadaUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <MiniaturaConMeta url={formData.fotoPortadaUrl} alt="Portada" imgClassName="w-20 h-28 object-cover rounded-t-full border-2 border-white shadow-md shrink-0" />
                          ) : (
                            <div className="w-20 h-28 rounded-t-full bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                              <ImageIcon className="w-6 h-6" />
                            </div>
                          )}

                          <div className="flex-1 text-center sm:text-left">
                            <p className="text-xs font-semibold text-gray-800">
                              Subir foto personalizada para el arco
                            </p>
                            <p className="text-[11px] text-gray-500 mb-2">
                              Formato vertical (preferible 9:16 o 3:4). Se ajusta automáticamente dentro de la curva del arco.
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer shadow-xs">
                                {uploadingS3 && uploadingField === "fotoPortadaUrl" ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Upload className="w-3.5 h-3.5" />
                                )}
                                <span>{uploadingS3 && uploadingField === "fotoPortadaUrl" ? "Subiendo..." : "Cambiar Foto"}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleFileUpload(e, "fotoPortadaUrl")}
                                  disabled={uploadingS3}
                                  className="hidden"
                                />
                              </label>
                              {uploadEstado?.field === "fotoPortadaUrl" && uploadEstado.estado === "ok" && (
                                <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                              )}
                              {uploadEstado?.field === "fotoPortadaUrl" && uploadEstado.estado === "error" && (
                                <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                              )}
                              <input
                                type="text"
                                value={formData.fotoPortadaUrl}
                                onChange={(e) => updateField("fotoPortadaUrl", e.target.value)}
                                placeholder="O pega un enlace de imagen..."
                                className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Dedicatoria del arco del héroe — solo Elegant Rose:
                          autorBendicion existe en schema y el template lo lee
                          en la curva superior, pero ningún input lo editaba. */}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Dedicatoria del arco (ES)
                        </label>
                        <input
                          type="text"
                          value={formData.autorBendicion || ""}
                          onChange={(e) => updateField("autorBendicion", e.target.value)}
                          placeholder="Ej. MR & MRS RODRÍGUEZ"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:border-[#7A002A] focus:ring-1 focus:ring-[#7A002A] text-sm"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          Se muestra en la curva superior del héroe, en ambos idiomas. Si queda vacío se usan los padres de la Corte de Honor (Sección 11); si tampoco hay, la curva no aparece.
                        </p>
                      </div>
                      )}

                      {/* Foto de fondo del sobre cerrado — solo Elegant Rose */}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Foto de fondo del sobre (cerrado)
                        </label>
                        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-stone-200 bg-stone-50">
                          {(formData.configPlantilla as any)?.fotoFondoSobre ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <MiniaturaConMeta url={(formData.configPlantilla as any).fotoFondoSobre} alt="Fondo del sobre" imgClassName="w-20 h-28 object-cover rounded-xl border-2 border-white shadow-md shrink-0" />
                          ) : (
                            <div className="w-20 h-28 rounded-xl bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                              <ImageIcon className="w-6 h-6" />
                            </div>
                          )}
                          <div className="flex-1 text-center sm:text-left">
                            <p className="text-xs font-semibold text-gray-800">
                              Subir foto de fondo para el sobre cerrado
                            </p>
                            <p className="text-[11px] text-gray-500 mb-2">
                              Es la foto que se ve detrás del sobre cerrado al abrir la invitación. Si queda vacía, el sobre usa la foto principal de portada.
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer shadow-xs">
                                {uploadingS3 && uploadingField === "fotoFondoSobre" ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Upload className="w-3.5 h-3.5" />
                                )}
                                <span>{uploadingS3 && uploadingField === "fotoFondoSobre" ? "Subiendo..." : "Cambiar Foto"}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleFileUpload(e, "fotoFondoSobre")}
                                  disabled={uploadingS3}
                                  className="hidden"
                                />
                              </label>
                              {uploadEstado?.field === "fotoFondoSobre" && uploadEstado.estado === "ok" && (
                                <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                              )}
                              {uploadEstado?.field === "fotoFondoSobre" && uploadEstado.estado === "error" && (
                                <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                              )}
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.fotoFondoSobre || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.fotoFondoSobre = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="O pega un enlace de imagen..."
                                className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      )}
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 2: MEDALLÓN DE FECHA Y HORA
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "medallonFecha" && (
                    <div className="space-y-4">
                      {/* Switch secundario específico de la Hora */}
                      <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-[#7A002A]">
                            Mostrar Hora en el Medallón de Fecha
                          </p>
                          <p className="text-[11px] text-gray-500">
                            Activa o desactiva la línea de hora (ej: "A LAS 4:00 PM" / "AT 4:00 PM") dentro del bloque del medallón.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={formData.mostrarFechaPlacaHora !== false}
                          onClick={() =>
                            updateField(
                              "mostrarFechaPlacaHora",
                              formData.mostrarFechaPlacaHora === false ? true : false
                            )
                          }
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                            formData.mostrarFechaPlacaHora !== false ? "bg-[#7A002A]" : "bg-gray-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              formData.mostrarFechaPlacaHora !== false
                                ? "translate-x-6"
                                : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Fecha y Hora del Evento (Selector Nativo)
                          </label>
                          <input
                            type="datetime-local"
                            value={
                              typeof formData.fechaEvento === "string"
                                ? formData.fechaEvento.slice(0, 16)
                                : new Date(formData.fechaEvento).toISOString().slice(0, 16)
                            }
                            onChange={(e) => {
                              // handleDateChange re-deriva TODO de la fecha: texto formal,
                              // mes, hora de la placa ES/EN y fecha límite RSVP. Antes solo
                              // se actualizaban fechaEvento y el texto, y la hora de la
                              // placa (Recepción/Ceremonia) quedaba congelada en el valor viejo.
                              if (onDateChange) {
                                onDateChange(e.target.value);
                              } else {
                                const val = e.target.value;
                                updateField("fechaEvento", val);
                                const formatted = formatFormalDate(val, "es");
                                updateField("fechaTextoPersonalizada", formatted.formalText);
                              }
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>

                      </div>
                      <p className="text-[11px] text-gray-500">
                        El mes sale automático de la fecha, en español e inglés. Ya no se escribe a mano.
                      </p>

                      <p className="text-[11px] text-gray-500">
                        La hora sale de la fecha y hora que elijas arriba, en español e inglés.
                      </p>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 3: DEDICATORIA ("DE NIÑA A SEÑORITA")
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "dedicatoria" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <FondoSeccionEditor
                          titulo="Fondo de la sección Dedicatoria"
                          descripcion="Hoy: imagen de rosas blancas con velo oscuro. Sin tocar, el fondo de hoy. Un color reemplaza la imagen; una imagen reemplaza la de hoy; con ambos, la imagen manda y el color queda detrás. Vaciar vuelve al fondo de hoy."
                          colorValue={(formData.configPlantilla as any)?.dedicatoriaFondoColor}
                          onColorChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.dedicatoriaFondoColor = v;
                            updateField("configPlantilla", cp);
                          }}
                          imagenValue={(formData.configPlantilla as any)?.dedicatoriaFondoImagen}
                          onImagenChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.dedicatoriaFondoImagen = v;
                            updateField("configPlantilla", cp);
                          }}
                          uploadKey="dedicatoriaFondoImagen"
                          uploadingS3={uploadingS3}
                          uploadingField={uploadingField}
                          uploadEstado={uploadEstado}
                          handleFileUpload={handleFileUpload}
                        />
                      )}
                                            {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Dedicatoria (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.dedicatoriaTitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.dedicatoriaTitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Con Amor"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Dedicatoria (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.dedicatoriaTituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.dedicatoriaTituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. With Love"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = Con Amor / With Love. Borrar el texto oculta el título en la invitación.
                          </p>
                        </div>
                      )}
                      {/* Texto Emocional ES y EN */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Mensaje en Español (🇲🇽 ES)
                          </label>
                          <textarea
                            rows={6}
                            value={formData.frasePersonalizada || ""}
                            onChange={(e) => updateField("frasePersonalizada", e.target.value)}
                            placeholder="Hoy comienzo a escribir un nuevo capítulo..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                              Mensaje en Inglés (🇺🇸 EN)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                translateWithAi(
                                  formData.frasePersonalizada || "",
                                  "frasePersonalizadaEn",
                                  "en"
                                )
                              }
                              disabled={translatingField === "frasePersonalizadaEn"}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A002A] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {translatingField === "frasePersonalizadaEn" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>
                                {translatingField === "frasePersonalizadaEn"
                                  ? "Traduciendo..."
                                  : "Traducir con IA"}
                              </span>
                            </button>
                          </div>
                          <textarea
                            rows={6}
                            value={formData.frasePersonalizadaEn || ""}
                            onChange={(e) => updateField("frasePersonalizadaEn", e.target.value)}
                            placeholder="Today I begin to write a new chapter..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>

                      <p className="text-[11px] text-gray-500">
                        Para separar el mensaje en párrafos, deja una línea en blanco entre ellos (Enter dos veces). Un Enter solo es un salto de línea.
                      </p>

                      {/* Las 2 Fotos Polaroids */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        {/* Polaroid 1: De Niña */}
                        <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 flex items-center gap-3">
                          {formData.fotoInfanciaUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <MiniaturaConMeta url={formData.fotoInfanciaUrl} alt="De Niña" imgClassName="w-16 h-16 object-cover rounded-lg border-2 border-white shadow-sm shrink-0" />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                              <ImageIcon className="w-6 h-6" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-gray-800">
                              Polaroid 1: "De niña"
                            </p>
                            <p className="text-[11px] text-gray-500 mb-2 truncate">
                              Foto de su infancia con rosa decorativa.
                            </p>
                            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#7A002A] text-white text-[11px] font-bold hover:bg-[#600021] transition cursor-pointer">
                              {uploadingS3 && uploadingField === "fotoInfanciaUrl" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Upload className="w-3 h-3" />
                              )}
                              <span>{uploadingS3 && uploadingField === "fotoInfanciaUrl" ? "Subiendo..." : "Subir Foto"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, "fotoInfanciaUrl")}
                                disabled={uploadingS3}
                                className="hidden"
                              />
                            </label>
                            {uploadEstado?.field === "fotoInfanciaUrl" && uploadEstado.estado === "ok" && (
                              <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                            )}
                            {uploadEstado?.field === "fotoInfanciaUrl" && uploadEstado.estado === "error" && (
                              <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                            )}
                          </div>
                        </div>

                        {/* Polaroid 2: A Señorita */}
                        <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 flex items-center gap-3">
                          {formData.fotoActualUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <MiniaturaConMeta url={formData.fotoActualUrl} alt="A Señorita" imgClassName="w-16 h-16 object-cover rounded-lg border-2 border-white shadow-sm shrink-0" />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                              <ImageIcon className="w-6 h-6" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-gray-800">
                              Polaroid 2: "A señorita"
                            </p>
                            <p className="text-[11px] text-gray-500 mb-2 truncate">
                              Foto actual de la festejada.
                            </p>
                            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#7A002A] text-white text-[11px] font-bold hover:bg-[#600021] transition cursor-pointer">
                              {uploadingS3 && uploadingField === "fotoActualUrl" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Upload className="w-3 h-3" />
                              )}
                              <span>{uploadingS3 && uploadingField === "fotoActualUrl" ? "Subiendo..." : "Subir Foto"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, "fotoActualUrl")}
                                disabled={uploadingS3}
                                className="hidden"
                              />
                            </label>
                            {uploadEstado?.field === "fotoActualUrl" && uploadEstado.estado === "ok" && (
                              <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                            )}
                            {uploadEstado?.field === "fotoActualUrl" && uploadEstado.estado === "error" && (
                              <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Mensaje de cierre (abajo de las polaroids) — solo Quince Rosado */}
                      {((formData as any).estiloPlantilla === "QUINCE_ROSADO") && (
                      <div className="pt-2">
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Mensaje de cierre (abajo de las fotos)
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gray-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={(formData.configPlantilla as any)?.mostrarDedicatoriaCierre !== false}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.mostrarDedicatoriaCierre = e.target.checked;
                                updateField("configPlantilla", cp);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                            <span>Mostrar</span>
                          </label>
                        </div>
                        <p className="text-[11px] text-gray-500 mb-3">
                          Pequeño texto al final de la dedicatoria, con el mismo estilo del mensaje de arriba. Si queda vacío, no aparece.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Mensaje de cierre (🇲🇽 ES)
                            </label>
                            <textarea
                              rows={3}
                              value={(formData.configPlantilla as any)?.dedicatoriaCierre || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.dedicatoriaCierre = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Escribe un mensaje de cierre para la dedicatoria..."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Mensaje de cierre (🇺🇸 EN)
                            </label>
                            <textarea
                              rows={3}
                              value={(formData.configPlantilla as any)?.dedicatoriaCierreEn || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.dedicatoriaCierreEn = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Write a closing message for the dedication..."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                        </div>
                      </div>
                      )}
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 4: RSVP (CONFIRMACIÓN DE ASISTENCIA)
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "rsvp" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <FondoSeccionEditor
                          titulo="Fondo de la sección RSVP"
                          descripcion="Hoy: imagen de pétalos de rosa. Sin tocar, el fondo de hoy. Un color reemplaza la imagen; una imagen reemplaza la de hoy; con ambos, la imagen manda y el color queda detrás. Vaciar vuelve al fondo de hoy."
                          colorValue={(formData.configPlantilla as any)?.rsvpFondoColor}
                          onColorChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.rsvpFondoColor = v;
                            updateField("configPlantilla", cp);
                          }}
                          imagenValue={(formData.configPlantilla as any)?.rsvpFondoImagen}
                          onImagenChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.rsvpFondoImagen = v;
                            updateField("configPlantilla", cp);
                          }}
                          uploadKey="rsvpFondoImagen"
                          uploadingS3={uploadingS3}
                          uploadingField={uploadingField}
                          uploadEstado={uploadEstado}
                          handleFileUpload={handleFileUpload}
                        />
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div className="space-y-4">
                          <p className="text-xs text-stone-500">
                            Encabezado grande de la sección (el “Please RSVP” dorado encima de la tarjeta). Sin tocar = Please / RSVP. Borrar el texto oculta esa línea en la invitación.
                          </p>
                          {/* Palabra en script ES y EN */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Encabezado en script (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.rsvpEncabezado || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.rsvpEncabezado = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Please"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Encabezado en script (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.rsvpEncabezadoEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.rsvpEncabezadoEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Please"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          {/* Letras doradas ES y EN */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Letras doradas (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.rsvpEncabezadoGrande || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.rsvpEncabezadoGrande = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. RSVP"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Letras doradas (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.rsvpEncabezadoGrandeEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.rsvpEncabezadoGrandeEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. RSVP"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      <p className="text-xs text-stone-500">
                        Personaliza los títulos de la tarjeta de confirmación. Si un campo queda vacío, ese texto no aparece en la invitación.
                      </p>
                      {/* Título ES y EN */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Título en Español (🇲🇽 ES)
                          </label>
                          <input
                            type="text"
                            value={formData.rsvpTitulo ?? "¿SERÁS PARTE DE"}
                            onChange={(e) => updateField("rsvpTitulo", e.target.value)}
                            placeholder="Ej. ¡Te esperamos!"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                              Título en Inglés (🇺🇸 EN)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                translateWithAi(
                                  formData.rsvpTitulo ?? "¿SERÁS PARTE DE",
                                  "rsvpTituloEn",
                                  "en"
                                )
                              }
                              disabled={translatingField === "rsvpTituloEn"}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A002A] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {translatingField === "rsvpTituloEn" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>
                                {translatingField === "rsvpTituloEn"
                                  ? "Traduciendo..."
                                  : "Traducir con IA"}
                              </span>
                            </button>
                          </div>
                          <input
                            type="text"
                            value={formData.rsvpTituloEn ?? "WILL YOU JOIN US?"}
                            onChange={(e) => updateField("rsvpTituloEn", e.target.value)}
                            placeholder="Eg. We can't wait!"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>
                      {/* Subtítulo ES y EN */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Subtítulo en Español (🇲🇽 ES)
                          </label>
                          <input
                            type="text"
                            value={formData.rsvpSubtitulo ?? "Mi Celebración?"}
                            onChange={(e) => updateField("rsvpSubtitulo", e.target.value)}
                            placeholder="Ej. ¡Celebra con nosotros!"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                              Subtítulo en Inglés (🇺🇸 EN)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                translateWithAi(
                                  formData.rsvpSubtitulo ?? "Mi Celebración?",
                                  "rsvpSubtituloEn",
                                  "en"
                                )
                              }
                              disabled={translatingField === "rsvpSubtituloEn"}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A002A] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {translatingField === "rsvpSubtituloEn" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>
                                {translatingField === "rsvpSubtituloEn"
                                  ? "Traduciendo..."
                                  : "Traducir con IA"}
                              </span>
                            </button>
                          </div>
                          <input
                            type="text"
                            value={formData.rsvpSubtituloEn ?? "Our Celebration?"}
                            onChange={(e) => updateField("rsvpSubtituloEn", e.target.value)}
                            placeholder="Eg. Join the celebration!"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>
                      {/* Frase de fecha límite ES y EN */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Frase de fecha límite (🇲🇽 ES)
                          </label>
                          <input
                            type="text"
                            value={formData.rsvpFechaLimite || ""}
                            onChange={(e) => updateField("rsvpFechaLimite", e.target.value)}
                            placeholder="Favor de confirmar antes del 24 de Febrero"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                              Frase de fecha límite (🇺🇸 EN)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                translateWithAi(
                                  formData.rsvpFechaLimite || "",
                                  "rsvpFechaLimiteEn",
                                  "en"
                                )
                              }
                              disabled={translatingField === "rsvpFechaLimiteEn"}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A002A] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {translatingField === "rsvpFechaLimiteEn" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>
                                {translatingField === "rsvpFechaLimiteEn"
                                  ? "Traduciendo..."
                                  : "Traducir con IA"}
                              </span>
                            </button>
                          </div>
                          <input
                            type="text"
                            value={formData.rsvpFechaLimiteEn || ""}
                            onChange={(e) => updateField("rsvpFechaLimiteEn", e.target.value)}
                            placeholder="Please confirm before February 24"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-1">
                        Se generan solas desde la fecha del evento y los días de anticipación. Si las escribes a mano, ya no se sobreescriben al cambiar la fecha o los días.
                      </p>
                      {/* Línea "confirmar por teléfono" ES y EN */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Confirmar por teléfono ES (🇲🇽 ES)
                          </label>
                          <input
                            type="text"
                            value={formData.rsvpTelefonoTitulo ?? "¿Prefieres confirmar por teléfono?"}
                            onChange={(e) => updateField("rsvpTelefonoTitulo", e.target.value)}
                            placeholder="Ej. ¿Prefieres llamar?"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                              Confirmar por teléfono EN (🇺🇸 EN)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                translateWithAi(
                                  formData.rsvpTelefonoTitulo ?? "¿Prefieres confirmar por teléfono?",
                                  "rsvpTelefonoTituloEn",
                                  "en"
                                )
                              }
                              disabled={translatingField === "rsvpTelefonoTituloEn"}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A002A] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {translatingField === "rsvpTelefonoTituloEn" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>
                                {translatingField === "rsvpTelefonoTituloEn"
                                  ? "Traduciendo..."
                                  : "Traducir con IA"}
                              </span>
                            </button>
                          </div>
                          <input
                            type="text"
                            value={formData.rsvpTelefonoTituloEn ?? "Prefer to RSVP by phone?"}
                            onChange={(e) => updateField("rsvpTelefonoTituloEn", e.target.value)}
                            placeholder="Eg. Prefer to call?"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>
                      {/* Texto del botón de confirmar ES y EN */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Texto del botón (🇲🇽 ES)
                          </label>
                          <input
                            type="text"
                            value={(formData.configPlantilla as any)?.rsvpBotonTexto ?? ""}
                            onChange={(e) => {
                              const cp = { ...((formData as any).configPlantilla || {}) };
                              cp.rsvpBotonTexto = e.target.value;
                              updateField("configPlantilla", cp);
                            }}
                            placeholder="Ej. CONFIRMAR ANTICIPADAMENTE"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Texto del botón (🇺🇸 EN)
                          </label>
                          <input
                            type="text"
                            value={(formData.configPlantilla as any)?.rsvpBotonTextoEn ?? ""}
                            onChange={(e) => {
                              const cp = { ...((formData as any).configPlantilla || {}) };
                              cp.rsvpBotonTextoEn = e.target.value;
                              updateField("configPlantilla", cp);
                            }}
                            placeholder="Eg. CONFIRM EARLY RSVP"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-1">
                        Sin tocar = CONFIRMAR ANTICIPADAMENTE / CONFIRM EARLY RSVP. Vacío = se usa ese texto por defecto.
                      </p>
                      {/* Todos los textos del formulario RSVP, ES y EN
                          (regla 11 dic 2026): el formulario y la lista de
                          invitados son los mismos; solo cambian los
                          textos. Se guardan en configPlantilla. Solo en
                          las plantillas con DynamicRsvpForm; en las demás
                          (RsvpSection o formulario propio) estos textos
                          aún no aplican y el editor no se muestra. */}
                      {["ELEGANT_ROSE", "QUINCE_ROSADO", "GATSBY_20S", "GYPSY_BURGUNDY"].includes(
                        (formData as any).estiloPlantilla,
                      ) && (
                      <div className="pt-2">
                        <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Todos los textos del formulario RSVP
                        </p>
                        <RsvpTextosEditor
                          value={(formData.configPlantilla as any)?.rsvpTextosJson ?? ""}
                          descripcion="El formulario y la lista de invitados son los mismos de siempre; aquí solo cambias los textos visibles, en español e inglés. Vacío = texto de hoy. Si escribes el título, subtítulo, fecha límite o teléfono aquí, ese texto manda sobre los campos de arriba."
                          onChange={(json) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.rsvpTextosJson = json;
                            updateField("configPlantilla", cp);
                          }}
                        />
                      </div>
                      )}
                    </div>
                  )}


                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 5: FOTO ZAPATILLAS 1
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "fotoZapatos1" && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-stone-200 bg-stone-50">
                        {formData.fotoZapato1Url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <MiniaturaConMeta url={formData.fotoZapato1Url} alt="Zapatillas 1" imgClassName="w-24 h-28 object-cover rounded-2xl border-2 border-white shadow-md shrink-0" />
                        ) : (
                          <div className="w-24 h-28 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                            <ImageIcon className="w-6 h-6" />
                          </div>
                        )}
                        <div className="flex-1 text-center sm:text-left">
                          <p className="text-xs font-bold text-gray-800">
                            Foto de Transición Previa a la Ceremonia
                          </p>
                          <p className="text-[11px] text-gray-500 mb-2">
                            Aparece encima del bloque de ubicaciones (iglesia y salón).
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer">
                              {uploadingS3 && uploadingField === "fotoZapato1Url" ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>{uploadingS3 && uploadingField === "fotoZapato1Url" ? "Subiendo..." : "Subir Foto"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, "fotoZapato1Url")}
                                disabled={uploadingS3}
                                className="hidden"
                              />
                            </label>
                            {uploadEstado?.field === "fotoZapato1Url" && uploadEstado.estado === "ok" && (
                              <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                            )}
                            {uploadEstado?.field === "fotoZapato1Url" && uploadEstado.estado === "error" && (
                              <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                            )}
                            <input
                              type="text"
                              value={formData.fotoZapato1Url || ""}
                              onChange={(e) => updateField("fotoZapato1Url", e.target.value)}
                              placeholder="O pega URL de imagen..."
                              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 6: UBICACIONES (CEREMONIA Y RECEPCIÓN)
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "ubicaciones" && (
                    <div className="space-y-5">
                      {/* Ceremonia Religiosa */}
                      <div className="p-4 rounded-xl border border-stone-200 bg-stone-50">
                        <h4 className="text-xs font-bold text-[#7A002A] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" />
                          <span>Ceremonia Religiosa (Iglesia)</span>
                        </h4>
                        <label className="flex items-center gap-2 mt-1 mb-1 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={formData.mostrarCeremonia !== false}
                            onChange={(e) => updateField("mostrarCeremonia", e.target.checked)}
                            className="w-4 h-4 accent-[#7A002A]"
                          />
                          <span className="text-[11px] font-semibold text-gray-600">Mostrar esta subsección en la invitación (apágala si no habrá ceremonia)</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                              Nombre del Templo
                            </label>
                            <input
                              type="text"
                              value={formData.ceremoniaNombre || ""}
                              onChange={(e) => updateField("ceremoniaNombre", e.target.value)}
                              placeholder="St. Mary's Church"
                              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                              Dirección
                            </label>
                            <input
                              type="text"
                              value={formData.ceremoniaDireccion || ""}
                              onChange={(e) => updateField("ceremoniaDireccion", e.target.value)}
                              placeholder="123 Main St, Los Angeles, CA"
                              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                              Enlace de Google Maps
                            </label>
                            <input
                              type="text"
                              value={formData.ceremoniaMapUrl || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val.includes("<iframe") || val.includes("<IFRAME")) {
                                  const cleaned = extractCleanMapUrl(val, formData.ceremoniaNombre, formData.ceremoniaDireccion);
                                  updateField("ceremoniaMapUrl", cleaned || val);
                                } else {
                                  updateField("ceremoniaMapUrl", val);
                                }
                              }}
                              onPaste={(e) => {
                                const text = e.clipboardData.getData("text");
                                if (text.includes("<iframe") || text.includes("<IFRAME")) {
                                  e.preventDefault();
                                  const cleaned = extractCleanMapUrl(text, formData.ceremoniaNombre, formData.ceremoniaDireccion);
                                  updateField("ceremoniaMapUrl", cleaned || text);
                                }
                              }}
                              onBlur={() => {
                                if (formData.ceremoniaMapUrl && (formData.ceremoniaMapUrl.includes("<iframe") || formData.ceremoniaMapUrl.includes("<IFRAME"))) {
                                  const cleaned = extractCleanMapUrl(formData.ceremoniaMapUrl, formData.ceremoniaNombre, formData.ceremoniaDireccion);
                                  if (cleaned) updateField("ceremoniaMapUrl", cleaned);
                                }
                              }}
                              placeholder="https://maps.app.goo.gl/... o código <iframe>"
                              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                            />
                            <MapShortLinkTester
                              rawUrl={formData.ceremoniaMapUrl}
                              name={formData.ceremoniaNombre}
                              address={formData.ceremoniaDireccion}
                              label="Misa / Ceremonia"
                              onAutoClean={(cleaned) => updateField("ceremoniaMapUrl", cleaned)}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Recepción y Salón */}
                      <div className="p-4 rounded-xl border border-stone-200 bg-stone-50">
                        <h4 className="text-xs font-bold text-[#7A002A] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" />
                          <span>Recepción & Fiesta (Salón)</span>
                        </h4>
                        <label className="flex items-center gap-2 mt-1 mb-1 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={formData.mostrarRecepcion !== false}
                            onChange={(e) => updateField("mostrarRecepcion", e.target.checked)}
                            className="w-4 h-4 accent-[#7A002A]"
                          />
                          <span className="text-[11px] font-semibold text-gray-600">Mostrar esta subsección en la invitación (apágala si no habrá recepción)</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                              Nombre del Salón
                            </label>
                            <input
                              type="text"
                              value={formData.recepcionNombre || ""}
                              onChange={(e) => updateField("recepcionNombre", e.target.value)}
                              placeholder="Grand Ballroom Palace"
                              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                              Dirección
                            </label>
                            <input
                              type="text"
                              value={formData.recepcionDireccion || ""}
                              onChange={(e) => updateField("recepcionDireccion", e.target.value)}
                              placeholder="456 Event Ave, Los Angeles, CA"
                              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                            />
                          </div>
                          {((formData as any).estiloPlantilla === "GATSBY_20S" ||
                            (formData as any).estiloPlantilla === "GYBSY_20S" ||
                            (formData as any).estiloPlantilla === "GYPSY_BURGUNDY") && (
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                Hora de la recepción
                              </label>
                              <input
                                type="time"
                                value={hora12To24(((formData.configPlantilla as any)?.horaRecepcion as string) || "")}
                                onChange={(e) => {
                                  const cp = { ...(formData.configPlantilla || {}) } as any;
                                  const v12 = hora24To12(e.target.value);
                                  if (v12) cp.horaRecepcion = v12;
                                  else delete cp.horaRecepcion;
                                  updateField("configPlantilla", cp);
                                }}
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                              />
                              <p className="text-[10px] text-gray-500 mt-1">
                                Si la dejas vacía, la recepción usa la hora de la sección Fecha y Hora.
                              </p>
                            </div>
                          )}
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                              Enlace de Google Maps
                            </label>
                            <input
                              type="text"
                              value={formData.recepcionMapUrl || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val.includes("<iframe") || val.includes("<IFRAME")) {
                                  const cleaned = extractCleanMapUrl(val, formData.recepcionNombre, formData.recepcionDireccion);
                                  updateField("recepcionMapUrl", cleaned || val);
                                } else {
                                  updateField("recepcionMapUrl", val);
                                }
                              }}
                              onPaste={(e) => {
                                const text = e.clipboardData.getData("text");
                                if (text.includes("<iframe") || text.includes("<IFRAME")) {
                                  e.preventDefault();
                                  const cleaned = extractCleanMapUrl(text, formData.recepcionNombre, formData.recepcionDireccion);
                                  updateField("recepcionMapUrl", cleaned || text);
                                }
                              }}
                              onBlur={() => {
                                if (formData.recepcionMapUrl && (formData.recepcionMapUrl.includes("<iframe") || formData.recepcionMapUrl.includes("<IFRAME"))) {
                                  const cleaned = extractCleanMapUrl(formData.recepcionMapUrl, formData.recepcionNombre, formData.recepcionDireccion);
                                  if (cleaned) updateField("recepcionMapUrl", cleaned);
                                }
                              }}
                              placeholder="https://maps.app.goo.gl/... o código <iframe>"
                              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                            />
                            <MapShortLinkTester
                              rawUrl={formData.recepcionMapUrl}
                              name={formData.recepcionNombre}
                              address={formData.recepcionDireccion}
                              label="Salón / Recepción"
                              onAutoClean={(cleaned) => updateField("recepcionMapUrl", cleaned)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 7: CÓDIGO DE VESTIMENTA (DRESS CODE)
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "dressCode" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <FondoSeccionEditor
                          titulo="Fondo de la sección Details (Vestimenta, Regalos y Hospedaje)"
                          descripcion="Hoy: imagen de bouquet de rosas. Es un solo fondo para Vestimenta, Regalos y Hospedaje. Sin tocar, el fondo de hoy. Un color reemplaza la imagen; una imagen reemplaza la de hoy; con ambos, la imagen manda y el color queda detrás. Vaciar vuelve al fondo de hoy."
                          colorValue={(formData.configPlantilla as any)?.detailsFondoColor}
                          onColorChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.detailsFondoColor = v;
                            updateField("configPlantilla", cp);
                          }}
                          imagenValue={(formData.configPlantilla as any)?.detailsFondoImagen}
                          onImagenChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.detailsFondoImagen = v;
                            updateField("configPlantilla", cp);
                          }}
                          uploadKey="detailsFondoImagen"
                          uploadingS3={uploadingS3}
                          uploadingField={uploadingField}
                          uploadEstado={uploadEstado}
                          handleFileUpload={handleFileUpload}
                        />
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de la sección Details (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.detailsTitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.detailsTitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Details"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de la sección Details (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.detailsTituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.detailsTituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Details"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = Details. Borrar el texto oculta el título en la invitación.
                          </p>
                        </div>
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Etiqueta DRESS CODE (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.dressCodeEncabezado || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.dressCodeEncabezado = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. DRESS CODE"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Etiqueta DRESS CODE (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.dressCodeEncabezadoEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.dressCodeEncabezadoEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. DRESS CODE"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = DRESS CODE. Borrar el texto oculta la etiqueta en la invitación.
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Título en Español (🇲🇽 ES)
                          </label>
                          <input
                            type="text"
                            value={formData.dressCodeTitulo || ""}
                            onChange={(e) => updateField("dressCodeTitulo", e.target.value)}
                            placeholder="ELEGANTE Y FORMAL"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Título en Inglés (🇺🇸 EN)
                          </label>
                          <input
                            type="text"
                            value={formData.dressCodeTituloEn || ""}
                            onChange={(e) => updateField("dressCodeTituloEn", e.target.value)}
                            placeholder="ELEGANT & FORMAL"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Nota y Colores Reservados (🇲🇽 ES)
                          </label>
                          <textarea
                            rows={3}
                            value={formData.dressCodeNota || ""}
                            onChange={(e) => updateField("dressCodeNota", e.target.value)}
                            placeholder="Ej. Por favor, no usar tonos rosados ni blancos (opcional)"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                              Nota y Colores Reservados (🇺🇸 EN)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                translateWithAi(formData.dressCodeNota || "", "dressCodeNotaEn", "en")
                              }
                              disabled={translatingField === "dressCodeNotaEn"}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A002A] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {translatingField === "dressCodeNotaEn" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>
                                {translatingField === "dressCodeNotaEn"
                                  ? "Traduciendo..."
                                  : "Traducir con IA"}
                              </span>
                            </button>
                          </div>
                          <textarea
                            rows={3}
                            value={formData.dressCodeNotaEn || ""}
                            onChange={(e) => updateField("dressCodeNotaEn", e.target.value)}
                            placeholder="E.g. Please, no pink or white attire (optional)"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>

                      {/* Colores reservados (línea dorada en cursiva debajo de la nota) */}
                      <div className="pt-2">
                        <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Colores reservados (línea debajo de la nota)
                        </p>
                        <p className="text-[11px] text-gray-500 mb-3">
                          En español se muestra el texto guardado del evento si no escribes uno aquí. En inglés solo aparece lo que escribas. Vacío en ese idioma = la línea no aparece.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Colores reservados (🇲🇽 ES)
                            </label>
                            <input
                              type="text"
                              value={(formData.configPlantilla as any)?.coloresReservados ?? (formData as any).dressCodeColoresReservados ?? ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.coloresReservados = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Ej. Tonos rosa pastel reservados para la quinceañera"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Colores reservados (🇺🇸 EN)
                            </label>
                            <input
                              type="text"
                              value={(formData.configPlantilla as any)?.coloresReservadosEn || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.coloresReservadosEn = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Ej. Pastel pink tones reserved for the quinceañera"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 8: REGALOS
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "mesaRegalos" && (
                    <div className="space-y-4">
                      {/* Título del bloque de Regalos — solo Elegant Rose */}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Regalos (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.regalosTitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.regalosTitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. REGALOS"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Regalos (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.regalosTituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.regalosTituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. GIFTS"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = REGALOS / GIFTS. Borrar el texto oculta el título en la invitación.
                          </p>
                        </div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Mensaje del Cofre (🇲🇽 ES)
                          </label>
                          <textarea
                            rows={3}
                            value={formData.regalosMensaje || ""}
                            onChange={(e) => updateField("regalosMensaje", e.target.value)}
                            placeholder="Tu presencia es nuestro mayor regalo. Disponemos de un cofre en la recepción."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                              Mensaje del Cofre (🇺🇸 EN)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                translateWithAi(formData.regalosMensaje || "", "regalosMensajeEn", "en")
                              }
                              disabled={translatingField === "regalosMensajeEn"}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A002A] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {translatingField === "regalosMensajeEn" ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>
                                {translatingField === "regalosMensajeEn"
                                  ? "Traduciendo..."
                                  : "Traducir con IA"}
                              </span>
                            </button>
                          </div>
                          <textarea
                            rows={3}
                            value={formData.regalosMensajeEn || ""}
                            onChange={(e) => updateField("regalosMensajeEn", e.target.value)}
                            placeholder="Your presence is our greatest gift. A gift box will be available at the reception."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            Cuenta Zelle
                          </label>
                          <input
                            type="text"
                            value={formData.regalosZelle || ""}
                            onChange={(e) => updateField("regalosZelle", e.target.value)}
                            placeholder="Teléfono o Email Zelle"
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            CashApp / Venmo
                          </label>
                          <input
                            type="text"
                            value={formData.regalosCashApp || ""}
                            onChange={(e) => updateField("regalosCashApp", e.target.value)}
                            placeholder="$Cashtag o @Venmo"
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            Wishlist / Amazon URL
                          </label>
                          <input
                            type="text"
                            value={formData.wishlistUrl || ""}
                            onChange={(e) => updateField("wishlistUrl", e.target.value)}
                            placeholder="https://amazon.com/baby-reg/..."
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 9: EL PLAN DE LA FIESTA (ITINERARIO)
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "itinerario" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <FondoSeccionEditor
                          titulo="Fondo de la sección Plan de la Fiesta"
                          descripcion="Hoy: la foto de portada (la misma del héroe). Sin tocar, el fondo de hoy. Un color reemplaza la imagen; una imagen reemplaza la de hoy; con ambos, la imagen manda y el color queda detrás. Vaciar vuelve al fondo de hoy."
                          colorValue={(formData.configPlantilla as any)?.itinerarioFondoColor}
                          onColorChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.itinerarioFondoColor = v;
                            updateField("configPlantilla", cp);
                          }}
                          imagenValue={(formData.configPlantilla as any)?.itinerarioFondoImagen}
                          onImagenChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.itinerarioFondoImagen = v;
                            updateField("configPlantilla", cp);
                          }}
                          uploadKey="itinerarioFondoImagen"
                          uploadingS3={uploadingS3}
                          uploadingField={uploadingField}
                          uploadEstado={uploadEstado}
                          handleFileUpload={handleFileUpload}
                        />
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold text-[#7A002A]">
                              Brillo dorado sobre el título
                            </p>
                            <p className="text-[11px] text-gray-500">
                              Apágalo si el brillo tapa las letras del título.
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={(formData.configPlantilla as any)?.mostrarBrilloItinerario !== false}
                            onClick={() => {
                              const cp = { ...((formData as any).configPlantilla || {}) };
                              cp.mostrarBrilloItinerario = (formData.configPlantilla as any)?.mostrarBrilloItinerario === false ? true : false;
                              updateField("configPlantilla", cp);
                            }}
                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                              (formData.configPlantilla as any)?.mostrarBrilloItinerario !== false ? "bg-[#7A002A]" : "bg-gray-300"
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                (formData.configPlantilla as any)?.mostrarBrilloItinerario !== false
                                  ? "translate-x-6"
                                  : "translate-x-1"
                              }`}
                            />
                          </button>
                        </div>
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de El Plan de la Fiesta (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.itinerarioTitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.itinerarioTitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. The Day"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de El Plan de la Fiesta (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.itinerarioTituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.itinerarioTituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. The Day"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = The Day. Borrar el texto oculta el título en la invitación.
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs text-gray-500">
                          Línea de tiempo decorada con rosas en la plantilla. Puedes agregar, editar horas y títulos en ES y EN.
                        </p>
                        <button
                          type="button"
                          onClick={handleTranslateAllItinerario}
                          disabled={translatingAllItinerario}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer shadow-xs shrink-0"
                        >
                          {translatingAllItinerario ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>Traducir Todo el Itinerario con IA</span>
                        </button>
                      </div>

                      {/* Lista de hitos interactiva */}
                      <div className="space-y-3">
                        {((formData.itinerarioJson as any[]) || []).map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 flex flex-col sm:flex-row items-start sm:items-center gap-3"
                          >
                            <span className="w-6 h-6 rounded-full bg-[#7A002A] text-white text-xs font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>

                            <div className="w-28 shrink-0">
                              <input
                                type="text"
                                value={item.hora || ""}
                                onChange={(e) => {
                                  const updated = [...((formData.itinerarioJson as any[]) || [])];
                                  updated[idx] = { ...updated[idx], hora: e.target.value };
                                  updateField("itinerarioJson", updated);
                                }}
                                placeholder="4:00 PM"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-[#B74F5F]"
                              />
                            </div>

                            {/* Icono del hito: define qué dibujo lleva en la invitación
                                (Misa = iglesia + botón de mapa, Recepción = vestido + botón
                                de mapa, Vals = pareja, Cena = plato, Fiesta = música). */}
                            <div className="w-36 shrink-0">
                              <select
                                value={item.tipoIcono || "party"}
                                onChange={(e) => {
                                  const updated = [...((formData.itinerarioJson as any[]) || [])];
                                  updated[idx] = { ...updated[idx], tipoIcono: e.target.value };
                                  updateField("itinerarioJson", updated);
                                }}
                                className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700 bg-white"
                                title="Icono del hito en la invitación"
                              >
                                <option value="church">Misa / Iglesia</option>
                                <option value="car">Recepción / Entrada</option>
                                <option value="crown">Vals</option>
                                <option value="wine">Cena</option>
                                <option value="banda">Banda</option>
                                <option value="brindis">Brindis</option>
                                <option value="pastel">Pastel</option>
                                <option value="muneca">Última Muñeca</option>
                                <option value="party">Fiesta</option>
                              </select>
                            </div>

                            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={item.titulo || ""}
                                onChange={(e) => {
                                  const updated = [...((formData.itinerarioJson as any[]) || [])];
                                  updated[idx] = { ...updated[idx], titulo: e.target.value };
                                  updateField("itinerarioJson", updated);
                                }}
                                placeholder="Título en Español (🇲🇽 ES)"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-900"
                              />

                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  value={item.tituloEn || ""}
                                  onChange={(e) => {
                                    const updated = [...((formData.itinerarioJson as any[]) || [])];
                                    updated[idx] = { ...updated[idx], tituloEn: e.target.value };
                                    updateField("itinerarioJson", updated);
                                  }}
                                  placeholder="Title in English (🇺🇸 EN)"
                                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-900"
                                />
                                <button
                                  type="button"
                                  disabled={translatingField === `itinerario-${idx}`}
                                  onClick={async () => {
                                    if (!item.titulo) return;
                                    setTranslatingField(`itinerario-${idx}`);
                                    try {
                                      const res = await fetch("/api/translate", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ text: item.titulo, targetLang: "en" }),
                                      });
                                      const data = await res.json();
                                      if (data.translatedText) {
                                        const updated = [...((formData.itinerarioJson as any[]) || [])];
                                        updated[idx] = { ...updated[idx], tituloEn: data.translatedText };
                                        updateField("itinerarioJson", updated);
                                      }
                                    } catch (e) {
                                      console.error(e);
                                    } finally {
                                      setTranslatingField(null);
                                    }
                                  }}
                                  title="Traducir este hito con IA"
                                  className="px-2 py-1 rounded-lg bg-stone-100 text-[#7A002A] text-xs hover:bg-stone-200 transition cursor-pointer shrink-0 disabled:opacity-50"
                                >
                                  {translatingField === `itinerario-${idx}` ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Sparkles className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const updated = ((formData.itinerarioJson as any[]) || []).filter(
                                  (_, i) => i !== idx
                                );
                                updateField("itinerarioJson", updated);
                              }}
                              className="text-gray-400 hover:text-red-500 p-1 rounded-lg transition cursor-pointer self-end sm:self-center"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => {
                            const updated = [
                              ...((formData.itinerarioJson as any[]) || []),
                              { hora: "9:00 PM", titulo: "Nuevo Momento", tituloEn: "New Milestone", tipoIcono: "party" },
                            ];
                            updateField("itinerarioJson", updated);
                          }}
                          className="w-full py-2.5 rounded-xl border-2 border-dashed border-stone-200 text-[#7A002A] text-xs font-bold hover:bg-stone-50 transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Agregar Hito al Itinerario</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 10: RECOMENDACIÓN (FOTO ZAPATOS 2 / PARA NUESTROS NIÑOS)
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "fotoZapatos2" && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-stone-200 bg-stone-50">
                        {formData.fotoZapato2Url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <MiniaturaConMeta url={formData.fotoZapato2Url} alt="Zapatilla 2" imgClassName="w-24 h-20 object-cover rounded-xl border-2 border-white shadow-md shrink-0" />
                        ) : (
                          <div className="w-24 h-20 rounded-xl bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                            <ImageIcon className="w-6 h-6" />
                          </div>
                        )}
                        <div className="flex-1 text-center sm:text-left">
                          <p className="text-xs font-bold text-gray-800">
                            Foto Zapatilla en Cojín / Corte
                          </p>
                          <p className="text-[11px] text-gray-500 mb-2">
                            Aparece debajo del itinerario junto a la dedicatoria final y pautas para pequeños invitados.
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer">
                              {uploadingS3 && uploadingField === "fotoZapato2Url" ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>{uploadingS3 && uploadingField === "fotoZapato2Url" ? "Subiendo..." : "Subir Foto"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, "fotoZapato2Url")}
                                disabled={uploadingS3}
                                className="hidden"
                              />
                            </label>
                            {uploadEstado?.field === "fotoZapato2Url" && uploadEstado.estado === "ok" && (
                              <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                            )}
                            {uploadEstado?.field === "fotoZapato2Url" && uploadEstado.estado === "error" && (
                              <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                            )}
                            <input
                              type="text"
                              value={formData.fotoZapato2Url || ""}
                              onChange={(e) => updateField("fotoZapato2Url", e.target.value)}
                              placeholder="O pega URL de imagen..."
                              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Mensaje Breve de Despedida (Debajo de la Foto)
                        </label>
                        <input
                          type="text"
                          value={formData.mensajeDespedida || ""}
                          onChange={(e) => updateField("mensajeDespedida", e.target.value)}
                          placeholder="No puedo celebrar sin ti / I can’t celebrate without you"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                        />
                      </div>

                      {/* Para Nuestros Niños: contenido del recuadro (editable) */}
                      <div className="pt-2">
                        <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Para Nuestros Niños (recuadro)
                        </p>
                        <p className="text-[11px] text-gray-500 mb-3">
                          Si el título queda vacío, el recuadro no aparece en la invitación.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Título (🇲🇽 ES)
                            </label>
                            <input
                              type="text"
                              value={(formData.configPlantilla as any)?.ninosTitulo || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.ninosTitulo = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="PARA NUESTROS NIÑOS"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Título (🇺🇸 EN)
                            </label>
                            <input
                              type="text"
                              value={(formData.configPlantilla as any)?.ninosTituloEn || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.ninosTituloEn = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="FOR OUR LITTLE GUESTS"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Mensaje (🇲🇽 ES)
                            </label>
                            <textarea
                              rows={3}
                              value={(formData.configPlantilla as any)?.ninosTexto || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.ninosTexto = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Nuestros pequeños invitados son una parte muy especial de esta celebración..."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Mensaje (🇺🇸 EN)
                            </label>
                            <textarea
                              rows={3}
                              value={(formData.configPlantilla as any)?.ninosTextoEn || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.ninosTextoEn = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Our little guests are a very special part of this celebration..."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Despedida (🇲🇽 ES)
                            </label>
                            <input
                              type="text"
                              value={(formData.configPlantilla as any)?.ninosCierre || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.ninosCierre = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Gracias por ayudarnos a mantener estos momentos hermosos para todos."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Despedida (🇺🇸 EN)
                            </label>
                            <input
                              type="text"
                              value={(formData.configPlantilla as any)?.ninosCierreEn || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.ninosCierreEn = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Thank you for helping us keep these moments beautiful for everyone."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Guía de celebración (texto libre)
                            </label>
                            <textarea
                              rows={3}
                              value={formData.celebrationGuideline || ""}
                              onChange={(e) => updateField("celebrationGuideline", e.target.value)}
                              placeholder="Texto que reemplaza la política para niños fija (Beauty Quince y vista genérica). Vacío = texto original de la plantilla."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 11: CORTE DE HONOR & PADRES / PADRINOS
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "corteHonor" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <FondoSeccionEditor
                          titulo="Fondo de la sección Corte de Honor"
                          descripcion="Hoy: imagen de rosas crema. Sin tocar, el fondo de hoy. Un color reemplaza la imagen; una imagen reemplaza la de hoy; con ambos, la imagen manda y el color queda detrás. Vaciar vuelve al fondo de hoy."
                          colorValue={(formData.configPlantilla as any)?.corteFondoColor}
                          onColorChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.corteFondoColor = v;
                            updateField("configPlantilla", cp);
                          }}
                          imagenValue={(formData.configPlantilla as any)?.corteFondoImagen}
                          onImagenChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.corteFondoImagen = v;
                            updateField("configPlantilla", cp);
                          }}
                          uploadKey="corteFondoImagen"
                          uploadingS3={uploadingS3}
                          uploadingField={uploadingField}
                          uploadEstado={uploadEstado}
                          handleFileUpload={handleFileUpload}
                        />
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Padrinos (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.cortePadrinosTitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.cortePadrinosTitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Padrinos"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Padrinos (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.cortePadrinosTituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.cortePadrinosTituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Padrinos"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = Padrinos. Borrar el texto oculta el título en la invitación.
                          </p>
                        </div>
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Quince Court (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.corteChambelanTitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.corteChambelanTitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Quince Court"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Quince Court (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.corteChambelanTituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.corteChambelanTituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Quince Court"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = Quince Court. Borrar el texto oculta el título en la invitación.
                          </p>
                        </div>
                      )}

                      <p className="text-xs text-gray-500">
                        Configura individualmente la visibilidad y nombres de cada integrante de la corte de honor y familia:
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Quinceañera & Mini Quinceañera */}
                        <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-[#7A002A]">Quinceañera</label>
                            <input
                              type="checkbox"
                              checked={formData.corteHonorJson?.showQuinceanera !== false}
                              onChange={(e) => {
                                const c = { ...(formData.corteHonorJson || {}) };
                                c.showQuinceanera = e.target.checked;
                                updateField("corteHonorJson", c);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                          </div>
                          <input
                            type="text"
                            value={formData.corteHonorJson?.quinceanera || formData.titulo || ""}
                            onChange={(e) => {
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.quinceanera = e.target.value;
                              updateField("corteHonorJson", c);
                            }}
                            placeholder="Nombre de la Quinceañera"
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                          />

                          <div className="flex items-center justify-between pt-2">
                            <label className="text-xs font-bold text-[#7A002A]">Mini Quinceañera</label>
                            <input
                              type="checkbox"
                              checked={Boolean(formData.corteHonorJson?.showMiniQuinceanera)}
                              onChange={(e) => {
                                const c = { ...(formData.corteHonorJson || {}) };
                                c.showMiniQuinceanera = e.target.checked;
                                updateField("corteHonorJson", c);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                          </div>
                          <input
                            type="text"
                            value={formData.corteHonorJson?.miniQuinceanera || ""}
                            onChange={(e) => {
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.miniQuinceanera = e.target.value;
                              updateField("corteHonorJson", c);
                            }}
                            placeholder="Nombre (opcional)"
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                          />
                        </div>

                        {/* Chambelán & Mini Chambelán */}
                        <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-[#7A002A]">Chambelán Principal</label>
                            <input
                              type="checkbox"
                              checked={Boolean(formData.corteHonorJson?.showChambelan)}
                              onChange={(e) => {
                                const c = { ...(formData.corteHonorJson || {}) };
                                c.showChambelan = e.target.checked;
                                updateField("corteHonorJson", c);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                          </div>
                          <input
                            type="text"
                            value={formData.corteHonorJson?.chambelan || ""}
                            onChange={(e) => {
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.chambelan = e.target.value;
                              updateField("corteHonorJson", c);
                            }}
                            placeholder="Nombre del Chambelán"
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                          />

                          <div className="flex items-center justify-between pt-2">
                            <label className="text-xs font-bold text-[#7A002A]">Mini Chambelán</label>
                            <input
                              type="checkbox"
                              checked={Boolean(formData.corteHonorJson?.showMiniChambelan)}
                              onChange={(e) => {
                                const c = { ...(formData.corteHonorJson || {}) };
                                c.showMiniChambelan = e.target.checked;
                                updateField("corteHonorJson", c);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                          </div>
                          <input
                            type="text"
                            value={formData.corteHonorJson?.miniChambelan || ""}
                            onChange={(e) => {
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.miniChambelan = e.target.value;
                              updateField("corteHonorJson", c);
                            }}
                            placeholder="Nombre (opcional)"
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                          />

                          <div className="flex items-center justify-between pt-2">
                            <label className="text-xs font-bold text-[#7A002A]">Chambelanes</label>
                            <input
                              type="checkbox"
                              checked={formData.corteHonorJson?.showChambelanes !== false}
                              onChange={(e) => {
                                const c = { ...(formData.corteHonorJson || {}) };
                                c.showChambelanes = e.target.checked;
                                updateField("corteHonorJson", c);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                          </div>
                          <input
                            type="text"
                            value={
                              Array.isArray(formData.corteHonorJson?.chambelanes)
                                ? formData.corteHonorJson?.chambelanes.join(", ")
                                : formData.corteHonorJson?.chambelanes || ""
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              const arr = val.split(",").map((s) => s.trim()).filter(Boolean);
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.chambelanes = arr;
                              updateField("corteHonorJson", c);
                            }}
                            placeholder="Separados por comas: Diego, Thiago, Nicolás..."
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                          />
                        </div>
                      </div>

                      {/* Damas y Damitas */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-[#7A002A]">Damiselas de Honor</label>
                            <input
                              type="checkbox"
                              checked={Boolean(formData.corteHonorJson?.showDamas)}
                              onChange={(e) => {
                                const c = { ...(formData.corteHonorJson || {}) };
                                c.showDamas = e.target.checked;
                                updateField("corteHonorJson", c);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                          </div>
                          <input
                            type="text"
                            value={
                              Array.isArray(formData.corteHonorJson?.damas)
                                ? formData.corteHonorJson?.damas.join(", ")
                                : formData.corteHonorJson?.damas || ""
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              const arr = val.split(",").map((s) => s.trim()).filter(Boolean);
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.damas = arr;
                              updateField("corteHonorJson", c);
                            }}
                            placeholder="Separadas por comas: Violeta, Zoe, Tania..."
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                          />
                        </div>

                        <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-[#7A002A]">Damitas de Hojitas</label>
                            <input
                              type="checkbox"
                              checked={Boolean(formData.corteHonorJson?.showDamitasHojitas)}
                              onChange={(e) => {
                                const c = { ...(formData.corteHonorJson || {}) };
                                c.showDamitasHojitas = e.target.checked;
                                updateField("corteHonorJson", c);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                          </div>
                          <input
                            type="text"
                            value={
                              Array.isArray(formData.corteHonorJson?.damitasHojitas)
                                ? formData.corteHonorJson?.damitasHojitas.join(", ")
                                : formData.corteHonorJson?.damitasHojitas || ""
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              const arr = val.split(",").map((s) => s.trim()).filter(Boolean);
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.damitasHojitas = arr;
                              updateField("corteHonorJson", c);
                            }}
                            placeholder="Separadas por comas: Green, Zoe..."
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                          />
                        </div>
                      </div>

                      {/* Padres y Padrinos */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-[#7A002A]">Mis Padres</label>
                            <input
                              type="checkbox"
                              checked={Boolean(formData.corteHonorJson?.showParents)}
                              onChange={(e) => {
                                const c = { ...(formData.corteHonorJson || {}) };
                                c.showParents = e.target.checked;
                                updateField("corteHonorJson", c);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                          </div>
                          <input
                            type="text"
                            value={formData.corteHonorJson?.parents || ""}
                            onChange={(e) => {
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.parents = e.target.value;
                              updateField("corteHonorJson", c);
                            }}
                            placeholder="Ej. Magdalena & Adrian"
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                          />
                        </div>

                        <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-[#7A002A]">Padrinos de Honor</label>
                            <input
                              type="checkbox"
                              checked={Boolean(formData.corteHonorJson?.showPadrinos)}
                              onChange={(e) => {
                                const c = { ...(formData.corteHonorJson || {}) };
                                c.showPadrinos = e.target.checked;
                                updateField("corteHonorJson", c);
                              }}
                              className="rounded text-[#7A002A]"
                            />
                          </div>
                          <input
                            type="text"
                            value={
                              Array.isArray(formData.corteHonorJson?.padrinos)
                                ? formData.corteHonorJson?.padrinos.join(" & ")
                                : formData.corteHonorJson?.padrinos || ""
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              const arr = val.split(/[&,]/).map((s) => s.trim()).filter(Boolean);
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.padrinos = arr;
                              updateField("corteHonorJson", c);
                            }}
                            placeholder="Ej. Tania & Carl"
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                          />
                        </div>
                      </div>

                      {/* Mensaje de Gratitud */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Mensaje de Agradecimiento Especial
                        </label>
                        <textarea
                          rows={3}
                          value={formData.corteHonorJson?.mensajeGratitud || ""}
                          onChange={(e) => {
                            const c = { ...(formData.corteHonorJson || {}) };
                            c.mensajeGratitud = e.target.value;
                            updateField("corteHonorJson", c);
                          }}
                          placeholder="Con infinita gratitud por su amor, apoyo y generosidad..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                        />
                      </div>

                      {/* Título del Agradecimiento Especial */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Título del Agradecimiento (🇲🇽 ES)
                          </label>
                          <input
                            type="text"
                            value={formData.corteHonorJson?.agradecimientoTitulo ?? "Un agradecimiento especial"}
                            onChange={(e) => {
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.agradecimientoTitulo = e.target.value;
                              updateField("corteHonorJson", c);
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Título del Agradecimiento (🇺🇸 EN)
                          </label>
                          <input
                            type="text"
                            value={formData.corteHonorJson?.agradecimientoTituloEn ?? formData.corteHonorJson?.agradecimientoTitulo ?? "A special thank you"}
                            onChange={(e) => {
                              const c = { ...(formData.corteHonorJson || {}) };
                              c.agradecimientoTituloEn = e.target.value;
                              updateField("corteHonorJson", c);
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-400">
                        Déjalo en blanco para quitar el título: el texto de agradecimiento sube y no queda hueco.
                      </p>
                      {/* Fotos de la corte (SOLO Gatsby 20's): las dos fotos del
                          preview — damas y chambelanes — eran arte fijo del
                          template y no se podían cambiar desde el admin. */}
                      {((formData as any).estiloPlantilla === "GATSBY_20S" ||
                        (formData as any).estiloPlantilla === "GYBSY_20S" ||
                        (formData as any).estiloPlantilla === "GYPSY_BURGUNDY") && (
                        <>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                              Fotografía de las Damas
                            </label>
                            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-stone-200 bg-stone-50">
                              {formData.corteHonorJson?.fotoDamasUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <MiniaturaConMeta url={formData.corteHonorJson.fotoDamasUrl} alt="Damas" imgClassName="w-20 h-20 object-cover rounded-lg border-2 border-white shadow-md shrink-0" />
                              ) : (
                                <div className="w-20 h-20 rounded-lg bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                                  <ImageIcon className="w-6 h-6" />
                                </div>
                              )}
                              <div className="flex-1 text-center sm:text-left">
                                <p className="text-xs font-semibold text-gray-800">
                                  Subir foto de las damas
                                </p>
                                <p className="text-[11px] text-gray-500 mb-2">
                                  Se muestra en la Corte de Honor, debajo de los nombres de las damas. Si la dejas vacía se usa la foto del template.
                                </p>
                                <div className="flex flex-wrap items-center gap-2">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer shadow-xs">
                                    {uploadingS3 && uploadingField === "corteFotoDamas" ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Upload className="w-3.5 h-3.5" />
                                    )}
                                    <span>{uploadingS3 && uploadingField === "corteFotoDamas" ? "Subiendo..." : "Cambiar Foto"}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => handleFileUpload(e, "corteFotoDamas")}
                                      disabled={uploadingS3}
                                      className="hidden"
                                    />
                                  </label>
                                  {uploadEstado?.field === "corteFotoDamas" && uploadEstado.estado === "ok" && (
                                    <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                                  )}
                                  {uploadEstado?.field === "corteFotoDamas" && uploadEstado.estado === "error" && (
                                    <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                                  )}
                                  <input
                                    type="text"
                                    value={formData.corteHonorJson?.fotoDamasUrl || ""}
                                    onChange={(e) => {
                                      const c = { ...(formData.corteHonorJson || {}) };
                                      c.fotoDamasUrl = e.target.value;
                                      updateField("corteHonorJson", c);
                                    }}
                                    placeholder="O pega un enlace de imagen..."
                                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                              Fotografía de los Chambelanes
                            </label>
                            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-stone-200 bg-stone-50">
                              {formData.corteHonorJson?.fotoChambelanesUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <MiniaturaConMeta url={formData.corteHonorJson.fotoChambelanesUrl} alt="Chambelanes" imgClassName="w-20 h-20 object-cover rounded-lg border-2 border-white shadow-md shrink-0" />
                              ) : (
                                <div className="w-20 h-20 rounded-lg bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                                  <ImageIcon className="w-6 h-6" />
                                </div>
                              )}
                              <div className="flex-1 text-center sm:text-left">
                                <p className="text-xs font-semibold text-gray-800">
                                  Subir foto de los chambelanes
                                </p>
                                <p className="text-[11px] text-gray-500 mb-2">
                                  Se muestra en la Corte de Honor, debajo de los nombres de los chambelanes. Si la dejas vacía se usa la foto del template.
                                </p>
                                <div className="flex flex-wrap items-center gap-2">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer shadow-xs">
                                    {uploadingS3 && uploadingField === "corteFotoChambelanes" ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Upload className="w-3.5 h-3.5" />
                                    )}
                                    <span>{uploadingS3 && uploadingField === "corteFotoChambelanes" ? "Subiendo..." : "Cambiar Foto"}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => handleFileUpload(e, "corteFotoChambelanes")}
                                      disabled={uploadingS3}
                                      className="hidden"
                                    />
                                  </label>
                                  {uploadEstado?.field === "corteFotoChambelanes" && uploadEstado.estado === "ok" && (
                                    <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                                  )}
                                  {uploadEstado?.field === "corteFotoChambelanes" && uploadEstado.estado === "error" && (
                                    <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                                  )}
                                  <input
                                    type="text"
                                    value={formData.corteHonorJson?.fotoChambelanesUrl || ""}
                                    onChange={(e) => {
                                      const c = { ...(formData.corteHonorJson || {}) };
                                      c.fotoChambelanesUrl = e.target.value;
                                      updateField("corteHonorJson", c);
                                    }}
                                    placeholder="O pega un enlace de imagen..."
                                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 12: CUENTA REGRESIVA & CALENDARIO
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "cuentaRegresiva" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <FondoSeccionEditor
                          titulo="Fondo de la sección Cuenta Regresiva"
                          descripcion="Hoy: imagen de rosas blancas. Sin tocar, el fondo de hoy. Un color reemplaza la imagen; una imagen reemplaza la de hoy; con ambos, la imagen manda y el color queda detrás. Vaciar vuelve al fondo de hoy."
                          colorValue={(formData.configPlantilla as any)?.countdownFondoColor}
                          onColorChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.countdownFondoColor = v;
                            updateField("configPlantilla", cp);
                          }}
                          imagenValue={(formData.configPlantilla as any)?.countdownFondoImagen}
                          onImagenChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.countdownFondoImagen = v;
                            updateField("configPlantilla", cp);
                          }}
                          uploadKey="countdownFondoImagen"
                          uploadingS3={uploadingS3}
                          uploadingField={uploadingField}
                          uploadEstado={uploadEstado}
                          handleFileUpload={handleFileUpload}
                        />
                      )}
                      <div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Encabezado de Cierre (🇲🇽 ES)
                            </label>
                            <input
                              type="text"
                              value={formData.countdownEncabezado || ""}
                              onChange={(e) => updateField("countdownEncabezado", e.target.value)}
                              placeholder="Faltan sólo..."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              Encabezado de Cierre (🇺🇸 EN)
                            </label>
                            <input
                              type="text"
                              value={formData.countdownEncabezadoEn || ""}
                              onChange={(e) => updateField("countdownEncabezadoEn", e.target.value)}
                              placeholder="Counting down..."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">
                          Sin tocar = La Cuenta Regresiva / The Countdown. Borrar el texto oculta el encabezado en ese idioma. Calcula automáticamente los días, horas, minutos y segundos hacia la fecha del evento, e ilustra el mes con un lazo en el día de la celebración.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 13: VIDEO EMBED & RETRATO FINAL
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "videoDespedida" && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Enlace de Video (YouTube o MP4)
                        </label>
                        <input
                          type="text"
                          value={formData.videoUrl || ""}
                          onChange={(e) => updateField("videoUrl", e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=... o enlace .mp4"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                        />
                      </div>

                      {/* Foto Retrato Final */}
                      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-stone-200 bg-stone-50">
                        {formData.fotoCierreUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <MiniaturaConMeta url={formData.fotoCierreUrl} alt="Foto Despedida" imgClassName="w-20 h-28 object-cover rounded-t-full border-2 border-white shadow-md shrink-0" />
                        ) : (
                          <div className="w-20 h-28 rounded-t-full bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                            <ImageIcon className="w-6 h-6" />
                          </div>
                        )}
                        <div className="flex-1 text-center sm:text-left">
                          <p className="text-xs font-bold text-gray-800">
                            Foto Arqueada de Despedida
                          </p>
                          <p className="text-[11px] text-gray-500 mb-2">
                            Retrato final que cierra la invitación con la frase "Con amor y gratitud... te estaré esperando".
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer">
                              {uploadingS3 && uploadingField === "fotoCierreUrl" ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>{uploadingS3 && uploadingField === "fotoCierreUrl" ? "Subiendo..." : "Subir Retrato"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, "fotoCierreUrl")}
                                disabled={uploadingS3}
                                className="hidden"
                              />
                            </label>
                            {uploadEstado?.field === "fotoCierreUrl" && uploadEstado.estado === "ok" && (
                              <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                            )}
                            {uploadEstado?.field === "fotoCierreUrl" && uploadEstado.estado === "error" && (
                              <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                            )}
                            <input
                              type="text"
                              value={formData.fotoCierreUrl || ""}
                              onChange={(e) => updateField("fotoCierreUrl", e.target.value)}
                              placeholder="O pega URL de imagen..."
                              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 14: MÚSICA DE FONDO AMBIENTAL
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "musica" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <FondoSeccionEditor
                          titulo="Fondo de la sección Música"
                          descripcion="Hoy: imagen de rosas blancas. Sin tocar, el fondo de hoy. Un color reemplaza la imagen; una imagen reemplaza la de hoy; con ambos, la imagen manda y el color queda detrás. Vaciar vuelve al fondo de hoy."
                          colorValue={(formData.configPlantilla as any)?.musicaFondoColor}
                          onColorChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.musicaFondoColor = v;
                            updateField("configPlantilla", cp);
                          }}
                          imagenValue={(formData.configPlantilla as any)?.musicaFondoImagen}
                          onImagenChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.musicaFondoImagen = v;
                            updateField("configPlantilla", cp);
                          }}
                          uploadKey="musicaFondoImagen"
                          uploadingS3={uploadingS3}
                          uploadingField={uploadingField}
                          uploadEstado={uploadEstado}
                          handleFileUpload={handleFileUpload}
                        />
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Etiqueta del reproductor (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.musicaEncabezado || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.musicaEncabezado = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Canción Oficial"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Etiqueta del reproductor (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.musicaEncabezadoEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.musicaEncabezadoEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Official Quince Song"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = Canción Oficial / Official Quince Song. Borrar el texto oculta la etiqueta en la invitación.
                          </p>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-stone-200 bg-stone-50">
                        <div className="w-12 h-12 rounded-full bg-[#7A002A] text-white flex items-center justify-center shrink-0 shadow-md">
                          <Music className="w-6 h-6" />
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                          <p className="text-xs font-bold text-gray-800">
                            Canción Instrumental o Tema Musical (MP3)
                          </p>
                          <p className="text-[11px] text-gray-500 mb-2">
                            Se reproduce suavemente al abrir el sobre o mediante el botón flotante.
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer">
                              {uploadingS3 && uploadingField === "musicaUrl" ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>{uploadingS3 && uploadingField === "musicaUrl" ? "Subiendo..." : "Subir Audio MP3"}</span>
                              <input
                                type="file"
                                accept="audio/*"
                                onChange={(e) => handleFileUpload(e, "musicaUrl", "audio")}
                                disabled={uploadingS3}
                                className="hidden"
                              />
                            </label>
                            {uploadEstado?.field === "musicaUrl" && uploadEstado.estado === "ok" && (
                              <span className="text-[11px] font-bold text-emerald-700">✓ Audio subido</span>
                            )}
                            {uploadEstado?.field === "musicaUrl" && uploadEstado.estado === "error" && (
                              <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                            )}
                            <input
                              type="text"
                              value={formData.musicaUrl || ""}
                              onChange={(e) => updateField("musicaUrl", e.target.value)}
                              placeholder="O pega enlace directo a archivo .mp3..."
                              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl border border-stone-200 bg-stone-50">
                        <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                          Nombre de la canción (se muestra en el reproductor)
                        </label>
                        <input
                          type="text"
                          value={formData.musicaTitulo || ""}
                          onChange={(e) => updateField("musicaTitulo", e.target.value)}
                          placeholder="Ej: Slow Down, Little Heart — Linhy"
                          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                        />
                        <p className="text-[11px] text-gray-500 mt-1">
                          Este es el nombre que verán los invitados en el reproductor de la invitación.
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-[#7A002A]">
                            Reproducir automáticamente al abrir el sobre
                          </p>
                          <p className="text-[11px] text-gray-500">
                            Inicia la música tan pronto como el invitado toca el sello del sobre virtual.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={formData.reproducirMusicaAlAbrir !== false}
                          onClick={() =>
                            updateField(
                              "reproducirMusicaAlAbrir",
                              formData.reproducirMusicaAlAbrir === false ? true : false
                            )
                          }
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                            formData.reproducirMusicaAlAbrir !== false
                              ? "bg-[#7A002A]"
                              : "bg-gray-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              formData.reproducirMusicaAlAbrir !== false
                                ? "translate-x-6"
                                : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 15: HISTORIA / GROWING UP (SOLO ELEGANT ROSE)
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "historia" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <FondoSeccionEditor
                          titulo="Fondo de la sección Historia / Growing Up"
                          descripcion="Hoy: foto del castillo. Sin tocar, el fondo de hoy. Un color reemplaza la imagen; una imagen reemplaza la de hoy; con ambos, la imagen manda y el color queda detrás. Vaciar vuelve al fondo de hoy."
                          colorValue={(formData.configPlantilla as any)?.historiaFondoColor}
                          onColorChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.historiaFondoColor = v;
                            updateField("configPlantilla", cp);
                          }}
                          imagenValue={(formData.configPlantilla as any)?.historiaFondoImagen}
                          onImagenChange={(v) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.historiaFondoImagen = v;
                            updateField("configPlantilla", cp);
                          }}
                          uploadKey="historiaFondoImagen"
                          uploadingS3={uploadingS3}
                          uploadingField={uploadingField}
                          uploadEstado={uploadEstado}
                          handleFileUpload={handleFileUpload}
                        />
                      )}
                      <p className="text-xs text-gray-500">
                        Los marcos de película de "Growing Up": cambia la foto, la fecha, el título y el texto de cada hito en español e inglés. Sin hitos guardados se muestran los 5 originales del template.
                      </p>
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Historia (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.historiaTitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.historiaTitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Growing Up"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Historia (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.historiaTituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.historiaTituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Growing Up"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = Growing Up. El título se compone en dos líneas (primera palabra arriba, resto abajo). Borrar el texto oculta el título en la invitación.
                          </p>
                        </div>
                      )}

                      {hitosEditor.length === 0 && (
                        <p className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                          Sin hitos guardados: la sección Historia no se mostrará en la invitación. Agrega uno para empezar a personalizar.
                        </p>
                      )}
                      <div className="space-y-3">
                        {hitosEditor.map((hito, idx) => {
                          const fotoHito =
                            hito.fotoUrl ||
                            ELEGANT_ROSE_HITOS_DEFAULTS[idx]?.foto ||
                            formData.fotoPortadaUrl ||
                            "";
                          const campoFoto: `hitoFoto_${number}` = `hitoFoto_${idx}`;
                          return (
                            <div key={idx} className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-700">Hito {idx + 1}</span>
                                <button
                                  type="button"
                                  onClick={() => setHitosEditor(hitosEditor.filter((_, i) => i !== idx))}
                                  className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                                >
                                  Eliminar
                                </button>
                              </div>
                              <div className="flex items-center gap-3">
                                {fotoHito ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <MiniaturaConMeta url={fotoHito} alt={`Hito ${idx + 1}`} imgClassName="w-16 h-16 object-cover rounded-lg border-2 border-white shadow-sm shrink-0" />
                                ) : (
                                  <div className="w-16 h-16 rounded-lg bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                                    <ImageIcon className="w-6 h-6" />
                                  </div>
                                )}
                                <div className="flex-1 flex flex-wrap items-center gap-2">
                                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#7A002A] text-white text-[11px] font-bold hover:bg-[#600021] transition cursor-pointer">
                                    {uploadingS3 && uploadingField === campoFoto ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Upload className="w-3 h-3" />
                                    )}
                                    <span>{uploadingS3 && uploadingField === campoFoto ? "Subiendo..." : "Cambiar Foto"}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => handleFileUpload(e, campoFoto)}
                                      disabled={uploadingS3}
                                      className="hidden"
                                    />
                                  </label>
                                  {uploadEstado?.field === campoFoto && uploadEstado.estado === "ok" && (
                                    <span className="text-[11px] font-bold text-emerald-700">✓ Foto subida</span>
                                  )}
                                  {uploadEstado?.field === campoFoto && uploadEstado.estado === "error" && (
                                    <span className="text-[11px] font-bold text-red-600">✗ {uploadEstado.mensaje || "Error al subir"}</span>
                                  )}
                                  <input
                                    type="text"
                                    value={hito.fotoUrl || ""}
                                    onChange={(e) => {
                                      const n = [...hitosEditor];
                                      n[idx] = { ...n[idx], fotoUrl: e.target.value };
                                      setHitosEditor(n);
                                    }}
                                    placeholder="O pega un enlace de imagen..."
                                    className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                                    Fecha
                                  </label>
                                  <input
                                    type="text"
                                    value={hito.anio || ""}
                                    onChange={(e) => {
                                      const n = [...hitosEditor];
                                      n[idx] = { ...n[idx], anio: e.target.value };
                                      setHitosEditor(n);
                                    }}
                                    placeholder={ELEGANT_ROSE_HITOS_DEFAULTS[idx]?.fecha || "2016"}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-700"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                                    Título (🇲🇽 ES)
                                  </label>
                                  <input
                                    type="text"
                                    value={hito.titulo || ""}
                                    onChange={(e) => {
                                      const n = [...hitosEditor];
                                      n[idx] = { ...n[idx], titulo: e.target.value };
                                      setHitosEditor(n);
                                    }}
                                    placeholder={ELEGANT_ROSE_HITOS_DEFAULTS[idx]?.tituloEs || ""}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-700"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                                    Título (🇺🇸 EN)
                                  </label>
                                  <input
                                    type="text"
                                    value={hito.tituloEn || ""}
                                    onChange={(e) => {
                                      const n = [...hitosEditor];
                                      n[idx] = { ...n[idx], tituloEn: e.target.value };
                                      setHitosEditor(n);
                                    }}
                                    placeholder={ELEGANT_ROSE_HITOS_DEFAULTS[idx]?.tituloEn || ""}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-700"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                                    Texto (🇲🇽 ES)
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={hito.texto || ""}
                                    onChange={(e) => {
                                      const n = [...hitosEditor];
                                      n[idx] = { ...n[idx], texto: e.target.value };
                                      setHitosEditor(n);
                                    }}
                                    placeholder={ELEGANT_ROSE_HITOS_DEFAULTS[idx]?.textoEs || ""}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-700"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                                    Texto (🇺🇸 EN)
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={hito.textoEn || ""}
                                    onChange={(e) => {
                                      const n = [...hitosEditor];
                                      n[idx] = { ...n[idx], textoEn: e.target.value };
                                      setHitosEditor(n);
                                    }}
                                    placeholder={ELEGANT_ROSE_HITOS_DEFAULTS[idx]?.textoEn || ""}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-700"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setHitosEditor([...hitosEditor, { anio: "", titulo: "", texto: "", fotoUrl: "" }])
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A002A] text-white text-xs font-bold hover:bg-[#600021] transition cursor-pointer shadow-xs"
                        >
                          + Agregar hito
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            delete cp.hitosVida;
                            delete cp.growingUpCierre;
                            delete cp.growingUpCierreEn;
                            updateField("configPlantilla", cp);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 text-xs font-bold hover:bg-gray-50 transition cursor-pointer"
                        >
                          Restablecer originales
                        </button>
                      </div>
                      <div className="pt-2">
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Frase de cierre (abajo de los hitos)
                        </label>
                        <p className="text-[11px] text-gray-500 mb-2">
                          Si queda vacía, la frase no aparece. Los textos de abajo son los originales del template.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                              Frase de cierre (🇲🇽 ES)
                            </label>
                            <textarea
                              rows={2}
                              value={(formData.configPlantilla as any)?.growingUpCierre || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.growingUpCierre = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Celebrando Quince Años Inolvidables — Lo Mejor Está Por Venir."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                              Frase de cierre (🇺🇸 EN)
                            </label>
                            <textarea
                              rows={2}
                              value={(formData.configPlantilla as any)?.growingUpCierreEn || ""}
                              onChange={(e) => {
                                const cp = { ...((formData as any).configPlantilla || {}) };
                                cp.growingUpCierreEn = e.target.value;
                                updateField("configPlantilla", cp);
                              }}
                              placeholder="Celebrating Fifteen Amazing Years — The Best Is Yet to Come."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 19: DEDICATORIA FINAL — SOLO ELEGANT ROSE
                      Mensaje de agradecimiento al cierre de la invitación,
                      en español e inglés. Escriben en configPlantilla
                      (dedicatoriaFinalTexto / dedicatoriaFinalTextoEn).
                      Sin texto no se muestra nada; el interruptor de la
                      sección la apaga aunque tenga texto.
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "dedicatoriaFinal" && (
                    <div className="space-y-4">
                      <p className="text-xs text-stone-500">
                        Mensaje de agradecimiento que se muestra al final de la invitación, después del RSVP. Sin texto no aparece nada en la invitación.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Mensaje de agradecimiento (🇲🇽 ES)
                          </label>
                          <textarea
                            rows={6}
                            value={(formData.configPlantilla as any)?.dedicatoriaFinalTexto || ""}
                            onChange={(e) => {
                              const cp = { ...((formData as any).configPlantilla || {}) };
                              cp.dedicatoriaFinalTexto = e.target.value;
                              updateField("configPlantilla", cp);
                            }}
                            placeholder="Ej. Gracias por acompañarnos en este día tan especial..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Mensaje de agradecimiento (🇺🇸 EN)
                          </label>
                          <textarea
                            rows={6}
                            value={(formData.configPlantilla as any)?.dedicatoriaFinalTextoEn || ""}
                            onChange={(e) => {
                              const cp = { ...((formData as any).configPlantilla || {}) };
                              cp.dedicatoriaFinalTextoEn = e.target.value;
                              updateField("configPlantilla", cp);
                            }}
                            placeholder="Eg. Thank you for joining us on this special day..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1">
                        Sin texto en inglés se muestra el texto en español. Para separar en párrafos, deja una línea en blanco entre ellos (Enter dos veces).
                      </p>
                    </div>
                  )}
                  {/* ──────────────────────────────────────────────────────────
                      SECCIÓN 18: HOSPEDAJE (ACCOMMODATION) — SOLO ELEGANT ROSE
                      Antes estos dos campos vivían en el panel "Configuración
                      Exclusiva" al pie del editor y la sección 18 solo tenía
                      el interruptor con el cuerpo vacío. Ahora el texto se
                      edita aquí, en su sección. Escriben en configPlantilla
                      (accommodationTexto / accommodationTextoEn), que es lo
                      que lee el bloque Accommodation en Details.
                  ────────────────────────────────────────────────────────── */}
                  {sec.id === "accommodation" && (
                    <div className="space-y-4">
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Hospedaje (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.accommodationTitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.accommodationTitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. ACCOMMODATION"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de Hospedaje (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.accommodationTituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.accommodationTituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. ACCOMMODATION"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = ACCOMMODATION. Borrar el texto oculta el título en la invitación.
                          </p>
                        </div>
                      )}

                      <p className="text-xs text-gray-500">
                        Se muestra formateado en la invitación. Usa la barra de formato (negrita, cursiva, salto de línea, párrafo, alineación) o escribe HTML directamente. Vacío = el bloque no se muestra en la invitación.
                      </p>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Hospedaje (🇲🇽 ES)
                        </label>
                        {renderBarraFormatoHospedaje("accommodationTexto")}
                        <textarea
                          id="hospedaje-es"
                          rows={3}
                          value={(formData.configPlantilla as any)?.accommodationTexto || ""}
                          onChange={(e) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.accommodationTexto = e.target.value;
                            updateField("configPlantilla", cp);
                          }}
                          placeholder="Ej. Tenemos un bloque de habitaciones en el Hotel X, código QUINCE2026..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Hospedaje (🇺🇸 EN)
                        </label>
                        {renderBarraFormatoHospedaje("accommodationTextoEn")}
                        <textarea
                          id="hospedaje-en"
                          rows={3}
                          value={(formData.configPlantilla as any)?.accommodationTextoEn || ""}
                          onChange={(e) => {
                            const cp = { ...((formData as any).configPlantilla || {}) };
                            cp.accommodationTextoEn = e.target.value;
                            updateField("configPlantilla", cp);
                          }}
                          placeholder="English version (vacío = usa el texto en español)"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                        />
                      </div>
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de despedida (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.despedidaTitulo || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.despedidaTitulo = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Thank you!"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Título de despedida (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.despedidaTituloEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.despedidaTituloEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. Thank you!"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Sin tocar = Thank you!. Borrar el texto oculta el título en la invitación.
                          </p>
                        </div>
                      )}
                      {((formData as any).estiloPlantilla === "ELEGANT_ROSE") && (
                        <div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Frase de cierre de Details (🇲🇽 ES)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.detallesCierreTexto || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.detallesCierreTexto = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. ¡No puedo esperar para celebrar contigo!"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Frase de cierre de Details (🇺🇸 EN)
                              </label>
                              <input
                                type="text"
                                value={(formData.configPlantilla as any)?.detallesCierreTextoEn || ""}
                                onChange={(e) => {
                                  const cp = { ...((formData as any).configPlantilla || {}) };
                                  cp.detallesCierreTextoEn = e.target.value;
                                  updateField("configPlantilla", cp);
                                }}
                                placeholder="Ej. We can't wait to celebrate with you!"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:border-[#7A002A]"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            La línea al final de Details. Sin tocar = el texto de hoy en cada idioma. Borrar el texto oculta la línea.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}
