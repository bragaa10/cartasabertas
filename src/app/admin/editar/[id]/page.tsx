"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import LetterEditor from "@/components/admin/LetterEditor";
import { Loader2, Heart, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Carta {
  id: string;
  titulo: string;
  corpo: string;
  slug: string;
  status: "publicada" | "rascunho";
  foto_capa_url: string | null;
  created_at: string;
  published_at: string | null;
}

export default function EditarCarta() {
  const params = useParams();
  const [carta, setCarta] = useState<Carta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCarta() {
      if (!params?.id) return;

      try {
        const { data, error } = await supabase
          .from("cartas")
          .select("*")
          .eq("id", params.id)
          .single();

        if (error) throw error;
        if (data) setCarta(data);
      } catch (err) {
        console.error("Error loading letter for editing:", err);
      } finally {
        setLoading(false);
      }
    }

    loadCarta();
  }, [params?.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-creme text-brand-burgundy">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-brand-rose animate-spin mx-auto" />
          <p className="font-serif italic text-sm">A carregar carta para edição...</p>
        </div>
      </div>
    );
  }

  if (!carta) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-creme text-brand-burgundy px-4 text-center">
        <Heart className="w-12 h-12 text-brand-rose/40 mb-4 animate-pulse" />
        <h1 className="font-serif text-2xl font-bold">Carta não encontrada</h1>
        <p className="text-sm text-brand-burgundy/60 mt-1 max-w-sm">
          A carta que está a tentar editar não existe ou foi excluída.
        </p>
        <Link
          href="/admin/dashboard"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-burgundy text-brand-creme font-semibold text-sm hover:bg-brand-rose transition duration-150 shadow"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao Painel
        </Link>
      </div>
    );
  }

  return <LetterEditor id={carta.id} initialData={carta} />;
}
