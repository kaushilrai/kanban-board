import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import UnauthorizedPage from "../pages/UnauthorizedPage";

import ProtectedRoute from "./ProtectedRoute";
import { getRole } from "../utils/tokenService";
// import { getRole, getToken, getUserId, clearAuthData } from "../utils/tokenService";


// Manager routes
import ManagerRoutes from "../manager/routes/ManagerRoutes";

// Employee routes
import EmployeeRoutes from "../employee/routes/EmployeeRoutes";


const DashboardRedirect = () => {
  const role = getRole();

  if (role === "ROLE_MANAGER") {
    return <Navigate to="/manager/dashboard" replace />;
  }

  if (role === "ROLE_EMPLOYEE") {
    return <Navigate to="/employee/dashboard" replace />;
  }

  return <Navigate to="/unauthorized" replace />;
};

export default function AppRoutes() {
  return (
    <Routes>
      {/* Root */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Public Auth Routes */}
      <Route path="/login" element={getRole() ? <DashboardRedirect /> : <LoginPage />} />
      <Route path="/register" element={getRole() ? <DashboardRedirect /> : <RegisterPage />} />
      <Route path="/forgot-password" element={getRole() ? <DashboardRedirect /> : <ForgotPasswordPage />} />
      <Route path="/reset-password" element={getRole() ? <DashboardRedirect /> : <ResetPasswordPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      {/* <Route path="/Dashboard" element={<DashboardPage />} /> */}
      {/* Role-based dashboard entry */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRedirect />
          </ProtectedRoute>
        }
      />

      {/* Manager Routes */}
      <Route
          path="/manager/*"
          element={
          <ProtectedRoute requiredRole="ROLE_MANAGER">
          <ManagerRoutes />
          </ProtectedRoute>
       }
      />

        <Route
          path="/employee/*"
          element={
          <ProtectedRoute requiredRole="ROLE_EMPLOYEE">
          <EmployeeRoutes />
          </ProtectedRoute>
        }
      />


      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
