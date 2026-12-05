import { NextResponse, type NextRequest } from "next/server";
import { getRailsApiUrl, getSessionCookieName } from "@/lib/api/rails-url";
import { assertCsrfSafe } from "@/lib/api/csrf";

export async function POST(req: NextRequest) {
  const csrfError = assertCsrfSafe(req);
  if (csrfError) return csrfError;

  try {
    const cookieStore = req.cookies;
    const token = cookieStore.get(getSessionCookieName())?.value;

    if (token) {
      try {
        await fetch(`${getRailsApiUrl()}/api/v1/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
      } catch {
        // Ignora falha de comunicação com o Rails no logout;
        // o cookie será invalidado localmente de qualquer forma.
      }
    }

    const response = NextResponse.json(
      { message: "Logout realizado com sucesso" },
      { status: 200 }
    );

    response.cookies.set({
      name: getSessionCookieName(),
      value: "",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Erro ao processar logout" },
      { status: 500 }
    );
  }
}