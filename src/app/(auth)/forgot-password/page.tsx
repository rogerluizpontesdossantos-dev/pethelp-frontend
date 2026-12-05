"use client";

import AuthPage from "@/components/ui/AuthPage";

export default function ForgotPasswordPage() {
  return (
    <AuthPage
      mode="forgot"
      title="Vamos recuperar seu acesso."
      description="Informe seu e-mail para receber as instruções de recuperação."
    />
  );
}
