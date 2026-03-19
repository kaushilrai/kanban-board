import { useState, useEffect } from "react";
import { resetPassword } from "../../api/authApi";
import { useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");

  let redirectTimer = null;

  const handleSubmit = async () => {
    if (loading) return;

    setError("");
    setMessage("");

    // 🔴 Mandatory token validation
    if (!token) {
      setError("Invalid or expired reset link.");
      return;
    }

    if (!password) {
      setError("Please enter a new password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!confirmPassword) {
      setError("Please confirm your password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await resetPassword({
        token,
        newPassword: password,
      });

      setMessage("Password reset successful. Please login.");

      redirectTimer = setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
    } catch (err) {
      let finalMessage = "Failed to reset password. Please try again later.";

      if (typeof err?.response?.data === "string") {
        finalMessage = err.response.data;
      } else if (err?.response?.data?.message) {
        finalMessage = err.response.data.message;
      }

      setError(finalMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (redirectTimer) {
        clearTimeout(redirectTimer);
      }
    };
  }, []);

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error) setError("");
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
    if (error) setError("");
  };

  return (
    <div className="login-card">
      <h3 className="login-title">Reset Password</h3>

      {error && <div className="login-error">{error}</div>}
      {message && <div className="login-success">{message}</div>}

      <form noValidate>
        <input
          type="password"
          placeholder="New password (minimum 6 characters)"
          className="form-control login-input"
          value={password}
          onChange={handlePasswordChange}
        />

        <input
          type="password"
          placeholder="Confirm new password"
          className="form-control login-input"
          value={confirmPassword}
          onChange={handleConfirmPasswordChange}
        />

        <button
          type="button"
          className="btn btn-primary w-100 login-button"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </div>
  );
};

export default ResetPassword;
