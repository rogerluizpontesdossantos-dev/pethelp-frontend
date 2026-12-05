import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conheça o animal",
};

export default function AnimalDetailsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
