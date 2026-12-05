import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Animais disponíveis | PetHelp",
};

export default function AnimalsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
