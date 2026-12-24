// src/services/apiClient.ts
// Todos los pedidos a la API pasan por acá.

const TIMEOUT = 10_000;
const RETRY_DELAY = 800;

/** La API no respondió, o respondió con un error. */
export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const cache = new Map<string, { data: unknown; expiresAt: number }>();
const pending = new Map<string, Promise<unknown>>();

const request = async (url: string): Promise<unknown> => {
  let res: Response;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
  } catch {
    throw new ApiError("The API did not respond");
  }

  if (!res.ok) throw new ApiError(`The API responded with ${res.status}`, res.status);

  try {
    return await res.json();
  } catch {
    throw new ApiError("The API sent an invalid response");
  }
};

// Solo se reintenta lo que puede ser pasajero: un corte de red o una falla del servidor.
// Un error 4xx daría siempre lo mismo.
const requestWithRetry = async (url: string): Promise<unknown> => {
  try {
    return await request(url);
  } catch (error) {
    const isTemporary =
      error instanceof ApiError && (error.status === undefined || error.status >= 500);
    if (!isTemporary) throw error;

    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
    return request(url);
  }
};

/**
 * Pide un JSON. Si la misma URL se pidió hace menos de `ttl` milisegundos, devuelve
 * la respuesta guardada. Si ya hay un pedido igual en curso, se suma a ese.
 */
export const getJson = async <T>(url: string, ttl = 0): Promise<T> => {
  const cached = cache.get(url);
  if (cached && cached.expiresAt > Date.now()) return cached.data as T;

  let current = pending.get(url);
  if (!current) {
    current = requestWithRetry(url)
      .then((data) => {
        if (ttl > 0) cache.set(url, { data, expiresAt: Date.now() + ttl });
        return data;
      })
      .finally(() => pending.delete(url));
    pending.set(url, current);
  }

  return current as Promise<T>;
};
