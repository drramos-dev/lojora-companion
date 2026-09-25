import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { ui } from "@/components/admin-shell";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Lojora" },
      { name: "description", content: "Acesse sua conta para criar e editar sua loja online." },
      { property: "og:title", content: "Entrar — Lojora" },
      { property: "og:description", content: "Acesse sua conta para gerenciar sua loja." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/painel" });
    });
  }, [navigate]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setErro(null);
    try {
      if (modo === "criar") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: { emailRedirectTo: `${window.location.origin}/painel` },
        });
        if (error) throw error;
        if (data.session) {
          toast.success("Conta criada! Bem-vindo(a).");
          navigate({ to: "/painel" });
        } else {
          toast.success("Conta criada! Confirme o e-mail que enviamos para ativar o acesso.");
          setModo("entrar");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: senha.trim() });
        if (error) throw error;
        navigate({ to: "/painel" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Não foi possível continuar";
      setErro(msg);
      toast.error(msg);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-6 text-white">
      <div className="w-full max-w-md space-y-10">
        <div className="text-center">
          <h1 className="font-serif text-3xl tracking-[0.3em]">Painel</h1>
          <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-white/40">Acesso restrito</p>
        </div>

        <form onSubmit={enviar} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="email" className={ui.label}>
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="voce@email.com"
              className={ui.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="senha" className={ui.label}>
              Senha
            </label>
            <input
              id="senha"
              type="password"
              required
              minLength={6}
              placeholder="••••••"
              className={ui.input}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          {erro && <p className="text-[10px] uppercase tracking-[0.2em] text-red-400">{erro}</p>}

          <button type="submit" className={`${ui.primary} w-full`} disabled={carregando}>
            {carregando ? "Aguarde..." : modo === "entrar" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            className="text-[10px] uppercase tracking-[0.2em] text-white/40 transition-colors hover:text-white"
            onClick={() => setModo(modo === "entrar" ? "criar" : "entrar")}
          >
            {modo === "entrar" ? "Não tenho conta" : "Já tenho conta"}
          </button>
          {modo === "entrar" && (
            <button
              type="button"
              className="text-[10px] uppercase tracking-[0.2em] text-white/40 transition-colors hover:text-white"
              onClick={async () => {
                if (!email) {
                  setErro("Digite seu e-mail primeiro");
                  return;
                }
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                  redirectTo: `${window.location.origin}/reset-password`,
                });
                if (error) setErro(error.message);
                else toast.success("Enviamos um link para redefinir sua senha.");
              }}
            >
              Esqueci minha senha
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
