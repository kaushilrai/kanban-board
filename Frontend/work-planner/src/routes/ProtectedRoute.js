import { Navigate } from "react-router-dom";
import {
  getToken,
  getRole
} from "../utils/tokenService";

/**
 * @param {ReactNode} children
 * @param {Array} allowedRoles 
 */
const ProtectedRoute = ({ children, requiredRole, allowedRoles }) => {
  const token = getToken();
  const role = getRole();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
