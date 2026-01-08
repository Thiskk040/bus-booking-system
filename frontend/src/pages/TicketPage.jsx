import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

const TicketPage = () => {
    const { bookingId } = useParams();
    const [ticket, setTicket] = useState(null);

    useEffect(() => {
        // In a real app, we would fetch a specific booking by ID.
        // For now, we'll fetch all user bookings and find the one matching.
        // Or implement a getBookingById API.
        // Let's assume we implement getBookingById or filter from my-bookings.
        // Since I didn't implement getBookingById in backend, I'll fetch my-bookings and filter.
        const fetchTicket = async () => {
            try {
                const res = await api.get('/bookings/my-bookings');
                const found = res.data.find(b => b.id == bookingId);
                setTicket(found);
            } catch (err) {
                console.error(err);
            }
        };
        fetchTicket();
    }, [bookingId]);

    if (!ticket) return <div className="container">Loading ticket...</div>;

    return (
        <div className="card" style={{ maxWidth: '600px', margin: '40px auto', borderTop: '4px solid var(--primary-color)' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h1 style={{ color: 'var(--primary-color)' }}>E-Ticket</h1>
                <p style={{ color: '#6b7280' }}>Booking ID: #{ticket.id}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                <div>
                    <p style={{ fontSize: '14px', color: '#6b7280' }}>Origin</p>
                    <p style={{ fontSize: '18px', fontWeight: '600' }}>{ticket.origin}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '14px', color: '#6b7280' }}>Destination</p>
                    <p style={{ fontSize: '18px', fontWeight: '600' }}>{ticket.destination}</p>
                </div>
            </div>

            <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Date & Time</span>
                    <strong>{new Date(ticket.departure_time).toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Seat Number</span>
                    <strong>{ticket.seat_number}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Status</span>
                    <span style={{
                        color: ticket.status === 'confirmed' ? 'green' : 'orange',
                        fontWeight: 'bold',
                        textTransform: 'uppercase'
                    }}>
                        {ticket.status}
                    </span>
                </div>
            </div>

            <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '14px', color: '#6b7280' }}>Please show this ticket at the counter.</p>
                <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => window.print()}>Print Ticket</button>
            </div>
        </div>
    );
};

export default TicketPage;
