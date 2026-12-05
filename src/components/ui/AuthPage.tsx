
import Link from "next/link";
import { Heart } from "lucide-react";

type AuthPageProps = {
  title: string;
  description: string;
  mode: "login" | "register" | "forgot";
  onSubmit?: (data: Record<string, string>) => Promise<void> | void;
  loading?: boolean;
  error?: string | null;
  buttonLabel?: string;
};

export default function AuthPage({
  title,
  description,
  mode,
  onSubmit,
  loading = false,
  error = null,
  buttonLabel,
}: AuthPageProps) {
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data: Record<string, string> = {};
    formData.forEach((value, key) => {
      data[key] = value as string;
    });
    if (onSubmit) {
      await onSubmit(data);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-76px)] items-center justify-center px-5 py-14">
      <div className="w-full max-w-md rounded-3xl border border-[#e7eae3] bg-white p-7 shadow-xl shadow-[#245c46]/5 md:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e9f1e8] text-[#245c46]">
          <Heart size={27} fill="currentColor" />
        </div>

        <div className="mt-7 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#293b2f]">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-7 text-[#778078]">
            {description}
          </p>
        </div>

        {error && (
          <div className="mb-5 p-4 rounded-xl border border-[#f5c6c6] bg-[#fdf3f3] text-sm text-[#8a1f1f]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {mode === "register" && (
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-[#465349]"
              >
                Nome completo
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Seu nome"
                autoComplete="name"
                required
                className="w-full rounded-xl border border-[#e2e7df] bg-[#fbfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#668b6f] disabled:opacity-50"
                disabled={loading}
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-[#465349]"
            >
              E-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="voce@email.com"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-[#e2e7df] bg-[#fbfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#668b6f] disabled:opacity-50"
              disabled={loading}
            />
          </div>

          {mode === "register" && (
            <div>
              <label
                htmlFor="cpf"
                className="mb-2 block text-sm font-semibold text-[#465349]"
              >
                CPF
              </label>
              <input
                id="cpf"
                name="cpf"
                type="text"
                placeholder="000.000.000-00"
                autoComplete="cpf"
                required
                maxLength={14}
                className="w-full rounded-xl border border-[#e2e7df] bg-[#fbfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#668b6f] disabled:opacity-50"
                disabled={loading}
              />
            </div>
          )}

          {mode === "register" && (
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold text-[#465349]"
              >
                Telefone
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="(11) 90000-0000"
                autoComplete="tel"
                required
                className="w-full rounded-xl border border-[#e2e7df] bg-[#fbfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#668b6f] disabled:opacity-50"
                disabled={loading}
              />
            </div>
          )}

          {mode !== "forgot" && (
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#465349]"
              >
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Digite sua senha"
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                required
                className="w-full rounded-xl border border-[#e2e7df] bg-[#fbfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#668b6f] disabled:opacity-50"
                disabled={loading}
              />
            </div>
          )}

          {mode === "login" && (
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#245c46] hover:underline"
              >
                Esqueceu sua senha?
              </Link>
            </div>
          )}

          {mode === "register" && (
            <div>
              <label
                htmlFor="password_confirmation"
                className="mb-2 block text-sm font-semibold text-[#465349]"
              >
                Confirme sua senha
              </label>
              <input
                id="password_confirmation"
                name="password_confirmation"
                type="password"
                placeholder="Confirme sua senha"
                autoComplete="new-password"
                required
                className="w-full rounded-xl border border-[#e2e7df] bg-[#fbfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#668b6f] disabled:opacity-50"
                disabled={loading}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-xl px-5 py-4 text-sm font-bold text-white transition ${
              loading
                ? "bg-[#9bb8a2] cursor-not-allowed opacity-70"
                : "bg-[#245c46] hover:bg-[#194532]"
            }`}
          >
            {buttonLabel ?? (mode === "forgot" ? "Enviar instruções" : "Continuar")}
          </button>
        </form>

        <div className="mt-7 border-t border-[#edf0e9] pt-6 text-center text-sm text-[#778078]">
          {mode === "login" ? (
            <>
              Ainda não tem uma conta?{" "}
              <Link
                href="/register"
                className="font-bold text-[#245c46] hover:underline"
              >
                Cadastre-se
              </Link>
            </>
          ) : (
            <>
              Já tem uma conta?{" "}
              <Link
                href="/login"
                className="font-bold text-[#245c46] hover:underline"
              >
                Entrar
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
