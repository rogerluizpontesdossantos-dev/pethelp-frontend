
"use client";

import { useAuth } from "@/hooks/useAuth";
import AuthPage from "@/components/ui/AuthPage";

export default function RegisterPage() {
  const { register, loading, error, clearError } = useAuth();

  const handleSubmit = async (data: Record<string, string>) => {
    clearError();
    await register({
      name: data.name,
      email: data.email,
      cpf: data.cpf || "",
      phone: data.phone || "",
      password: data.password,
      password_confirmation: data.password_confirmation,
    });
  };

  return (
    <AuthPage
      mode="register"
      title="Faça parte dessa história."
      description="Crie sua conta e encontre novas formas de ajudar os animais."
      onSubmit={handleSubmit}
      loading={loading}
      error={error}
      buttonLabel="Criar conta"
    />
  );
}
