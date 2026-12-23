import { Link } from "react-router-dom";
import ComingSoonBadge from "./ComingSoonBadge";

const requestExample = `curl -i https://api.devflow.dev/v1/events \\
  -H "Authorization: Bearer dfk_your_api_key" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: 8f14e45f-ceea-4ab9-8e0a-4b1c2f9e2d3a" \\
  -d '{
    "type": "payment.completed",
    "payload": {
      "paymentId": "pay_123",
      "amount": 4999
    }
  }'`;

const responseExample = `HTTP/1.1 202 Accepted

{
  "id": "evt_9f2c3a1b",
  "type": "payment.completed",
  "status": "accepted",
  "createdAt": "2026-08-18T10:04:12.000Z"
}`;

const outgoingHeaders = `POST https://your-endpoint.com/webhooks
X-DevFlow-Event-ID: evt_9f2c3a1b
X-DevFlow-Timestamp: 1755511452
X-DevFlow-Signature: sha256=4b6f...e21a

{ "type": "payment.completed", "payload": { ... } }`;

const verifySnippet = `signedPayload = timestamp + "." + rawRequestBody
expectedSignature = HMAC_SHA256(endpointSecret, signedPayload)

if (!constantTimeEqual(expectedSignature, header["X-DevFlow-Signature"])) {
  reject(401)
}
if (now() - timestamp > 5 minutes) {
  reject(401) // stale request, possible replay
}`;

const retryTiers = [
  { attempt: "Attempt 1", delay: "Immediately" },
  { attempt: "Attempt 2", delay: "5 seconds" },
  { attempt: "Attempt 3", delay: "30 seconds" },
  { attempt: "Attempt 4", delay: "5 minutes" },
  { attempt: "Attempt 5", delay: "30 minutes" },
  { attempt: "Attempt 6", delay: "Moved to DLQ" },
];

function WebhooksPage() {
  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:py-24">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          Feature deep dive
        </span>
        <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-5xl">
          Webhook & event delivery, without the infrastructure
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
          One endpoint — <code className="rounded bg-gray-100 px-1 dark:bg-gray-800">POST /v1/events</code> — gets you
          authenticated ingestion, rate limiting, idempotency, and durable storage today. Fan-out,
          automatic retries, dead-letter handling, and signed delivery are coming soon.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/register"
            className="w-full rounded-md bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200 sm:w-auto"
          >
            Get started for free
          </Link>
          <a
            href="#example"
            className="w-full rounded-md border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:w-auto"
          >
            See a request
          </a>
        </div>
      </section>

      {/* Request / response example */}
      <section id="example" className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Send an event</h2>
          <p className="mt-3 text-gray-600 dark:text-gray-400">
            Authenticate with an API key, optionally attach an idempotency key, and you're done.
            The response returns as soon as your event is safely stored.
          </p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">Request</h3>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-900 p-4 text-xs text-gray-100 dark:bg-black dark:text-gray-300">
              {requestExample}
            </pre>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">Response</h3>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-900 p-4 text-xs text-gray-100 dark:bg-black dark:text-gray-300">
              {responseExample}
            </pre>
          </div>
        </div>
      </section>

      {/* Signing */}
      <section className="bg-gray-50 py-16 dark:bg-gray-900/40">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <ComingSoonBadge />
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Every delivery will be signed</h2>
              <p className="mt-4 text-gray-600 dark:text-gray-400">
                Each outgoing webhook will carry an event ID, a timestamp, and an HMAC signature over
                the raw request body — so your endpoint can verify it actually came from DevFlow
                and reject stale or replayed requests.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>&bull; Signature covers the exact raw bytes sent — not a re-serialized copy</li>
                <li>&bull; Comparisons must be constant-time on your side</li>
                <li>&bull; Secrets are shown once and support rotation without a hard cutover</li>
              </ul>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">Outgoing request</h3>
                <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-900 p-4 text-xs text-gray-100 dark:bg-black dark:text-gray-300">
                  {outgoingHeaders}
                </pre>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">Verifying it</h3>
                <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-900 p-4 text-xs text-gray-100 dark:bg-black dark:text-gray-300">
                  {verifySnippet}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Retries + idempotency */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Automatic retries, then DLQ</h3>
              <ComingSoonBadge />
            </div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              5xx, timeouts, and 429s will be retried on backoff. 400/401/403/404/422 will fail fast — no
              point retrying a request that will never succeed.
            </p>
            <ul className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
              {retryTiers.map((tier) => (
                <li key={tier.attempt} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{tier.attempt}</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{tier.delay}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Idempotency, built in</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Send the same <code className="rounded bg-gray-100 px-1 dark:bg-gray-800">Idempotency-Key</code> twice
              and you get back the same event both times — no duplicate ever gets created, even if
              your client retries after a timeout.
            </p>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              Reuse a key with a <span className="font-medium text-gray-900 dark:text-gray-100">different</span> event type or payload
              and DevFlow rejects it with a 409, rather than silently guessing which one you meant.
            </p>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              Delivery to your endpoint, once available, will be at-least-once, with stable IDs so you
              can make your own handler idempotent too.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Try it with your own events</h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Create an account, generate an API key, and send your first event in minutes.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="w-full rounded-md bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200 sm:w-auto"
            >
              Get started for free
            </Link>
            <Link
              to="/login"
              className="w-full rounded-md border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:w-auto"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default WebhooksPage;
