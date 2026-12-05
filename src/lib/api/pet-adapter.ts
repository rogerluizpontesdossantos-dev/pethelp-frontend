import type { Pet } from "@/types/api";
import type { Animal } from "@/types/animal";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=85";

const RAILS_BASE =
  (typeof process !== "undefined" &&
    (process.env.NEXT_PUBLIC_API_URL || process.env.PETHELP_API_URL)) ||
  "http://localhost:3000";

function resolveImage(photoUrl?: string | null): string {
  if (!photoUrl) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(photoUrl)) return photoUrl;
  const base = RAILS_BASE.replace(/\/$/, "");
  const path = photoUrl.startsWith("/") ? photoUrl : `/${photoUrl}`;
  return `${base}${path}`;
}

const SPECIES_LABEL: Record<string, Animal["species"]> = {
  dog: "Cachorro",
  cat: "Gato",
  other: "Outro",
};

const SIZE_LABEL: Record<string, Animal["size"]> = {
  small: "Pequeno",
  medium: "Médio",
  large: "Grande",
};

/**
 * Converte um Pet (contrato da API Rails) em Animal (formato esperado
 * pelo AnimalCard e pela home), preservando os campos obrigatórios do
 * componente e preenchendo com valores sensíveis quando a API não os
 * disponibiliza.
 */
export function adaptPetToAnimal(pet: Pet): Animal {
  return {
    id: String(pet.id),
    name: pet.name,
    species: SPECIES_LABEL[pet.species] ?? pet.species,
    breed: pet.description ? "Sem raça informada" : "Sem raça informada",
    age: "Idade não informada",
    size: SIZE_LABEL[pet.size] ?? "Médio",
    gender: "Não informado",
    location: `${pet.city}, ${pet.state}`,
    image: resolveImage(pet.photo_url),
    description: pet.description || "Sem descrição disponível.",
    responsible: pet.owner?.name ?? "Responsável não informado",
  };
}

export function adaptPetsToAnimals(pets: Pet[]): Animal[] {
  return pets.map(adaptPetToAnimal);
}
