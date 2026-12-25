import { NavLink } from "react-router-dom";
import type { AuthUser, Organization } from "../lib/api";
import { sectionPath, sections } from "../lib/sections";
import AccountMenu from "./AccountMenu";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

type AppHeaderProps = {
  user: AuthUser;
  organizations: Organization[];
  // null while loading, and for a new user who hasn't created one yet.
  organization: Organization | null;
  onSelectOrganization: (id: string) => void;
  onLogout: () => void;
};

// The signed-in counterpart of Navbar: where you are and what you can do, with
// none of the public site's links.
function AppHeader({ user, organizations, organization, onSelectOrganization, onLogout }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-4xl px-4">
        <div className="flex items-center justify-between gap-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Logo to={sectionPath("events")} />
            {organization && (
              <>
                <span aria-hidden="true" className="text-gray-300 dark:text-gray-700">
                  /
                </span>
                {organizations.length > 1 ? (
                  <select
                    aria-label="Organization"
                    value={organization.id}
                    onChange={(e) => onSelectOrganization(e.target.value)}
                    className="min-w-0 max-w-48 rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  >
                    {organizations.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="truncate text-sm font-medium text-gray-700 dark:text-gray-300">{organization.name}</span>
                )}
              </>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <AccountMenu user={user} onLogout={onLogout} />
          </div>
        </div>

        {organization && (
          <nav aria-label="Dashboard" className="flex gap-6">
            {sections.map(({ id, label }) => (
              <NavLink
                key={id}
                to={sectionPath(id)}
                className={({ isActive }) =>
                  `-mb-px border-b-2 pb-3 pt-1 text-sm font-medium ${
                    isActive
                      ? "border-gray-900 text-gray-900 dark:border-white dark:text-gray-100"
                      : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}

export default AppHeader;
