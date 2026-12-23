import CreateApiKeyForm from "./CreateApiKeyForm";
import ApiKeysPanel from "./ApiKeysPanel";
import type { ApiKey, ApiKeyCreated, Organization } from "../lib/api";

type SettingsModalProps = {
  organization: Organization;
  // null until the list has loaded.
  apiKeys: ApiKey[] | null;
  apiKeysError: string | null;
  createdKey: ApiKeyCreated | null;
  onCreateKey: (name: string) => Promise<void>;
  onRevokeKey: (id: string) => Promise<void>;
  onRetryKeys: () => void;
  onClose: () => void;
};

function SettingsModal({
  organization,
  apiKeys,
  apiKeysError,
  createdKey,
  onCreateKey,
  onRevokeKey,
  onRetryKeys,
  onClose,
}: SettingsModalProps) {
  return (
    <div className="fixed inset-0 z-20 flex items-start justify-center overflow-y-auto bg-black/30 px-4 py-10">
      <div className="w-full max-w-2xl rounded-lg bg-gray-50 shadow-xl dark:bg-gray-950">
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 rounded-t-lg dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Settings</h2>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path
                d="M5 5l10 10M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-8 p-6">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">Organization</h3>
            <div className="mt-2 rounded-lg border border-gray-100 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{organization.name}</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">
                Created {new Date(organization.created_at).toLocaleDateString()}
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">API keys</h3>
            <div className="mt-2 space-y-4">
              {apiKeysError && (
                <div className="flex items-center justify-between gap-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                  <span>Couldn't load your API keys: {apiKeysError}</span>
                  <button onClick={onRetryKeys} className="shrink-0 font-medium underline">
                    Try again
                  </button>
                </div>
              )}
              {!apiKeys && !apiKeysError && (
                <p className="text-sm text-gray-500 dark:text-gray-400">Loading API keys...</p>
              )}
              {apiKeys && (apiKeys.length > 0 || createdKey) && (
                <ApiKeysPanel apiKeys={apiKeys} createdKey={createdKey} onRevoke={onRevokeKey} />
              )}
              {apiKeys && (
                <CreateApiKeyForm
                  organizationName={organization.name}
                  isFirstKey={apiKeys.length === 0}
                  onSubmit={onCreateKey}
                />
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
