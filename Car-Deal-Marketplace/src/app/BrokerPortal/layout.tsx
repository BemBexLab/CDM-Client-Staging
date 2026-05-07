"use client";

import { ReactNode } from "react";
import Header from "./Components/Header";
import SideBar from "./Components/Sidebar";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { BrokerPortalProvider } from "./BrokerPortalContext";

const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <ProtectedRoute allowedRoles={["BROKER", "SELLER"]}>
      <BrokerPortalProvider>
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
      </BrokerPortalProvider>
    </ProtectedRoute>
  );
};

export default Layout;
