import { useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../lib/api";
import { sectionPath } from "../lib/sections";

type SendEventPanelProps = {
  apiKey: string | null;
  onSent?: () => void;
};

type Result =
  | { kind: "success"; event: api.IngestedEvent }
  | { kind: "error"; status?: number; message: string };

const DEFAULT_TYPE = "payment.completed";
const DEFAULT_PAYLOAD = '{\n  "paymentId": "pay_123",\n  "amount": 4999\n}';

function newIdempotencyKey() {
  return crypto.randomUUID();
}

// Matches the body the API expects, on one line. While the payload is not valid
// JSON it is shown as typed, so the example still follows along.
function curlBody(type: string, payloadText: string) {
  try {
    return JSON.stringify({ type, payload: JSON.parse(payloadText) });
  } catch {
    return `{"type":${JSON.stringify(type)},"payload":${payloadText.trim()}}`;
  }
}

// Makes any text safe inside single quotes in a shell.
function shellQuote(text: string) {
  return `'${text.replace(/'/g, `'\\''`)}'`;
}

function SendEventPanel({ apiKey, onSent }: SendEventPanelProps) {
  const [type, setType] = useState(DEFAULT_TYPE);
  const [payloadText, setPayloadText] = useState(DEFAULT_PAYLOAD);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(newIdempotencyKey);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    setLoading(true);
    setResult(null);
    try {
      let payload: Record<string, unknown>;
      try {
        payload = JSON.parse(payloadText);
      } catch {
        throw new Error("Payload must be valid JSON");
      }

      const event = await api.sendEvent({ apiKey: apiKey!, type, payload, idempotencyKey });
      setResult({ kind: "success", event });
      onSent?.();
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      setResult({ kind: "error", status, message: err instanceof Error ? err.message : "Request failed" });
    } finally {
      setLoading(false);
    }
  };

  if (!apiKey) {
    return (
      <div className="w-full rounded-lg border border-dashed border-gray-300 p-6 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-400">
        To send a test event from here,{" "}
        <Link to={sectionPath("settings")} className="font-medium text-gray-900 underline dark:text-gray-100">
          create an API key in Settings
        </Link>
        . Existing keys can't be used, because a key is only shown when it's created.
      </div>
    );
  }

  const curl = `curl -i https://your-devflow-host/v1/events \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -H ${shellQuote(`Idempotency-Key: ${idempotencyKey}`)} \\
  -d ${shellQuote(curlBody(type, payloadText))}`;

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Send a test event</h2>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        POST to <code className="rounded bg-gray-100 px-1 dark:bg-gray-800">/v1/events</code> and watch it get
        authenticated, rate-limit checked, idempotency checked, persisted, and published — live.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Event type</span>
            <input
              type="text"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-gray-400"
            />
          </label>

          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Payload (JSON)</span>
            <textarea
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              rows={5}
              className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-gray-400"
            />
          </label>

          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Idempotency-Key</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={idempotencyKey}
                onChange={(e) => setIdempotencyKey(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-gray-400"
              />
              <button
                type="button"
                onClick={() => setIdempotencyKey(newIdempotencyKey())}
                className="shrink-0 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                New
              </button>
            </div>
            <span className="mt-1 block text-xs text-gray-400 dark:text-gray-600">
              Send twice with the same key to see it return the same event instead of duplicating.
            </span>
          </label>

          <button
            onClick={send}
            disabled={loading}
            className="w-full rounded-md bg-gray-900 py-2 text-white font-medium disabled:opacity-50 dark:bg-white dark:text-gray-900"
          >
            {loading ? "Sending..." : "Send event"}
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">Equivalent curl</h3>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-900 p-4 text-xs text-gray-100 dark:bg-black dark:text-gray-300">{curl}</pre>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">Response</h3>
            {!result && (
              <div className="mt-2 rounded-lg border border-dashed border-gray-200 p-4 text-sm text-gray-400 dark:border-gray-700 dark:text-gray-600">
                Send an event to see the response here.
              </div>
            )}
            {result?.kind === "success" && (
              <div className="mt-2 rounded-lg border border-green-100 bg-green-50 p-4 text-sm dark:border-green-900 dark:bg-green-950">
                <div className="font-mono text-xs font-semibold text-green-700 dark:text-green-300">202 Accepted</div>
                <pre className="mt-2 whitespace-pre-wrap text-xs text-green-900 dark:text-green-200">
                  {JSON.stringify(result.event, null, 2)}
                </pre>
              </div>
            )}
            {result?.kind === "error" && (
              <div className="mt-2 rounded-lg border border-red-100 bg-red-50 p-4 text-sm dark:border-red-900 dark:bg-red-950">
                <div className="font-mono text-xs font-semibold text-red-700 dark:text-red-300">
                  {result.status ?? "Error"}
                </div>
                <p className="mt-2 text-xs text-red-900 dark:text-red-200">{result.message}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SendEventPanel;
