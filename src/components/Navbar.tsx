import { Link } from "react-router-dom";

type NavbarProps = {
  isAuthenticated: boolean;
};

function Navbar({ isAuthenticated }: NavbarProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-sm font-bold text-white">
            D
          </span>
          DevFlow
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium text-gray-600 sm:flex">
          <a href="/#product" className="hover:text-gray-900">
            Product
          </a>
          <Link to="/webhooks" className="hover:text-gray-900">
            Webhooks
          </Link>
          <a href="/#how-it-works" className="hover:text-gray-900">
            How it works
          </a>
          <a href="/#reliability" className="hover:text-gray-900">
            Reliability
          </a>
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden text-sm font-medium text-gray-600 hover:text-gray-900 sm:block"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
