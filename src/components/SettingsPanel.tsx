import CreateApiKeyForm from "./CreateApiKeyForm";
import ApiKeysPanel from "./ApiKeysPanel";
import type { ApiKey, ApiKeyCreated, Organization } from "../lib/api";

type SettingsPanelProps = {
  organization: Organization;
  // null until the list has loaded.
  apiKeys: ApiKey[] | null;
  apiKeysError: string | null;
  createdKey: ApiKeyCreated | null;
  onCreateKey: (name: string) => Promise<void>;
  onRevokeKey: (id: string) => Promise<void>;
  onRetryKeys: () => void;
};

function SettingsPanel({
  organization,
  apiKeys,
  apiKeysError,
  createdKey,
  onCreateKey,
  onRevokeKey,
  onRetryKeys,
}: SettingsPanelProps) {
  return (
    <div className="space-y-8">
      <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Settings</h1>
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">Organization</h2>
        <div className="mt-2 rounded-lg border border-gray-100 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{organization.name}</p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">
            Created {new Date(organization.created_at).toLocaleDateString()}
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">API keys</h2>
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
  );
}

export default SettingsPanel;
