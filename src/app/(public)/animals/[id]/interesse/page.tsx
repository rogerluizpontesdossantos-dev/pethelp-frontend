"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { apiClient } from "@/lib/api/client";
import type { Pet } from "@/types/api";
import type { AdoptionRequest } from "@/types/api";

export default function AdoptionInterestPage({
  params,
}: { params: Promise<{ id: string }> }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;
    const fetchPet = async () => {
      const { id } = await params;
      if (!mounted) return;
      apiClient
        .get<Pet>(`/animals/${id}`)
        .then(setPet)
        .catch(() => setError("Não foi possível carregar o animal."));
    };
    void fetchPet();
    return () => {
      mounted = false;
    };
  }, [params]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isAuthenticated) {
      setError("Você precisa estar logado para solicitar a adoção.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { id } = await params;
      await apiClient.post<AdoptionRequest>("/adoption_requests", {
        pet_id: id,
        message,
      });
      setSuccess(true);
    } catch (err: unknown) {
      const apiErr = err as { status?: number; message?: string };
      if (apiErr.status === 401 || apiErr.status === 403) {
        setError("Você não tem permissão para solicitar esta adoção.");
      } else {
        setError(apiErr.message || "Não foi possível enviar a solicitação.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  if (!isAuthenticated) {
    return (
      <section className="min-h-screen py-12 md:py-16">
        <div className="mx-auto max-w-md px-5 lg:px-8">
          <h1 className="text-3xl font-bold text-[#293b2f]">Faça login para continuar</h1>
          <p className="mt-4 text-sm leading-7 text-[#778078]">
            Você precisa entrar na sua conta para enviar uma solicitação de adoção.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#245c46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#194532]"
          >
            Entrar
          </Link>
        </div>
      </section>
    );
  }

  if (!pet) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  if (success) {
    return (
      <section className="min-h-screen py-12 md:py-16 text-center">
        <div className="mx-auto max-w-md px-5 lg:px-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#245c46]/10 text-[#245c46] mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h1 className="text-3xl font-bold text-[#293b2f]">Solicitação enviada!</h1>
          <p className="mt-4 text-sm leading-7 text-[#778078]">
            Sua solicitação de adoção para {pet.name} foi recebida pelo responsável.
          </p>
          <Link
            href="/my-requests"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#245c46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#194532]"
          >
            Ver minhas solicitações
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen py-12 md:py-16">
      <div className="mx-auto max-w-md px-5 lg:px-8">
        <Link
          href={`/animals/${pet.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#245c46]"
        >
          Voltar para {pet.name}
        </Link>

        <h1 className="mt-8 text-3xl font-bold text-[#293b2f]">
          Solicitar adoção de {pet.name}
        </h1>

        {error && (
          <div className="mt-5 p-4 rounded-xl border border-[#f5c6c6] bg-[#fdf3f3] text-sm text-[#8a1f1f]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="message"
              className="mb-2 block text-sm font-semibold text-[#465349]"
            >
              Mensagem para o responsável
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              defaultValue={message}
              placeholder="Conte um pouco sobre você e por que deseja adotar este animal..."
              className="w-full rounded-xl border border-[#e2e7df] bg-[#fbfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#668b6f]"
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-xl px-5 py-4 text-sm font-bold text-white transition ${
              loading
                ? "bg-[#9bb8a2] cursor-not-allowed opacity-70"
                : "bg-[#245c46] hover:bg-[#194532]"
            }`}
          >
            {loading ? "Enviando..." : "Enviar solicitação"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#929991]">
          O responsável poderá aceitar, rejeitar ou cancelar sua solicitação.
        </p>
      </div>
    </section>
  );
}