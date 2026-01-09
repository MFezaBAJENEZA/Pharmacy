import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.password)
      return setError("All fields are required");
    if (!validateEmail(form.email))
      return setError("Please enter a valid email");
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters");

    try {
      setLoading(true);
      const res = await fetch("http://localhost:4001/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Signup failed");

      alert("Account created successfully! Please check your email for the OTP.");
      navigate("/verify-otp", { state: { email: form.email, mode: "signup" } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page animate-fade">
      <div className="auth-card glass-card">
        <div className="auth-header">
          <h2>Create Account</h2>
          <p>Join our pharmaceutical community today</p>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label>Full Name</label>
            <input type="text" name="name" placeholder="John Doe" value={form.name} onChange={handleChange} />
          </div>
          <div className="input-group">
            <label>Email Address</label>
            <input type="email" name="email" placeholder="example@mail.com" value={form.email} onChange={handleChange} />
          </div>
          <div className="input-group">
            <label>I am a...</label>
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="customer">Customer (Buy Medicines)</option>
              <option value="seller">Seller (Licensed Pharmacy)</option>
            </select>
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} />
          </div>
          <button type="submit" className="btn-premium" disabled={loading}>
            {loading ? "Joining..." : "Sign Up"}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
