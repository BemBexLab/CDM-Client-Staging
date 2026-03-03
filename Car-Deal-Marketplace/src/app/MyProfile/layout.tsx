"use client";

import { ReactNode, useState } from "react";
import Header from "./Components/Header";
import { ProtectedRoute } from "@/components/ProtectedRoute";

const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <ProtectedRoute allowedRoles={["SELLER", "BUYER"]}>
      <div className="flex h-screen bg-gray-50">
        {/* Main Content (no left sidebar) */}
        <div className="flex-1 flex flex-col">
          <Header />

          {/* Content */}
          <main className="flex-1 p-6 space-y-6">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Layout;
