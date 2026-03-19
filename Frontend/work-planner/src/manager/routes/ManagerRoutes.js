import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../../routes/ProtectedRoute";
import ManagerLayout from "../layout/ManagerLayout";

import ManagerDashboardPage from "../pages/ManagerDashboardPage";
import ManagerApprovalsPage from "../pages/ManagerApprovalsPage";
import ManagerSettlementsPage from "../pages/ManagerSettlementsPage";
import ManagerInsightsDashboard from "../pages/ManagerInsightsDashboard";
import CompletedProjectsPage from "../pages/CompletedProjectsPage";

const ManagerRoutes = () => {
  return (
    <Routes>
      <Route
        element={
          <ProtectedRoute allowedRoles={["ROLE_MANAGER"]}>
            <ManagerLayout />
          </ProtectedRoute>
        }
      >
        {/* Default manager entry */}
        <Route index element={<ManagerDashboardPage />} />

        <Route path="dashboard" element={<ManagerDashboardPage />} />
        <Route path="approvals" element={<ManagerApprovalsPage />} />
        <Route path="settlements" element={<ManagerSettlementsPage />} />
        <Route
          path="completed-projects"
          element={<CompletedProjectsPage />}
        />
        <Route path="analytics" element={<ManagerInsightsDashboard />} />
      </Route>
    </Routes>
  );
};

export default ManagerRoutes;
