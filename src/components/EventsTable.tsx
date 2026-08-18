import { Fragment, useState } from "react";
import type { EventRecord } from "../lib/api";

type EventsTableProps = {
  events: EventRecord[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
};

function StatusBadge({ status }: { status: EventRecord["status"] }) {
  if (status === "published") {
    return (
      <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
        Published
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
      Pending
    </span>
  );
}

function EventsTable({ events, loading, error, onRefresh }: EventsTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="w-full max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Events</h2>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="mt-3 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
      )}

      <div className="mt-3 overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
        {events.length === 0 && !loading ? (
          <p className="p-6 text-center text-sm text-gray-400">
            No events sent yet — send one above to see it here.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Type</th>
                <th className="px-4 py-2 font-medium">Created</th>
                <th className="px-4 py-2 font-medium">ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {events.map((event) => (
                <Fragment key={event.id}>
                  <tr
                    onClick={() => setExpandedId(expandedId === event.id ? null : event.id)}
                    className="cursor-pointer hover:bg-gray-50"
                  >
                    <td className="px-4 py-2">
                      <StatusBadge status={event.status} />
                    </td>
                    <td className="px-4 py-2 font-mono text-xs text-gray-900">{event.type}</td>
                    <td className="px-4 py-2 text-xs text-gray-500">
                      {new Date(event.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-2 font-mono text-xs text-gray-400">
                      {event.id.slice(0, 8)}&hellip;
                    </td>
                  </tr>
                  {expandedId === event.id && (
                    <tr>
                      <td colSpan={4} className="bg-gray-50 px-4 py-3">
                        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                          <dt className="text-gray-500">Full ID</dt>
                          <dd className="font-mono text-gray-800">{event.id}</dd>
                          {event.idempotencyKey && (
                            <>
                              <dt className="text-gray-500">Idempotency-Key</dt>
                              <dd className="font-mono text-gray-800">{event.idempotencyKey}</dd>
                            </>
                          )}
                          {event.source && (
                            <>
                              <dt className="text-gray-500">Source</dt>
                              <dd className="text-gray-800">{event.source}</dd>
                            </>
                          )}
                          <dt className="text-gray-500">Published</dt>
                          <dd className="text-gray-800">
                            {event.publishedAt ? new Date(event.publishedAt).toLocaleString() : "not yet"}
                          </dd>
                        </dl>
                        <pre className="mt-2 max-h-48 overflow-auto rounded bg-gray-900 p-3 text-xs text-gray-100">
                          {JSON.stringify(event.payload, null, 2)}
                        </pre>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default EventsTable;
