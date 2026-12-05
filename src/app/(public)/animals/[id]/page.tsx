
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiClient } from "@/lib/api/client";
import type { Pet } from "@/types/api";

function AnimalDetailsSkeleton() {
  return (
    <section className="min-h-screen py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="h-5 w-48 animate-pulse rounded bg-[#e9f1e8]" />
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div className="min-h-[350px] animate-pulse rounded-3xl bg-[#e9f1e8] md:min-h-[540px]" />
          <div className="space-y-5 py-3">
            <div className="h-7 w-24 animate-pulse rounded-full bg-[#e9f1e8]" />
            <div className="h-12 w-3/4 animate-pulse rounded bg-[#e9f1e8]" />
            <div className="h-5 w-1/2 animate-pulse rounded bg-[#e9f1e8]" />
            <div className="h-32 animate-pulse rounded-xl bg-[#e9f1e8]" />
            <div className="h-40 animate-pulse rounded-2xl bg-[#e9f1e8]" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AnimalDetailsPage({
  params,
}: { params: Promise<{ id: string }> }) {
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPet = async () => {
      const { id } = await params;
      setLoading(true);
      setError(null);
      try {
        const data = await apiClient.get<Pet>(`/animals/${id}`);
        setPet(data);
      } catch (err: unknown) {
        const apiErr = err as { status?: number; message?: string };
        if (apiErr.status === 404) {
          notFound();
        }
        setError(apiErr.message || "Não foi possível carregar o animal.");
      } finally {
        setLoading(false);
      }
    };
    void fetchPet();
  }, [params]);

  if (loading) {
    return <AnimalDetailsSkeleton />;
  }

  if (error) {
    return (
      <section className="min-h-screen py-12 md:py-16 text-center">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 className="text-lg font-bold text-[#8a1f1f]">{error}</h2>
          <button
            type="button"
            onClick={() => {
              window.location.reload();
            }}
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#245c46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#194532]"
          >
            Tentar novamente
          </button>
        </div>
      </section>
    );
  }

  if (!pet) {
    notFound();
  }

  const speciesLabel = {
    dog: "Cachorro",
    cat: "Gato",
    other: "Outro",
  }[pet.species] ?? pet.species;

  const photoUrl = pet.photo_url || "https://via.placeholder.com/500x400?text=Sem+foto";

  return (
    <section className="min-h-screen py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Link
          href="/animals"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#245c46]"
        >
          Voltar para os animais
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div className="relative min-h-[350px] overflow-hidden rounded-3xl bg-[#e9f1e8] md:min-h-[540px]">
            <img
              src={photoUrl}
              alt={`Foto de ${pet.name}`}
              width={500}
              height={400}
              className="object-cover"
            />
          </div>

          <div className="py-3">
            <span className="rounded-full bg-[#e9f1e8] px-4 py-2 text-xs font-semibold text-[#245c46]">
              {speciesLabel}
            </span>

            <h1 className="mt-6 text-4xl font-bold text-[#293b2f] md:text-5xl">
              Conheça {pet.name}
            </h1>

            <p className="mt-3 text-sm text-[#858d85]">{pet.size} • {pet.state}</p>

            <div className="mt-7 flex items-center gap-2 text-sm text-[#69736a]">
              {pet.city}, {pet.state}
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3">
              {[
                ["Porte", pet.size],
                ["Status", pet.status],
                ["Vacinação", pet.vaccination_status ?? "Não informado"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-[#e7eae3] bg-white p-4"
                >
                  <p className="text-xs text-[#858d85]">{label}</p>
                  <p className="mt-2 text-sm font-bold text-[#293b2f]">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-9">
              <h2 className="text-lg font-bold text-[#293b2f]">
                Sobre {pet.name}
              </h2>
              <p className="mt-3 text-sm leading-8 text-[#737d73]">
                {pet.description}
              </p>
            </div>

            <div className="mt-8 rounded-2xl bg-[#edf4eb] p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#245c46]">
                Sobre o responsável
              </div>
              <p className="mt-2 text-sm text-[#647568]">
                {pet.owner.name}
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-[#dce8dc] bg-[#edf4eb] p-5">
              <h2 className="text-sm font-bold text-[#245c46]">
                Antes de demonstrar interesse
              </h2>
              <p className="mt-2 text-sm leading-7 text-[#4f6759]">
                A adoção responsável considera rotina, tempo disponível, custos e
                adaptação do animal. No PetHelp, a adoção é só o começo — o
                acompanhamento após a adoção faz parte da proposta.
              </p>
            </div>

            <Link
              href={`/animals/${pet.id}/interesse`}
              className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[#245c46] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#194532]"
            >
              Tenho interesse em adotar
            </Link>

            <p className="mt-3 text-center text-xs text-[#929991]">
              Você precisará estar logado para enviar a solicitação.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
