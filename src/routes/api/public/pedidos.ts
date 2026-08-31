import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  slug: z.string().min(1).max(60),
  cliente_nome: z.string().max(120).optional().nullable(),
  cliente_telefone: z.string().max(40).optional().nullable(),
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

        const { data: loja } = await supabaseAdmin
          .from("lojas")
          .select("id, nome, whatsapp")
          .eq("slug", input.slug)
          .eq("publicada", true)
          .maybeSingle();
        if (!loja) return Response.json({ error: "Loja não encontrada" }, { status: 404 });

        const ids = input.itens.map((i) => i.id);
        const { data: produtos } = await supabaseAdmin
          .from("produtos")
          .select("id, titulo, preco_centavos, estoque, controlar_estoque, ativo")
          .eq("loja_id", loja.id)
          .in("id", ids);

        const encontrados = produtos ?? [];
        const itens: Array<{
          produto_id: string;
          titulo: string;
          quantidade: number;
          preco_centavos: number;
          subtotal_centavos: number;
        }> = [];

        for (const item of input.itens) {
          const p = encontrados.find((x) => x.id === item.id);
          if (!p || !p.ativo) continue;
          if (p.controlar_estoque && (p.estoque ?? 0) <= 0) continue;
          const quantidade =
            p.controlar_estoque && p.estoque < item.quantidade ? p.estoque : item.quantidade;
          if (quantidade < 1) continue;
          itens.push({
            produto_id: p.id,
            titulo: p.titulo,
            quantidade,
            preco_centavos: p.preco_centavos,
            subtotal_centavos: p.preco_centavos * quantidade,
          });
        }

        if (!itens.length) {
          return Response.json({ error: "Nenhum item disponível para compra" }, { status: 400 });
        }

        const total = itens.reduce((s, i) => s + i.subtotal_centavos, 0);
        const numero = `#${Date.now().toString().slice(-8)}`;

        const { data: pedido, error } = await supabaseAdmin
          .from("pedidos")
          .insert({
            loja_id: loja.id,
            numero,
            status: "pendente",
            total_centavos: total,
            forma_pagamento: input.forma_pagamento,
            cliente_nome: input.cliente_nome ?? null,
            cliente_telefone: input.cliente_telefone ?? null,
            observacao: input.observacao ?? null,
            itens,
          })
          .select("id, numero, total_centavos")
          .single();

        if (error || !pedido) {
          return Response.json({ error: "Não foi possível registrar o pedido" }, { status: 500 });
        }

        // Baixa de estoque para produtos controlados
        await Promise.all(
          itens.map(async (i) => {
            const p = encontrados.find((x) => x.id === i.produto_id);
            if (!p?.controlar_estoque) return;
            await supabaseAdmin
              .from("produtos")
              .update({ estoque: Math.max(0, (p.estoque ?? 0) - i.quantidade) })
              .eq("id", p.id);
          }),
        );

        const linhas = itens
          .map(
            (i) =>
              `• ${i.quantidade}x ${i.titulo} — R$ ${(i.subtotal_centavos / 100)
                .toFixed(2)
                .replace(".", ",")}`,
          )
          .join("\n");
        const texto =
          `Olá! Fiz o pedido ${pedido.numero} na loja ${loja.nome}.\n\n${linhas}\n\n` +
          `Total: R$ ${(total / 100).toFixed(2).replace(".", ",")}\n` +
          `Forma de pagamento: ${input.forma_pagamento}`;
        const whatsapp = (loja.whatsapp ?? "").replace(/\D/g, "");
        const whatsappUrl = whatsapp
          ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`
          : null;

        return Response.json({
          ok: true,
          numero: pedido.numero,
          total_centavos: pedido.total_centavos,
          whatsappUrl,
        });
      },
    },
  },
});
