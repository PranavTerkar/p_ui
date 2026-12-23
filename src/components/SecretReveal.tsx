import { useState } from "react";

type SecretRevealProps = {
  title: string;
  secret: string;
  note: string;
  onDismiss: () => void;
};

// Shows a secret that the API returns only once.
function SecretReveal({ title, secret, note, onDismiss }: SecretRevealProps) {
  const [copyLabel, setCopyLabel] = useState("Copy");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Select it to copy");
    }
    setTimeout(() => setCopyLabel("Copy"), 2000);
  };

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950">
      <div className="flex items-start justify-between gap-4">
        <p className="min-w-0 break-words text-sm font-medium text-gray-900 dark:text-gray-100">{title}</p>
        <button
          onClick={onDismiss}
          className="shrink-0 text-xs font-medium text-gray-700 underline dark:text-gray-300"
        >
          I've saved it
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2 rounded-md bg-gray-900 px-3 py-2 dark:bg-black">
        <code className="flex-1 overflow-x-auto whitespace-nowrap text-xs text-gray-100 dark:text-gray-300">
          {secret}
        </code>
        <button
          onClick={copy}
          className="shrink-0 rounded bg-gray-700 px-2 py-1 text-xs font-medium text-white hover:bg-gray-600"
        >
          {copyLabel}
        </button>
      </div>
      <p className="mt-2 text-xs text-amber-800 dark:text-amber-300">{note}</p>
    </div>
  );
}

export default SecretReveal;
