import { Link } from "react-router-dom";

const primaryClass =
  "w-full rounded-md bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200 sm:w-auto";
const secondaryClass =
  "w-full rounded-md border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:w-auto";

type SignUpActionsProps = {
  isAuthenticated: boolean;
  withLogin?: boolean;
};

// The public pages' main buttons. Someone already signed in isn't asked to sign up.
function SignUpActions({ isAuthenticated, withLogin = false }: SignUpActionsProps) {
  if (isAuthenticated) {
    return (
      <Link to="/dashboard" className={primaryClass}>
        Open dashboard
      </Link>
    );
  }
  return (
    <>
      <Link to="/register" className={primaryClass}>
        Get started for free
      </Link>
      {withLogin && (
        <Link to="/login" className={secondaryClass}>
          Log in
        </Link>
      )}
    </>
  );
}

export default SignUpActions;
