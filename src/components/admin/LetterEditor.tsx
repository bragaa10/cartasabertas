"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import ImageUploader from "@/components/ui/ImageUploader";
import { ArrowLeft, Save, Eye, Edit2, Loader2, Sparkles, Calendar, Heart } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

interface Carta {
  id?: string;
  titulo: string;
  corpo: string;
  slug: string;
  status: "publicada" | "rascunho";
  foto_capa_url: string | null;
  created_at?: string;
  published_at: string | null;
}

interface LetterEditorProps {
  id?: string;
  initialData?: Carta;
}

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/[^a-z0-9\s-]/g, "") // remove special chars
    .replace(/\s+/g, "-") // replace spaces with -
    .replace(/-+/g, "-"); // remove double hyphens
}

export default function LetterEditor({ id, initialData }: LetterEditorProps) {
  const router = useRouter();
  const isEditMode = !!id;

  const [titulo, setTitulo] = useState(initialData?.titulo || "");
  const [corpo, setCorpo] = useState(initialData?.corpo || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [status] = useState<"publicada" | "rascunho">(initialData?.status || "rascunho");
  const [fotoCapaUrl, setFotoCapaUrl] = useState<string | null>(initialData?.foto_capa_url || null);
  const [customDate, setCustomDate] = useState<string>("");

  const [isSaving, setIsSaving] = useState(false);
  const [activeView, setActiveView] = useState<"edit" | "preview">("edit");

  // Format date for inputs
  useEffect(() => {
    if (initialData) {
      const dateToUse = initialData.published_at || initialData.created_at || new Date().toISOString();
      setCustomDate(dateToUse.substring(0, 10));
    } else {
      setCustomDate(new Date().toISOString().substring(0, 10));
    }
  }, [initialData]);

  // Auto-slugify when title changes (only in create mode, or if slug is empty)
  const handleTitleChange = (val: string) => {
    setTitulo(val);
    if (!isEditMode || !slug) {
      setSlug(slugify(val));
    }
  };

  const handleUploadComplete = (res: { url: string; path: string }[]) => {
    if (res.length > 0) {
      setFotoCapaUrl(res[0].url);
      toast.success("Foto de capa carregada!");
    } else {
      setFotoCapaUrl(null);
    }
  };

  const handleSave = async (selectedStatus?: "publicada" | "rascunho") => {
    const finalStatus = selectedStatus || status;

    if (!titulo.trim()) {
      toast.error("O título é obrigatório.");
      return;
    }
    if (!corpo.trim()) {
      toast.error("O corpo da carta é obrigatório.");
      return;
    }
    if (!slug.trim()) {
      toast.error("O slug é obrigatório.");
      return;
    }

    setIsSaving(true);
    const dateValue = customDate ? new Date(customDate).toISOString() : new Date().toISOString();

    const payload = {
      titulo,
      corpo,
      slug,
      status: finalStatus,
      foto_capa_url: fotoCapaUrl,
      published_at: finalStatus === "publicada" ? dateValue : null,
      created_at: isEditMode && initialData?.created_at ? initialData.created_at : dateValue,
    };

    try {
      if (isEditMode && id) {
        // Update Letter
        const { error } = await supabase
          .from("cartas")
          .update(payload)
          .eq("id", id);

        if (error) throw error;
        toast.success("Carta atualizada com sucesso! ❤️");
      } else {
        // Create Letter
        const { error } = await supabase
          .from("cartas")
          .insert([payload]);

        if (error) throw error;
        toast.success("Nova carta publicada com sucesso! ❤️");
      }

      router.refresh();
      router.push("/admin/dashboard");
    } catch (err) {
      toast.error((err as Error).message || "Erro ao guardar a carta. Verifica se o slug é único.");
    } finally {
      setIsSaving(false);
    }
  };

  const formattedDateString = customDate
    ? new Date(customDate).toLocaleDateString("pt-PT", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : new Date().toLocaleDateString("pt-PT", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  return (
    <div className="min-h-screen bg-brand-creme/20 text-brand-burgundy/90 selection:bg-brand-rose/20 flex flex-col">
      {/* Editor Navbar */}
      <header className="bg-white border-b border-brand-rose/10 py-4 px-4 sm:px-6 md:px-8 shadow-sm">
        <div className="max-w-6xl w-full mx-auto flex justify-between items-center">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-burgundy/80 hover:text-brand-burgundy group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Voltar ao Painel</span>
          </Link>

          {/* Save buttons on top */}
          <div className="flex gap-2">
            <button
              onClick={() => handleSave("rascunho")}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full border border-brand-rose/30 bg-white hover:bg-brand-creme/50 text-xs sm:text-sm font-semibold transition shadow-sm disabled:opacity-50 min-h-[38px]"
            >
              Salvar Rascunho
            </button>
            <button
              onClick={() => handleSave("publicada")}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-brand-burgundy hover:bg-brand-rose text-brand-creme text-xs sm:text-sm font-semibold transition shadow hover:scale-[1.02] disabled:opacity-50 min-h-[38px]"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Publicar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Editor Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 md:p-8 flex flex-col gap-6">
        {/* Mobile View Toggles */}
        <div className="flex sm:hidden border-b border-brand-rose/10 bg-white rounded-lg p-1">
          <button
            onClick={() => setActiveView("edit")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition ${
              activeView === "edit" ? "bg-brand-rose/20 text-brand-burgundy" : "text-brand-burgundy/60"
            }`}
          >
            <Edit2 className="w-3.5 h-3.5" />
            Editar
          </button>
          <button
            onClick={() => setActiveView("preview")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition ${
              activeView === "preview" ? "bg-brand-rose/20 text-brand-burgundy" : "text-brand-burgundy/60"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Visualizar
          </button>
        </div>

        {/* Dual Column Layout (Edit | Live Preview) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Column 1: Editor Form */}
          <div
            className={`md:col-span-6 space-y-5 bg-white border border-brand-rose/10 rounded-2xl p-6 shadow-sm ${
              activeView === "preview" ? "hidden md:block" : ""
            }`}
          >
            <div className="flex items-center gap-2 border-b border-brand-rose/10 pb-3 mb-2">
              <Sparkles className="w-5 h-5 text-brand-rose animate-pulse" />
              <h2 className="font-serif text-lg font-bold">
                {isEditMode ? "Editar Carta de Amor" : "Escrever Nova Carta"}
              </h2>
            </div>

            {/* Title */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-brand-burgundy/80 uppercase block">
                Título da Carta
              </label>
              <input
                type="text"
                required
                placeholder="Ex: O dia em que te conheci"
                value={titulo}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="input-field"
              />
            </div>

            {/* Slug & Date row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Slug */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-brand-burgundy/80 uppercase block">
                  Slug (URL amigável)
                </label>
                <input
                  type="text"
                  required
                  placeholder="o-dia-em-que-te-conheci"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="input-field text-xs font-mono"
                />
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-brand-burgundy/80 uppercase block">
                  Data de Publicação
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-brand-burgundy/40 pointer-events-none">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <input
                    type="date"
                    required
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="input-field pl-10 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Cover Image Upload */}
            <div className="space-y-1">
              <ImageUploader
                pasta="capas"
                multiple={false}
                currentImageUrl={fotoCapaUrl || undefined}
                // When singlePreview is cleared/replaced, we will handle path
                currentImageStoragePath={
                  fotoCapaUrl
                    ? decodeURIComponent(fotoCapaUrl.match(/capas\/[^?]+/)?.[0] || "")
                    : undefined
                }
                onUploadComplete={handleUploadComplete}
                label="Foto de Capa (Opcional)"
              />
            </div>

            {/* Body */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-brand-burgundy/80 uppercase block">
                Corpo da Carta
              </label>
              <textarea
                required
                rows={12}
                placeholder="Escreve aqui o teu texto. As quebras de linha serão convertidas em parágrafos..."
                value={corpo}
                onChange={(e) => setCorpo(e.target.value)}
                className="input-field font-serif text-sm leading-relaxed"
              />
            </div>
          </div>

          {/* Column 2: Live Preview */}
          <div
            className={`md:col-span-6 space-y-4 ${
              activeView === "edit" ? "hidden md:block" : ""
            }`}
          >
            <div className="flex items-center gap-1.5 px-3 py-1 bg-brand-rose/10 border border-brand-rose/25 text-brand-burgundy text-xs font-semibold rounded-full self-start select-none w-max">
              <Eye className="w-3.5 h-3.5" />
              <span>Pré-visualização em Tempo Real</span>
            </div>

            {/* Letter Preview Display */}
            <div className="bg-brand-creme rounded-2xl overflow-hidden border border-brand-rose/15 shadow-md">
              {/* Cover Header */}
              {fotoCapaUrl ? (
                <div className="relative w-full h-[180px] bg-brand-beige">
                  <img
                    src={fotoCapaUrl}
                    alt="Preview Capa"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-creme via-black/20 to-black/10" />
                </div>
              ) : (
                <div className="w-full h-2 bg-gradient-to-r from-brand-rose/30 via-brand-rose to-brand-rose/30" />
              )}

              {/* Letter Sheet */}
              <div className="p-6 sm:p-8 bg-white space-y-6">
                {/* Header */}
                <div className="border-b border-brand-rose/10 pb-4">
                  <h3 className="font-serif text-xl sm:text-2xl font-extrabold text-brand-burgundy leading-tight">
                    {titulo || "Sem Título"}
                  </h3>
                  <div className="flex items-center gap-1 text-[10px] sm:text-xs font-semibold text-brand-burgundy/60 mt-2">
                    <Calendar className="w-3 h-3 text-brand-rose" />
                    <span>{formattedDateString}</span>
                  </div>
                </div>

                {/* Notebook Sheet Content */}
                <div className="notebook-paper p-4 pl-10 rounded-lg text-sm sm:text-base text-brand-burgundy/95 font-serif italic tracking-wide whitespace-pre-line leading-7">
                  {corpo.trim() ? (
                    corpo.split("\n").map((para, index) => {
                      if (para.trim() === "") return <div key={index} className="h-4" />;
                      return (
                        <p key={index} className="mb-3 last:mb-0">
                          {para}
                        </p>
                      );
                    })
                  ) : (
                    <span className="text-brand-burgundy/40 italic">Começa a escrever para ver a pré-visualização...</span>
                  )}
                </div>

                {/* Signature */}
                <div className="pt-6 border-t border-brand-rose/10 flex flex-col items-end space-y-0.5">
                  <span className="font-serif italic text-brand-burgundy/50 text-xs">Com todo o meu amor,</span>
                  <span className="font-serif text-lg font-bold text-brand-burgundy italic relative">
                    Herik
                    <Heart className="w-3.5 h-3.5 fill-brand-rose text-brand-rose absolute right-[-20px] top-1/2 -translate-y-1/2" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
