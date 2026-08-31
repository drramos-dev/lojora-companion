import type { ReactNode } from "react";
import { LogOut, Package } from "lucide-react";

export const ui = {
  label: "block text-[10px] uppercase tracking-[0.2em] text-white/40",
  input:
    "w-full rounded-none border border-white/10 bg-white/5 px-4 py-3 text-sm font-light text-white placeholder:text-white/20 outline-none transition-colors focus:border-white/40",
  primary:
    "inline-flex items-center justify-center gap-2 rounded-none bg-white px-6 py-3 text-[10px] font-medium uppercase tracking-[0.25em] text-black transition-opacity hover:opacity-80 disabled:opacity-40",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-none border border-white/20 px-5 py-3 text-[10px] uppercase tracking-[0.25em] text-white/70 transition-colors hover:border-white/40 hover:text-white",
  panel: "border border-white/20 bg-white/5 p-8",
  row: "flex items-center gap-4 border border-white/10 bg-white/5 px-6 py-5",
  title: "font-serif text-3xl tracking-[0.2em] text-white",
  micro: "text-[10px] uppercase tracking-[0.2em] text-white/40",
};

export function AdminShell({
  children,
  tabs,
  onSair,
  titulo = "Painel",
}: {
  children: ReactNode;
  tabs?: ReactNode;
  onSair?: () => void;
  titulo?: string;
}) {
  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Package className="size-4 text-white/60" aria-hidden="true" />
            <span className="font-serif text-sm uppercase tracking-[0.3em]">{titulo}</span>
          </div>
          {onSair && (
            <button type="button" onClick={onSair} className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-white/60 transition-colors hover:text-white">
              <LogOut className="size-3.5" aria-hidden="true" /> Sair
            </button>
          )}
        </div>
      </header>
      {tabs && (
        <nav className="border-b border-white/10">
          <div className="mx-auto flex max-w-7xl gap-8 overflow-x-auto px-6 sm:px-8">{tabs}</div>
        </nav>
      )}
      <main className="mx-auto max-w-7xl p-6 sm:p-8">{children}</main>
    </div>
  );
}

export function TabButton({
  ativo,
  children,
  onClick,
}: {
  ativo: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`-mb-px whitespace-nowrap border-b py-4 text-[10px] uppercase tracking-[0.25em] transition-colors ${
        ativo ? "border-white text-white" : "border-transparent text-white/40 hover:text-white/70"
      }`}
    >
      {children}
    </button>
  );
}
