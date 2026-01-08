import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const PopularRoutes = () => {
    const [routes, setRoutes] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPopularRoutes = async () => {
            try {
                const res = await api.get('/bookings/routes/popular');
                console.log(res.data);
                setRoutes(res.data);
            } catch (err) {
                console.error('Failed to fetch popular routes', err);
            }
        };
        fetchPopularRoutes();
    }, []);

    if (routes.length === 0) return null;

    return (
        <div style={{ marginTop: '48px' }}>
            <h2 style={{ marginBottom: '24px', fontSize: '24px' }}>Popular Routes</h2>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '24px'
            }}>
                {routes.map((route) => (
                    <div key={route.destination} className="card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.2s' }}
                        onClick={() => navigate(`/search?origin=${route.origin}&destination=${route.destination}`)}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <div style={{
                            height: '180px',
                            backgroundImage: `url(${route.image})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            position: 'relative'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: '12px',
                                left: '12px',
                                background: 'rgba(0,0,0,0.6)',
                                color: 'white',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: 'bold'
                            }}>
                                POPULAR
                            </div>
                        </div>
                        <div style={{ padding: '16px' }}>
                            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>{route.origin} → {route.destination}</h3>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: '#6b7280', fontSize: '14px' }}>{route.duration_hours} hrs</span>
                                <span style={{ color: 'var(--primary-color)', fontWeight: 'bold', fontSize: '20px' }}>฿{route.price}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PopularRoutes;
