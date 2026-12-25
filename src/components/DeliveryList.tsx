import { useEffect, useState } from "react";
import * as api from "../lib/api";
import type { Delivery, DeliveryAttempt } from "../lib/api";

type DeliveryListProps = {
  token: string;
  organizationId: string;
  // Set one of these: the deliveries of an event, or the ones to an endpoint.
  eventId?: string;
  endpointId?: string;
};

const REFRESH_MS = 3000;

const gray = "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
const amber = "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300";
const red = "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300";
const green = "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300";

const statuses: Record<Delivery["status"], { label: string; className: string }> = {
  PENDING: { label: "Waiting", className: gray },
  PROCESSING: { label: "Sending", className: gray },
  RETRYING: { label: "Retrying", className: amber },
  SUCCESS: { label: "Delivered", className: green },
  FAILED: { label: "Rejected", className: red },
  DLQ: { label: "Gave up", className: red },
  CANCELLED: { label: "Cancelled", className: gray },
};

const finished = new Set<Delivery["status"]>(["SUCCESS", "FAILED", "DLQ", "CANCELLED"]);

const describe = (attempt: DeliveryAttempt) => {
  if (attempt.httpStatus) return `HTTP ${attempt.httpStatus} in ${attempt.durationMs} ms`;
  return attempt.error ?? "Sending...";
};

function DeliveryList({ token, organizationId, eventId, endpointId }: DeliveryListProps) {
  const [deliveries, setDeliveries] = useState<Delivery[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [replayError, setReplayError] = useState<string | null>(null);
  const [replayingId, setReplayingId] = useState<string | null>(null);

  // Keeps itself up to date for as long as it is open.
  useEffect(() => {
    let ignore = false;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      try {
        const list = await api.listDeliveries(token, { organizationId, eventId, endpointId });
        if (ignore) return;
        setDeliveries(list);
        setError(null);
      } catch (err) {
        if (ignore) return;
        setError(err instanceof Error ? err.message : "Unknown error");
      }
      timer = setTimeout(load, REFRESH_MS);
    };
    load();
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [token, organizationId, eventId, endpointId]);

  const replay = async (delivery: Delivery) => {
    setReplayError(null);
    setReplayingId(delivery.id);
    try {
      await api.replayEvent(token, delivery.eventId, delivery.endpointId);
      setDeliveries(await api.listDeliveries(token, { organizationId, eventId, endpointId }));
    } catch (err) {
      setReplayError(err instanceof Error ? err.message : "Could not send it again");
    } finally {
      setReplayingId(null);
    }
  };

  const problem = replayError ?? (error && `Couldn't load deliveries: ${error}`);

  return (
    <section aria-label="Deliveries">
      <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300">Deliveries</h4>
      {problem && (
        <p role="alert" className="mt-2 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950 dark:text-red-300">
          {problem}
        </p>
      )}
      {!deliveries && !error && <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Loading deliveries...</p>}
      {deliveries?.length === 0 && (
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          {eventId ? "None. No endpoint was subscribed to this event type when it was sent." : "None yet."}
        </p>
      )}
      <ul className="mt-2 space-y-2">
        {deliveries?.map((d) => (
          <li key={d.id} className="rounded-md border border-gray-200 bg-white p-3 text-xs dark:border-gray-700 dark:bg-gray-900">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className={`shrink-0 rounded-full px-2 py-0.5 font-medium ${statuses[d.status].className}`}>
                  {statuses[d.status].label}
                </span>
                <span className="truncate text-gray-800 dark:text-gray-200">{eventId ? d.endpointName : d.eventType}</span>
                {d.isReplay && d.eventType !== "devflow.test" && (
                  <span className="shrink-0 text-gray-500 dark:text-gray-400">Sent again</span>
                )}
              </div>
              {finished.has(d.status) && (
                <button
                  onClick={() => replay(d)}
                  disabled={replayingId !== null}
                  className="shrink-0 font-medium text-gray-700 underline disabled:opacity-50 dark:text-gray-300"
                >
                  {replayingId === d.id ? "Sending..." : "Send again"}
                </button>
              )}
            </div>
            {d.attempts.length > 0 && (
              <ol className="mt-2 space-y-1 text-gray-600 dark:text-gray-400">
                {d.attempts.map((a) => (
                  <li key={a.number}>
                    Attempt {a.number}, {new Date(a.startedAt).toLocaleTimeString()}: {describe(a)}
                  </li>
                ))}
              </ol>
            )}
            {d.status === "RETRYING" && d.nextAttemptAt && (
              <p className="mt-1 text-gray-600 dark:text-gray-400">
                Next attempt at {new Date(d.nextAttemptAt).toLocaleTimeString()}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default DeliveryList;
