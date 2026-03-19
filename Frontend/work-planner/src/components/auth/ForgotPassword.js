import { useState, useEffect } from "react";
import { forgotPassword } from "../../api/authApi";
import { useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  let redirectTimer = null;

  // ✅ Custom email validation
  const isValidEmail = (value) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleSubmit = async () => {
    if (loading) return;

    setError("");
    setMessage("");

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      await forgotPassword(email);
      setMessage("Password reset link sent to your email.");

      redirectTimer = setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
    } catch (err) {
      let finalMessage = "Failed to send reset link. Please try again later.";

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

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) setError("");
  };

  return (
    <div className="login-card">
      <h3 className="login-title">Forgot Password</h3>

      {error && <div className="login-error">{error}</div>}
      {message && <div className="login-success">{message}</div>}

      <form noValidate>
        <input
          type="email"
          placeholder="Email address"
          className="form-control login-input"
          value={email}
          onChange={handleEmailChange}
        />

        <button
          type="button"
          className="btn btn-primary w-100 login-button"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>
    </div>
  );
};

export default ForgotPassword;
