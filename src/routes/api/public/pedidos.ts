import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  slug: z.string().min(1).max(60),
  cliente_nome: z.string().max(120).optional().nullable(),
  cliente_telefone: z.string().max(40).optional().nullable(),
  cliente_email: z.string().email().max(160).optional().nullable(),
  observacao: z.string().max(500).optional().nullable(),
  forma_pagamento: z.enum(["pix", "cartao", "boleto", "whatsapp"]),
  itens: z
    .array(z.object({ id: z.string().uuid(), quantidade: z.number().int().min(1).max(99) }))
    .min(1)
    .max(50),
});

export const Route = createFileRoute("/api/public/pedidos")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "JSON inválido" }, { status: 400 });
        }

        const parsed = schema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Dados do pedido inválidos" }, { status: 400 });
        }
        const input = parsed.data;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Resolve o tenant pelo slug (ou alias antigo)
        let { data: tenant } = await supabaseAdmin
          .from("tenants")
          .select("id, name, slug, status")
          .eq("slug", input.slug)
          .eq("status", "active")
          .maybeSingle();

        if (!tenant) {
          const { data: alias } = await supabaseAdmin
            .from("tenant_slug_aliases")
            .select("tenant_id")
            .eq("slug", input.slug)
            .maybeSingle();
          if (alias) {
            const { data: viaAlias } = await supabaseAdmin
              .from("tenants")
              .select("id, name, slug, status")
              .eq("id", alias.tenant_id)
              .eq("status", "active")
              .maybeSingle();
            tenant = viaAlias ?? null;
          }
        }
        if (!tenant) return Response.json({ error: "Loja não encontrada" }, { status: 404 });

        const [{ data: settings }, { data: produtos }] = await Promise.all([
          supabaseAdmin.from("tenant_settings").select("contact").eq("tenant_id", tenant.id).maybeSingle(),
          supabaseAdmin
            .from("products")
            .select("id, title, price_cents, is_active, inventory(quantity, track)")
            .eq("tenant_id", tenant.id)
            .in(
              "id",
              input.itens.map((i) => i.id),
            ),
        ]);

        const encontrados = produtos ?? [];
        const itens: Array<{
          product_id: string;
          title: string;
          quantity: number;
          unit_price_cents: number;
        }> = [];

        for (const item of input.itens) {
          const p = encontrados.find((x) => x.id === item.id);
          if (!p || !p.is_active) continue;
          const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory;
          const controla = inv?.track ?? false;
          const disponivel = inv?.quantity ?? 0;
          if (controla && disponivel <= 0) continue;
          const quantity = controla && disponivel < item.quantidade ? disponivel : item.quantidade;
          if (quantity < 1) continue;
          // Preço sempre calculado no servidor.
          itens.push({ product_id: p.id, title: p.title, quantity, unit_price_cents: p.price_cents });
        }

        if (!itens.length) {
          return Response.json({ error: "Nenhum item disponível para compra" }, { status: 400 });
        }

        const total = itens.reduce((s, i) => s + i.unit_price_cents * i.quantity, 0);
        const numero = `#${Date.now().toString().slice(-8)}`;

        const { data: pedido, error } = await supabaseAdmin
          .from("orders")
          .insert({
            tenant_id: tenant.id,
            number: numero,
            status: "pendente",
            total_cents: total,
            contact_email: input.cliente_email ?? null,
            shipping: {
              nome: input.cliente_nome ?? null,
              telefone: input.cliente_telefone ?? null,
              observacao: input.observacao ?? null,
              forma_pagamento: input.forma_pagamento,
            },
          })
          .select("id, number, total_cents")
          .single();

        if (error || !pedido) {
          return Response.json({ error: "Não foi possível registrar o pedido" }, { status: 500 });
        }

        const { error: erroItens } = await supabaseAdmin.from("order_items").insert(
          itens.map((i) => ({
            tenant_id: tenant!.id,
            order_id: pedido.id,
            product_id: i.product_id,
            title: i.title,
            quantity: i.quantity,
            unit_price_cents: i.unit_price_cents,
          })),
        );
        if (erroItens) {
          return Response.json({ error: "Não foi possível registrar os itens" }, { status: 500 });
        }

        // Baixa de estoque somente para itens controlados
        await Promise.all(
          itens.map(async (i) => {
            const p = encontrados.find((x) => x.id === i.product_id);
            const inv = p && (Array.isArray(p.inventory) ? p.inventory[0] : p.inventory);
            if (!inv?.track) return;
            await supabaseAdmin
              .from("inventory")
              .update({ quantity: Math.max(0, (inv.quantity ?? 0) - i.quantity) })
              .eq("product_id", i.product_id)
              .eq("tenant_id", tenant!.id);
          }),
        );

        const linhas = itens
          .map(
            (i) =>
              `• ${i.quantity}x ${i.title} — R$ ${((i.unit_price_cents * i.quantity) / 100)
                .toFixed(2)
                .replace(".", ",")}`,
          )
          .join("\n");
        const texto =
          `Olá! Fiz o pedido ${pedido.number} na loja ${tenant.name}.\n\n${linhas}\n\n` +
          `Total: R$ ${(total / 100).toFixed(2).replace(".", ",")}\n` +
          `Forma de pagamento: ${input.forma_pagamento}`;

        const contato = (settings?.contact ?? {}) as Record<string, unknown>;
        const whatsapp = String(contato["whatsapp"] ?? "").replace(/\D/g, "");
        const whatsappUrl = whatsapp
          ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`
          : null;

        return Response.json({
          ok: true,
          numero: pedido.number,
          total_centavos: pedido.total_cents,
          whatsappUrl,
        });
      },
    },
  },
});
