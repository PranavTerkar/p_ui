import { useState } from "react";
import type { FormEvent } from "react";

type CreateApiKeyFormProps = {
  organizationName: string;
  isFirstKey: boolean;
  onSubmit: (name: string) => Promise<void>;
};

function CreateApiKeyForm({ organizationName, isFirstKey, onSubmit }: CreateApiKeyFormProps) {
  const [name, setName] = useState("Default key");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onSubmit(name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create API key");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {isFirstKey ? (
          <>
            No active API key for{" "}
            <span className="font-medium text-gray-900 dark:text-gray-100">{organizationName}</span>. Create
            one to authenticate requests to{" "}
            <code className="rounded bg-gray-100 px-1 dark:bg-gray-800">POST /v1/events</code>.
          </>
        ) : (
          "Create another key. Your existing keys keep working until you revoke them."
        )}
      </p>

      <form onSubmit={handleSubmit} className="mt-4 rounded-lg border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        {error && (
          <div className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</div>
        )}

        <label className="block mb-4">
          <span className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Key name</span>
          <input
            type="text"
            required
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
          {loading ? "Creating..." : "Create API key"}
        </button>
      </form>
    </div>
  );
}

export default CreateApiKeyForm;
