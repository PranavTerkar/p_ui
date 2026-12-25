import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";

function PublicLayout({ isAuthenticated }: { isAuthenticated: boolean }) {
  return (
    <>
      <Navbar isAuthenticated={isAuthenticated} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default PublicLayout;
