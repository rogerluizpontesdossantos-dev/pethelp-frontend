const BFF_URL = "/api/auth";

export type ApiError = {
  status: number;
  message: string;
  errors?: string[];
};

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T = unknown>(
    input: string,
    init: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string>),
    };

    const response = await fetch(`${this.baseURL}${input}`, {
      ...init,
      headers,
    });

    if (!response.ok) {
      const errorBody = (await response.json().catch(() => ({}))) as {
        error?: string;
        errors?: string[];
        message?: string;
      };

      throw {
        status: response.status,
        message: errorBody.error || errorBody.message || "Erro na requisição",
        errors: errorBody.errors,
      } as ApiError;
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  get<T = unknown>(input: string, init?: RequestInit) {
    return this.request<T>(input, { ...init, method: "GET" });
  }

  post<T = unknown>(input: string, body?: unknown, init?: RequestInit) {
    return this.request<T>(input, {
      ...init,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T = unknown>(input: string, body?: unknown, init?: RequestInit) {
    return this.request<T>(input, {
      ...init,
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T = unknown>(input: string, init?: RequestInit) {
    return this.request<T>(input, { ...init, method: "DELETE" });
  }
}

export const apiClient = new ApiClient(BFF_URL);
