type NavbarProps = {
  onLogoClick: () => void;
  onLoginClick: () => void;
};

function Navbar({ onLogoClick, onLoginClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <button onClick={onLogoClick} className="text-lg font-semibold text-gray-900">
          Acme
        </button>

        <div className="hidden items-center gap-8 text-sm font-medium text-gray-600 sm:flex">
          <a href="#features" className="hover:text-gray-900">
            Features
          </a>
          <a href="#pricing" className="hover:text-gray-900">
            Pricing
          </a>
          <a href="#about" className="hover:text-gray-900">
            About
          </a>
        </div>

        <button
          onClick={onLoginClick}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Log in
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
