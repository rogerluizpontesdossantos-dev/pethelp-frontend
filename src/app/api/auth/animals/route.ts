import { NextResponse, type NextRequest } from "next/server";
import { getRailsApiUrl } from "@/lib/api/rails-url";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") ?? "";
    const species = searchParams.get("species") ?? "";

    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (species && species !== "todos") params.set("species", species);

    const baseUrl = getRailsApiUrl();
    const url = new URL(`${baseUrl}/api/v1/pets?${params.toString()}`);

    let railsRes: Response;
    try {
      railsRes = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });
    } catch {
      // Fetch falhou (ex: Rails não está rodando); tratar como resposta inválida
      railsRes = new Response(JSON.stringify({ error: "Backend Rails indisponível" }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    let data: { pets?: unknown[]; meta?: unknown; error?: string | null } = {
      pets: [],
      meta: null,
      error: null,
    };

    try {
      data = (await railsRes.json().catch(() => ({}))) as {
        pets?: unknown[];
        meta?: unknown;
        error?: string | null;
      };
    } catch {
      // JSON inválido; manter data padrão
    }

    if (!railsRes.ok) {
      const errorMsg = data.error || "Erro ao carregar animais";
      return NextResponse.json({ error: errorMsg }, { status: railsRes.status >= 500 ? 502 : railsRes.status });
    }

    return NextResponse.json({ pets: data.pets ?? [], meta: data.meta ?? null }, { status: 200 });
  } catch {
    // Erro inesperado de nível superior; não exponha stack trace
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
