
import { useState } from "react";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";

const MainLayout = ({ children }) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex h-screen h-[100dvh] min-w-0 overflow-hidden bg-gray-100">
      <Sidebar
        mobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="relative z-20 flex h-14 shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-4 shadow-sm lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileNavOpen}
            className="rounded-lg p-2 text-gray-700 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pup-maroon/40"
          >
            <Menu size={20} />
          </button>
          <span className="text-sm font-bold tracking-wide text-pup-maroon">COSMOS</span>
        </header>

        <main className="relative z-10 min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
