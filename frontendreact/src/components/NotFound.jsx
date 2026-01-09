import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <div className="not-found animate-fade">
      <h1>404</h1>
      <p>Oops! The page you're looking for has vanished.</p>
      <button className="btn-premium" onClick={() => navigate('/')}>Return to Safety</button>
    </div>
  );
};

export default NotFound;
