import { useState } from "react";
import * as api from "../lib/api";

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
      <div className="w-full max-w-2xl rounded-lg border border-dashed border-gray-200 p-6 text-sm text-gray-500">
        Open Settings (top right) to create an API key before sending a test event — its secret is
        only available in this browser right after creation.
      </div>
    );
  }

  const curl = `curl -i https://your-devflow-host/v1/events \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: ${idempotencyKey}" \\
  -d '${payloadText.replace(/\n\s*/g, " ").trim()}'`;

  return (
    <div className="w-full max-w-2xl">
      <h2 className="text-lg font-semibold text-gray-900">Send a test event</h2>
      <p className="mt-1 text-sm text-gray-600">
        POST to <code className="rounded bg-gray-100 px-1">/v1/events</code> and watch it get
        authenticated, rate-limit checked, idempotency checked, persisted, and published — live.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm">
          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1">Event type</span>
            <input
              type="text"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800"
            />
          </label>

          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1">Payload (JSON)</span>
            <textarea
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              rows={5}
              className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800"
            />
          </label>

          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1">Idempotency-Key</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={idempotencyKey}
                onChange={(e) => setIdempotencyKey(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800"
              />
              <button
                type="button"
                onClick={() => setIdempotencyKey(newIdempotencyKey())}
                className="shrink-0 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                New
              </button>
            </div>
            <span className="mt-1 block text-xs text-gray-400">
              Send twice with the same key to see it return the same event instead of duplicating.
            </span>
          </label>

          <button
            onClick={send}
            disabled={loading}
            className="w-full rounded-md bg-gray-900 py-2 text-white font-medium disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send event"}
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Equivalent curl</h3>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-900 p-4 text-xs text-gray-100">{curl}</pre>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Response</h3>
            {!result && (
              <div className="mt-2 rounded-lg border border-dashed border-gray-200 p-4 text-sm text-gray-400">
                Send an event to see the response here.
              </div>
            )}
            {result?.kind === "success" && (
              <div className="mt-2 rounded-lg border border-green-100 bg-green-50 p-4 text-sm">
                <div className="font-mono text-xs font-semibold text-green-700">202 Accepted</div>
                <pre className="mt-2 whitespace-pre-wrap text-xs text-green-900">
                  {JSON.stringify(result.event, null, 2)}
                </pre>
              </div>
            )}
            {result?.kind === "error" && (
              <div className="mt-2 rounded-lg border border-red-100 bg-red-50 p-4 text-sm">
                <div className="font-mono text-xs font-semibold text-red-700">
                  {result.status ?? "Error"}
                </div>
                <p className="mt-2 text-xs text-red-900">{result.message}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SendEventPanel;
