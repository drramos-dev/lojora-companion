export function AnnouncementBar({ text }: { text?: string | null }) {
  if (!text) return null;
  return (
    <div className="bg-foreground text-background">
      <p className="mx-auto max-w-7xl px-4 py-2.5 text-center text-[10px] font-medium uppercase tracking-[0.25em] sm:text-[11px]">
        {text}
      </p>
    </div>
  );
}
