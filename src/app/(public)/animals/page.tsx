"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { Pet, PetsResponse } from "@/types/api";

const speciesFilters = [
  { label: "Todos", value: "todos" },
  { label: "Cachorros", value: "dog" },
  { label: "Gatos", value: "cat" },
] as const;

function AnimalCard({ pet }: { pet: Pet }) {
  const speciesLabel = {
    dog: "Cachorro",
    cat: "Gato",
    other: "Outro",
  }[pet.species] ?? pet.species;

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#e9ebe5] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#245c46]/10">
      <Link
        href={`/animals/${pet.id}`}
        className="relative block aspect-[4/3] overflow-hidden"
      >
        {pet.photo_url ? (
          <img
            src={
              /^https?:\/\//i.test(pet.photo_url)
                ? pet.photo_url
                : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}${pet.photo_url.startsWith("/") ? "" : "/"}${pet.photo_url}`
            }
            alt={`Foto de ${pet.name}`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-[#edf4eb] flex items-center justify-center">
            <span className="text-sm text-[#858d85]">Sem foto</span>
          </div>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#245c46]">
          {speciesLabel}
        </span>
      </Link>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#292f2b]">{pet.name}</h3>
            <p className="mt-1 text-sm text-[#858d85]">{pet.city}, {pet.state}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f0f5ee] text-[#245c46]">
            <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M19 21c-2 0-4.3-1.1-5.3-2.4C12.7 19.9 10.4 21 8 21c-4.5 0-7-3.2-7-7.5 0-1.8.7-3.5 2-4.8 1.4-1.4 3.4-1.2 4.8-.2 1.4-1 3.2-1.2 4.8.2 1.3 1.3 2 3 2 4.8 0 0 7 6 7 6s0-6 7-6c0 0 0-6 7 6 0 0 0-6 7 6 0 0 7-6 7-6 0 0 0 6 7 6 0 0 7-6 7-6 0 0 0 6 7 6c0 4.3-2.5 7.5-7 7.5-2.4 0-4.7-1.1-7-2.8z"/></svg>
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#69736a]">
          <span>{speciesLabel}</span>
          <span>{pet.size}</span>
        </div>

        <div className="mt-4 flex items-center gap-1.5 text-xs text-[#858d85]">
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0"/><circle cx={12} cy={10} r={3}/></svg>
          {pet.city}, {pet.state}
        </div>

        <Link
          href={`/animals/${pet.id}`}
          className="mt-5 flex w-full items-center justify-center rounded-full border border-[#245c46]/20 py-3 text-sm font-semibold text-[#245c46] transition hover:bg-[#245c46] hover:text-white"
        >
          Conhecer {pet.name}
        </Link>
      </div>
    </article>
  );
}

export default function AnimalsPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedSpecies, setSelectedSpecies] = useState("todos");

  const fetchPets = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (selectedSpecies !== "todos") params.set("species", selectedSpecies);

      const data = await apiClient.get<PetsResponse>(`/animals?${params}`);
      setPets(data.pets);
    } catch (err: unknown) {
      const apiErr = err as { status?: number; message?: string };
      setError(apiErr.message || "Não foi possível carregar os animais.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // FASE 36: data fetching client-side mantido nesta fase; a migração para
    // React Query/SWR fica para a fase de qualidade (evita cascading renders).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchPets();
  }, [selectedSpecies]);

  const filteredPets = pets.filter((pet) => {
    const matchesSpecies = selectedSpecies === "todos" || pet.species === selectedSpecies;
    if (!matchesSpecies) return false;
    if (!query) return true;
    const haystack = [pet.name, pet.species, pet.city, pet.state].join(" ").toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  return (
    <section className="min-h-screen py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#668b6f]">
            Animais disponíveis
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#292f2b] md:text-4xl">
            Encontre um novo amigo para chamar de seu.
          </h1>
          <p className="mt-4 text-sm leading-7 text-[#778078]">
            Conheça os animais que estão esperando por uma família e encontre
            aquele que combina com você.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchPets();
          }}
          className="mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl border border-[#e7e9e2] bg-white p-3 shadow-lg shadow-[#334b37]/5 sm:flex-row"
        >
          {selectedSpecies !== "todos" ? (
            <input type="hidden" name="species" value={selectedSpecies} />
          ) : null}
          <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
            <Search size={20} className="shrink-0 text-[#78917b]" />
            <input
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Busque por nome, espécie, raça ou localização"
              className="w-full min-w-0 bg-transparent py-3 text-sm text-[#292f2b] outline-none placeholder:text-[#a1a79f]"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            type="submit"
            className="rounded-xl bg-[#245c46] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#194532]"
            disabled={loading}
          >
            Buscar
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {speciesFilters.map((filter) => {
            const isActive = selectedSpecies === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => {
                  setSelectedSpecies(filter.value);
                  void fetchPets();
                }}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${isActive
                  ? "border-[#245c46] bg-[#245c46] text-white"
                  : "border-[#dce6dc] bg-white text-[#245c46] hover:bg-[#edf4eb]"}
              `}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[360px] animate-pulse rounded-2xl border border-[#e9ebe5] bg-white"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="mt-10 rounded-2xl border border-[#f5c6c6] bg-[#fdf3f3] p-8 text-center">
            <h2 className="text-lg font-bold text-[#8a1f1f]">{error}</h2>
            <button
              type="button"
              onClick={() => void fetchPets()}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#245c46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#194532]"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && filteredPets.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredPets.map((pet) => (
              <AnimalCard key={pet.id} pet={pet} />
            ))}
          </div>
        ) : (
          !loading && !error && filteredPets.length === 0 && (
            <div className="mt-10 rounded-2xl border border-[#e7eae3] bg-white p-8 text-center">
              <h2 className="text-lg font-bold text-[#293b2f]">
                Nenhum animal encontrado
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#778078]">
                {query
                  ? `Não encontramos resultados para "${query}".`
                  : "Não encontramos animais com os filtros selecionados."}{" "}
                Tente ajustar sua busca ou os filtros.
              </p>
              <Link
                href="/animals"
                className="mt-6 inline-flex items-center justify-center rounded-full bg-[#245c46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#194532]"
              >
                Limpar filtros
              </Link>
            </div>
          )
        )}
      </div>
    </section>
  );
}
