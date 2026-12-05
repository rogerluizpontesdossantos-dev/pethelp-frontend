import { NextResponse, type NextRequest } from "next/server";
import { getRailsApiUrl, getSessionCookieName } from "@/lib/api/rails-url";
import { assertCsrfSafe } from "@/lib/api/csrf";

export async function POST(req: NextRequest) {
  const csrfError = assertCsrfSafe(req);
  if (csrfError) return csrfError;

  try {
    const body = await req.json();

    const railsRes = await fetch(`${getRailsApiUrl()}/api/v1/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: body.name,
        email: body.email,
        cpf: body.cpf,
        phone: body.phone,
        password: body.password,
        password_confirmation: body.password_confirmation,
      }),
    });

    const data = await railsRes.json().catch(() => ({}));

    if (!railsRes.ok) {
      return NextResponse.json(
        { error: data.error || data.errors?.join(", ") || "Erro ao cadastrar" },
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
      { user: data.user, message: "Conta criada com sucesso" },
      { status: 201 }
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
      { error: "Erro ao processar cadastro" },
      { status: 500 }
    );
  }
}