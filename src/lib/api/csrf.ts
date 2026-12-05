// Proteção CSRF para endpoints do BFF.
// SameSite=Lax + cookie HttpOnly já mitigam ataques cross-site, mas esta
// camada valida a origem de requisições de mudança de estado (POST/PUT/PATCH/DELETE)
// como defesa em profundidade, sem bloquear requisições legítimas de mesma origem.
import { getAllowedOrigins } from "./rails-url";

const ALLOWED_ORIGINS = getAllowedOrigins();

export function getRequestOrigin(req: Request): string | null {
  return req.headers.get("origin") ?? null;
}

function originMatchesAllowed(origin: string): boolean {
  try {
    const originUrl = new URL(origin);
    return ALLOWED_ORIGINS.some((allowed) => {
      try {
        return new URL(allowed).origin === originUrl.origin;
      } catch {
        return allowed === origin;
      }
    });
  } catch {
    return false;
  }
}

export function isOriginAllowed(origin: string | null): boolean {
  // Requisições sem cabeçalho Origin (mesma-origem via navegação, ou clientes
  // não-navegador) não são bloqueadas, evitando quebrar fluxos legítimos.
  if (!origin) return true;
  return originMatchesAllowed(origin);
}

// Retorna uma Response de erro 403 quando a origem não é permitida,
// ou null quando a requisição pode prosseguir.
export function assertCsrfSafe(req: Request): Response | null {
  const origin = getRequestOrigin(req);
  if (!isOriginAllowed(origin)) {
    return new Response(
      JSON.stringify({ error: "Origem não permitida" }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }
  return null;
}
