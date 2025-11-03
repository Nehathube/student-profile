import { Student } from "@/types/student";

export const baseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

type AuthResponse = {
  user: AuthUser;
};

const parseError = async (response: Response) => {
  try {
    const data = await response.json();
    return data?.message || "Request failed";
  } catch (_error) {
    return "Request failed";
  }
};

const buildHeaders = (init?: HeadersInit) => {
  const headers = new Headers(init);
  headers.set("Accept", "application/json");
  return headers;
};

const fetchWithAuth = async (path: string, init: RequestInit = {}) => {
  const headers = buildHeaders(init.headers);
  if (init.body instanceof Blob || init.body instanceof FormData) {
    headers.delete("Content-Type");
  }
  if (typeof window === "undefined") {
    try {
      const { cookies: serverCookies } = await import("next/headers");
      if (typeof serverCookies === "function") {
        try {
          const store = await serverCookies();
          const token = store.get("token");
          if (token?.value) {
            headers.set("cookie", `token=${token.value}`);
          }
        } catch (_error) {
          // Cookies not available in this context
        }
      }
    } catch (_error) {
      // Import failed
    }
  }
  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
};

export const toImageUrl = (path: string) => `${baseUrl}${path}`;

export type StudentsResponse = {
  data: Student[];
  total: number;
  page: number;
  pageSize: number;
};

export const getStudents = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: "recent" | "name";
}): Promise<StudentsResponse> => {
  const searchParams = new URLSearchParams();
  if (params?.page) {
    searchParams.set("page", String(params.page));
  }
  if (params?.pageSize) {
    searchParams.set("pageSize", String(params.pageSize));
  }
  if (params?.search) {
    searchParams.set("search", params.search);
  }
  if (params?.sort) {
    searchParams.set("sort", params.sort);
  }
  const query = searchParams.toString();
  const response = await fetchWithAuth(`/api/students${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  if (response.status === 401) {
    throw new Error("Unauthorized");
  }
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.json();
};

export const getStudent = async (id: string): Promise<Student | null> => {
  const response = await fetchWithAuth(`/api/students/${id}`, {
    cache: "no-store",
  });
  if (response.status === 404) {
    return null;
  }
  if (response.status === 401) {
    throw new Error("Unauthorized");
  }
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.json();
};

export const createStudent = async (data: FormData): Promise<Student> => {
  const response = await fetchWithAuth("/api/students", {
    method: "POST",
    body: data,
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.json();
};

export const updateStudent = async (id: string, data: FormData): Promise<Student> => {
  const response = await fetchWithAuth(`/api/students/${id}`, {
    method: "PUT",
    body: data,
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.json();
};

export const deleteStudent = async (id: string): Promise<void> => {
  const response = await fetchWithAuth(`/api/students/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
};

export const signup = async (payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> => {
  const response = await fetchWithAuth("/api/auth/signup", {
    method: "POST",
    headers: buildHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  const data: AuthResponse = await response.json();
  return data.user;
};

export const login = async (payload: {
  email: string;
  password: string;
}): Promise<AuthUser> => {
  const response = await fetchWithAuth("/api/auth/login", {
    method: "POST",
    headers: buildHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  const data: AuthResponse = await response.json();
  return data.user;
};

export const logout = async (): Promise<void> => {
  const response = await fetchWithAuth("/api/auth/logout", {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
};

export const getCurrentUser = async (): Promise<AuthUser | null> => {
  const response = await fetchWithAuth("/api/auth/me", {
    cache: "no-store",
  });
  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  const data: AuthResponse = await response.json();
  return data.user;
};
