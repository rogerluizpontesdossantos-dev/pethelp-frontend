import { NextResponse, type NextRequest } from "next/server";
import { getRailsApiUrl, getSessionCookieName } from "@/lib/api/rails-url";

export async function GET(req: NextRequest) {
  try {
    const cookieStore = req.cookies;
    const token = cookieStore.get(getSessionCookieName())?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Token não fornecido" },
        { status: 401 }
      );
    }

    const railsRes = await fetch(`${getRailsApiUrl()}/api/v1/auth/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await railsRes.json().catch(() => ({}));

    if (!railsRes.ok) {
      return NextResponse.json(
        { error: data.error || "Não autorizado" },
        { status: railsRes.status }
      );
    }

    return NextResponse.json({ user: data.user }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao processar requisição" },
      { status: 500 }
    );
  }
}