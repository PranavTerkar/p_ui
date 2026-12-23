import { useState } from "react";
import type { FormEvent } from "react";
import type { Endpoint, EndpointInput } from "../lib/api";

type EndpointFormProps = {
  // Set when editing, left out when creating.
  endpoint?: Endpoint;
  onSubmit: (input: EndpointInput) => Promise<void>;
  onCancel: () => void;
};

const inputClass =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-gray-400";
const labelClass = "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300";

function EndpointForm({ endpoint, onSubmit, onCancel }: EndpointFormProps) {
  const [name, setName] = useState(endpoint?.name ?? "");
  const [url, setUrl] = useState(endpoint?.url ?? "");
  const [eventTypes, setEventTypes] = useState(endpoint?.eventTypes.join(", ") ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onSubmit({
        name,
        url: url.trim(),
        eventTypes: eventTypes.split(/[\s,]+/).filter(Boolean),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save the endpoint");
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
    >
      {error && (
        <div role="alert" className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}
      <label className="block">
        <span className={labelClass}>Name</span>
        <input
          type="text"
          required
          maxLength={255}
          placeholder="Billing service"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block">
        <span className={labelClass}>URL</span>
        <input
          type="url"
          required
          placeholder="https://example.com/webhooks"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className={`${inputClass} font-mono`}
        />
        <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
          Must be a public https:// address.
        </span>
      </label>
      <label className="block">
        <span className={labelClass}>Event types</span>
        <input
          type="text"
          required
          placeholder="payment.completed, refund.created"
          value={eventTypes}
          onChange={(e) => setEventTypes(e.target.value)}
          className={`${inputClass} font-mono`}
        />
        <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
          Separate several with commas. Only these events will be sent here.
        </span>
      </label>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-gray-900"
        >
          {loading ? "Saving..." : endpoint ? "Save changes" : "Create endpoint"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default EndpointForm;
