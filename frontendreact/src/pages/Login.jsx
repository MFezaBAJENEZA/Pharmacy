import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import "./Auth.css";

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { loginState } = useContext(AuthContext);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        // This gives us the access token, but for backend verification 
        // we ideally want the idToken if using the library as intended.
        // However, with @react-oauth/google's custom hook, we often get a code or token.
        // Let's fetch the user info using the token and send it to our backend.

        const res = await axios.post('http://localhost:4001/api/auth/google', {
          accessToken: tokenResponse.access_token
        });

        loginState(res.data.user, res.data.token);
        navigate('/');
      } catch (err) {
        setError("Google Login failed. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    onError: () => setError("Google Login was unsuccessful.")
  });
  // Get loginState from context

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      // MFA Flow: Redirect to OTP if required
      if (data.requireOTP) {
        return navigate('/verify-otp', { state: { email: data.email, mode: 'login' } });
      }

      // Traditional direct login (if MFA disabled or first trigger)
      loginState(data.user, data.token);
      navigate('/');
    } catch (err) {
      setError(err.message);
      if (err.message === "Email not verified") {
        setError(
          <span>
            Email not verified. <span className="text-link" onClick={() => navigate('/verify-otp', { state: { email: form.email, mode: 'signup' } })}>Verify now</span>
          </span>
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4001/api/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Google login failed');

      // USE CONTEXT
      loginState(data.user, data.token);
      navigate('/');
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
          <h2>Welcome Back</h2>
          <p>Login to manage your health and orders</p>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label>Email Address</label>
            <input type="email" name="email" placeholder="example@mail.com" value={form.email} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} required />
          </div>
          <button type="submit" className="btn-premium" disabled={loading}>
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>

        <div className="google-divider">OR CONTINUE WITH</div>

        <div className="google-btn-container">
          <button onClick={() => googleLogin()} className="btn-google-premium" disabled={loading}>
            <span className="google-icon">G</span> Continue with Google
          </button>
        </div>

        <div className="auth-footer">
          Don't have an account? <Link to="/signup">Create account</Link>
          <br />
          <Link to="/forgot-password" style={{ fontSize: '12px', marginTop: '10px', display: 'inline-block', opacity: 0.7 }}>Forgot Password?</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
