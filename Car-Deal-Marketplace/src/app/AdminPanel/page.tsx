import Dashboard from "./Dashboard/page";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export default function AdminPanel() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <Dashboard />
    </ProtectedRoute>
  );
}