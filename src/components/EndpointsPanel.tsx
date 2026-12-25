import { useEffect, useState } from "react";
import * as api from "../lib/api";
import type { Endpoint, EndpointInput } from "../lib/api";
import EndpointCard from "./EndpointCard";
import EndpointForm from "./EndpointForm";
import SecretReveal from "./SecretReveal";

type EndpointsPanelProps = {
  token: string;
  organizationId: string;
};

type RevealedSecret = { endpointId: string; title: string; secret: string; note: string };

function EndpointsPanel({ token, organizationId }: EndpointsPanelProps) {
  const [endpoints, setEndpoints] = useState<Endpoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [creating, setCreating] = useState(false);
  const [revealed, setRevealed] = useState<RevealedSecret | null>(null);

  useEffect(() => {
    let ignore = false;
    api.listEndpoints(token, organizationId).then(
      (list) => {
        if (!ignore) setEndpoints(list);
      },
      (err) => {
        if (!ignore) setError(err instanceof Error ? err.message : "Unknown error");
      }
    );
    return () => {
      ignore = true;
    };
  }, [token, organizationId, attempt]);

  const handleCreate = async (input: EndpointInput) => {
    const { secret, ...endpoint } = await api.createEndpoint(token, { organizationId, ...input });
    setEndpoints((current) => [endpoint, ...(current ?? [])]);
    setCreating(false);
    setRevealed({
      endpointId: endpoint.id,
      title: `Signing secret for ${endpoint.name}`,
      secret,
      note: "This is the only time it's shown. You'll use it to check that webhooks really come from DevFlow.",
    });
  };

  const handleUpdate = async (id: string, changes: Parameters<typeof api.updateEndpoint>[2]) => {
    const updated = await api.updateEndpoint(token, id, changes);
    setEndpoints((current) => (current ?? []).map((e) => (e.id === id ? updated : e)));
  };

  const handleRotate = async (endpoint: Endpoint) => {
    const { secret, previousSecretExpiresAt } = await api.rotateEndpointSecret(token, endpoint.id);
    const until = previousSecretExpiresAt
      ? ` The old secret works until ${new Date(previousSecretExpiresAt).toLocaleString()}.`
      : "";
    setRevealed({
      endpointId: endpoint.id,
      title: `New signing secret for ${endpoint.name}`,
      secret,
      note: `This is the only time it's shown.${until}`,
    });
  };

  const handleSendTest = async (id: string) => {
    await api.sendTestEvent(token, id);
  };

  const handleDelete = async (id: string) => {
    await api.deleteEndpoint(token, id);
    setEndpoints((current) => (current ?? []).filter((e) => e.id !== id));
    setRevealed((current) => (current?.endpointId === id ? null : current));
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Endpoints</h2>
        {endpoints && !creating && (
          <button
            onClick={() => setCreating(true)}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-gray-900"
          >
            Add endpoint
          </button>
        )}
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Endpoints are the URLs DevFlow sends your events to. Failed deliveries are retried for about 35
        minutes, and an endpoint that keeps failing is disabled.
      </p>

      {revealed && (
        <SecretReveal
          key={revealed.secret}
          title={revealed.title}
          secret={revealed.secret}
          note={revealed.note}
          onDismiss={() => setRevealed(null)}
        />
      )}

      {creating && <EndpointForm onSubmit={handleCreate} onCancel={() => setCreating(false)} />}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          <span>Couldn't load your endpoints: {error}</span>
          <button
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
            className="shrink-0 font-medium underline"
          >
            Try again
          </button>
        </div>
      )}
      {!endpoints && !error && (
        <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">Loading endpoints...</p>
      )}
      {endpoints?.length === 0 && !creating && (
        <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          No endpoints yet. Add one to choose where your events should go.
        </p>
      )}
      {endpoints?.map((endpoint) => (
        <EndpointCard
          key={endpoint.id}
          endpoint={endpoint}
          token={token}
          onSendTest={() => handleSendTest(endpoint.id)}
          onUpdate={(changes) => handleUpdate(endpoint.id, changes)}
          onRotate={() => handleRotate(endpoint)}
          onDelete={() => handleDelete(endpoint.id)}
        />
      ))}
    </section>
  );
}

export default EndpointsPanel;
