import { useState } from "react";
import { register } from "../../api/authApi";

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  // ✅ Custom email validation
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (error) setError("");

    if (name === "email" && value !== submittedEmail) {
      setIsSubmitted(false);
    }
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setMessage("");

    // 🔴 Mandatory validations
    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!form.email) {
      setError("Please enter your email address.");
      return;
    }

    if (!isValidEmail(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!form.password) {
      setError("Please enter a password.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!form.confirmPassword) {
      setError("Please confirm your password.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      setMessage(
        "Registration successful. Your account is pending manager approval. You will be able to log in after approval."
      );

      setIsSubmitted(true);
      setSubmittedEmail(form.email);
    } catch (err) {
      let finalMessage = "Something went wrong. Please try again later.";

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

  return (
    <div className="login-card">
      <h3 className="login-title">Register</h3>

      {error && <div className="login-error">{error}</div>}
      {message && <div className="login-success">{message}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <input
          name="name"
          placeholder="Full name"
          className="form-control login-input"
          value={form.name}
          onChange={handleChange}
        />

        <input
          type="email"
          name="email"
          placeholder="Email address"
          className="form-control login-input"
          value={form.email}
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password (minimum 6 characters)"
          className="form-control login-input"
          value={form.password}
          onChange={handleChange}
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm password"
          className="form-control login-input"
          value={form.confirmPassword}
          onChange={handleChange}
        />

        <button
          type="submit"
          className="btn btn-primary w-100 login-button"
          disabled={loading || isSubmitted}
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
};

export default Register;
