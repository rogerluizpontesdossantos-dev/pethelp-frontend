import { NextResponse, type NextRequest } from "next/server";
import { getRailsApiUrl, getSessionCookieName } from "@/lib/api/rails-url";
import { assertCsrfSafe } from "@/lib/api/csrf";

export async function POST(req: NextRequest) {
  const csrfError = assertCsrfSafe(req);
  if (csrfError) return csrfError;

  try {
    const body = await req.json();

    const railsRes = await fetch(`${getRailsApiUrl()}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: body.email,
        password: body.password,
      }),
    });

    const data = await railsRes.json().catch(() => ({}));

    if (!railsRes.ok) {
      return NextResponse.json(
        { error: data.error || "Erro ao entrar" },
        { status: railsRes.status }
      );
    }

    const token = data.token;
    const expiresAt = data.expires_at
      ? new Date(data.expires_at)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    if (!token) {
      return NextResponse.json(
        { error: "Token não recebido do backend" },
        { status: 502 }
      );
    }

    const response = NextResponse.json(
      { user: data.user, message: "Login realizado com sucesso" },
      { status: 200 }
    );

    response.cookies.set({
      name: getSessionCookieName(),
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Erro ao processar login" },
      { status: 500 }
    );
  }
}