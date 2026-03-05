"use client";

import { ReactNode } from "react";
import Header from "./Components/Header";
import SideBar from "./Components/Sidebar";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DealerPortalProvider } from "./DealerPortalContext";

const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <ProtectedRoute allowedRoles={["SELLER"]}>
      <DealerPortalProvider>
        <div className="flex h-screen bg-gray-50">
          {/* Sidebar */}
          <SideBar />

          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <Header />

            {/* Content */}
            <main className="flex-1 p-6 space-y-6">{children}</main>
          </div>
        </div>
      </DealerPortalProvider>
    </ProtectedRoute>
  );
};

export default Layout;
