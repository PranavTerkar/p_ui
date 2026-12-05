import { useState } from "react";
import type { FormEvent } from "react";

type CreateOrganizationFormProps = {
  onSubmit: (name: string) => Promise<void>;
};

function CreateOrganizationForm({ onSubmit }: CreateOrganizationFormProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onSubmit(name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create organization");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
        Step 1 of 3
      </span>
      <h1 className="mt-3 text-2xl font-semibold text-gray-900 dark:text-gray-100">Create your organization</h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Every API key, endpoint, and event in DevFlow belongs to an organization.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 rounded-lg border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        {error && (
          <div className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</div>
        )}

        <label className="block mb-4">
          <span className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Organization name</span>
          <input
            type="text"
            required
            placeholder="Acme Inc."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-gray-400"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-gray-900 py-2 text-white font-medium disabled:opacity-50 dark:bg-white dark:text-gray-900"
        >
          {loading ? "Creating..." : "Create organization"}
        </button>
      </form>
    </div>
  );
}

export default CreateOrganizationForm;
