"use client";

import { useState, useCallback, useEffect } from "react";
import { apiClient, type ApiError } from "@/lib/api/client";
import { getRailsApiUrl } from "@/lib/api/rails-url";

export type User = {
  id: number | string;
  name: string;
  email: string;
  phone?: string;
  reputation_score?: number;
  reviews_count?: number;
  created_at?: string;
};

type AuthState = {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
};

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
    isAuthenticated: false,
  });

  // Restaura a sessão consultando o BFF (cookie HttpOnly é enviado automaticamente)
  useEffect(() => {
    apiClient
      .get<{ user: User }>("/me")
      .then(({ user }) => {
        setState({
          user,
          loading: false,
          error: null,
          isAuthenticated: true,
        });
      })
      .catch(() => {
        setState((prev) => ({ ...prev, loading: false, isAuthenticated: false }));
      });
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const data = await apiClient.post<{ token: string; user: User }>(
          "/login",
          { email, password }
        );
        setState({
          user: data.user,
          loading: false,
          error: null,
          isAuthenticated: true,
        });
        return { success: true, user: data.user };
      } catch (err) {
        const apiErr = err as ApiError;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: apiErr.message || "Erro ao entrar",
        }));
        return { success: false, error: apiErr.message || "Erro ao entrar" };
      }
    },
    []
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      cpf: string;
      phone: string;
      password: string;
      password_confirmation: string;
    }) => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const data = await apiClient.post<{ token: string; user: User }>(
          "/register",
          payload
        );
        setState({
          user: data.user,
          loading: false,
          error: null,
          isAuthenticated: true,
        });
        return { success: true, user: data.user };
      } catch (err) {
        const apiErr = err as ApiError;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: apiErr.message || "Erro ao cadastrar",
        }));
        return { success: false, error: apiErr.message || "Erro ao cadastrar" };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/logout");
    } catch {
      // Ignora falha de logout no backend; limpa localmente de qualquer forma
    }
    setState({
      user: null,
      loading: false,
      error: null,
      isAuthenticated: false,
    });
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  // Função utilitária para requisições autenticadas à API Rails
  // (ex: pets, adoption_requests). O BFF encaminha o cookie HttpOnly.
  const authenticatedRequest = useCallback(
    async <T>(
      input: string,
      init: RequestInit = {}
    ): Promise<T> => {
      const response = await fetch(`${getRailsApiUrl()}${input}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...(init.headers as Record<string, string>),
        },
      });

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => ({}))) as {
          error?: string;
          errors?: string[];
          message?: string;
        };
        throw {
          status: response.status,
          message:
            errorBody.error || errorBody.message || "Erro na requisição",
          errors: errorBody.errors,
        } as ApiError;
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return response.json();
    },
    []
  );

  return {
    ...state,
    login,
    register,
    logout,
    clearError,
    authenticatedRequest,
  };
}
