export type PetSpecies = "dog" | "cat" | "other";
export type PetSize = "small" | "medium" | "large";

export type Pet = {
  id: number | string;
  name: string;
  species: PetSpecies;
  size: PetSize;
  description: string;
  city: string;
  state: string;
  status: string;
  vaccination_status?: string;
  photo_url?: string | null;
  owner: { id: number | string; name: string };
  created_at: string;
};

export type PetsResponse = {
  pets: Pet[];
  meta: {
    current_page: number;
    total_pages: number;
    total_count: number;
  };
};

export type AdoptionRequest = {
  id: number | string;
  status: string;
  message?: string;
  pet: { id: number | string; name: string };
  adopter: { id: number | string; name: string };
  adoption_term_id?: number | string | null;
  created_at: string;
};

export type CreateAdoptionRequestPayload = {
  pet_id: number | string;
  message?: string;
};
