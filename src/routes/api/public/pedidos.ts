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
    .array(z.object({ id: z.string().uuid(), variante_id: z.string().uuid().optional().nullable(), quantidade: z.number().int().min(1).max(99) }))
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

        const { data: settings } = await supabaseAdmin
          .from("tenant_settings")
          .select("contact")
          .eq("tenant_id", tenant.id)
          .maybeSingle();

        // Pedido + itens + baixa de estoque em uma única transação com bloqueio de linha.
        const args: Record<string, unknown> = {
          _tenant_id: tenant.id,
          _itens: input.itens,
          _forma_pagamento: input.forma_pagamento,
        };
        if (input.cliente_nome) args["_cliente_nome"] = input.cliente_nome;
        if (input.cliente_telefone) args["_cliente_telefone"] = input.cliente_telefone;
        if (input.cliente_email) args["_cliente_email"] = input.cliente_email;
        if (input.observacao) args["_observacao"] = input.observacao;

        const { data: resultado, error } = await supabaseAdmin.rpc(
          "criar_pedido_atomico",
          args as never,
        );

        const pedido = resultado as {
          number: string;
          total_cents: number;
          itens: Array<{
            title: string;
            variante: string | null;
            variante_id: string | null;
            quantity: number;
            unit_price_cents: number;
          }>;
        } | null;

        if (error || !pedido) {
          const m = String(error?.message ?? "");
          if (m.includes("opção")) {
            return Response.json({ error: "Escolha a letra ou o tamanho do produto antes de finalizar." }, { status: 400 });
          }
          const semEstoque = m.includes("nenhum item disponível");
          return Response.json(
            { error: semEstoque ? "Nenhum item disponível para compra" : "Não foi possível registrar o pedido" },
            { status: semEstoque ? 400 : 500 },
          );
        }

        const total = pedido.total_cents;
        const linhas = pedido.itens
          .map(
            (i) => {
              const titulo = i.variante && !i.title.includes(i.variante)
                ? `${i.title} — Opção: ${i.variante}`
                : i.title;
              return `• ${i.quantity}x ${titulo} — R$ ${((i.unit_price_cents * i.quantity) / 100)
                .toFixed(2)
                .replace(".", ",")}`;
            },
          )
          .join("\n");
        const dadosCliente = [
          input.cliente_nome ? `Cliente: ${input.cliente_nome}` : null,
          input.cliente_telefone ? `WhatsApp: ${input.cliente_telefone}` : null,
          input.cliente_email ? `E-mail: ${input.cliente_email}` : null,
          input.observacao ? `Observação: ${input.observacao}` : null,
        ].filter(Boolean).join("\n");
        const texto =
          `Olá! Fiz o pedido ${pedido.number} na loja ${tenant.name}.\n\n${linhas}\n\n` +
          `Total: R$ ${(total / 100).toFixed(2).replace(".", ",")}\n` +
          `Forma de pagamento: ${input.forma_pagamento}` +
          (dadosCliente ? `\n\n${dadosCliente}` : "");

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
