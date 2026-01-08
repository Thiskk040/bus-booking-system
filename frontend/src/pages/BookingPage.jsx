import { useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';

const BookingPage = () => {
    const { scheduleId } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [seatNumber, setSeatNumber] = useState('');
    const [error, setError] = useState('');

    const handleBooking = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        try {
            const res = await api.post('/bookings/book', {
                user_id: user.id,
                schedule_id: scheduleId,
                seat_number: seatNumber
            });
            navigate(`/payment/${res.data.bookingId}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Booking failed');
        }
    };

    return (
        <div className="card" style={{ maxWidth: '500px', margin: '40px auto' }}>
            <h2 style={{ marginBottom: '24px' }}>Select Seat</h2>
            {error && <div style={{ color: 'var(--error)', marginBottom: '16px' }}>{error}</div>}

            <div className="form-group">
                <label>Seat Number (1-40)</label>
                <input
                    type="number"
                    min="1"
                    max="40"
                    value={seatNumber}
                    onChange={(e) => setSeatNumber(e.target.value)}
                    required
                />
            </div>

            <div style={{ marginTop: '24px', padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <p><strong>Passenger:</strong> {user?.username}</p>
                <p><strong>Email:</strong> {user?.email}</p>
            </div>

            <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '24px' }}
                onClick={handleBooking}
                disabled={!seatNumber}
            >
                Proceed to Payment
            </button>
        </div>
    );
};

export default BookingPage;
