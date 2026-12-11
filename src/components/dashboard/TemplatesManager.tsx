"use client";
import { optimizarImagen } from "@/lib/optimize-image";
import StdFontPicker from "./StdFontPicker";
import StdColorPicker, { colorDefaultStd } from "./StdColorPicker";
import RsvpTextosEditor from "./RsvpTextosEditor";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Palette,
  Music,
  ExternalLink,
  Edit3,
  Check,
  Play,
  Square,
  Search,
  Sparkles,
  Type,
  Mail,
  Image as ImageIcon,
  RefreshCw,
  ArrowLeft,
  Upload,
  Calendar,
  MapPin,
  Gift,
  Users,
  Shirt,
  Save,
  CheckCircle2,
  AlertCircle,
  Eye,
  Smartphone,
} from "lucide-react";
import { MasterTemplateItem } from "@/lib/templates-data";
import MiniaturaConMeta from "@/components/admin/MiniaturaConMeta";
import {
  BEAUTY_QUINCE_ASSETS,
  BEAUTY_QUINCE_ASSET_LABELS,
  type BeautyQuinceArtKey,
} from "@/lib/templates/beautyQuinceAssets";
import TemplateDispatcher from "@/components/templates/TemplateDispatcher";
import { InvitationData } from "@/components/invitation/InvitationMobileView";

export default function TemplatesManager() {
  const [templates, setTemplates] = useState<MasterTemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | "QUINCEANERA" | "BODA" | "CUMPLEANOS" | "SAVEDATE">("ALL");

  // Estado de plantilla en edición
  const [editingTemplate, setEditingTemplate] = useState<MasterTemplateItem | null>(null);
  const [editForm, setEditForm] = useState<Partial<MasterTemplateItem>>({});
  const [activeSection, setActiveSection] = useState<
    "musica" | "sobre" | "textos" | "fechas" | "lugares" | "dresscode" | "regalos" | "corte" | "fotos" | "arte"
  >("musica");

  // Opciones de visualizador en vivo
  const [skipIntroPreview, setSkipIntroPreview] = useState(true);

  // Estado de subida a S3
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  // Reproductor de audio de prueba en inputs
  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchTemplates = () => {
    setLoading(true);
    fetch("/api/admin/templates")
      .then((res) => res.json())
      .then((data) => {
        if (data.templates) {
          setTemplates(data.templates);
        }
      })
      .catch((err) => console.error("Error cargando templates:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleTogglePlayAudio = (url: string) => {
    if (!url) return;
    if (playingAudioUrl === url) {
      audioRef.current?.pause();
      setPlayingAudioUrl(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.play().catch(() => {});
      audio.onended = () => setPlayingAudioUrl(null);
      setPlayingAudioUrl(url);
    }
  };

  const handleOpenEdit = (template: MasterTemplateItem) => {
    setEditingTemplate(template);
    // El arte Beauty Quince guardado vive en configExtra (DB); normalizarlo
    // a nivel superior para que el editor lo lea aunque se abra de nuevo.
    setEditForm({
      ...template,
      arteBeautyQuince:
        (template as any).arteBeautyQuince || (template as any).configExtra?.arteBeautyQuince || {},
    });
    // Al abrir, respetar ?seccion= de la URL si es una sección válida
    const secParam = (() => {
      try {
        return new URLSearchParams(window.location.search).get("seccion");
      } catch {
        return null;
      }
    })();
    const validSections = ["musica", "sobre", "textos", "fechas", "lugares", "dresscode", "regalos", "corte", "fotos", "arte"];
    setActiveSection(validSections.includes(secParam || "") ? (secParam as any) : "musica");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCloseEdit = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setPlayingAudioUrl(null);
    }
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("seccion");
      window.history.replaceState(null, "", url);
    } catch {}
    setEditingTemplate(null);
  };

  const getPublicDemoUrl = (slug: string) => {
    const stdPath = slug.includes("save-our-date")
      ? "/save-the-date/save-our-date"
      : slug.includes("coquette-pink")
        ? "/save-the-date/coquette-pink"
        : "/save-the-date/demo";
    if (typeof window === "undefined") {
      return slug.includes("save-the-date") ? stdPath : `/demo/${slug}`;
    }
    const isSaveDate = slug.includes("save-the-date");
    let origin = window.location.origin;
    if (window.location.host.startsWith("admin.")) {
      const publicHost = window.location.host.replace(/^admin\./, "");
      origin = `${window.location.protocol}//${publicHost}`;
    }
    return isSaveDate ? `${origin}${stdPath}` : `${origin}/demo/${slug}`;
  };

  // Subida de archivos (Canción o Imágenes) directamente a AWS S3
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldName: keyof MasterTemplateItem,
    isAudio: boolean = false
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editingTemplate) return;

    setUploadingField(fieldName as string);
    setErrorToast(null);

    try {
      let resolvedType = file.type;
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      if (!resolvedType || resolvedType === "application/octet-stream") {
        if (["mp3"].includes(ext)) resolvedType = "audio/mpeg";
        else if (["wav"].includes(ext)) resolvedType = "audio/wav";
        else if (["m4a"].includes(ext)) resolvedType = "audio/m4a";
        else if (["jpg", "jpeg"].includes(ext)) resolvedType = "image/jpeg";
        else if (["png"].includes(ext)) resolvedType = "image/png";
        else if (["webp"].includes(ext)) resolvedType = "image/webp";
      }

      // Optimizar imágenes en el cliente antes de subir (peso): WebP, máx.
      // 1600 px la portada / 1200 px el resto, calidad 82. Si no achica el
      // archivo (o falla), se sube el original intacto.
      let uploadFile: File = file;
      let uploadName = file.name;
      let uploadType = resolvedType;
      if (!isAudio && (resolvedType.startsWith("image/") || ["jpg", "jpeg", "png", "webp"].includes(ext))) {
        const optimized = await optimizarImagen(file, fieldName === "fotoPortadaUrl" ? 1600 : 1200);
        if (optimized && optimized.blob.size < file.size) {
          uploadFile = new File([optimized.blob], optimized.name, { type: "image/webp" });
          uploadName = optimized.name;
          uploadType = "image/webp";
        }
      }

      // Cada plantilla tiene su carpeta propia en S3: templates/<slug>/images|audio (sin mezclarse)
      const templateSlug = (editingTemplate.slug || "general").replace(/[^a-z0-9-]/gi, "-");
      const folder = isAudio ? `templates/${templateSlug}/audio` : `templates/${templateSlug}/images`;

      // 1. Pedir presigned URL a la API
      const presignedRes = await fetch("/api/s3/presigned-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: uploadName,
          contentType: uploadType,
          folder,
          fileSize: uploadFile.size,
        }),
      });

      const presignedData = await presignedRes.json();
      if (!presignedRes.ok) {
        throw new Error(presignedData.error || "No se pudo obtener enlace firmado de S3");
      }

      // 2. Subir binario a S3
      const uploadRes = await fetch(presignedData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": uploadType },
        body: uploadFile,
      });

      if (!uploadRes.ok) {
        throw new Error("Falló la transferencia del archivo a S3.");
      }

      // 3. Actualizar campo con la URL pública de S3
      setEditForm((prev) => {
        const next = { ...prev, [fieldName]: presignedData.fileUrl };
        if (isAudio && !prev.musicaTitulo) {
          next.musicaTitulo = file.name.replace(/\.[^/.]+$/, "");
        }
        return next;
      });

      setSuccessToast(`¡${isAudio ? "Canción" : "Imagen"} subida exitosamente a S3!`);
      setTimeout(() => setSuccessToast(null), 3000);
    } catch (err: any) {
      console.error(err);
      setErrorToast(err.message || "Error al subir archivo a AWS S3");
      setTimeout(() => setErrorToast(null), 4000);
    } finally {
      setUploadingField(null);
    }
  };

  // Subida de una pieza de arte Beauty Quince: misma ruta S3 que las fotos
  // (templates/<slug>/images), pero guardada por clave en arteBeautyQuince.
  // Al guardar, la API la persiste en configExtra y el demo la toma de ahí;
  // sin reemplazo, el template usa su arte default. Nunca toca código.
  const handleBeautyArtUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    artKey: BeautyQuinceArtKey
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editingTemplate) return;
    const fieldKey = `arte-${artKey}`;
    setUploadingField(fieldKey);
    setErrorToast(null);
    try {
      let resolvedType = file.type;
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      if (!resolvedType || resolvedType === "application/octet-stream") {
        if (["jpg", "jpeg"].includes(ext)) resolvedType = "image/jpeg";
        else if (["png"].includes(ext)) resolvedType = "image/png";
        else if (["webp"].includes(ext)) resolvedType = "image/webp";
      }
      let uploadFile: File = file;
      let uploadName = file.name;
      let uploadType = resolvedType;
      if (resolvedType.startsWith("image/") || ["jpg", "jpeg", "png", "webp"].includes(ext)) {
        const optimized = await optimizarImagen(file, 1200);
        if (optimized && optimized.blob.size < file.size) {
          uploadFile = new File([optimized.blob], optimized.name, { type: "image/webp" });
          uploadName = optimized.name;
          uploadType = "image/webp";
        }
      }
      const templateSlug = (editingTemplate.slug || "general").replace(/[^a-z0-9-]/gi, "-");
      const presignedRes = await fetch("/api/s3/presigned-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: uploadName,
          contentType: uploadType,
          folder: `templates/${templateSlug}/images`,
          fileSize: uploadFile.size,
        }),
      });
      const presignedData = await presignedRes.json();
      if (!presignedRes.ok) throw new Error(presignedData.error || "No se pudo obtener enlace firmado de S3");
      const uploadRes = await fetch(presignedData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": uploadType },
        body: uploadFile,
      });
      if (!uploadRes.ok) throw new Error("Falló la transferencia del archivo a S3.");
      setEditForm((prev) => ({
        ...prev,
        arteBeautyQuince: { ...(prev as any).arteBeautyQuince, [artKey]: presignedData.fileUrl },
      }));
      setSuccessToast("¡Arte reemplazado y subido a S3! Guarda la plantilla para aplicarlo.");
      setTimeout(() => setSuccessToast(null), 3000);
    } catch (err: any) {
      console.error(err);
      setErrorToast(err.message || "Error al subir el arte a AWS S3");
      setTimeout(() => setErrorToast(null), 4000);
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editingTemplate) return;

    setSaving(true);
    setErrorToast(null);
    try {
      const res = await fetch("/api/admin/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: editingTemplate.slug,
          ...editForm,
          // Nunca guardar un nombre vacío: si lo borró, queda el anterior
          nombre: editForm.nombre?.trim() ? editForm.nombre : editingTemplate.nombre,
        }),
      });

      if (res.ok) {
        setSuccessToast("¡Plantilla maestra guardada con éxito!");
        setTimeout(() => setSuccessToast(null), 3000);
        fetchTemplates();
      } else {
        setErrorToast("Error al guardar la plantilla en el servidor.");
      }
    } catch (err) {
      console.error(err);
      setErrorToast("Error de conexión al guardar.");
    } finally {
      setSaving(false);
    }
  };

  // Mapeo dinámico a InvitationData para el simulador en vivo a la derecha
  const buildLivePreviewData = (): InvitationData => {
    if (!editingTemplate) {
      return {} as InvitationData;
    }

    const isSaveDate =
      editingTemplate.slug?.includes("save-the-date") ||
      editingTemplate.estiloPlantilla === "SAVE_THE_DATE_QUINCE_ROSADO" ||
      editingTemplate.estiloPlantilla === "SAVE_THE_DATE_COQUETTE_PINK" ||
      editingTemplate.estiloPlantilla === "SAVE_OUR_DATE";

    const extra = (editForm as any).configExtra || {};
    const galeriaFotos = (editForm as any).galeriaFotosUrls || extra.galeriaFotosUrls || [
      editForm.fotoInfanciaUrl || "/assets/save-the-date/save1.webp",
      editForm.fotoActualUrl || "/assets/save-the-date/save2.webp",
      editForm.fotoCierreUrl || "/assets/save-the-date/save3.webp",
    ];

    return {
      id: editingTemplate.id || "preview-template",
      slug: editingTemplate.slug,
      tipoEvento: (editForm.categoria as any) || "QUINCEANERA",
      estiloPlantilla: (editForm.estiloPlantilla as any) || "BLUE_BUTTERFLY",
      titulo: editForm.titulo || "Melissa",
      subtitulo: editForm.subtitulo || "Mis Quince Años",
      frasePersonalizada: editForm.frasePersonalizada || "",
      mensaje: editForm.frasePersonalizada || extra.mensaje || "",
      fechaEvento: isSaveDate
        ? (extra.fechaEvento ? new Date(extra.fechaEvento) : new Date("2027-09-18T20:00:00Z"))
        : new Date("2026-10-24T15:00:00Z"),
      fechaTextoPersonalizada: editForm.fechaTextoPersonalizada || "Viernes 18 de Septiembre, 2026",
      fechaPlacaLugar: editForm.fechaPlacaLugar || editForm.recepcionNombre || "Los Ángeles, California",
      ciudad: editForm.fechaPlacaLugar || extra.ciudad || "Los Ángeles, California",
      countdownEncabezado: editForm.countdownEncabezado || "Solo Faltan...",
      fotoPortadaUrl:
        editForm.fotoPortadaUrl ||
        (isSaveDate
          ? "/assets/save-the-date/principal.jpeg"
          : `data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='630'><rect width='1200' height='630' fill='#7A002A'/></svg>")}`),
      fotoSobreAbiertoUrl: extra.fotoSobreAbiertoUrl || "/assets/save-the-date/f291897753a9fc56f20003d177749b21.webp",
      fotoInfanciaUrl: editForm.fotoInfanciaUrl || "",
      fotoActualUrl: editForm.fotoActualUrl || "",
      fotoCierreUrl: editForm.fotoCierreUrl || "",
      galeriaFotosUrls: galeriaFotos,
      musicaUrl: editForm.musicaUrl || "",
      musicaTitulo: editForm.musicaTitulo || "",
      mostrarSobre: extra.mostrarSobre !== undefined ? extra.mostrarSobre : true,
      mostrarGaleria: extra.mostrarGaleria !== undefined ? extra.mostrarGaleria : true,
      mostrarContador: extra.mostrarContador !== undefined ? extra.mostrarContador : true,
      mostrarCalendario: extra.mostrarCalendario !== undefined ? extra.mostrarCalendario : true,
      mostrarPreRsvp: extra.mostrarPreRsvp !== undefined ? extra.mostrarPreRsvp : true,
      textoPreRsvp: extra.textoPreRsvp || "¿Podrás Acompañarnos?",
      telefonoWhatsapp: editForm.telefonoWhatsappRsvp || extra.telefonoWhatsapp || "18181234567",
      // Invitación vinculada: el STD muestra su mismo formulario RSVP
      // (misma lista y mismo dashboard). Sin slug no hay formulario.
      eventoSlug: (editForm as any).eventoSlug || extra.eventoSlug || null,
      // Tipografía global: fuentes elegidas ("" = default del template) y
      // escala. El preview las muestra al instante.
      fuenteTitulo: (editForm as any).fuenteTitulo || extra.fuenteTitulo || "",
      fuenteTituloUrl: (editForm as any).fuenteTituloUrl || extra.fuenteTituloUrl || "",
      fuenteTexto: (editForm as any).fuenteTexto || extra.fuenteTexto || "",
      fuenteTextoUrl: (editForm as any).fuenteTextoUrl || extra.fuenteTextoUrl || "",
      fontScaleTitulo: (editForm as any).fontScaleTitulo || extra.fontScaleTitulo || "md",
      fontScaleSubtitulo: (editForm as any).fontScaleSubtitulo || extra.fontScaleSubtitulo || "md",
      fontScaleTexto: (editForm as any).fontScaleTexto || extra.fontScaleTexto || "md",
      colorTitulo: (editForm as any).colorTitulo || extra.colorTitulo || "",
      colorSubtitulo: (editForm as any).colorSubtitulo || extra.colorSubtitulo || "",
      colorTexto: (editForm as any).colorTexto || extra.colorTexto || "",
      rsvpTextosJson: (editForm as any).rsvpTextosJson ?? extra.rsvpTextosJson ?? "",
      // Títulos bilingües configurables
      tituloCalendarioEs: (editForm as any).tituloCalendarioEs || extra.tituloCalendarioEs || "RESERVA LA FECHA",
      tituloCalendarioEn: (editForm as any).tituloCalendarioEn || extra.tituloCalendarioEn || "SAVE THE DATE",
      tituloContadorEs: (editForm as any).tituloContadorEs || extra.tituloContadorEs || "Solo Faltan...",
      tituloContadorEn: (editForm as any).tituloContadorEn || extra.tituloContadorEn || "Countdown...",
      tituloRsvpEs: (editForm as any).tituloRsvpEs || extra.tituloRsvpEs || "Confirmación Anticipada",
      tituloRsvpEn: (editForm as any).tituloRsvpEn || extra.tituloRsvpEn || "Early RSVP",
      preguntaRsvpEs: (editForm as any).preguntaRsvpEs || extra.preguntaRsvpEs || "¿Podrás Acompañarnos?",
      preguntaRsvpEn: (editForm as any).preguntaRsvpEn || extra.preguntaRsvpEn || "Will You Join Us?",
      subtituloEn: (editForm as any).subtituloEn || extra.subtituloEn || "My Sweet Fifteen",
      textoDisco: editForm.textoDisco || "Click to Play Music",
      telefonoWhatsappRsvp: editForm.telefonoWhatsappRsvp || "18181234567",
      recepcionNombre: editForm.recepcionNombre || "Salón de Gala",
      recepcionDireccion: editForm.recepcionDireccion || "123 Event St, Los Angeles, CA",
      recepcionMapUrl: editForm.recepcionMapUrl || "https://maps.google.com",
      ceremoniaNombre: editForm.ceremoniaNombre || "",
      ceremoniaDireccion: editForm.ceremoniaDireccion || "",
      ceremoniaMapUrl: editForm.ceremoniaMapUrl || "",
      dressCodeTitulo: editForm.dressCodeTitulo || "Formal & Elegant",
      dressCodeEtiqueta: editForm.dressCodeEtiqueta || "Formal & Rigurosa Etiqueta",
      dressCodeNota: editForm.dressCodeNota || "",
      dressCodeColoresReservados: editForm.dressCodeColoresReservados || "",
      regalosMensaje: editForm.regalosMensaje || "",
      regalosZelle: editForm.regalosZelle || "",
      regalosCashApp: editForm.regalosCashApp || "",
      rsvpFechaLimite: editForm.rsvpFechaLimite || "20 de Octubre",
      maxPasesPorInvitado: editForm.maxPasesPorInvitado ?? 3,
      mensajeDespedida: editForm.mensajeDespedida || "",
      autorBendicion: editForm.autorBendicion || "Con amor, tu familia",
      corteHonorJson: editForm.corteHonorJson || {},
      itinerarioJson: editForm.itinerarioJson || [],
      configPlantilla: {
        colorSobre: editForm.colorSobre || (isSaveDate ? "#FFE8EE" : "#E8D5C4"),
        colorSello: editForm.colorSello || "#C5A059",
        tipoLetra: editForm.tipoLetra || "Cinzel",
        ...(editForm.configExtra || {}),
        fraseApertura: (editForm as any).fraseApertura || (editForm as any).configExtra?.fraseApertura || extra.fraseApertura || "Una Celebración Años 20",
        fraseAperturaEn: (editForm as any).fraseAperturaEn || (editForm as any).configExtra?.fraseAperturaEn || extra.fraseAperturaEn || "A Roaring Twenties Celebration",
        subtitulo: editForm.subtitulo || (editForm as any).configExtra?.subtitulo || extra.subtitulo || "Mis Quince Años",
        subtituloEn: (editForm as any).subtituloEn || (editForm as any).configExtra?.subtituloEn || extra.subtituloEn || "My Sweet Fifteen",
        arteBeautyQuince:
          (editForm as any).arteBeautyQuince || (editForm as any).configExtra?.arteBeautyQuince,
      },
    } as any;
  };

  const isSaveDate =
    editingTemplate?.slug?.includes("save-the-date") ||
    editingTemplate?.estiloPlantilla === "SAVE_THE_DATE_QUINCE_ROSADO" ||
    editingTemplate?.estiloPlantilla === "SAVE_THE_DATE_COQUETTE_PINK" ||
    editingTemplate?.estiloPlantilla === "SAVE_OUR_DATE";

  const isGatsby =
    editingTemplate?.slug?.includes("gybsy") ||
    editingTemplate?.slug?.includes("gatsby") ||
    editingTemplate?.estiloPlantilla === "GATSBY_20S" ||
    editingTemplate?.estiloPlantilla === "GYBSY_20S" ||
    editingTemplate?.estiloPlantilla === "GYPSY_BURGUNDY";

  const sectionsList = isSaveDate
    ? ([
        { id: "textos", label: "Nombres & Títulos", icon: Sparkles },
        { id: "musica", label: "Música & Audio", icon: Music },
        { id: "fechas", label: "Fecha & Ubicación", icon: Calendar },
        { id: "fotos", label: "Fotos & Galería", icon: ImageIcon },
        { id: "sobre", label: "Sobre 3D", icon: Mail },
        { id: "regalos", label: "Pre-RSVP & Módulos", icon: Gift },
      ] as const)
    : ([
        { id: "musica", label: "Música & Audio", icon: Music },
        { id: "sobre", label: "Sobre 3D & Tipografía", icon: Mail },
        { id: "textos", label: "Textos Principales", icon: Sparkles },
        { id: "fechas", label: "Fecha & Medallón", icon: Calendar },
        { id: "lugares", label: "Recepción & Misa", icon: MapPin },
        { id: "dresscode", label: "Dress Code", icon: Shirt },
        { id: "regalos", label: "Regalos & RSVP", icon: Gift },
        { id: "corte", label: "Corte & Programa", icon: Users },
        { id: "fotos", label: "Fotos & Galería", icon: ImageIcon },
        ...(editingTemplate?.estiloPlantilla === "BEAUTY_QUINCE"
          ? [{ id: "arte", label: "Arte Beauty Quince", icon: ImageIcon }]
          : []),
      ] as const);

  const filteredTemplates = templates.filter((tpl) => {
    const matchesSearch =
      tpl.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tpl.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tpl.titulo.toLowerCase().includes(searchTerm.toLowerCase());

    const isTplSaveDate =
      tpl.slug.toLowerCase().includes("save-the-date") ||
      tpl.estiloPlantilla === "SAVE_THE_DATE_QUINCE_ROSADO";

    if (categoryFilter === "SAVEDATE") {
      return matchesSearch && isTplSaveDate;
    }

    const matchesCategory =
      categoryFilter === "ALL" || tpl.categoria === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // =========================================================================
  // VISTA 2: EDITOR VERTICAL CON PREVISUALIZACIÓN EN VIVO A LA DERECHA
  // =========================================================================
  if (editingTemplate) {
    const liveData = buildLivePreviewData();

    return (
      <div className="space-y-6 pb-20 animate-in fade-in duration-200">
        {/* Barra Superior Fija del Editor */}
        <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleCloseEdit}
              className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer"
              title="Volver al Catálogo"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={editForm.nombre || ""}
                  onChange={(e) => setEditForm({ ...editForm, nombre: e.target.value })}
                  title="Haz clic aquí para cambiar el nombre del template"
                  placeholder={editingTemplate.nombre}
                  className="font-serif font-bold text-lg text-stone-900 leading-tight bg-transparent border border-transparent hover:border-stone-300 focus:border-[#C5A059] rounded-lg px-1.5 py-0.5 outline-none w-full max-w-[340px]"
                />
                <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md border border-stone-200">
                  /{editingTemplate.slug}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Ajusta las secciones y observa los cambios en vivo en la vista previa
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <label className="text-xs font-semibold text-stone-700">Tema:</label>
                <select
                  value={editForm.categoria || "QUINCEANERA"}
                  onChange={(e) => setEditForm({ ...editForm, categoria: e.target.value as any })}
                  className="px-2.5 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  <option value="QUINCEANERA">XV Años</option>
                  <option value="BODA">Boda</option>
                  <option value="CUMPLEANOS">Cumpleaños / Temática</option>
                </select>
                <span className="text-[11px] text-stone-400">Define si el template es de boda o XV.</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Botón para bajar a la vista previa en pantallas chicas */}
            <button
              type="button"
              onClick={() => document.getElementById("vista-previa-template")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="xl:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Ver Teléfono</span>
            </button>

            <a
              href={getPublicDemoUrl(editingTemplate.slug)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition"
            >
              <span>Ver Demo en Vivo</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={() => handleSave()}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#C5A059] via-[#EED3A1] to-[#C5A059] text-[#2C1F1B] font-bold text-xs rounded-xl shadow-md hover:opacity-95 transition disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Guardar Cambios</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Notificaciones flotantes */}
        {successToast && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-emerald-800 text-xs font-semibold shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successToast}</span>
          </div>
        )}
        {errorToast && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-red-800 text-xs font-semibold shadow-xs">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{errorToast}</span>
          </div>
        )}

        {/* LAYOUT PRINCIPAL: Formulario Vertical a la Izquierda + Smartphone Simulator a la Derecha */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* ============================================================== */}
          {/* COLUMNA IZQUIERDA (7 Columnas): Menú Vertical & Formulario */}
          {/* ============================================================== */}
          <div className="xl:col-span-7 space-y-6 block">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Menú Vertical Lateral de Secciones */}
              <div className="md:col-span-4 space-y-1.5 bg-stone-100 p-2 rounded-2xl border border-stone-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-3 py-1 block">
                  Secciones de la Invitación
                </span>
                {sectionsList.map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => {
                        setActiveSection(sec.id as typeof activeSection);
                        try {
                          const url = new URL(window.location.href);
                          url.searchParams.set("seccion", sec.id);
                          window.history.replaceState(null, "", url);
                        } catch {}
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition text-left cursor-pointer ${
                        isActive
                          ? "bg-white text-stone-900 shadow-xs font-bold border-l-4 border-l-[#C5A059]"
                          : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/60"
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? "text-[#C5A059]" : "text-stone-400"}`} />
                      <span className="truncate">{sec.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Formulario de la Sección Activa */}
              <div className="md:col-span-8 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-5">
                {/* Indicador de paso: siempre sabes en qué sección estás */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-800">
                    Paso {sectionsList.findIndex((s) => s.id === activeSection) + 1} de {sectionsList.length}: {sectionsList.find((s) => s.id === activeSection)?.label}
                  </span>
                  <span className="text-[11px] font-mono text-stone-400">?seccion={activeSection}</span>
                </div>
                <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C5A059] transition-all"
                    style={{ width: `${((sectionsList.findIndex((s) => s.id === activeSection) + 1) / sectionsList.length) * 100}%` }}
                  />
                </div>

                {/* 1. MÚSICA & AUDIO */}
                {activeSection === "musica" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">Música & Audio del Demo</h3>
                      <p className="text-[11px] text-stone-500">Canción que suena al abrir el sobre en la web pública.</p>
                    </div>

                    {/* Subida directa S3 */}
                    <div className="p-4 bg-stone-50 rounded-2xl border-2 border-dashed border-stone-300 hover:border-[#C5A059] transition text-center space-y-2">
                      <Music className="w-6 h-6 mx-auto text-[#C5A059]" />
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#7A002A] hover:bg-[#5e0020] text-white rounded-xl text-xs font-semibold cursor-pointer shadow transition">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingField === "musicaUrl" ? "Subiendo a S3..." : "Subir Canción (.mp3, .wav, .m4a)"}</span>
                        <input
                          type="file"
                          accept="audio/*,.mp3,.wav,.m4a"
                          onChange={(e) => handleFileUpload(e, "musicaUrl", true)}
                          disabled={uploadingField === "musicaUrl"}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[10px] text-stone-400">Sube directo a AWS S3 sin límites de tamaño.</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Título / Artista de la Canción:</label>
                      <input
                        type="text"
                        placeholder="Ej. Photograph - Ed Sheeran"
                        value={editForm.musicaTitulo || ""}
                        onChange={(e) => setEditForm({ ...editForm, musicaTitulo: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">URL del Audio MP3:</label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="https://.../cancion.mp3"
                          value={editForm.musicaUrl || ""}
                          onChange={(e) => setEditForm({ ...editForm, musicaUrl: e.target.value })}
                          className="flex-1 px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono"
                        />
                        {editForm.musicaUrl && (
                          <button
                            type="button"
                            onClick={() => handleTogglePlayAudio(editForm.musicaUrl || "")}
                            className="px-3 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            {playingAudioUrl === editForm.musicaUrl ? (
                              <Square className="w-3.5 h-3.5 fill-current text-red-600" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current text-emerald-600" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Texto del Disco Giratorio:</label>
                      <input
                        type="text"
                        placeholder="Ej. Toca para Escuchar Música"
                        value={editForm.textoDisco || ""}
                        onChange={(e) => setEditForm({ ...editForm, textoDisco: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                )}

                {/* 2. SOBRE 3D & TIPOGRAFÍA */}
                {activeSection === "sobre" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">Sobre 3D & Tipografía de Gala</h3>
                      <p className="text-[11px] text-stone-500">Colores físicos del sobre de apertura y tipografía.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                        <label className="text-xs font-bold text-stone-800 block">Color del Sobre Exterior:</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={editForm.colorSobre || "#E8D5C4"}
                            onChange={(e) => setEditForm({ ...editForm, colorSobre: e.target.value })}
                            className="w-10 h-10 rounded-xl border border-stone-300 cursor-pointer p-0.5 bg-white"
                          />
                          <input
                            type="text"
                            value={editForm.colorSobre || "#E8D5C4"}
                            onChange={(e) => setEditForm({ ...editForm, colorSobre: e.target.value })}
                            className="px-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-mono uppercase w-28"
                          />
                        </div>
                      </div>

                      <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                        <label className="text-xs font-bold text-stone-800 block">Sello de Cera (Lacre):</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={editForm.colorSello || "#C5A059"}
                            onChange={(e) => setEditForm({ ...editForm, colorSello: e.target.value })}
                            className="w-10 h-10 rounded-xl border border-stone-300 cursor-pointer p-0.5 bg-white"
                          />
                          <input
                            type="text"
                            value={editForm.colorSello || "#C5A059"}
                            onChange={(e) => setEditForm({ ...editForm, colorSello: e.target.value })}
                            className="px-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-mono uppercase w-28"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Tipografía de la Invitación:</label>
                      <select
                        value={editForm.tipoLetra || "Cinzel"}
                        onChange={(e) => setEditForm({ ...editForm, tipoLetra: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium"
                      >
                        <option value="Cinzel">Cinzel (Clásica & Lujo Imperial)</option>
                        <option value="Playfair Display">Playfair Display (Elegante & Serifas)</option>
                        <option value="Great Vibes">Great Vibes (Cursiva & Caligráfica)</option>
                        <option value="Montserrat">Montserrat (Minimalista & Moderna)</option>
                        <option value="Cormorant Garamond">Cormorant Garamond (Editorial de Moda)</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* 3. TEXTOS PRINCIPALES */}
                {activeSection === "textos" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">Textos Principales</h3>
                      <p className="text-[11px] text-stone-500">Títulos, subtítulo y frase dedicatoria emocional.</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Nombre del template (se muestra en la lista del admin):</label>
                      <input
                        type="text"
                        placeholder="Ej. Blush Rose Filmstrip (XV Años)"
                        value={editForm.nombre || ""}
                        onChange={(e) => setEditForm({ ...editForm, nombre: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Título / Nombre Festejado:</label>
                      <input
                        type="text"
                        placeholder="Ej. Valeria Morales o Emma & Lucas"
                        value={editForm.titulo || ""}
                        onChange={(e) => setEditForm({ ...editForm, titulo: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Subtítulo:</label>
                      <input
                        type="text"
                        placeholder="Ej. My Quinceañera o Nos Casamos"
                        value={editForm.subtitulo || ""}
                        onChange={(e) => setEditForm({ ...editForm, subtitulo: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Frase Dedicatoria / Emocional:</label>
                      <textarea
                        rows={3}
                        value={editForm.frasePersonalizada || ""}
                        onChange={(e) => setEditForm({ ...editForm, frasePersonalizada: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Firma o Autor de Bendición:</label>
                      <input
                        type="text"
                        placeholder="Ej. Con amor, tu familia"
                        value={editForm.autorBendicion || ""}
                        onChange={(e) => setEditForm({ ...editForm, autorBendicion: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Mensaje de Despedida:</label>
                      <input
                        type="text"
                        placeholder="Ej. See You Soon! Esperamos contar con tu presencia."
                        value={editForm.mensajeDespedida || ""}
                        onChange={(e) => setEditForm({ ...editForm, mensajeDespedida: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    {/* TÍTULOS BILINGÜES PARA SAVE THE DATE */}
                    {isSaveDate && (
                      <div className="pt-4 border-t border-stone-200 space-y-4">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#C5A059]" />
                          <h4 className="font-serif font-bold text-sm text-stone-900">
                            Títulos Principales de Secciones (Bilingüe EN / ES)
                          </h4>
                        </div>
                        <p className="text-[11px] text-stone-500 -mt-2">
                          Personaliza los títulos del calendario, la cuenta regresiva y la confirmación cuando el usuario alterna entre inglés y español (por defecto inicia en inglés).
                        </p>

                        {/* 1. TÍTULO CALENDARIO */}
                        <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200/60 space-y-2">
                          <label className="text-xs font-bold text-stone-800 block">
                            1. Título Calendario ("RESERVA LA FECHA"):
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Español (ES)</span>
                              <input
                                type="text"
                                placeholder="RESERVA LA FECHA"
                                value={(editForm as any).tituloCalendarioEs || ""}
                                onChange={(e) => setEditForm({ ...editForm, tituloCalendarioEs: e.target.value } as any)}
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Inglés (EN - Default)</span>
                              <input
                                type="text"
                                placeholder="SAVE THE DATE"
                                value={(editForm as any).tituloCalendarioEn || ""}
                                onChange={(e) => setEditForm({ ...editForm, tituloCalendarioEn: e.target.value } as any)}
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-medium text-[#7A5C32]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 2. TÍTULO CUENTA REGRESIVA */}
                        <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200/60 space-y-2">
                          <label className="text-xs font-bold text-stone-800 block">
                            2. Título Cuenta Regresiva ("SOLO FALTAN"):
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Español (ES)</span>
                              <input
                                type="text"
                                placeholder="Solo Faltan..."
                                value={(editForm as any).tituloContadorEs || ""}
                                onChange={(e) => setEditForm({ ...editForm, tituloContadorEs: e.target.value } as any)}
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Inglés (EN - Default)</span>
                              <input
                                type="text"
                                placeholder="Countdown..."
                                value={(editForm as any).tituloContadorEn || ""}
                                onChange={(e) => setEditForm({ ...editForm, tituloContadorEn: e.target.value } as any)}
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-medium text-[#7A5C32]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 3. TÍTULO CONFIRMACIÓN ANTICIPADA */}
                        <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200/60 space-y-2">
                          <label className="text-xs font-bold text-stone-800 block">
                            3. Título Confirmación Pre-RSVP ("CONFIRMACIÓN ANTICIPADA"):
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Español (ES)</span>
                              <input
                                type="text"
                                placeholder="Confirmación Anticipada"
                                value={(editForm as any).tituloRsvpEs || ""}
                                onChange={(e) => setEditForm({ ...editForm, tituloRsvpEs: e.target.value } as any)}
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Inglés (EN - Default)</span>
                              <input
                                type="text"
                                placeholder="Early RSVP"
                                value={(editForm as any).tituloRsvpEn || ""}
                                onChange={(e) => setEditForm({ ...editForm, tituloRsvpEn: e.target.value } as any)}
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-medium text-[#7A5C32]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 4. PREGUNTA PRE-RSVP Y SUBTÍTULO EN */}
                        <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-2">
                          <label className="text-xs font-bold text-stone-800 block">
                            4. Pregunta RSVP y Subtítulo Inglés:
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Pregunta (ES)</span>
                              <input
                                type="text"
                                placeholder="¿Podrás Acompañarnos?"
                                value={(editForm as any).preguntaRsvpEs || ""}
                                onChange={(e) => setEditForm({ ...editForm, preguntaRsvpEs: e.target.value } as any)}
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Question (EN)</span>
                              <input
                                type="text"
                                placeholder="Will You Join Us?"
                                value={(editForm as any).preguntaRsvpEn || ""}
                                onChange={(e) => setEditForm({ ...editForm, preguntaRsvpEn: e.target.value } as any)}
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-medium text-[#7A5C32]"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Subtítulo Tarjeta Sobre (EN)</span>
                              <input
                                type="text"
                                placeholder="My Sweet Fifteen"
                                value={(editForm as any).subtituloEn || ""}
                                onChange={(e) => setEditForm({ ...editForm, subtituloEn: e.target.value } as any)}
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-medium text-[#7A5C32]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TIPOGRAFÍA GLOBAL PARA SAVE THE DATE (fuentes + escala) */}
                    {isSaveDate && (
                      <div className="pt-4 border-t border-stone-200 space-y-4">
                        <div className="flex items-center gap-2">
                          <Type className="w-4 h-4 text-[#C5A059]" />
                          <h4 className="font-serif font-bold text-sm text-stone-900">
                            Tipografía Global
                          </h4>
                        </div>
                        <p className="text-[11px] text-stone-500 -mt-2">
                          Fuentes y escala de toda la plantilla. La fuente default del template no se borra: elegir otra solo la reemplaza aquí, y se ve al instante en la vista previa.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <StdFontPicker
                            label="Fuente de títulos y nombres"
                            family={(editForm as any).fuenteTitulo || (editForm as any).configExtra?.fuenteTitulo || ""}
                            url={(editForm as any).fuenteTituloUrl || (editForm as any).configExtra?.fuenteTituloUrl || ""}
                            folder={`templates/${(editingTemplate?.slug || "general").replace(/[^a-z0-9-]/gi, "-")}/fonts`}
                            onChange={(family, url) =>
                              setEditForm((prev: any) => ({
                                ...prev,
                                fuenteTitulo: family,
                                fuenteTituloUrl: url,
                                configExtra: { ...(prev.configExtra || {}), fuenteTitulo: family, fuenteTituloUrl: url },
                              }))
                            }
                          />
                          <StdFontPicker
                            label="Fuente de textos y etiquetas"
                            family={(editForm as any).fuenteTexto || (editForm as any).configExtra?.fuenteTexto || ""}
                            url={(editForm as any).fuenteTextoUrl || (editForm as any).configExtra?.fuenteTextoUrl || ""}
                            folder={`templates/${(editingTemplate?.slug || "general").replace(/[^a-z0-9-]/gi, "-")}/fonts`}
                            onChange={(family, url) =>
                              setEditForm((prev: any) => ({
                                ...prev,
                                fuenteTexto: family,
                                fuenteTextoUrl: url,
                                configExtra: { ...(prev.configExtra || {}), fuenteTexto: family, fuenteTextoUrl: url },
                              }))
                            }
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {([
                            ["colorTitulo", "Color de títulos y nombres", "titulo"],
                            ["colorSubtitulo", "Color de subtítulos y etiquetas", "subtitulo"],
                            ["colorTexto", "Color de textos", "texto"],
                          ] as const).map(([key, label, categoria]) => (
                            <StdColorPicker
                              key={key}
                              label={label}
                              value={(editForm as any)[key] || (editForm as any).configExtra?.[key] || ""}
                              defaultColor={colorDefaultStd(editingTemplate?.estiloPlantilla, categoria)}
                              onChange={(v) =>
                                setEditForm((prev: any) => ({
                                  ...prev,
                                  [key]: v,
                                  configExtra: { ...(prev.configExtra || {}), [key]: v },
                                }))
                              }
                            />
                          ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {([
                            ["fontScaleTitulo", "Títulos / Nombres"],
                            ["fontScaleSubtitulo", "Subtítulos / Etiquetas"],
                            ["fontScaleTexto", "Textos / Botones"],
                          ] as const).map(([key, label]) => (
                            <div key={key} className="bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                              <label className="block text-[11px] font-bold text-stone-700 mb-1.5">{label}</label>
                              <div className="grid grid-cols-4 gap-1">
                                {([
                                  ["sm", "Chico"],
                                  ["md", "Normal"],
                                  ["lg", "Grande"],
                                  ["xl", "XL"],
                                ] as const).map(([val, txt]) => {
                                  const actual =
                                    (editForm as any)[key] || (editForm as any).configExtra?.[key] || "md";
                                  const active = actual === val;
                                  return (
                                    <button
                                      key={val}
                                      type="button"
                                      onClick={() =>
                                        setEditForm((prev: any) => ({
                                          ...prev,
                                          [key]: val,
                                          configExtra: { ...(prev.configExtra || {}), [key]: val },
                                        }))
                                      }
                                      className={`py-1.5 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                                        active
                                          ? "bg-[#7A002A] text-white shadow-xs"
                                          : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-100"
                                      }`}
                                    >
                                      {txt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* TÍTULOS BILINGÜES PARA GATSBY 20'S */}
                    {isGatsby && (
                      <div className="pt-4 border-t border-stone-200 space-y-4">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#C5A059]" />
                          <h4 className="font-serif font-bold text-sm text-stone-900">
                            Títulos de Pantalla Sobre Cerrado (Gatsby 20's / Roaring 20s)
                          </h4>
                        </div>
                        <p className="text-[11px] text-stone-500 -mt-2">
                          Edita el lema superior y el título principal del sobre cerrado en inglés y español.
                        </p>

                        {/* 1. LEMA SUPERIOR */}
                        <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200/60 space-y-2">
                          <label className="text-xs font-bold text-stone-800 block">
                            1. Lema Superior ("A ROARING TWENTIES CELEBRATION"):
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Español (ES)</span>
                              <input
                                type="text"
                                placeholder="UNA CELEBRACIÓN AÑOS 20"
                                value={(editForm as any).fraseApertura || (editForm as any).configExtra?.fraseApertura || ""}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    fraseApertura: e.target.value,
                                    configExtra: { ...(editForm as any).configExtra, fraseApertura: e.target.value },
                                  } as any)
                                }
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Inglés (EN - Default)</span>
                              <input
                                type="text"
                                placeholder="A ROARING TWENTIES CELEBRATION"
                                value={(editForm as any).fraseAperturaEn || (editForm as any).configExtra?.fraseAperturaEn || ""}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    fraseAperturaEn: e.target.value,
                                    configExtra: { ...(editForm as any).configExtra, fraseAperturaEn: e.target.value },
                                  } as any)
                                }
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-medium text-[#7A5C32]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 2. TÍTULO PRINCIPAL DEL EVENTO */}
                        <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200/60 space-y-2">
                          <label className="text-xs font-bold text-stone-800 block">
                            2. Título Principal ("MY SWEET FIFTEEN" / "MIS QUINCE AÑOS"):
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Español (ES)</span>
                              <input
                                type="text"
                                placeholder="MIS QUINCE AÑOS"
                                value={editForm.subtitulo || (editForm as any).configExtra?.subtitulo || ""}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    subtitulo: e.target.value,
                                    configExtra: { ...(editForm as any).configExtra, subtitulo: e.target.value },
                                  } as any)
                                }
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <span className="text-[10px] font-semibold text-stone-500 uppercase">Inglés (EN - Default)</span>
                              <input
                                type="text"
                                placeholder="MY SWEET FIFTEEN"
                                value={(editForm as any).subtituloEn || (editForm as any).configExtra?.subtituloEn || ""}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    subtituloEn: e.target.value,
                                    configExtra: { ...(editForm as any).configExtra, subtituloEn: e.target.value },
                                  } as any)
                                }
                                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-medium text-[#7A5C32]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. FECHA & MEDALLÓN */}
                {activeSection === "fechas" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">
                        {isSaveDate ? "Fecha del Evento & Ubicación" : "Fecha del Evento & Medallón"}
                      </h3>
                      <p className="text-[11px] text-stone-500">
                        {isSaveDate
                          ? "Fecha oficial para el calendario, el reloj de cuenta regresiva y la ciudad."
                          : "Composición del medallón dorado y cuenta regresiva."}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Fecha y Hora del Evento (Selector):</label>
                      <input
                        type="datetime-local"
                        value={
                          (editForm as any).configExtra?.fechaEvento
                            ? new Date((editForm as any).configExtra.fechaEvento).toISOString().slice(0, 16)
                            : "2027-09-18T20:00"
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditForm((prev) => ({
                            ...prev,
                            configExtra: { ...((prev as any).configExtra || {}), fechaEvento: val },
                          }));
                        }}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Texto Completo de Fecha:</label>
                      <input
                        type="text"
                        placeholder="Ej. SÁBADO 24 DE OCTUBRE, 2026 • 4:00 PM"
                        value={editForm.fechaTextoPersonalizada || ""}
                        onChange={(e) => setEditForm({ ...editForm, fechaTextoPersonalizada: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">
                        {isSaveDate ? "Ciudad / Ubicación:" : "Lugar en Medallón:"}
                      </label>
                      <input
                        type="text"
                        placeholder={isSaveDate ? "Los Ángeles, California" : "GRAN SALÓN REAL"}
                        value={editForm.fechaPlacaLugar || ""}
                        onChange={(e) => setEditForm({ ...editForm, fechaPlacaLugar: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Contador Regresivo:</label>
                      <input
                        type="text"
                        placeholder="Faltan sólo..."
                        value={editForm.countdownEncabezado || ""}
                        onChange={(e) => setEditForm({ ...editForm, countdownEncabezado: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                )}

                {/* 5. LUGARES (RECEPCIÓN & MISA) */}
                {activeSection === "lugares" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">Lugares & Mapas GPS</h3>
                      <p className="text-[11px] text-stone-500">Recepción de gala y ceremonia religiosa.</p>
                    </div>

                    <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                      <span className="text-xs font-bold text-stone-800 block">Salón de Recepción</span>
                      <input
                        type="text"
                        placeholder="Nombre del Salón (Ej. Quince Palace)"
                        value={editForm.recepcionNombre || ""}
                        onChange={(e) => setEditForm({ ...editForm, recepcionNombre: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Dirección del Salón"
                        value={editForm.recepcionDireccion || ""}
                        onChange={(e) => setEditForm({ ...editForm, recepcionDireccion: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                      />
                      <input
                        type="url"
                        placeholder="Enlace Google Maps"
                        value={editForm.recepcionMapUrl || ""}
                        onChange={(e) => setEditForm({ ...editForm, recepcionMapUrl: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                      />
                    </div>

                    <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                      <span className="text-xs font-bold text-stone-800 block">Misa / Ceremonia (Opcional)</span>
                      <input
                        type="text"
                        placeholder="Nombre de Parroquia o Iglesia"
                        value={editForm.ceremoniaNombre || ""}
                        onChange={(e) => setEditForm({ ...editForm, ceremoniaNombre: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Dirección de la Iglesia"
                        value={editForm.ceremoniaDireccion || ""}
                        onChange={(e) => setEditForm({ ...editForm, ceremoniaDireccion: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                      />
                      <input
                        type="url"
                        placeholder="Enlace Google Maps Iglesia"
                        value={editForm.ceremoniaMapUrl || ""}
                        onChange={(e) => setEditForm({ ...editForm, ceremoniaMapUrl: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>
                )}

                {/* 6. DRESS CODE */}
                {activeSection === "dresscode" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">Código de Vestimenta</h3>
                      <p className="text-[11px] text-stone-500">Etiqueta formal y colores reservados.</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Título de la Sección:</label>
                      <input
                        type="text"
                        placeholder="Ej. Formal & Elegant Attire"
                        value={editForm.dressCodeTitulo || ""}
                        onChange={(e) => setEditForm({ ...editForm, dressCodeTitulo: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Etiqueta Exigida:</label>
                      <input
                        type="text"
                        placeholder="Ej. Formal & Rigurosa Etiqueta"
                        value={editForm.dressCodeEtiqueta || ""}
                        onChange={(e) => setEditForm({ ...editForm, dressCodeEtiqueta: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Nota para los Invitados:</label>
                      <textarea
                        rows={2}
                        value={editForm.dressCodeNota || ""}
                        onChange={(e) => setEditForm({ ...editForm, dressCodeNota: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Colores Reservados:</label>
                      <input
                        type="text"
                        placeholder="Ej. Tonos azul celeste y blanco reservados exclusivamente para la festejada"
                        value={editForm.dressCodeColoresReservados || ""}
                        onChange={(e) => setEditForm({ ...editForm, dressCodeColoresReservados: e.target.value })}
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                )}

                {/* 7. REGALOS & RSVP / PRE-RSVP */}
                {activeSection === "regalos" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">
                        {isSaveDate ? "Pre-Confirmación (RSVP) & Interruptores" : "Mesa de Regalos & RSVP"}
                      </h3>
                      <p className="text-[11px] text-stone-500">
                        {isSaveDate
                          ? "Configura la pregunta de pre-confirmación, teléfono de WhatsApp y activa/desactiva módulos."
                          : "Lluvia de sobres, Zelle, CashApp y WhatsApp."}
                      </p>
                    </div>

                    {isSaveDate ? (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">Título / Pregunta Pre-RSVP:</label>
                          <input
                            type="text"
                            value={(editForm as any).configExtra?.textoPreRsvp || "¿Podrás Acompañarnos?"}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditForm((prev) => ({
                                ...prev,
                                configExtra: { ...((prev as any).configExtra || {}), textoPreRsvp: val },
                              }));
                            }}
                            className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">WhatsApp para Recibir Confirmaciones:</label>
                          <input
                            type="tel"
                            placeholder="18181234567"
                            value={editForm.telefonoWhatsappRsvp || (editForm as any).configExtra?.telefonoWhatsapp || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditForm((prev) => ({
                                ...prev,
                                telefonoWhatsappRsvp: val,
                                configExtra: { ...((prev as any).configExtra || {}), telefonoWhatsapp: val },
                              }));
                            }}
                            className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">Invitación vinculada (slug del evento):</label>
                          <input
                            type="text"
                            placeholder="emma-and-lucas"
                            value={(editForm as any).eventoSlug || (editForm as any).configExtra?.eventoSlug || ""}
                            onChange={(e) => {
                              const val = e.target.value.trim().toLowerCase();
                              setEditForm((prev: any) => ({
                                ...prev,
                                eventoSlug: val,
                                configExtra: { ...(prev.configExtra || {}), eventoSlug: val },
                              }));
                            }}
                            className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono"
                          />
                          <p className="text-[11px] text-stone-500">
                            El STD muestra el mismo formulario RSVP de esa invitación (misma lista de invitados y mismo dashboard). Vacío = sin formulario.
                          </p>
                        </div>

                        {/* Textos del RSVP editables (datos intactos) */}
                        <RsvpTextosEditor
                          value={(editForm as any).rsvpTextosJson ?? (editForm as any).configExtra?.rsvpTextosJson ?? ""}
                          onChange={(json) => {
                            setEditForm((prev: any) => ({
                              ...prev,
                              rsvpTextosJson: json,
                              configExtra: { ...(prev.configExtra || {}), rsvpTextosJson: json },
                            }));
                          }}
                        />

                        {/* Módulos On / Off */}
                        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                          <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider">
                            Interruptores de Secciones (On / Off)
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            {[
                              { key: "mostrarSobre", label: "💌 Sobre Interactivo 3D" },
                              { key: "mostrarGaleria", label: "🖼️ Galería Vertical (3 Fotos)" },
                              { key: "mostrarContador", label: "⏳ Cuenta Regresiva en Vivo" },
                              { key: "mostrarCalendario", label: "📅 Calendario Interactivo con Corazón" },
                              { key: "mostrarPreRsvp", label: "✅ Pre-Confirmación de Asistencia" },
                            ].map((sw) => {
                              const extra = (editForm as any).configExtra || {};
                              const isChecked = extra[sw.key] !== undefined ? extra[sw.key] : true;
                              return (
                                <label key={sw.key} className="flex items-center gap-2 cursor-pointer font-medium text-stone-800">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(isChecked)}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setEditForm((prev) => ({
                                        ...prev,
                                        configExtra: { ...((prev as any).configExtra || {}), [sw.key]: checked },
                                      }));
                                    }}
                                    className="rounded text-[#C5A059] focus:ring-[#C5A059]"
                                  />
                                  <span>{sw.label}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">Mensaje de Regalo:</label>
                          <textarea
                            rows={2}
                            value={editForm.regalosMensaje || ""}
                            onChange={(e) => setEditForm({ ...editForm, regalosMensaje: e.target.value })}
                            className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-stone-700">Zelle:</label>
                            <input
                              type="text"
                              placeholder="email o teléfono Zelle"
                              value={editForm.regalosZelle || ""}
                              onChange={(e) => setEditForm({ ...editForm, regalosZelle: e.target.value })}
                              className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-stone-700">CashApp:</label>
                            <input
                              type="text"
                              placeholder="$Cashtag"
                              value={editForm.regalosCashApp || ""}
                              onChange={(e) => setEditForm({ ...editForm, regalosCashApp: e.target.value })}
                              className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-stone-700">WhatsApp RSVP:</label>
                            <input
                              type="tel"
                              placeholder="18181234567"
                              value={editForm.telefonoWhatsappRsvp || ""}
                              onChange={(e) => setEditForm({ ...editForm, telefonoWhatsappRsvp: e.target.value })}
                              className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-stone-700">Máx Pases (0 = sin límite):</label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={editForm.maxPasesPorInvitado ?? 3}
                              onChange={(e) => {
                                const v = parseInt(e.target.value, 10);
                                setEditForm({
                                  ...editForm,
                                  maxPasesPorInvitado: Number.isNaN(v) ? 0 : Math.min(100, Math.max(0, v)),
                                });
                              }}
                              className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* 8. CORTE DE HONOR */}
                {activeSection === "corte" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">Corte de Honor</h3>
                      <p className="text-[11px] text-stone-500">Padres, padrinos, chambelán y damas.</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Padres:</label>
                      <input
                        type="text"
                        placeholder="Ej. Carlos & Elena Morales"
                        value={editForm.corteHonorJson?.parents || ""}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            corteHonorJson: { ...(editForm.corteHonorJson || {}), parents: e.target.value },
                          })
                        }
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Padrinos:</label>
                      <input
                        type="text"
                        placeholder="Ej. Roberto & Patricia Méndez"
                        value={
                          Array.isArray(editForm.corteHonorJson?.padrinos)
                            ? editForm.corteHonorJson?.padrinos.join(", ")
                            : editForm.corteHonorJson?.padrinos || ""
                        }
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            corteHonorJson: {
                              ...(editForm.corteHonorJson || {}),
                              padrinos: e.target.value.split(",").map((s: string) => s.trim()),
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Chambelán de Honor:</label>
                      <input
                        type="text"
                        placeholder="Ej. Sebastián Ramos"
                        value={editForm.corteHonorJson?.chambelan || ""}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            corteHonorJson: { ...(editForm.corteHonorJson || {}), chambelan: e.target.value },
                          })
                        }
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">Damas de Honor (Separadas por comas):</label>
                      <input
                        type="text"
                        placeholder="Camila, Valentina, Sofía, Isabella"
                        value={
                          Array.isArray(editForm.corteHonorJson?.damas)
                            ? editForm.corteHonorJson?.damas.join(", ")
                            : editForm.corteHonorJson?.damas || ""
                        }
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            corteHonorJson: {
                              ...(editForm.corteHonorJson || {}),
                              damas: e.target.value.split(",").map((s: string) => s.trim()),
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                )}

                {/* 9. FOTOS & GALERÍA */}
                {activeSection === "fotos" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">Fotos & Galería</h3>
                      <p className="text-[11px] text-stone-500">Sube imágenes a la carpeta propia de esta plantilla en S3. La foto de portada es la que se muestra en la lista del catálogo web.</p>
                    </div>

                    {/* Foto de Portada */}
                    <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-800">
                          {isSaveDate ? "Foto de Portada 9:16 (Festejada con Periódico)" : "Foto de Portada 9:16"}
                        </span>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#7A002A] text-white rounded-lg text-xs font-semibold cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>{uploadingField === "fotoPortadaUrl" ? "Subiendo..." : "Subir Foto"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, "fotoPortadaUrl", false)}
                            disabled={uploadingField === "fotoPortadaUrl"}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={editForm.fotoPortadaUrl || ""}
                        onChange={(e) => setEditForm({ ...editForm, fotoPortadaUrl: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                      />
                      {editForm.fotoPortadaUrl ? (
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <MiniaturaConMeta url={editForm.fotoPortadaUrl} alt="Vista previa de la portada" imgClassName="w-24 h-16 object-cover rounded-lg border border-stone-200 bg-white" />
                          <span className="text-[11px] text-stone-400">Vista previa de la portada</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-stone-400">Sin foto todavía</span>
                      )}
                    </div>

                    {/* Foto Sobre Abierto (solo Save the Date) */}
                    {isSaveDate && (
                      <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-stone-800">Foto Sobre Abierto (Tarjeta interna al abrir)</span>
                          <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#7A002A] text-white rounded-lg text-xs font-semibold cursor-pointer">
                            <Upload className="w-3 h-3" />
                            <span>{uploadingField === "fotoSobreAbiertoUrl" ? "Subiendo..." : "Subir Foto"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file || !editingTemplate) return;
                                setUploadingField("fotoSobreAbiertoUrl");
                                try {
                                  const presignedRes = await fetch("/api/s3/presigned-url", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      filename: file.name,
                                      contentType: file.type || "image/jpeg",
                                      folder: "save-the-date/demo/images",
                                      fileSize: file.size,
                                    }),
                                  });
                                  const presignedData = await presignedRes.json();
                                  if (!presignedRes.ok) throw new Error(presignedData.error || "Error S3");
                                  await fetch(presignedData.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
                                  setEditForm((prev) => ({
                                    ...prev,
                                    configExtra: { ...((prev as any).configExtra || {}), fotoSobreAbiertoUrl: presignedData.fileUrl },
                                  }));
                                  setSuccessToast("¡Foto de sobre abierto subida con éxito!");
                                } catch (err: any) {
                                  setErrorToast(err.message || "Error al subir");
                                } finally {
                                  setUploadingField(null);
                                }
                              }}
                              disabled={uploadingField === "fotoSobreAbiertoUrl"}
                              className="hidden"
                            />
                          </label>
                        </div>
                        <input
                          type="text"
                          value={(editForm as any).configExtra?.fotoSobreAbiertoUrl || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditForm((prev) => ({
                              ...prev,
                              configExtra: { ...((prev as any).configExtra || {}), fotoSobreAbiertoUrl: val },
                            }));
                          }}
                          placeholder="/assets/save-the-date/f291897753a9fc56f20003d177749b21.webp"
                          className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                        />
                        {(editForm as any).configExtra?.fotoSobreAbiertoUrl && (
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <MiniaturaConMeta url={(editForm as any).configExtra.fotoSobreAbiertoUrl} alt="Vista previa sobre abierto" imgClassName="w-24 h-16 object-cover rounded-lg border border-stone-200 bg-white" />
                            <span className="text-[11px] text-stone-400">Vista previa foto sobre abierto</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Foto Infancia / Foto Galería 1 */}
                    <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-800">
                          {isSaveDate ? "Foto 1 de Galería Vertical (Sesión exterior)" : "Foto Infancia / Recuerdo"}
                        </span>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#7A002A] text-white rounded-lg text-xs font-semibold cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>{uploadingField === "fotoInfanciaUrl" ? "Subiendo..." : "Subir Foto"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, "fotoInfanciaUrl", false)}
                            disabled={uploadingField === "fotoInfanciaUrl"}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={editForm.fotoInfanciaUrl || ""}
                        onChange={(e) => setEditForm({ ...editForm, fotoInfanciaUrl: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                      />
                      {editForm.fotoInfanciaUrl ? (
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <MiniaturaConMeta url={editForm.fotoInfanciaUrl} alt="Vista previa foto 1" imgClassName="w-24 h-16 object-cover rounded-lg border border-stone-200 bg-white" />
                          <span className="text-[11px] text-stone-400">Vista previa foto 1</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-stone-400">Sin foto todavía</span>
                      )}
                    </div>

                    {/* Foto Actual / Foto Galería 2 */}
                    <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-800">
                          {isSaveDate ? "Foto 2 de Galería Vertical (De espaldas con globos)" : "Foto Sesión de Gala"}
                        </span>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#7A002A] text-white rounded-lg text-xs font-semibold cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>{uploadingField === "fotoActualUrl" ? "Subiendo..." : "Subir Foto"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, "fotoActualUrl", false)}
                            disabled={uploadingField === "fotoActualUrl"}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={editForm.fotoActualUrl || ""}
                        onChange={(e) => setEditForm({ ...editForm, fotoActualUrl: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                      />
                      {editForm.fotoActualUrl ? (
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <MiniaturaConMeta url={editForm.fotoActualUrl} alt="Vista previa foto 2" imgClassName="w-24 h-16 object-cover rounded-lg border border-stone-200 bg-white" />
                          <span className="text-[11px] text-stone-400">Vista previa foto 2</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-stone-400">Sin foto todavía</span>
                      )}
                    </div>

                    {/* Foto de Cierre / Foto Galería 3 */}
                    <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-800">
                          {isSaveDate ? "Foto 3 de Galería Vertical (En el suelo con globos)" : "Foto de Cierre"}
                        </span>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#7A002A] text-white rounded-lg text-xs font-semibold cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>{uploadingField === "fotoCierreUrl" ? "Subiendo..." : "Subir Foto"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, "fotoCierreUrl", false)}
                            disabled={uploadingField === "fotoCierreUrl"}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={editForm.fotoCierreUrl || ""}
                        onChange={(e) => setEditForm({ ...editForm, fotoCierreUrl: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                      />
                      {editForm.fotoCierreUrl ? (
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <MiniaturaConMeta url={editForm.fotoCierreUrl} alt="Vista previa foto 3" imgClassName="w-24 h-16 object-cover rounded-lg border border-stone-200 bg-white" />
                          <span className="text-[11px] text-stone-400">Vista previa foto 3</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-stone-400">Sin foto todavía</span>
                      )}
                    </div>
                  </div>
                )}

                {/* 10. ARTE BEAUTY QUINCE (solo esta plantilla) */}
                {activeSection === "arte" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">Arte Beauty Quince</h3>
                      <p className="text-[11px] text-stone-500">
                        Reemplaza cualquier pieza sin tocar código: sube tu arte, se guarda en S3 en templates/beauty-quince/images y, al guardar la plantilla, el demo y los eventos con esta plantilla lo usan. Sin reemplazo, se usa el arte original. Guía: mantén la misma proporción que la pieza actual (cuadrada, vertical u horizontal); el sistema optimiza a webp máx. 1200 px y la pieza se muestra completa, sin recortar.
                      </p>
                    </div>
                    {(Object.keys(BEAUTY_QUINCE_ASSETS) as BeautyQuinceArtKey[]).map((artKey) => {
                      const current =
                        (editForm as any).arteBeautyQuince?.[artKey] || BEAUTY_QUINCE_ASSETS[artKey];
                      const isReplaced = Boolean((editForm as any).arteBeautyQuince?.[artKey]);
                      return (
                        <div key={artKey} className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-stone-800">
                              {BEAUTY_QUINCE_ASSET_LABELS[artKey]}
                              {isReplaced && <span className="ml-2 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">Reemplazada</span>}
                            </span>
                            <div className="flex items-center gap-2">
                              {isReplaced && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = { ...((editForm as any).arteBeautyQuince || {}) };
                                    delete next[artKey];
                                    setEditForm({ ...editForm, arteBeautyQuince: next });
                                  }}
                                  className="px-2.5 py-1 bg-white border border-stone-300 text-stone-700 rounded-lg text-xs font-semibold cursor-pointer"
                                >
                                  Volver al original
                                </button>
                              )}
                              <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0A1E4A] text-white rounded-lg text-xs font-semibold cursor-pointer">
                                <Upload className="w-3 h-3" />
                                <span>{uploadingField === `arte-${artKey}` ? "Subiendo..." : "Subir arte"}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleBeautyArtUpload(e, artKey)}
                                  disabled={uploadingField === `arte-${artKey}`}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>
                          <input
                            type="text"
                            value={(editForm as any).arteBeautyQuince?.[artKey] || ""}
                            placeholder={BEAUTY_QUINCE_ASSETS[artKey]}
                            onChange={(e) => {
                              const val = e.target.value.trim();
                              const next = { ...((editForm as any).arteBeautyQuince || {}) };
                              if (val) next[artKey] = val;
                              else delete next[artKey];
                              setEditForm({ ...editForm, arteBeautyQuince: next });
                            }}
                            className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                          />
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <MiniaturaConMeta url={current} alt={BEAUTY_QUINCE_ASSET_LABELS[artKey]} imgClassName="w-24 h-16 object-contain rounded-lg border border-stone-200 bg-white" />
                            <span className="text-[11px] text-stone-400">
                              {isReplaced ? "Vista previa del reemplazo" : "Arte original"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* COLUMNA DERECHA (5 Columnas): SMARTPHONE EN VIVO EN TIEMPO REAL */}
          {/* ============================================================== */}
          <div id="vista-previa-template" className="xl:col-span-5 sticky top-24 block">
            <div className="flex flex-col items-center justify-center bg-stone-100 p-4 rounded-3xl border border-stone-200 shadow-sm">
              {/* Barra superior de controles del Simulador */}
              <div className="w-full max-w-[370px] flex items-center justify-between pb-3 mb-2 border-b border-stone-200 text-xs">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#C5A059]" />
                  <span className="font-bold text-stone-800">Vista en Tiempo Real</span>
                </div>

                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-stone-200 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setSkipIntroPreview(false)}
                    className={`px-2 py-1 rounded-lg transition cursor-pointer ${
                      !skipIntroPreview ? "bg-amber-100 text-amber-900 font-bold" : "text-stone-500 hover:text-stone-800"
                    }`}
                  >
                    Sobre 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkipIntroPreview(true)}
                    className={`px-2 py-1 rounded-lg transition cursor-pointer ${
                      skipIntroPreview ? "bg-amber-100 text-amber-900 font-bold" : "text-stone-500 hover:text-stone-800"
                    }`}
                  >
                    Directo
                  </button>
                </div>
              </div>

              {/* Marco Físico de Smartphone */}
              <div className="relative w-full max-w-[360px] h-[720px] bg-stone-900 rounded-[48px] p-3 shadow-2xl border-4 border-stone-800 ring-1 ring-stone-700/50 flex flex-col">
                {/* Dynamic Island */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-40 flex items-center justify-between px-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1A1820]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>

                {/* Pantalla Interna con TemplateDispatcher en Tiempo Real */}
                {/* translateZ(0): contiene los fixed del template (el sobre es fixed inset-0) dentro del teléfono; sin esto el sobre tapa todo el admin */}
                <div className="w-full h-full bg-white rounded-[38px] overflow-y-auto overflow-x-hidden relative scrollbar-none [transform:translateZ(0)]">
                  <TemplateDispatcher data={liveData} skipIntro={skipIntroPreview} preview />
                </div>

                {/* Barra inferior iOS */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-28 h-1 bg-white/20 rounded-full pointer-events-none" />
              </div>

              <p className="text-[11px] text-stone-400 mt-3 font-medium text-center">
                Cualquier cambio que escribas o color que elijas se refleja inmediatamente en esta pantalla.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VISTA 1: CATÁLOGO DE TEMPLATES (LISTADO)
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 font-serif">
              Plantillas Maestras del Catálogo
            </h1>
            <span className="text-[11px] uppercase tracking-wider font-semibold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
              🎨 Templates
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1 max-w-2xl">
            Gestiona la música por defecto, textos base, tipografía, color del sobre 3D y canción que escuchan los clientes al abrir la demo interactiva en la web pública antes de comprar.
          </p>
        </div>

        <button
          onClick={fetchTemplates}
          className="self-start md:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-200 rounded-lg shadow-2xs hover:bg-stone-50 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-3 rounded-2xl border border-stone-200 shadow-2xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, slug o título..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto text-xs">
          <button
            onClick={() => setCategoryFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              categoryFilter === "ALL"
                ? "bg-[#7A002A] text-white font-bold"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            Todas ({templates.length})
          </button>
          <button
            onClick={() => setCategoryFilter("QUINCEANERA")}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              categoryFilter === "QUINCEANERA"
                ? "bg-[#7A002A] text-white font-bold"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            XV Años
          </button>
          <button
            onClick={() => setCategoryFilter("BODA")}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              categoryFilter === "BODA"
                ? "bg-[#7A002A] text-white font-bold"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            Bodas
          </button>
          <button
            onClick={() => setCategoryFilter("CUMPLEANOS")}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              categoryFilter === "CUMPLEANOS"
                ? "bg-[#7A002A] text-white font-bold"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            Cumpleaños
          </button>
          <button
            onClick={() => setCategoryFilter("SAVEDATE")}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              categoryFilter === "SAVEDATE"
                ? "bg-[#7A002A] text-white font-bold"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            💌 Save the Date
          </button>
        </div>
      </div>

      {/* Grid de Plantillas */}
      {loading ? (
        <div className="text-center py-16 text-stone-400 text-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#C5A059]" />
          Cargando plantillas maestras...
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-stone-200 text-stone-500 text-xs">
          No se encontraron plantillas que coincidan con la búsqueda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTemplates.map((tpl) => {
            const isStd =
              tpl.slug.toLowerCase().includes("save-the-date") ||
              tpl.estiloPlantilla === "SAVE_THE_DATE_QUINCE_ROSADO";

            return (
              <div
                key={tpl.slug}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col"
              >
                {/* Vista previa superior con miniatura */}
                <div className="relative h-44 bg-stone-900 overflow-hidden group">
                  <img
                    src={tpl.fotoPortadaUrl}
                    alt={tpl.nombre}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Badge Categoría */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/95 text-stone-900 backdrop-blur-md shadow-xs">
                    {isStd
                      ? "💌 Save the Date"
                      : tpl.categoria === "QUINCEANERA"
                      ? "XV Años"
                      : tpl.categoria === "BODA"
                      ? "Boda"
                      : "Cumpleaños"}
                  </span>

                  {/* Slug ID */}
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-mono bg-black/60 text-stone-300 backdrop-blur-md border border-white/10">
                    /{tpl.slug}
                  </span>

                  {/* Título en la imagen */}
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-white font-serif font-bold text-base leading-tight drop-shadow-md">
                      {tpl.titulo}
                    </h3>
                    <p className="text-stone-300 text-xs truncate">
                      {tpl.nombre}
                    </p>
                  </div>
                </div>

                {/* Contenido / Metadatos */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2 text-xs">
                    {/* Canción Predeterminada */}
                    <div className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-100">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <Music className="w-3.5 h-3.5 text-[#C5A059] flex-shrink-0" />
                        <div className="truncate">
                          <span className="text-[10px] text-stone-400 block uppercase tracking-wider font-semibold">Canción Demo</span>
                          <span className="text-stone-700 font-medium truncate block">
                            {tpl.musicaTitulo || "Sin título definido"}
                          </span>
                        </div>
                      </div>
                      {tpl.musicaUrl && (
                        <button
                          type="button"
                          onClick={() => handleTogglePlayAudio(tpl.musicaUrl)}
                          title={playingAudioUrl === tpl.musicaUrl ? "Detener" : "Reproducir demo"}
                          className="p-1.5 rounded-full bg-white hover:bg-stone-200 border border-stone-200 text-stone-800 transition cursor-pointer flex-shrink-0"
                        >
                          {playingAudioUrl === tpl.musicaUrl ? (
                            <Square className="w-3 h-3 fill-current text-red-600" />
                          ) : (
                            <Play className="w-3 h-3 fill-current text-emerald-700 ml-0.5" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Atributos Visuales (Sobre, Sello y Fuente) */}
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-stone-50 border border-stone-100">
                        <div
                          className="w-4 h-4 rounded-full border border-stone-300 flex-shrink-0 shadow-2xs"
                          style={{ backgroundColor: tpl.colorSobre || "#E8D5C4" }}
                        />
                        <div className="truncate">
                          <span className="text-stone-400 block text-[9px] uppercase font-semibold">Sobre 3D</span>
                          <span className="text-stone-700 font-mono text-[10px]">
                            {tpl.colorSobre || "#E8D5C4"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-2 rounded-lg bg-stone-50 border border-stone-100">
                        <Type className="w-3.5 h-3.5 text-[#C5A059] flex-shrink-0" />
                        <div className="truncate">
                          <span className="text-stone-400 block text-[9px] uppercase font-semibold">Tipografía</span>
                          <span className="text-stone-700 font-medium truncate block">
                            {tpl.tipoLetra || "Cinzel"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="pt-2 border-t border-stone-100 space-y-2">
                    <div className="flex items-center gap-2">
                      <a
                        href={getPublicDemoUrl(tpl.slug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition"
                      >
                        <span>Ver Demo</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>

                      <button
                        onClick={() => handleOpenEdit(tpl)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-[#2C1F1B] bg-gradient-to-r from-[#C5A059] via-[#EED3A1] to-[#C5A059] hover:opacity-95 rounded-xl shadow-xs transition cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Editar Plantilla</span>
                      </button>
                    </div>

                    {isStd ? (
                      <Link
                        href="/dashboard?tab=savedate"
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#7A002A] hover:bg-[#5e0020] text-white rounded-xl text-xs font-bold shadow-xs transition"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                        <span>Gestionar Pre-Invitaciones</span>
                      </Link>
                    ) : (
                      <Link
                        href={`/eventos/nuevo?plantilla=${tpl.estiloPlantilla}`}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#7A002A] hover:bg-[#5e0020] text-white rounded-xl text-xs font-bold shadow-xs transition"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                        <span>Crear Invitación con este Diseño</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
