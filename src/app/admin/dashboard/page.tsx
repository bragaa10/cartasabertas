"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { deleteImagem, uploadMusica, deleteMusica } from "@/lib/supabase/storage";
import ImageUploader from "@/components/ui/ImageUploader";
import { BookOpen, Image as ImageIcon, Sparkles, LogOut, Plus, Trash2, Edit, Loader2, ArrowRight, Music } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";

interface Carta {
  id: string;
  titulo: string;
  slug: string;
  status: "publicada" | "rascunho";
  foto_capa_url: string | null;
  created_at: string;
  published_at: string | null;
}

interface Foto {
  id: string;
  url: string;
  storage_path: string;
  legenda: string | null;
  tipo: "carousel" | "galeria";
  ordem: number;
}

interface Musica {
  id: string;
  titulo: string;
  url: string;
  storage_path: string;
  created_at: string;
}

type TabType = "cartas" | "carousel" | "galeria" | "musicas";

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("cartas");
  const [cartas, setCartas] = useState<Carta[]>([]);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [musicas, setMusicas] = useState<Musica[]>([]);
  const [musicUploading, setMusicUploading] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Load dashboard data
  const loadData = async () => {
    setLoading(true);
    try {
      // Load Letters
      const { data: cartasData, error: cartasErr } = await supabase
        .from("cartas")
        .select("id, titulo, slug, status, foto_capa_url, created_at, published_at")
        .order("created_at", { ascending: false });

      if (cartasErr) throw cartasErr;
      setCartas(cartasData || []);

      // Load Photos
      const { data: fotosData, error: fotosErr } = await supabase
        .from("fotos")
        .select("*")
        .order("ordem", { ascending: true })
        .order("created_at", { ascending: false });

      if (fotosErr) throw fotosErr;
      setFotos(fotosData || []);

      // Load Music
      const { data: musicasData, error: musicasErr } = await supabase
        .from("musicas")
        .select("*")
        .order("created_at", { ascending: false });

      if (musicasErr) throw musicasErr;
      setMusicas(musicasData || []);
    } catch (err) {
      toast.error((err as Error).message || "Erro ao carregar dados do painel.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      // Clear cookie
      document.cookie = "sb-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax; Secure";
      toast.success("Sessão terminada. Até breve! ❤️");
      router.refresh();
      router.push("/admin");
    } catch {
      toast.error("Erro ao terminar sessão.");
    }
  };

  // Letters Actions
  const handleDeleteCarta = async (id: string, fotoCapaUrl: string | null) => {
    if (!confirm("Tem a certeza que deseja eliminar esta carta para sempre?")) return;
    setActionLoading(id);

    try {
      // If there is a cover image, delete it from storage first
      if (fotoCapaUrl) {
        // Extract storage path from public URL
        // e.g. path is capas/uuid-filename.jpg
        const match = fotoCapaUrl.match(/capas\/[^?]+/);
        if (match && match[0]) {
          try {
            await deleteImagem(decodeURIComponent(match[0]));
          } catch (storageErr) {
            console.error("Failed to delete cover from storage:", storageErr);
          }
        }
      }

      const { error } = await supabase.from("cartas").delete().eq("id", id);
      if (error) throw error;

      toast.success("Carta eliminada com sucesso!");
      setCartas((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      toast.error((err as Error).message || "Erro ao eliminar a carta.");
    } finally {
      setActionLoading(null);
    }
  };

  // Carousel & Gallery Image Upload Callback
  const handleUploadComplete = async (uploaded: { url: string; path: string }[]) => {
    try {
      const inserts = uploaded.map((item, index) => ({
        url: item.url,
        storage_path: item.path,
        tipo: activeTab,
        ordem: activeTab === "carousel" ? fotos.filter(f => f.tipo === "carousel").length + index : 0,
        legenda: activeTab === "galeria" ? "" : null,
      }));

      const { data, error } = await supabase.from("fotos").insert(inserts).select();
      if (error) throw error;

      toast.success(`${uploaded.length} foto(s) adicionada(s) com sucesso!`);
      
      // Reload photos list
      if (data) {
        const { data: updatedFotos } = await supabase
          .from("fotos")
          .select("*")
          .order("ordem", { ascending: true })
          .order("created_at", { ascending: false });
        
        setFotos(updatedFotos || []);
      }
    } catch (err) {
      toast.error((err as Error).message || "Erro ao guardar fotos na base de dados.");
    }
  };

  // Photos Actions
  const handleDeleteFoto = async (id: string, storagePath: string) => {
    if (!confirm("Tem a certeza que deseja eliminar esta foto?")) return;
    setActionLoading(id);

    try {
      // 1. Remove from Storage
      await deleteImagem(storagePath);

      // 2. Remove from DB
      const { error } = await supabase.from("fotos").delete().eq("id", id);
      if (error) throw error;

      toast.success("Foto eliminada com sucesso!");
      setFotos((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      toast.error((err as Error).message || "Erro ao eliminar a foto.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateOrdem = async (id: string, ordem: number) => {
    try {
      const { error } = await supabase
        .from("fotos")
        .update({ ordem: Number(ordem) })
        .eq("id", id);

      if (error) throw error;
      
      // Update local state without full reload
      setFotos((prev) =>
        prev
          .map((f) => (f.id === id ? { ...f, ordem: Number(ordem) } : f))
          .sort((a, b) => a.ordem - b.ordem)
      );
      toast.success("Ordem atualizada!");
    } catch {
      toast.error("Erro ao atualizar ordem.");
    }
  };

  const handleUpdateLegenda = async (id: string, legenda: string) => {
    try {
      const { error } = await supabase
        .from("fotos")
        .update({ legenda })
        .eq("id", id);

      if (error) throw error;
      
      // Update local state
      setFotos((prev) =>
        prev.map((f) => (f.id === id ? { ...f, legenda } : f))
      );
      toast.success("Legenda atualizada!");
    } catch {
      toast.error("Erro ao atualizar legenda.");
    }
  };

  // Music handlers
  const handleMusicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      !file.type.startsWith("audio/") &&
      !file.name.endsWith(".mp3") &&
      !file.name.endsWith(".wav") &&
      !file.name.endsWith(".m4a") &&
      !file.name.endsWith(".ogg")
    ) {
      toast.error("Por favor, selecione um ficheiro de áudio válido (.mp3, .wav, .m4a, .ogg).");
      return;
    }

    setMusicUploading(true);
    try {
      const uploadRes = await uploadMusica(file);
      const titleWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
      
      const { data, error } = await supabase
        .from("musicas")
        .insert([{
          titulo: titleWithoutExt,
          url: uploadRes.url,
          storage_path: uploadRes.path
        }])
        .select();

      if (error) throw error;

      toast.success("Música carregada com sucesso! 🎵");
      e.target.value = "";

      if (data) {
        setMusicas((prev) => [data[0], ...prev]);
      }
    } catch (err) {
      toast.error((err as Error).message || "Erro ao fazer upload da música.");
    } finally {
      setMusicUploading(false);
    }
  };

  const handleDeleteMusica = async (id: string, storagePath: string) => {
    if (!confirm("Tem a certeza que deseja eliminar esta música para sempre?")) return;
    setActionLoading(id);

    try {
      await deleteMusica(storagePath);
      const { error } = await supabase.from("musicas").delete().eq("id", id);
      if (error) throw error;

      toast.success("Música eliminada com sucesso!");
      setMusicas((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      toast.error((err as Error).message || "Erro ao eliminar a música.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateMusicaTitulo = async (id: string, titulo: string) => {
    if (!titulo.trim()) return;
    try {
      const { error } = await supabase
        .from("musicas")
        .update({ titulo })
        .eq("id", id);

      if (error) throw error;

      setMusicas((prev) =>
        prev.map((m) => (m.id === id ? { ...m, titulo } : m))
      );
      toast.success("Título da música atualizado!");
    } catch {
      toast.error("Erro ao atualizar o título da música.");
    }
  };

  const carouselFotos = fotos.filter((f) => f.tipo === "carousel");
  const galeriaFotos = fotos.filter((f) => f.tipo === "galeria");

  return (
    <div className="min-h-screen bg-brand-creme/30 text-brand-burgundy/90 selection:bg-brand-rose/20 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-brand-rose/10 py-4 px-4 sm:px-6 md:px-8 shadow-sm">
        <div className="max-w-6xl w-full mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-rose" />
            <span className="font-serif text-lg font-bold">Painel de Controlo</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="text-xs font-semibold text-brand-burgundy/70 hover:text-brand-burgundy hover:underline flex items-center gap-1"
            >
              <span>Ver site público</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full border border-brand-rose/20 text-brand-burgundy/80 hover:text-red-700 hover:bg-red-50 text-xs font-bold transition duration-150 min-h-[36px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-brand-burgundy">
              Olá, Herik!
            </h1>
            <p className="text-sm text-brand-burgundy/60 font-sans mt-0.5">
              Gere as tuas cartas, as fotos do carousel da entrada, a galeria de recordações e a rádio de músicas.
            </p>
          </div>

          {activeTab === "cartas" && (
            <Link
              href="/admin/nova-carta"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-brand-burgundy hover:bg-brand-rose text-brand-creme font-semibold text-sm transition shadow hover:scale-[1.02] min-h-[44px]"
            >
              <Plus className="w-4 h-4" /> Escrever Carta
            </Link>
          )}
        </div>

        {/* Horizontal Scrollable Tabs bar */}
        <div className="border-b border-brand-rose/10 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-2">
          {[
            { id: "cartas", label: "Cartas de Amor", icon: BookOpen },
            { id: "carousel", label: "Fotos Carousel Hero", icon: Sparkles },
            { id: "galeria", label: "Galeria de Recordações", icon: ImageIcon },
            { id: "musicas", label: "Rádio de Músicas", icon: Music },
          ].map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? "border-brand-burgundy text-brand-burgundy font-bold"
                    : "border-transparent text-brand-burgundy/60 hover:text-brand-burgundy"
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-brand-rose/10 p-12 text-center shadow-sm">
            <Loader2 className="w-8 h-8 text-brand-rose animate-spin mx-auto mb-2" />
            <p className="text-sm italic text-brand-burgundy/60">A carregar dados...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 1. Tab Cartas */}
            {activeTab === "cartas" && (
              <div className="bg-white rounded-2xl border border-brand-rose/10 shadow-sm overflow-hidden">
                {cartas.length === 0 ? (
                  <div className="p-12 text-center text-brand-burgundy/60">
                    <BookOpen className="w-12 h-12 text-brand-rose/30 mx-auto mb-3" />
                    <p className="font-serif text-lg">Nenhuma carta escrita ainda.</p>
                    <p className="text-sm mt-1">Clica em &quot;Escrever Carta&quot; para publicar a tua primeira mensagem!</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-brand-creme/50 border-b border-brand-rose/10 text-brand-burgundy/75 font-semibold">
                          <th className="p-4 pl-6">Título</th>
                          <th className="p-4">Capa</th>
                          <th className="p-4">Estado</th>
                          <th className="p-4">Data de Publicação</th>
                          <th className="p-4 pr-6 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-rose/5">
                        {cartas.map((carta) => (
                          <tr key={carta.id} className="hover:bg-brand-creme/10 transition-colors">
                            <td className="p-4 pl-6 font-medium text-brand-burgundy">
                              {carta.titulo}
                            </td>
                            <td className="p-4">
                              {carta.foto_capa_url ? (
                                <div className="relative w-12 h-8 rounded overflow-hidden border border-brand-rose/10 bg-brand-creme shrink-0">
                                  <Image
                                    src={carta.foto_capa_url}
                                    alt="Capa"
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                              ) : (
                                <span className="text-xs text-brand-burgundy/40 italic">Sem foto</span>
                              )}
                            </td>
                            <td className="p-4">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                  carta.status === "publicada"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {carta.status === "publicada" ? "Publicada" : "Rascunho"}
                              </span>
                            </td>
                            <td className="p-4 text-brand-burgundy/70 text-xs">
                              {carta.published_at
                                ? new Date(carta.published_at).toLocaleDateString("pt-PT")
                                : new Date(carta.created_at).toLocaleDateString("pt-PT")}
                            </td>
                            <td className="p-4 pr-6 text-right space-x-1 whitespace-nowrap">
                              <Link
                                href={`/admin/editar/${carta.id}`}
                                className="inline-flex items-center justify-center p-2 rounded-full text-brand-burgundy/70 hover:text-brand-burgundy hover:bg-brand-creme/50"
                                title="Editar"
                              >
                                <Edit className="w-4 h-4" />
                              </Link>
                              <button
                                disabled={actionLoading === carta.id}
                                onClick={() => handleDeleteCarta(carta.id, carta.foto_capa_url)}
                                className="inline-flex items-center justify-center p-2 rounded-full text-brand-burgundy/70 hover:text-red-600 hover:bg-red-50 disabled:opacity-50"
                                title="Eliminar"
                              >
                                {actionLoading === carta.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 2. Tab Carousel */}
            {activeTab === "carousel" && (
              <div className="space-y-6">
                {/* Upload Section */}
                <div className="bg-white rounded-2xl border border-brand-rose/10 p-6 shadow-sm">
                  <ImageUploader
                    pasta="carousel"
                    multiple={true}
                    onUploadComplete={handleUploadComplete}
                    label="Adicionar Fotos ao Carousel do Hero"
                  />
                </div>

                {/* Items Grid */}
                <div className="bg-white rounded-2xl border border-brand-rose/10 p-6 shadow-sm space-y-4">
                  <h3 className="font-serif text-lg font-bold text-brand-burgundy">
                    Fotos Existentes no Carousel ({carouselFotos.length})
                  </h3>

                  {carouselFotos.length === 0 ? (
                    <p className="text-sm text-brand-burgundy/50 italic py-6 text-center">
                      Nenhuma foto carregada para o carousel. Arraste fotos acima para carregar.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {carouselFotos.map((foto) => (
                        <div
                          key={foto.id}
                          className="border border-brand-rose/15 rounded-xl p-3 flex flex-col gap-3 bg-brand-creme/20 shadow-inner relative"
                        >
                          <div className="relative aspect-square w-full rounded-lg overflow-hidden border border-brand-rose/5 bg-white">
                            <Image
                              src={foto.url}
                              alt="Carousel Item"
                              fill
                              className="object-cover"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-bold text-brand-burgundy/60">
                              Ordem de Exibição
                            </label>
                            <input
                              type="number"
                              defaultValue={foto.ordem}
                              onBlur={(e) => handleUpdateOrdem(foto.id, Number(e.target.value))}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleUpdateOrdem(foto.id, Number((e.target as HTMLInputElement).value));
                                  (e.target as HTMLInputElement).blur();
                                }
                              }}
                              className="w-full text-xs font-semibold px-2 py-1 border border-brand-rose/20 rounded bg-white text-brand-burgundy focus:border-brand-rose focus:ring-1 focus:ring-brand-rose outline-none"
                            />
                          </div>

                          <button
                            disabled={actionLoading === foto.id}
                            onClick={() => handleDeleteFoto(foto.id, foto.storage_path)}
                            className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold disabled:opacity-50 mt-1 transition"
                          >
                            {actionLoading === foto.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                            <span>Eliminar</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 3. Tab Galeria */}
            {activeTab === "galeria" && (
              <div className="space-y-6">
                {/* Upload Section */}
                <div className="bg-white rounded-2xl border border-brand-rose/10 p-6 shadow-sm">
                  <ImageUploader
                    pasta="galeria"
                    multiple={true}
                    onUploadComplete={handleUploadComplete}
                    label="Adicionar Fotos à Galeria do Casal"
                  />
                </div>

                {/* Items Grid */}
                <div className="bg-white rounded-2xl border border-brand-rose/10 p-6 shadow-sm space-y-4">
                  <h3 className="font-serif text-lg font-bold text-brand-burgundy">
                    Fotos Existentes na Galeria ({galeriaFotos.length})
                  </h3>

                  {galeriaFotos.length === 0 ? (
                    <p className="text-sm text-brand-burgundy/50 italic py-6 text-center">
                      Nenhuma foto carregada para a galeria. Arraste fotos acima para carregar.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {galeriaFotos.map((foto) => (
                        <div
                          key={foto.id}
                          className="border border-brand-rose/15 rounded-xl p-3 flex flex-col gap-3 bg-brand-creme/20 shadow-inner relative"
                        >
                          <div className="relative aspect-square w-full rounded-lg overflow-hidden border border-brand-rose/5 bg-white">
                            <Image
                              src={foto.url}
                              alt="Gallery Item"
                              fill
                              className="object-cover"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-bold text-brand-burgundy/60">
                              Legenda da Foto (Opcional)
                            </label>
                            <input
                              type="text"
                              defaultValue={foto.legenda || ""}
                              placeholder="Escreva uma legenda..."
                              onBlur={(e) => handleUpdateLegenda(foto.id, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleUpdateLegenda(foto.id, (e.target as HTMLInputElement).value);
                                  (e.target as HTMLInputElement).blur();
                                }
                              }}
                              className="w-full text-xs px-2.5 py-1.5 border border-brand-rose/20 rounded bg-white text-brand-burgundy focus:border-brand-rose focus:ring-1 focus:ring-brand-rose outline-none"
                            />
                          </div>

                          <button
                            disabled={actionLoading === foto.id}
                            onClick={() => handleDeleteFoto(foto.id, foto.storage_path)}
                            className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold disabled:opacity-50 mt-1 transition"
                          >
                            {actionLoading === foto.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                            <span>Eliminar</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. Tab Musicas */}
            {activeTab === "musicas" && (
              <div className="space-y-6">
                {/* Upload Section */}
                <div className="bg-white rounded-2xl border border-brand-rose/10 p-6 shadow-sm">
                  <h3 className="font-serif text-lg font-bold text-brand-burgundy mb-2">
                    Adicionar Nova Música
                  </h3>
                  <p className="text-xs text-brand-burgundy/60 mb-4">
                    Carrega ficheiros de áudio (MP3, WAV, M4A, OGG) para tocarem aleatoriamente no site.
                  </p>
                  
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-brand-rose/30 bg-white hover:bg-brand-creme/20 text-brand-burgundy font-semibold text-sm cursor-pointer transition min-h-[44px]">
                      {musicUploading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-brand-rose" />
                          <span>A carregar...</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 text-brand-rose" />
                          <span>Escolher Ficheiro Áudio</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="audio/*,.mp3,.wav,.m4a,.ogg"
                        onChange={handleMusicUpload}
                        disabled={musicUploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Music List */}
                <div className="bg-white rounded-2xl border border-brand-rose/10 p-6 shadow-sm space-y-4">
                  <h3 className="font-serif text-lg font-bold text-brand-burgundy">
                    Músicas no Sistema ({musicas.length})
                  </h3>

                  {musicas.length === 0 ? (
                    <p className="text-sm text-brand-burgundy/50 italic py-6 text-center">
                      Nenhuma música carregada. Adiciona uma música acima para começar.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {musicas.map((musica) => (
                        <div
                          key={musica.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between border border-brand-rose/15 rounded-xl p-4 bg-brand-creme/10 gap-4"
                        >
                          <div className="flex-1 space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-brand-burgundy/60">
                              Título da Música (Pressione Enter para guardar)
                            </label>
                            <input
                              type="text"
                              defaultValue={musica.titulo}
                              onBlur={(e) => handleUpdateMusicaTitulo(musica.id, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleUpdateMusicaTitulo(musica.id, (e.target as HTMLInputElement).value);
                                  (e.target as HTMLInputElement).blur();
                                }
                              }}
                              className="w-full text-sm font-semibold px-3 py-1.5 border border-brand-rose/20 rounded bg-white text-brand-burgundy focus:border-brand-rose focus:ring-1 focus:ring-brand-rose outline-none"
                            />
                          </div>

                          <div className="flex items-center gap-3">
                            <audio src={musica.url} controls className="h-9 w-48 sm:w-56 accent-brand-rose" />

                            <button
                              disabled={actionLoading === musica.id}
                              onClick={() => handleDeleteMusica(musica.id, musica.storage_path)}
                              className="inline-flex items-center justify-center p-2.5 rounded-full border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-50 transition min-h-[40px] min-w-[40px]"
                              title="Eliminar Música"
                            >
                              {actionLoading === musica.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4.5 h-4.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
