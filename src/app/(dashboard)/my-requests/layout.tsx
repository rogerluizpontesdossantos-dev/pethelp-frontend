import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Minhas solicitações",
  description:
    "Acompanhe as solicitações de adoção que você enviou e consulte as atualizações de cada processo.",
};

export default function MyRequestsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
