import { createFileRoute, redirect } from "@tanstack/react-router";

// O preview abre "/" primeiro; redireciona para o site estático espelhado
// em public/index.html (www.karinapratas.com.br).
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    if (typeof window !== "undefined") {
      window.location.replace("/index.html");
    }
    throw redirect({ href: "/index.html" });
  },
  component: () => null,
});
