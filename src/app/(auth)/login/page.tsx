
"use client";

import { useAuth } from "@/hooks/useAuth";
import AuthPage from "@/components/ui/AuthPage";

export default function LoginPage() {
  const { login, loading, error, clearError } = useAuth();

  const handleSubmit = async (data: Record<string, string>) => {
    clearError();
    await login(data.email, data.password);
  };

  return (
    <AuthPage
      mode="login"
      title="Que bom ter você de volta!"
      description="Entre na sua conta para continuar sua jornada com o PetHelp."
      onSubmit={handleSubmit}
      loading={loading}
      error={error}
      buttonLabel="Entrar"
    />
  );
}
