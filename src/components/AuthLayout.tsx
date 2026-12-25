import { Outlet } from "react-router-dom";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

// Log in and register: just the form, and a way back to the site.
function AuthLayout() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <Logo to="/" />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 flex-col items-center px-4 py-16">
        <Outlet />
      </main>
    </>
  );
}

export default AuthLayout;
