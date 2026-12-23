import { useEffect, useState } from "react";
import * as api from "../lib/api";
import type { AuthUser, Organization } from "../lib/api";
import CreateOrganizationForm from "./CreateOrganizationForm";
import OrganizationDashboard from "./OrganizationDashboard";

type DashboardProps = {
  token: string;
  user: AuthUser;
  onLogout: () => void;
};

// Only remembers which organization was open last. The list itself always
// comes from the API, so it is the same on every device.
function selectedOrgStorageKey(userId: number) {
  return `devflow_selected_org_${userId}`;
}

function Dashboard({ token, user, onLogout }: DashboardProps) {
  const [organizations, setOrganizations] = useState<Organization[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    localStorage.getItem(selectedOrgStorageKey(user.id))
  );
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  const organization = organizations?.find((org) => org.id === selectedId) ?? organizations?.[0] ?? null;

  useEffect(() => {
    let ignore = false;
    api.listOrganizations(token).then(
      (list) => {
        if (!ignore) setOrganizations(list);
      },
      (err) => {
        if (!ignore) setError(err instanceof Error ? err.message : "Failed to load your organizations");
      }
    );
    return () => {
      ignore = true;
    };
  }, [token, attempt]);

  const retry = () => {
    setError(null);
    setAttempt((n) => n + 1);
  };

  const selectOrganization = (id: string) => {
    localStorage.setItem(selectedOrgStorageKey(user.id), id);
    setSelectedId(id);
  };

  const handleCreateOrganization = async (name: string) => {
    const org = await api.createOrganization(token, name);
    selectOrganization(org.id);
    setOrganizations((current) => [...(current ?? []), org]);
  };

  return (
    <div className="w-full max-w-3xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Welcome, {user.name}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Signed in as {user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {organization && organizations && organizations.length > 1 && (
            <select
              aria-label="Organization"
              value={organization.id}
              onChange={(e) => selectOrganization(e.target.value)}
              className="max-w-48 rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          )}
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
        <div className="mb-6 flex items-center justify-between gap-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          <span>Couldn't load your organizations: {error}</span>
          <button onClick={retry} className="shrink-0 font-medium underline">
            Try again
          </button>
        </div>
      )}

      <div className="flex justify-center">
        {!organizations && !error && (
          <p className="py-10 text-sm text-gray-500 dark:text-gray-400">Loading your organizations...</p>
        )}

        {/* Only offered once we know there are none, not while loading or after an error. */}
        {organizations?.length === 0 && <CreateOrganizationForm onSubmit={handleCreateOrganization} />}

        {organization && (
          <OrganizationDashboard
            key={organization.id}
            token={token}
            organization={organization}
            showSettings={showSettings}
            onCloseSettings={() => setShowSettings(false)}
          />
        )}
      </div>
    </div>
  );
}

export default Dashboard;
