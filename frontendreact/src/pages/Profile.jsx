import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        if (user.role === 'seller') {
            navigate('/seller-dashboard/profile');
        } else if (user.role === 'admin') {
            navigate('/admin-dashboard');
        } else {
            // Default to customer orders for now since we don't have a separate customer profile yet
            navigate('/customer/orders');
        }
    }, [user, navigate]);

    return (
        <div className="loader-container">
            <div className="loader"></div>
            <p>Redirecting to your profile...</p>
        </div>
    );
};

export default Profile;
