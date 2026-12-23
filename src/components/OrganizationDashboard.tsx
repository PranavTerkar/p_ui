import { useCallback, useEffect, useState } from "react";
import * as api from "../lib/api";
import type { ApiKey, ApiKeyCreated, EventRecord, Organization } from "../lib/api";
import SettingsModal from "./SettingsModal";
import SendEventPanel from "./SendEventPanel";
import EventsTable from "./EventsTable";

type OrganizationDashboardProps = {
  token: string;
  organization: Organization;
  showSettings: boolean;
  onCloseSettings: () => void;
};

// Rendered with key={organization.id}, so switching organization starts from
// scratch and one tenant's events or keys never show under another.
function OrganizationDashboard({
  token,
  organization,
  showSettings,
  onCloseSettings,
}: OrganizationDashboardProps) {
  const [apiKeys, setApiKeys] = useState<ApiKey[] | null>(null);
  const [apiKeysError, setApiKeysError] = useState<string | null>(null);
  // The raw secret only ever lives in memory for this tab, right after
  // creation — it is never persisted, matching "shown once" (docs/api.md).
  const [createdKey, setCreatedKey] = useState<ApiKeyCreated | null>(null);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    setEventsLoading(true);
    setEventsError(null);
    try {
      setEvents(await api.listEvents(token, organization.id));
    } catch (err) {
      setEventsError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setEventsLoading(false);
    }
  }, [token, organization.id]);

  const fetchApiKeys = useCallback(async () => {
    setApiKeysError(null);
    try {
      const keys = await api.listApiKeys(token, organization.id);
      setApiKeys(keys.filter((key) => !key.revoked_at));
    } catch (err) {
      setApiKeysError(err instanceof Error ? err.message : "Failed to load API keys");
    }
  }, [token, organization.id]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Reloaded each time Settings opens, so "last used" is current.
  useEffect(() => {
    if (showSettings) fetchApiKeys();
  }, [showSettings, fetchApiKeys]);

  const handleCreateKey = async (name: string) => {
    setCreatedKey(await api.createApiKey(token, organization.id, name));
    await fetchApiKeys();
  };

  const handleRevokeKey = async (id: string) => {
    await api.revokeApiKey(token, id);
    if (createdKey?.id === id) setCreatedKey(null);
    await fetchApiKeys();
  };

  return (
    <>
      <div className="w-full max-w-2xl space-y-10">
        <SendEventPanel apiKey={createdKey?.key ?? null} onSent={fetchEvents} />
        <EventsTable events={events} loading={eventsLoading} error={eventsError} onRefresh={fetchEvents} />
      </div>

      {showSettings && (
        <SettingsModal
          organization={organization}
          apiKeys={apiKeys}
          apiKeysError={apiKeysError}
          createdKey={createdKey}
          onCreateKey={handleCreateKey}
          onRevokeKey={handleRevokeKey}
          onRetryKeys={fetchApiKeys}
          onClose={onCloseSettings}
        />
      )}
    </>
  );
}

export default OrganizationDashboard;
