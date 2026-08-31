import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, LockKeyhole, Store } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { PlatformShell } from "@/components/platform-shell";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/painel" });
    });
  }, [navigate]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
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
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
        navigate({ to: "/painel" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível continuar");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <PlatformShell area="Área do lojista" action={<Button asChild variant="ghost" size="sm"><a href="/loja/lumen-semi-joias">Ver loja exemplo</a></Button>}>
      <div className="grid min-h-[640px] overflow-hidden rounded-md border border-brand-line bg-background md:grid-cols-[.9fr_1.1fr]">
        <aside className="hidden bg-brand-ink p-10 text-primary-foreground md:flex md:flex-col md:justify-between">
          <div><span className="flex size-11 items-center justify-center rounded-md bg-brand-mint text-brand-ink"><Store /></span><h2 className="mt-8 font-display text-3xl font-bold">Sua loja começa no painel.</h2><p className="mt-4 leading-7 text-primary-foreground/70">Entre para editar sua marca, catálogo, estoque e banners em um só lugar.</p></div>
          <div className="space-y-4 text-sm">{['Layout profissional pronto', 'Produtos e estoque editáveis', 'Loja otimizada para celular'].map((item) => <p key={item} className="flex items-center gap-3"><Check className="size-4 text-brand-mint" />{item}</p>)}</div>
        </aside>
        <div className="flex items-center justify-center p-6 sm:p-10">
        <form
          onSubmit={enviar}
          className="w-full max-w-sm space-y-5"
        >
        <div className="flex size-10 items-center justify-center rounded-md bg-brand-mint-soft md:hidden"><LockKeyhole className="size-5" /></div>
        <div>
          <p className="text-xs font-bold uppercase text-muted-foreground">Área do lojista</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{modo === "entrar" ? "Entre na sua conta" : "Crie sua conta"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{modo === "entrar" ? "Acesse o dashboard para gerenciar sua loja." : "Cadastre-se para publicar sua própria loja."}</p>
        </div>
        <div className="grid grid-cols-2 rounded-md bg-muted p-1" aria-label="Escolha entre entrar e criar conta">
          <Button type="button" variant={modo === "entrar" ? "default" : "ghost"} size="sm" onClick={() => setModo("entrar")}>Entrar</Button>
          <Button type="button" variant={modo === "criar" ? "default" : "ghost"} size="sm" onClick={() => setModo("criar")}>Criar conta</Button>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="senha">Senha</Label>
          <Input
            id="senha"
            type="password"
            required
            minLength={6}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
        </div>
        <Button type="submit" className="w-full" disabled={carregando}>
          {carregando ? "Aguarde..." : modo === "entrar" ? "Entrar" : "Criar conta"}
        </Button>
        <Button
          type="button"
          variant="link"
          className="w-full text-sm text-muted-foreground"
          onClick={() => setModo(modo === "entrar" ? "criar" : "entrar")}
        >
          {modo === "entrar" ? "Não tenho conta" : "Já tenho conta"}
        </Button>
        {modo === "entrar" && (
          <Button
            type="button"
            variant="link"
            className="w-full text-xs text-muted-foreground"
            onClick={async () => {
              if (!email) {
                toast.error("Digite seu e-mail primeiro");
                return;
              }
              const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`,
              });
              if (error) toast.error(error.message);
              else toast.success("Enviamos um link para redefinir sua senha.");
            }}
          >
            Esqueci minha senha
          </Button>
        )}
        </form>
        </div>
      </div>
    </PlatformShell>

  );
}
