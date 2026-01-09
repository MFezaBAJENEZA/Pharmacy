import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import "./Auth.css";

const OTPVerification = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { loginState } = useContext(AuthContext);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [mode] = useState(state?.mode || 'signup'); // 'signup', 'login', or 'reset'

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!state?.email) return alert("Email missing. Please restart the process.");

    setLoading(true);
    try {
      if (mode === 'signup' || mode === 'login') {
        const res = await axios.post('http://localhost:4001/api/auth/verify-otp', {
          email: state.email,
          otp
        });

        // Use central context to set user and token
        loginState(res.data.user, res.data.token);

        alert(mode === 'signup' ? 'Email verified successfully!' : 'Login verified!');
        navigate('/');
      } else if (mode === 'reset') {
        await axios.post('http://localhost:4001/api/auth/reset-password', {
          email: state.email,
          otp,
          newPassword
        });
        alert('Password reset successfully!');
        navigate('/login');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!state?.email) return;
    setResending(true);
    try {
      await axios.post('http://localhost:4001/api/auth/resend-otp', { email: state.email });
      alert("A new code has been sent to your email.");
    } catch (err) {
      alert("Failed to resend code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page animate-fade">
      <div className="auth-card glass-card">
        <div className="auth-header">
          <h2>{mode === 'reset' ? 'New Password' : 'Verify Account'}</h2>
          <p>Enter the 6-digit code sent to <strong>{state?.email}</strong></p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label>OTP Code</label>
            <input type="text" placeholder="######" maxLength="6" value={otp} onChange={(e) => setOtp(e.target.value)} required style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px', fontWeight: 'bold' }} />
          </div>

          {mode === 'reset' && (
            <div className="input-group">
              <label>Choose New Password</label>
              <input type="password" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            </div>
          )}

          <button type="submit" className="btn-premium" disabled={loading}>
            {loading ? 'Processing...' : (mode === 'reset' ? 'Update Password' : 'Verify Account')}
          </button>
        </form>

        <div className="auth-footer">
          Didn't receive the code? <button onClick={handleResend} disabled={resending} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 'bold', cursor: 'pointer', padding: 0 }}>{resending ? 'Sending...' : 'Resend'}</button>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;
