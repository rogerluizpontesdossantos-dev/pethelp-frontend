"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { apiClient } from "@/lib/api/client";
import type { AdoptionRequest } from "@/types/api";

export default function MyRequestsPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [requests, setRequests] = useState<AdoptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const fetchRequests = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiClient.get<AdoptionRequest[]>(
          "/adoption_requests"
        );
        setRequests(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        const apiErr = err as { status?: number; message?: string };
        if (apiErr.status === 401 || apiErr.status === 403) {
          setError("Você não tem permissão para ver suas solicitações.");
        } else {
          setError(apiErr.message || "Não foi possível carregar suas solicitações.");
        }
      } finally {
        setLoading(false);
      }
    };

    void fetchRequests();
  }, [isAuthenticated]);
  if (authLoading) {
    return (
      <section className="min-h-screen flex items-center justify-center">
        Carregando...
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="min-h-screen py-12 md:py-16">
        <div className="mx-auto max-w-md px-5 lg:px-8">
          <h1 className="text-3xl font-bold text-[#293b2f]">
            Faça login para continuar
          </h1>
          <p className="mt-4 text-sm leading-7 text-[#778078]">
            Você precisa entrar na sua conta para visualizar suas solicitações.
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

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center">
        Carregando suas solicitações...
      </section>
    );
  }

  if (error) {
    return (
      <section className="min-h-screen py-12 md:py-16 text-center">
        <div className="mx-auto max-w-md px-5 lg:px-8">
          <h2 className="text-lg font-bold text-[#8a1f1f]">{error}</h2>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#245c46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#194532]"
          >
            Tentar novamente
          </button>
        </div>
      </section>
    );
  }

  const statusLabels: Record<string, string> = {
    pending: "Pendente",
    accepted: "Aceita",
    rejected: "Rejeitada",
    cancelled: "Cancelada",
    completed: "Concluída",
  };

  return (
    <section className="min-h-screen py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-5 lg:px-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#245c46]"
        >
          ← Voltar ao painel
        </Link>

        <h1 className="mt-10 text-3xl font-bold text-[#293b2f]">
          Minhas Solicitações
        </h1>

        {requests.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#e7eae3] bg-white p-8 text-center">
            <p className="text-sm leading-7 text-[#778078]">
              Você ainda não tem solicitações de adoção.
            </p>
            <Link
              href="/animals"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#245c46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#194532]"
            >
              Encontrar um pet
            </Link>
          </div>
        ) : (
          <div className="mt-10 space-y-4">
            {requests.map((request) => (
              <article
                key={request.id}
                className="rounded-2xl border border-[#e7eae3] bg-white p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#293b2f]">
                      Solicitação para {request.pet?.name || "Pet"}
                    </h2>
                    <p className="mt-2 text-sm text-[#778078]">
                      {request.message ||
                        "Sem mensagem adicional enviada ao responsável."}
                    </p>
                  </div>
                  <span className={`mt-1 px-3 py-1 rounded-full text-xs font-semibold ${
                    request.status === "pending"
                      ? "border border-[#dce6dc] bg-white text-[#245c46]"
                      : request.status === "accepted"
                        ? "border border-[#245c46] bg-[#245c46]/10 text-[#245c46]"
                        : request.status === "rejected"
                          ? "border border-[#f5c6c6] bg-[#fdf3f3] text-[#8a1f1f]"
                          : request.status === "cancelled"
                            ? "border border-[#d9e1d7] bg-[#fbfcfa] text-[#69736a]"
                            : "border border-[#668b6f] bg-[#edf4eb] text-[#668b6f]"
                  }`}>
                    {statusLabels[request.status] || request.status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#69736a]">
                  <span>Criado em: {new Date(request.created_at).toLocaleDateString("pt-BR")}</span>
                  {request.adoption_term_id && (
                    <span>Termo de adoção assinado</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}