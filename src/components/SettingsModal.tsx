import CreateApiKeyForm from "./CreateApiKeyForm";
import ApiKeyPanel from "./ApiKeyPanel";
import type { Organization } from "../lib/api";

type ApiKeyMeta = {
  id: string;
  name: string;
  created_at: string;
};

type SettingsModalProps = {
  organization: Organization;
  apiKeyMeta: ApiKeyMeta | null;
  rawApiKey: string | null;
  onCreateFirstKey: (name: string) => Promise<void>;
  onCreateNewKey: () => void;
  onClose: () => void;
};

function SettingsModal({
  organization,
  apiKeyMeta,
  rawApiKey,
  onCreateFirstKey,
  onCreateNewKey,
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
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">API key</h3>
            <div className="mt-2">
              {apiKeyMeta ? (
                <ApiKeyPanel apiKeyMeta={apiKeyMeta} rawApiKey={rawApiKey} onCreateNew={onCreateNewKey} />
              ) : (
                <CreateApiKeyForm organizationName={organization.name} onSubmit={onCreateFirstKey} />
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
