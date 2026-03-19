import { useState } from "react";
import { login } from "../../api/authApi";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Custom email validation
  const isValidEmail = (value) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleLogin = async () => {
    if (loading) return;

    setError("");

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);
      await login({ email, password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const backendMessage = err?.response?.data;
      const status = err?.response?.status;

      if (
        status === 401 &&
        backendMessage === "Account not approved by manager"
      ) {
        setError(
          "Your account is not yet approved by the manager. Please wait for approval."
        );
      } else if (typeof backendMessage === "string") {
        setError(backendMessage);
      } else {
        setError("Invalid email or password.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) setError("");
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error) setError("");
  };

  return (
    <div className="login-card">
      <h3 className="login-title">Login</h3>

      {error && <div className="login-error">{error}</div>}

      <form noValidate>
        <input
          type="email"
          placeholder="Email address"
          className="form-control login-input"
          value={email}
          onChange={handleEmailChange}
        />

        <input
          type="password"
          placeholder="Password"
          className="form-control login-input"
          value={password}
          onChange={handlePasswordChange}
        />

        <button
          type="button"
          className="btn btn-primary w-100 login-button"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="login-links">
        <Link to="/forgot-password">Forgot Password?</Link>
        <Link to="/register">Create new account</Link>
      </div>
    </div>
  );
};

export default Login;
