export function getRailsApiUrl(): string {
  return (
    process.env.PETHELP_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3000"
  );
}

export function getAppUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"
  );
}

export function getSessionCookieName(): string {
  return process.env.PETHELP_SESSION_COOKIE_NAME || "pethelp_session";
}

export function getAllowedOrigins(): string[] {
  const raw = process.env.PETHELP_ALLOWED_ORIGINS || "";
  return raw.split(",").map((o) => o.trim()).filter(Boolean);
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}