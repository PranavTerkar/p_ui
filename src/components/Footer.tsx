function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-gray-500 dark:text-gray-400">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white">
              D
            </span>
            DevFlow
          </div>
          <p>Reliable webhook and event delivery for developers.</p>
          <p>&copy; {new Date().getFullYear()} DevFlow. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
