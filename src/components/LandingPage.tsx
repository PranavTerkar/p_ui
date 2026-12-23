import { Link } from "react-router-dom";
import ComingSoonBadge from "./ComingSoonBadge";

const replaces = [
  "Webhook endpoint",
  "Retry logic",
  "Failure tracking",
  "Replay tooling",
  "Signature verification",
  "Delivery monitoring",
  "Rate limiting",
];

const features = [
  {
    title: "Asynchronous delivery",
    comingSoon: true,
    description:
      "Send an event, get a 202 back immediately. DevFlow handles delivery to every matching endpoint in the background.",
  },
  {
    title: "Automatic retries & DLQ",
    comingSoon: true,
    description:
      "Transient failures are retried on a backoff schedule. Permanent failures land in a dead-letter queue instead of vanishing.",
  },
  {
    title: "Delivery history & replay",
    comingSoon: true,
    description:
      "Every attempt is recorded — status code, latency, response. Replay any failed event with one click.",
  },
  {
    title: "Webhook signing",
    comingSoon: true,
    description:
      "Every outgoing request is HMAC-signed with a timestamp, so your customers can verify authenticity and reject replays.",
  },
  {
    title: "Rate limiting",
    comingSoon: false,
    description:
      "Every API key has its own request limit, so one runaway client can't use up the capacity everyone shares.",
  },
  {
    title: "Idempotency keys",
    comingSoon: false,
    description:
      "Send the same request twice with the same key and get the same event once — no accidental duplicate processing on your side.",
  },
  {
    title: "Multi-tenant by design",
    comingSoon: false,
    description:
      "Every API key and event belongs to one organization, and organizations can't see each other's data.",
  },
  {
    title: "API performance metrics",
    comingSoon: true,
    description:
      "See delivery success rates, latency, and endpoint health without wiring up your own observability stack.",
  },
];

const steps = [
  {
    title: "Send an event",
    comingSoon: false,
    description: "POST /v1/events with your payload. DevFlow validates, stores it, and returns 202 immediately.",
  },
  {
    title: "We fan it out",
    comingSoon: true,
    description: "The event is matched against every subscribed endpoint and queued for independent delivery.",
  },
  {
    title: "Delivery, with retries",
    comingSoon: true,
    description: "Each endpoint gets its own delivery with automatic retries on failure — 5xx, timeouts, and 429s are handled for you.",
  },
  {
    title: "Inspect and replay",
    comingSoon: true,
    description: "Watch delivery history in real time. If something reaches the DLQ, replay it once the issue is fixed.",
  },
];

const retryTiers = [
  { attempt: "Attempt 1", delay: "Immediately" },
  { attempt: "Attempt 2", delay: "5 seconds" },
  { attempt: "Attempt 3", delay: "30 seconds" },
  { attempt: "Attempt 4", delay: "5 minutes" },
  { attempt: "Attempt 5", delay: "30 minutes" },
  { attempt: "Attempt 6", delay: "Moved to DLQ" },
];

function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-4 py-16 sm:py-24 lg:flex-row">
        <div className="flex-1 text-center lg:text-left">
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            Developer platform · Webhooks & events
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-5xl">
            Send us your events.
            <br className="hidden lg:block" /> We'll reliably deliver them.
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            DevFlow is a developer platform for reliable webhook and event delivery, so you don't have
            to build it yourself. Sending events works today; delivery to your endpoints, with
            retries, replay, signing, and monitoring, is coming soon.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
            <Link
              to="/register"
              className="w-full rounded-md bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200 sm:w-auto"
            >
              Get started for free
            </Link>
            <a
              href="#how-it-works"
              className="w-full rounded-md border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:w-auto"
            >
              See how it works
            </a>
          </div>
          <p className="mt-3 text-xs text-gray-400 dark:text-gray-600">No credit card required. No login needed to look around.</p>
        </div>

        <div className="flex-1">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between text-xs font-mono text-gray-400 dark:text-gray-500">
              <span>POST /v1/events</span>
              <span className="rounded bg-green-50 px-2 py-0.5 font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">202 Accepted</span>
            </div>
            <div className="mt-4 space-y-3">
              {["Your app", "DevFlow API", "Event pipeline", "Endpoint A", "Endpoint B"].map((node, i, arr) => (
                <div key={node} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                    {i + 1}
                  </div>
                  <div className="flex-1 rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    {node}
                  </div>
                  {i < arr.length - 1 && <span className="text-gray-300 dark:text-gray-700">&darr;</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-xl bg-gray-900 px-6 py-10 text-center sm:px-16">
          <h2 className="text-2xl font-semibold text-white">
            Stop rebuilding the same webhook infrastructure
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-gray-300">
            Every team that ships webhooks ends up building the same seven things. DevFlow is
            being built to replace all of it.
          </p>
          <div className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2">
            {replaces.map((item) => (
              <span
                key={item}
                className="rounded-full border border-gray-700 px-3 py-1 text-xs font-medium text-gray-200"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Product / Features */}
      <section id="product" className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Everything delivery needs, built in</h2>
          <p className="mt-3 text-gray-600 dark:text-gray-400">
            One platform to accept, deliver, retry, and monitor every event you send. Features still being built are marked.
          </p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-lg border border-gray-100 p-6 shadow-sm dark:border-gray-800">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{f.title}</h3>
              {f.comingSoon && (
                <div className="mt-2">
                  <ComingSoonBadge />
                </div>
              )}
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-gray-50 py-16 dark:bg-gray-900/40">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">How it works</h2>
            <p className="mt-3 text-gray-600 dark:text-gray-400">
              Your request finishes fast. Delivery happens asynchronously, entirely off your critical path.
            </p>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div key={step.title} className="relative rounded-lg bg-white p-6 shadow-sm dark:bg-gray-900">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-sm font-semibold text-white dark:bg-white dark:text-gray-900">
                  {i + 1}
                </div>
                <h3 className="mt-4 text-base font-semibold text-gray-900 dark:text-gray-100">{step.title}</h3>
                {step.comingSoon && (
                  <div className="mt-2">
                    <ComingSoonBadge />
                  </div>
                )}
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reliability */}
      <section id="reliability" className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <ComingSoonBadge />
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              At-least-once delivery, honestly explained
            </h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              DevFlow will retry until your event is delivered or the attempts run out — but a crash between sending the request
              and recording success means a duplicate is possible. We don't pretend otherwise.
            </p>
            <p className="mt-3 text-gray-600 dark:text-gray-400">
              Every request will carry a stable event and delivery ID, so your webhook handler can be
              idempotent and safely ignore duplicates. It's the same tradeoff every reliable delivery
              system makes — we just tell you about it upfront.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li>&bull; Retryable failures: 408, 429, 500, 502, 503, 504, timeouts</li>
              <li>&bull; Non-retryable failures: 400, 401, 403, 404, 422 — fail fast, no wasted retries</li>
              <li>&bull; Respects <code className="rounded bg-gray-100 px-1 dark:bg-gray-800">Retry-After</code> on 429s</li>
            </ul>
          </div>
          <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Planned retry schedule</h3>
            <ul className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
              {retryTiers.map((tier) => (
                <li key={tier.attempt} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{tier.attempt}</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{tier.delay}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Ready to stop maintaining your own webhook stack?</h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Create an account and send your first event in minutes.</p>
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

export default LandingPage;
