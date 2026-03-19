import { Link } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";

const UnauthorizedPage = () => {
  return (
    <AuthLayout>
      <div className="login-card text-center">
        <h3 className="mb-3">Unauthorized Access</h3>

        <p className="mb-4">
          You do not have permission to access this page.
        </p>

        <Link to="/" className="btn btn-primary w-100 mb-2">
          Go Back
        </Link>

        <Link to="/login" className="btn btn-outline-secondary w-100">
          Login Again
        </Link>
      </div>
    </AuthLayout>
  );
};

export default UnauthorizedPage;
