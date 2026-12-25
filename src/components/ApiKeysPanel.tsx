import { useState } from "react";
import { Link } from "react-router-dom";
import type { ApiKey, ApiKeyCreated } from "../lib/api";
import { sectionPath } from "../lib/sections";

type ApiKeysPanelProps = {
  apiKeys: ApiKey[];
  // The key created in this tab, if any: the only one whose secret we can show.
  createdKey: ApiKeyCreated | null;
  onRevoke: (id: string) => Promise<void>;
};

function ApiKeysPanel({ apiKeys, createdKey, onRevoke }: ApiKeysPanelProps) {
  const [copied, setCopied] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copy = async () => {
    if (!createdKey) return;
    try {
      await navigator.clipboard.writeText(createdKey.key);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't copy the key. Select it and copy it yourself.");
    }
  };

  const revoke = async (id: string) => {
    setError(null);
    setRevoking(true);
    try {
      await onRevoke(id);
      setConfirmingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke API key");
    } finally {
      setRevoking(false);
    }
  };

  return (
    <div className="w-full rounded-lg border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      {error && (
        <div className="m-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</div>
      )}

      {createdKey && (
        <div className="border-b border-gray-100 p-4 dark:border-gray-800">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Your new key: {createdKey.name}</p>
          <div className="mt-2 flex items-center gap-2 rounded-md bg-gray-900 px-3 py-2 dark:bg-black">
            <code className="flex-1 overflow-x-auto whitespace-nowrap text-xs text-gray-100 dark:text-gray-300">
              {createdKey.key}
            </code>
            <button
              onClick={copy}
              className="shrink-0 rounded bg-gray-700 px-2 py-1 text-xs font-medium text-white hover:bg-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
            This is the only time this secret is shown — copy it now. DevFlow doesn't store the
            raw key, only a hash of it.
          </p>
          <Link
            to={sectionPath("events")}
            className="mt-3 inline-block text-sm font-medium text-gray-900 underline dark:text-gray-100"
          >
            Send a test event with this key
          </Link>
        </div>
      )}

      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {apiKeys.map((apiKey) => (
          <li key={apiKey.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="break-words text-sm font-medium text-gray-900 dark:text-gray-100">{apiKey.name}</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Created {new Date(apiKey.created_at).toLocaleDateString()} &middot;{" "}
                {apiKey.last_used_at
                  ? `last used ${new Date(apiKey.last_used_at).toLocaleString()}`
                  : "never used"}
              </p>
            </div>
            {confirmingId === apiKey.id ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600 dark:text-gray-400">Apps using it will stop working.</span>
                <button
                  onClick={() => revoke(apiKey.id)}
                  disabled={revoking}
                  className="rounded-md bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {revoking ? "Revoking..." : "Revoke key"}
                </button>
                <button
                  onClick={() => setConfirmingId(null)}
                  disabled={revoking}
                  className="rounded-md border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmingId(apiKey.id)}
                aria-label={`Revoke ${apiKey.name}`}
                className="rounded-md border border-gray-300 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-gray-700 dark:text-red-400 dark:hover:bg-red-950"
              >
                Revoke
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ApiKeysPanel;
