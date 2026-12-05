import { NextResponse, type NextRequest } from "next/server";
import { getRailsApiUrl, getSessionCookieName } from "@/lib/api/rails-url";
import { assertCsrfSafe } from "@/lib/api/csrf";

function getSessionToken(req: NextRequest): string | undefined {
  return req.cookies.get(getSessionCookieName())?.value;
}

export async function GET(req: NextRequest) {
  try {
    const token = getSessionToken(req);
    if (!token) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    let railsRes: Response;
    try {
      railsRes = await fetch(`${getRailsApiUrl()}/api/v1/adoption_requests`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });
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
        { error: data.error || "Erro ao carregar solicitações" },
        { status: railsRes.status >= 500 ? 502 : railsRes.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const csrfError = assertCsrfSafe(req);
  if (csrfError) return csrfError;

  try {
    const token = getSessionToken(req);
    if (!token) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      pet_id?: string | number;
      message?: string;
    };

    let railsRes: Response;
    try {
      railsRes = await fetch(`${getRailsApiUrl()}/api/v1/adoption_requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ pet_id: body.pet_id, message: body.message }),
      });
    } catch {
      return NextResponse.json(
        { error: "Backend Rails indisponível" },
        { status: 502 }
      );
    }

    const data = (await railsRes.json().catch(() => ({}))) as {
      error?: string;
      errors?: string[];
    };

    if (!railsRes.ok) {
      return NextResponse.json(
        {
          error: data.error || "Erro ao criar solicitação",
          errors: data.errors,
        },
        { status: railsRes.status >= 500 ? 502 : railsRes.status }
      );
    }

    return NextResponse.json(data, { status: railsRes.status });
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
