function trimSlash(value: string) {
  return value.replace(/\/$/, "");
}

function publicApiBase() {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  if (configured) return trimSlash(configured);
  return "/api";
}

export function getApiBaseUrl() {
  if (typeof window === "undefined") {
    const bound = process.env.API_URL;
    if (bound) return trimSlash(bound);
  }
  if (process.env.NEXT_PUBLIC_API_URL) return trimSlash(process.env.NEXT_PUBLIC_API_URL);
  if (typeof window !== "undefined") return publicApiBase();
  return "http://localhost:4000";
}

const API_URL = getApiBaseUrl();

type ApiOptions = {
  method?: string;
  token?: string | null;
  body?: unknown;
  form?: FormData;
  signal?: AbortSignal;
};

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers();
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.body !== undefined) headers.set("Content-Type", "application/json");

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: options.method ?? (options.body || options.form ? "POST" : "GET"),
    headers,
    body: options.form ? options.form : options.body !== undefined ? JSON.stringify(options.body) : undefined,
    credentials: "include",
    signal: options.signal,
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string | { message?: string };
    };
    const message =
      typeof payload.error === "string" ? payload.error : payload.error?.message ?? "Request failed";
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function fileUrl(path: string | null) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${getApiBaseUrl()}${path}`;
}

export { API_URL };
