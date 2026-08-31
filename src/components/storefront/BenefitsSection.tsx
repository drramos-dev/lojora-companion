import { Gem, Truck, RefreshCcw, Gift } from "lucide-react";

const icons = [Gem, Truck, RefreshCcw, Gift];

export function BenefitsSection({ items }: { items: { title: string; text?: string }[] }) {
  if (!items.length) return null;
  return (
    <section className="border-y border-foreground/10 bg-muted/40">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:py-16">
        {items.map((item, i) => {
          const Icon = icons[i % icons.length]!;
          return (
            <div key={item.title} className="flex flex-col items-center gap-3 text-center">
              <Icon className="h-5 w-5 text-foreground/70" strokeWidth={1.25} />
              <h3 className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em]">{item.title}</h3>
              {item.text ? <p className="max-w-[22ch] text-xs leading-relaxed text-foreground/55">{item.text}</p> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
