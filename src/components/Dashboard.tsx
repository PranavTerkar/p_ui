import { useEffect, useState, useCallback } from "react";
import * as api from "../lib/api";
import type { AuthUser, EventRecord, Organization } from "../lib/api";
import CreateOrganizationForm from "./CreateOrganizationForm";
import SettingsModal from "./SettingsModal";
import SendEventPanel from "./SendEventPanel";
import EventsTable from "./EventsTable";

type DashboardProps = {
  token: string;
  user: AuthUser;
  onLogout: () => void;
};

type ApiKeyMeta = {
  id: string;
  name: string;
  created_at: string;
};

function orgStorageKey(userId: number) {
  return `devflow_org_${userId}`;
}

function apiKeyStorageKey(userId: number) {
  return `devflow_apikey_${userId}`;
}

function loadJSON<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function Dashboard({ token, user, onLogout }: DashboardProps) {
  const [organization, setOrganization] = useState<Organization | null>(() =>
    loadJSON<Organization>(orgStorageKey(user.id))
  );
  const [apiKeyMeta, setApiKeyMeta] = useState<ApiKeyMeta | null>(() =>
    loadJSON<ApiKeyMeta>(apiKeyStorageKey(user.id))
  );
  // The raw secret only ever lives in memory for this tab, right after
  // creation — it is never persisted, matching "shown once" (docs/api.md).
  const [rawApiKey, setRawApiKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    if (!organization) return;
    setEventsLoading(true);
    setEventsError(null);
    try {
      const list = await api.listEvents(token, organization.id);
      setEvents(list);
    } catch (err) {
      setEventsError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setEventsLoading(false);
    }
  }, [token, organization]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleCreateOrganization = async (name: string) => {
    const org = await api.createOrganization(token, name);
    localStorage.setItem(orgStorageKey(user.id), JSON.stringify(org));
    setOrganization(org);
  };

  const handleCreateApiKey = async (name: string) => {
    if (!organization) return;
    const created = await api.createApiKey(token, organization.id, name);
    const meta: ApiKeyMeta = { id: created.id, name: created.name, created_at: created.created_at };
    localStorage.setItem(apiKeyStorageKey(user.id), JSON.stringify(meta));
    setApiKeyMeta(meta);
    setRawApiKey(created.key);
  };

  const handleCreateNewKey = () => {
    if (!apiKeyMeta) return;
    handleCreateApiKey(apiKeyMeta.name).catch((err) => setError(err.message));
  };

  return (
    <div className="w-full max-w-3xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Welcome, {user.name}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Signed in as {user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {organization && (
            <button
              onClick={() => setShowSettings(true)}
              aria-label="Settings"
              className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path
                  d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M19.4 13a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V19a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H4a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 5.6 8.09a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V2a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V8a1.65 1.65 0 0 0 1.51 1H20a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </button>
          )}
          <button onClick={onLogout} className="text-sm font-medium text-gray-600 underline dark:text-gray-400">
            Log out
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</div>
      )}

      <div className="flex justify-center">
        {!organization && (
          <CreateOrganizationForm
            onSubmit={(name) => handleCreateOrganization(name).catch((err) => setError(err.message))}
          />
        )}

        {organization && (
          <div className="w-full max-w-2xl space-y-10">
            <SendEventPanel apiKey={rawApiKey} onSent={fetchEvents} />
            <EventsTable
              events={events}
              loading={eventsLoading}
              error={eventsError}
              onRefresh={fetchEvents}
            />
          </div>
        )}
      </div>

      {organization && showSettings && (
        <SettingsModal
          organization={organization}
          apiKeyMeta={apiKeyMeta}
          rawApiKey={rawApiKey}
          onCreateFirstKey={(name) => handleCreateApiKey(name).catch((err) => setError(err.message))}
          onCreateNewKey={handleCreateNewKey}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

export default Dashboard;
