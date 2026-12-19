import { GenerateRequestSchema, GenerateResponseSchema } from "./schema";
import type { GenerateRequest, GenerateResponse } from "./schema";

const API_BASE = import.meta.env.VITE_API_BASE || "";

// Single overall request deadline coordinated with the backend
// (4 attempts × 18s ≈ 72s worst case; real-world totals are usually < 60s).
export const REQUEST_DEADLINE_MS = 60000;

export class ApiError extends Error {
  status: number;
  details?: unknown;
  retryAfter?: number;
  constructor(message: string, status: number, details?: unknown, retryAfter?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

async function handleResponse(res: Response): Promise<any> {
  const contentType = res.headers.get("content-type") || "";
  let body: any;
  if (contentType.includes("application/json")) {
    try {
      body = await res.json();
    } catch {
      body = { error: await res.text() };
    }
  } else {
    body = { error: await res.text() };
  }

  if (!res.ok) {
    throw new ApiError(
      body?.error || `Request failed with status ${res.status}`,
      res.status,
      body?.details,
      body?.retryAfter,
    );
  }
  return body;
}

export async function generateKit(req: GenerateRequest): Promise<GenerateResponse> {
  const validated = GenerateRequestSchema.safeParse(req);
  if (!validated.success) {
    throw new ApiError("Validation failed.", 400, validated.error.flatten().fieldErrors);
  }

  const res = await fetch(`${API_BASE}/api/generate`, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(validated.data),
    signal: AbortSignal.timeout(REQUEST_DEADLINE_MS),
  });

  const body = await handleResponse(res);
  const data = body?.data ?? body;

  const parsed = GenerateResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new ApiError("The server returned an invalid response.", 502, parsed.error.flatten().formErrors);
  }
  return parsed.data;
}

export async function healthCheck(): Promise<{ ok: boolean }> {
  const res = await fetch(`${API_BASE}/api/health`, { signal: AbortSignal.timeout(5000) });
  return res.json();
}
