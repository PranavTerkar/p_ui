import { Link } from "react-router-dom";

function Logo({ to }: { to: string }) {
  return (
    <Link to={to} className="flex shrink-0 items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-sm font-bold text-white">
        D
      </span>
      DevFlow
    </Link>
  );
}

export default Logo;
