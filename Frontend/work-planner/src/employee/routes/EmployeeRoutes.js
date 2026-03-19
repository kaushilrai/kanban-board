import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../../routes/ProtectedRoute";
import EmployeeLayout from "../layout/EmployeeLayout";

import EmployeeDashboardPage from "../pages/EmployeeDashboardPage";
import EmployeeArchivePage from "../pages/EmployeeArchivePage";

/* EmployeeRoutes - mounted under /employee */
const EmployeeRoutes = () => {
  return (
    <Routes>
      <Route
        element={
          <ProtectedRoute allowedRoles={["ROLE_EMPLOYEE"]}>
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        {/* Default employee entry */}
        <Route index element={<EmployeeDashboardPage />} />

        <Route
          path="dashboard"
          element={<EmployeeDashboardPage />}
        />
        <Route path="archive" element={<EmployeeArchivePage />} />
      </Route>
    </Routes>
  );
};

export default EmployeeRoutes;
