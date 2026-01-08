import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const PaymentPage = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const [paymentMethod, setPaymentMethod] = useState('promptpay');
    const [loading, setLoading] = useState(false);
    const [qrCode, setQrCode] = useState(null);

    const handlePayment = async () => {
        setLoading(true);
        try {
            // Mock amount (should come from booking details in real app)
            const res = await api.post('/bookings/payment', {
                booking_id: bookingId,
                amount: 500, // Mock amount
                payment_method: paymentMethod
            });

            if (res.data.qrCode) {
                setQrCode(res.data.qrCode);
            } else {
                navigate(`/ticket/${bookingId}`);
            }
        } catch (err) {
            console.error(err);
            alert('Payment failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card" style={{ maxWidth: '500px', margin: '40px auto' }}>
            <h2 style={{ marginBottom: '24px' }}>Payment</h2>

            <div className="form-group">
                <label>Select Payment Method</label>
                <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <input
                            type="radio"
                            name="payment"
                            value="promptpay"
                            checked={paymentMethod === 'promptpay'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        PromptPay
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <input
                            type="radio"
                            name="payment"
                            value="credit_card"
                            checked={paymentMethod === 'credit_card'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        Credit/Debit Card
                    </label>
                </div>
            </div>

            {paymentMethod === 'promptpay' && (
                <div style={{ textAlign: 'center', margin: '24px 0', padding: '24px', border: '1px dashed #ccc', borderRadius: '8px' }}>
                    <p>Scan QR Code to Pay</p>
                    {qrCode ? (
                        <img src={qrCode} alt="PromptPay QR" style={{ width: '200px', height: '200px', margin: '16px auto' }} />
                    ) : (
                        <div style={{ width: '200px', height: '200px', background: '#eee', margin: '16px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            Click 'Pay Now' to generate QR
                        </div>
                    )}
                </div>
            )}

            {paymentMethod === 'credit_card' && (
                <div style={{ margin: '24px 0' }}>
                    <div className="form-group">
                        <label>Card Number</label>
                        <input type="text" placeholder="**** **** **** ****" />
                    </div>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Expiry</label>
                            <input type="text" placeholder="MM/YY" />
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>CVV</label>
                            <input type="text" placeholder="123" />
                        </div>
                    </div>
                </div>
            )}

            <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={handlePayment}
                disabled={loading || qrCode}
            >
                {loading ? 'Processing...' : (qrCode ? 'Scan QR to Pay' : 'Pay Now')}
            </button>

            {qrCode && (
                <button
                    className="btn"
                    style={{ width: '100%', marginTop: '16px', backgroundColor: '#10b981', color: 'white' }}
                    onClick={() => navigate(`/ticket/${bookingId}`)}
                >
                    I have paid
                </button>
            )}
        </div>
    );
};

export default PaymentPage;
