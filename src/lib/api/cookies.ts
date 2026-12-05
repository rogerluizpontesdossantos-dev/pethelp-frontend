// Nota de arquitetura: cookies HttpOnly não podem ser lidos ou gravados
// via document.cookie no navegador. O token JWT é gerenciado exclusivamente
// no servidor via Next.js Route Handlers e armazenado em cookie HttpOnly.
// O navegador nunca tem acesso direto ao token JWT.

import type { NextRequest } from "next/server";
import { getSessionCookieName } from "./rails-url";

// Funções server-side para manipulação de cookies de sessão.
// Estas funções devem ser usadas apenas em Route Handlers e Server Components.

export function getSessionCookie(req: NextRequest): string | undefined {
  return req.cookies.get(getSessionCookieName())?.value;
}

export function setSessionCookie(
  response: Response,
  token: string,
  options: { expires?: Date; maxAge?: number } = {}
): Response {
  const headers = new Headers(response.headers);
  const cookieParts = [
    `${getSessionCookieName()}=${token}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
  ];

  if (typeof window === "undefined" && process.env.NODE_ENV === "production") {
    cookieParts.push("Secure");
  }

  if (options.expires) {
    cookieParts.push(`Expires=${options.expires.toUTCString()}`);
  }

  if (options.maxAge !== undefined) {
    cookieParts.push(`Max-Age=${options.maxAge}`);
  }

  headers.set("Set-Cookie", cookieParts.join("; "));

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function clearSessionCookie(response: Response): Response {
  const headers = new Headers(response.headers);
  const cookieParts = [
    `${getSessionCookieName()}=`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    "Max-Age=0",
  ];

  if (typeof window === "undefined" && process.env.NODE_ENV === "production") {
    cookieParts.push("Secure");
  }

  headers.set("Set-Cookie", cookieParts.join("; "));

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
