import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import lumenLogoAsset from "@/assets/lumen-semi-joias-logo.png.asset.json";

/**
 * Casca visual idêntica à estrutura do template global (/index.html):
 * barra de aviso preta no topo, header branco fixo com a logo centralizada
 * e rodapé escuro. Usada nas páginas do sistema (login e painel).
 */
export function LojaShell({
  children,
  aviso = "FRETE GRÁTIS ACIMA DE R$ 199 | PARCELE EM ATÉ 12X",
  acao,
}: {
  children: ReactNode;
  aviso?: string;
  acao?: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f5f5f5] font-[Questrial,'DM_Sans',Montserrat,sans-serif] text-[#111]">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Questrial&display=swap"
      />

      <div className="bg-black py-2 text-center text-[11px] uppercase tracking-[0.18em] text-white">
        {aviso}
      </div>

      <header className="sticky top-0 z-20 border-b border-[#d9d9d9] bg-white">
        <div className="mx-auto flex h-[64px] max-w-6xl items-center justify-between px-4">
          <Link to="/" className="text-[11px] uppercase tracking-[0.18em] text-[#111]">
            Início
          </Link>
          <Link to="/" className="absolute left-1/2 -translate-x-1/2">
            <img
              src={lumenLogoAsset.url}
              alt="Logotipo da loja"
              className="max-h-[38px] w-auto max-w-[125px] object-contain"
            />
          </Link>
          <div className="text-[11px] uppercase tracking-[0.18em]">{acao}</div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>

      <footer className="mt-12 bg-black px-4 py-10 text-center text-white">
        <img
          src={lumenLogoAsset.url}
          alt="Logotipo"
          className="mx-auto mb-4 max-h-[34px] w-auto object-contain mix-blend-screen invert"
        />
        <p className="text-[11px] uppercase tracking-[0.18em] text-white/70">
          Painel do lojista · Plataforma Lojora
        </p>
      </footer>
    </div>
  );
}

export function ShellCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-[8px] border border-[#e4e4e4] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      {title && (
        <h2 className="mb-5 text-[13px] font-medium uppercase tracking-[0.16em] text-[#111]">{title}</h2>
      )}
      {children}
    </section>
  );
}
