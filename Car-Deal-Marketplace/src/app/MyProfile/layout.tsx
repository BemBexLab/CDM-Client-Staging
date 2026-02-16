"use client";

import { ReactNode, useState } from "react";
import Header from "./Components/Header";
import SideBar from "./Components/Sidebar";
import { ProtectedRoute } from "@/components/ProtectedRoute";

const Layout = ({ children }: { children: ReactNode }) => {
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  return (
    <ProtectedRoute allowedRoles={["SELLER", "BUYER"]}>
      <div className="flex h-screen bg-gray-50">
        {/* Desktop Sidebar (hidden on small screens) */}
        <div className="hidden md:flex">
          <SideBar />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Header - pass toggle for mobile */}
          <Header onToggleSidebar={() => setShowMobileSidebar(true)} />

          {/* Content */}
          <main className="flex-1 p-6 space-y-6">{children}</main>
        </div>

        {/* Mobile Sidebar Overlay (1/3 width) */}
        {showMobileSidebar && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowMobileSidebar(false)}
            />
            <div className="absolute left-0 top-0 bottom-0 w-1/3">
              <SideBar mobile />
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
};

export default Layout;
