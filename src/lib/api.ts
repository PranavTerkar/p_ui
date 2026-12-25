const API_BASE = "/api";
const V1_BASE = "/v1";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
};

export type AuthResponse = {
  token: string;
  user: AuthUser;
};

export type Organization = {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
};

export type ApiKeyCreated = {
  id: string;
  organization_id: string;
  name: string;
  created_at: string;
  // Only ever present on the create response — never returned again.
  key: string;
};

export type ApiKey = {
  id: string;
  organization_id: string;
  name: string;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
};

export type IngestedEvent = {
  id: string;
  type: string;
  status: "accepted";
  createdAt: string;
};

// Fires when a request comes back 401 because the JWT session itself expired
// or was invalidated — not for API-key auth failures on /v1/events, which
// are a separate concern (see the message check below). Registered once by
// App.tsx so it can clear the session and redirect to /login.
let onSessionExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

async function request<T>(base: string, path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && data.message === "Invalid or expired token") {
      onSessionExpired?.();
    }

    const err = new Error(data.message || `Request failed with status ${res.status}`);
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }

  return data as T;
}

export const login = (email: string, password: string) =>
  request<AuthResponse>(API_BASE, "/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const register = (name: string, email: string, password: string) =>
  request<AuthUser>(API_BASE, "/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });

// --- Dashboard-side management (JWT-authenticated) ---

export const createOrganization = (token: string, name: string) =>
  request<Organization>(V1_BASE, "/organizations", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name }),
  });

export const listOrganizations = (token: string) =>
  request<Organization[]>(V1_BASE, "/organizations", {
    headers: { Authorization: `Bearer ${token}` },
  });

export const createApiKey = (token: string, organizationId: string, name: string) =>
  request<ApiKeyCreated>(V1_BASE, "/api-keys", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ organizationId, name }),
  });

export const listApiKeys = (token: string, organizationId: string) =>
  request<ApiKey[]>(V1_BASE, `/api-keys?organizationId=${encodeURIComponent(organizationId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const revokeApiKey = (token: string, id: string) =>
  request<unknown>(V1_BASE, `/api-keys/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

export type EventRecord = {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  source: string | null;
  metadata: Record<string, unknown> | null;
  idempotencyKey: string | null;
  status: "published" | "pending";
  createdAt: string;
  publishedAt: string | null;
};

export const listEvents = (token: string, organizationId: string) =>
  request<EventRecord[]>(V1_BASE, `/events?organizationId=${encodeURIComponent(organizationId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

export type Endpoint = {
  id: string;
  organizationId: string;
  name: string;
  url: string;
  status: "ACTIVE" | "DISABLED";
  eventTypes: string[];
  createdAt: string;
  updatedAt: string;
};

export type EndpointInput = Pick<Endpoint, "name" | "url" | "eventTypes">;

export const listEndpoints = (token: string, organizationId: string) =>
  request<Endpoint[]>(V1_BASE, `/endpoints?organizationId=${encodeURIComponent(organizationId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

// The secret is only ever present here and on a rotation.
export const createEndpoint = (token: string, input: EndpointInput & { organizationId: string }) =>
  request<Endpoint & { secret: string }>(V1_BASE, "/endpoints", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });

export const updateEndpoint = (
  token: string,
  id: string,
  changes: Partial<EndpointInput & Pick<Endpoint, "status">>
) =>
  request<Endpoint>(V1_BASE, `/endpoints/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(changes),
  });

export const deleteEndpoint = (token: string, id: string) =>
  request<unknown>(V1_BASE, `/endpoints/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

export const rotateEndpointSecret = (token: string, id: string) =>
  request<{ secret: string; previousSecretExpiresAt: string | null }>(
    V1_BASE,
    `/endpoints/${encodeURIComponent(id)}/rotate-secret`,
    { method: "POST", headers: { Authorization: `Bearer ${token}` } }
  );

export type DeliveryAttempt = {
  number: number;
  status: "PROCESSING" | "SUCCESS" | "FAILED" | "UNKNOWN";
  httpStatus: number | null;
  error: string | null;
  durationMs: number | null;
  startedAt: string;
  completedAt: string | null;
};

export type Delivery = {
  id: string;
  eventId: string;
  eventType: string;
  endpointId: string;
  endpointName: string;
  endpointUrl: string;
  status: "PENDING" | "PROCESSING" | "RETRYING" | "SUCCESS" | "FAILED" | "DLQ" | "CANCELLED";
  isReplay: boolean;
  attemptCount: number;
  nextAttemptAt: string | null;
  createdAt: string;
  completedAt: string | null;
  attempts: DeliveryAttempt[];
};

export const listDeliveries = (
  token: string,
  filter: { organizationId: string; eventId?: string; endpointId?: string }
) => {
  const query = new URLSearchParams({ organizationId: filter.organizationId });
  if (filter.eventId) query.set("eventId", filter.eventId);
  if (filter.endpointId) query.set("endpointId", filter.endpointId);
  return request<Delivery[]>(V1_BASE, `/deliveries?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const replayEvent = (token: string, eventId: string, endpointId: string) =>
  request<{ deliveryIds: string[] }>(V1_BASE, `/events/${encodeURIComponent(eventId)}/replay`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ endpointId }),
  });

export const sendTestEvent = (token: string, endpointId: string) =>
  request<{ deliveryId: string }>(V1_BASE, `/endpoints/${encodeURIComponent(endpointId)}/test`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

// --- Event ingestion (API-key-authenticated) ---

export type SendEventInput = {
  apiKey: string;
  type: string;
  payload: Record<string, unknown>;
  idempotencyKey?: string;
};

export const sendEvent = ({ apiKey, type, payload, idempotencyKey }: SendEventInput) =>
  request<IngestedEvent>(V1_BASE, "/events", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify({ type, payload }),
  });
