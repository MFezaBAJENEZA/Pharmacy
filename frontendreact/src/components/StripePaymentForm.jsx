import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import axios from 'axios';

const StripePaymentForm = ({ clientSecret, orderId, onSuccess, onCancel }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [error, setError] = useState(null);
    const [processing, setProcessing] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!stripe || !elements) return;

        setProcessing(true);

        const result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: elements.getElement(CardElement),
                billing_details: {
                    // You can add more billing details here if needed
                },
            }
        });

        if (result.error) {
            setError(result.error.message);
            setProcessing(false);
        } else {
            if (result.paymentIntent.status === 'succeeded') {
                // Confirm payment on backend or just run success callback
                onSuccess();
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="stripe-form animate-fade">
            <div className="card-element-container glass-card">
                <label>Credit or Debit Card</label>
                <CardElement options={{
                    style: {
                        base: {
                            fontSize: '16px',
                            color: '#1a2a3a',
                            '::placeholder': { color: '#a0aec0' },
                            fontFamily: 'Inter, sans-serif',
                        },
                        invalid: { color: '#e53e3e' },
                    }
                }} />
            </div>

            {error && <div className="alert-error" style={{ marginTop: '10px' }}>{error}</div>}

            <div className="stripe-actions">
                <button type="button" className="btn-secondary stripe-cancel-btn" onClick={onCancel} disabled={processing}>
                    Cancel
                </button>
                <button type="submit" className="btn-premium stripe-pay-btn" disabled={!stripe || processing}>
                    {processing ? 'Processing...' : 'Pay with Card'}
                </button>
            </div>
        </form>
    );
};

export default StripePaymentForm;
