import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import * as api from "../lib/api";
import type { AuthUser, Organization } from "../lib/api";
import { isSectionId, sectionPath } from "../lib/sections";
import AppHeader from "./AppHeader";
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
  const { section } = useParams();
  const [organizations, setOrganizations] = useState<Organization[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    localStorage.getItem(selectedOrgStorageKey(user.id))
  );
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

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

  if (!isSectionId(section)) return <Navigate to={sectionPath("events")} replace />;

  return (
    <>
      <AppHeader
        user={user}
        organizations={organizations ?? []}
        organization={organization}
        onSelectOrganization={selectOrganization}
        onLogout={onLogout}
      />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
          >
            <span>Couldn't load your organizations: {error}</span>
            <button onClick={retry} className="shrink-0 font-medium underline">
              Try again
            </button>
          </div>
        )}

        {!organizations && !error && (
          <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">Loading your organizations...</p>
        )}

        {/* Only offered once we know there are none, not while loading or after an error. */}
        {organizations?.length === 0 && (
          <div className="flex justify-center py-8">
            <CreateOrganizationForm onSubmit={handleCreateOrganization} />
          </div>
        )}

        {organization && (
          <OrganizationDashboard key={organization.id} token={token} organization={organization} section={section} />
        )}
      </main>
    </>
  );
}

export default Dashboard;
