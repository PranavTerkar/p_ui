import { useState } from "react";
import type { Endpoint, EndpointInput } from "../lib/api";
import DeliveryList from "./DeliveryList";
import EndpointForm from "./EndpointForm";

type EndpointCardProps = {
  endpoint: Endpoint;
  token: string;
  onSendTest: () => Promise<void>;
  onUpdate: (changes: Partial<EndpointInput> & { status?: Endpoint["status"] }) => Promise<void>;
  onRotate: () => Promise<void>;
  onDelete: () => Promise<void>;
};

const buttonClass =
  "rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800";

const confirmations = {
  rotate: {
    text: "Create a new signing secret? The current one keeps working for 24 hours.",
    button: "Rotate secret",
  },
  delete: {
    text: "Delete this endpoint? It will stop receiving events, and this can't be undone.",
    button: "Delete endpoint",
  },
};

function EndpointCard({ endpoint, token, onSendTest, onUpdate, onRotate, onDelete }: EndpointCardProps) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState<keyof typeof confirmations | null>(null);
  const [showDeliveries, setShowDeliveries] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const active = endpoint.status === "ACTIVE";

  const run = async (action: () => Promise<void>) => {
    setError(null);
    setBusy(true);
    try {
      await action();
      setConfirming(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  if (editing) {
    return (
      <EndpointForm
        endpoint={endpoint}
        onSubmit={async (input) => {
          await onUpdate(input);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <article
      aria-label={endpoint.name}
      className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="break-words text-sm font-semibold text-gray-900 dark:text-gray-100">{endpoint.name}</h3>
          <p className="mt-1 break-all font-mono text-xs text-gray-600 dark:text-gray-400">{endpoint.url}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
            active
              ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
              : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
          }`}
        >
          {active ? "Active" : "Disabled"}
        </span>
      </div>

      <ul aria-label="Event types" className="mt-3 flex flex-wrap gap-2">
        {endpoint.eventTypes.map((type) => (
          <li
            key={type}
            className="break-all rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            {type}
          </li>
        ))}
      </ul>

      {error && (
        <div role="alert" className="mt-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {confirming ? (
        <div className="mt-4 rounded-md bg-gray-50 p-3 dark:bg-gray-800/60">
          <p className="text-sm text-gray-700 dark:text-gray-300">{confirmations[confirming].text}</p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => run(confirming === "delete" ? onDelete : onRotate)}
              disabled={busy}
              className={`rounded-md px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${
                confirming === "delete"
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
              }`}
            >
              {busy ? "Working..." : confirmations[confirming].button}
            </button>
            <button onClick={() => setConfirming(null)} disabled={busy} className={buttonClass}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() =>
              run(async () => {
                await onSendTest();
                setShowDeliveries(true);
              })
            }
            disabled={busy || !active}
            className={buttonClass}
          >
            Send test
          </button>
          <button
            onClick={() => setShowDeliveries((shown) => !shown)}
            aria-expanded={showDeliveries}
            className={buttonClass}
          >
            {showDeliveries ? "Hide deliveries" : "Show deliveries"}
          </button>
          <button onClick={() => setEditing(true)} disabled={busy} className={buttonClass}>
            Edit
          </button>
          <button
            onClick={() => run(() => onUpdate({ status: active ? "DISABLED" : "ACTIVE" }))}
            disabled={busy}
            className={buttonClass}
          >
            {active ? "Disable" : "Enable"}
          </button>
          <button onClick={() => setConfirming("rotate")} disabled={busy} className={buttonClass}>
            Rotate secret
          </button>
          <button
            onClick={() => setConfirming("delete")}
            disabled={busy}
            className={`${buttonClass} text-red-700 dark:text-red-400`}
          >
            Delete
          </button>
        </div>
      )}

      {showDeliveries && (
        <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
          <DeliveryList token={token} organizationId={endpoint.organizationId} endpointId={endpoint.id} />
        </div>
      )}
    </article>
  );
}

export default EndpointCard;
