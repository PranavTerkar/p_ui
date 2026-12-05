import { useState } from "react";

type ApiKeyMeta = {
  id: string;
  name: string;
  created_at: string;
};

type ApiKeyPanelProps = {
  apiKeyMeta: ApiKeyMeta;
  rawApiKey: string | null;
  onCreateNew: () => void;
};

function ApiKeyPanel({ apiKeyMeta, rawApiKey, onCreateNew }: ApiKeyPanelProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!rawApiKey) return;
    await navigator.clipboard.writeText(rawApiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-2xl rounded-lg border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">API key</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {apiKeyMeta.name} &middot; created{" "}
            {new Date(apiKeyMeta.created_at).toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={onCreateNew}
          className="shrink-0 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Create new key
        </button>
      </div>

      {rawApiKey ? (
        <div className="mt-4">
          <div className="flex items-center gap-2 rounded-md bg-gray-900 px-3 py-2 dark:bg-black">
            <code className="flex-1 overflow-x-auto whitespace-nowrap text-xs text-gray-100 dark:text-gray-300">
              {rawApiKey}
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
        </div>
      ) : (
        <div className="mt-4 rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
          <code>dfk_••••••••••••••••••••••••••••••••</code> — the secret was only shown once, right
          after creation, and can't be displayed again. Create a new key if you need it.
        </div>
      )}
    </div>
  );
}

export default ApiKeyPanel;
