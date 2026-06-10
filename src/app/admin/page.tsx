"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Heart, KeyRound, Mail, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.session) {
        // Set the session cookie for the middleware to read
        document.cookie = `sb-token=${data.session.access_token}; path=/; max-age=${data.session.expires_in}; SameSite=Lax; Secure`;
        
        toast.success("Bem-vindo de volta! ❤️");
        router.refresh(); // Refresh route context
        router.push("/admin/dashboard");
      }
    } catch (err) {
      toast.error((err as Error).message || "Credenciais inválidas. Tenta novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-gradient-to-b from-brand-creme to-brand-beige/30 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] aspect-square rounded-full bg-brand-rose/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] aspect-square rounded-full bg-brand-burgundy/5 blur-3xl pointer-events-none" />

      {/* Back to Site Button */}
      <Link
        href="/"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 inline-flex items-center gap-2 text-xs font-semibold text-brand-burgundy/75 hover:text-brand-burgundy bg-white/60 hover:bg-white px-3 py-1.5 rounded-full border border-brand-rose/10 transition shadow-sm"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Voltar ao Site</span>
      </Link>

      {/* Login Card */}
      <div className="max-w-md w-full bg-white rounded-2xl border border-brand-rose/15 shadow-xl p-8 space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-full bg-brand-rose/10 text-brand-rose mb-2">
            <Heart className="w-6 h-6 fill-brand-rose" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-brand-burgundy">
            Diário de Amor
          </h1>
          <p className="text-xs sm:text-sm text-brand-burgundy/70">
            Apenas o administrador pode escrever cartas e gerir fotos.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-brand-burgundy/80 uppercase block">
              E-mail
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-brand-burgundy/40">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                placeholder="exemplo@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-brand-burgundy/80 uppercase block">
              Palavra-passe
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-brand-burgundy/40">
                <KeyRound className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-brand-burgundy hover:bg-brand-rose text-brand-creme font-semibold transition-all duration-200 shadow hover:scale-[1.01] disabled:opacity-75 disabled:cursor-not-allowed min-h-[44px]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>A iniciar sessão...</span>
              </>
            ) : (
              <span>Entrar no Painel</span>
            )}
          </button>
        </form>
      </div>

      <div className="mt-8 text-center text-[10px] text-brand-burgundy/40 uppercase tracking-wider">
        Cartas para a Clara &bull; Painel de Acesso
      </div>
    </div>
  );
}
