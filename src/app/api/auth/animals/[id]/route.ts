import { NextResponse, type NextRequest } from "next/server";
import { getRailsApiUrl } from "@/lib/api/rails-url";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    let railsRes: Response;
    try {
      railsRes = await fetch(
        `${getRailsApiUrl()}/api/v1/pets/${encodeURIComponent(id)}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );
    } catch {
      return NextResponse.json(
        { error: "Backend Rails indisponível" },
        { status: 502 }
      );
    }

    const data = (await railsRes.json().catch(() => ({}))) as {
      error?: string;
    };

    if (!railsRes.ok) {
      return NextResponse.json(
        { error: data.error || "Animal não encontrado" },
        { status: railsRes.status >= 500 ? 502 : railsRes.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
