import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import PopularRoutes from './PopularRoutes';

const SearchPage = () => {
    const [provinces, setProvinces] = useState([]);
    const [searchParamsState, setSearchParamsState] = useState({ origin: '', destination: '', date: '' });
    const [urlSearchParams] = useSearchParams();
    const [routes, setRoutes] = useState([]);
    const navigate = useNavigate();

    // Auto-search if URL params exist
    useEffect(() => {
        const origin = urlSearchParams.get('origin');
        const destination = urlSearchParams.get('destination');

        if (origin && destination) {
            const date = urlSearchParams.get('date') || ''; // Default to empty (all dates)

            setSearchParamsState({ origin, destination, date });

            // Trigger search immediately
            fetchRoutes({ origin, destination, date });
        }
    }, [urlSearchParams]);

    useEffect(() => {
        const fetchProvinces = async () => {
            try {
                const res = await api.get('/bookings/provinces');
                setProvinces(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchProvinces();
    }, []);

    const fetchRoutes = async (params) => {
        try {
            const res = await api.get('/bookings/routes', { params });
            setRoutes(res.data);
            setSelectedDateFilter('');
        } catch (err) {
            console.error(err);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchRoutes(searchParamsState);
    };

    const [selectedDateFilter, setSelectedDateFilter] = useState('');

    const handleClearSearch = () => {
        setRoutes([]);
        setSearchParamsState({ origin: '', destination: '', date: '' });
        setSelectedDateFilter('');
        navigate('/search');
    };

    // Group routes by date
    const routesByDate = routes.reduce((acc, route) => {
        const date = route.departure_time.split('T')[0];
        if (!acc[date]) acc[date] = [];
        acc[date].push(route);
        return acc;
    }, {});

    const availableDates = Object.keys(routesByDate).sort();

    // Set initial date filter when routes loaded
    useEffect(() => {
        if (availableDates.length > 0 && !selectedDateFilter) {
            setSelectedDateFilter(availableDates[0]);
        }
    }, [routes]);

    return (
        <div>
            <div className="card" style={{ marginBottom: '32px' }}>
                <h2 style={{ marginBottom: '24px' }}>Search Bus Tickets</h2>
                <form onSubmit={handleSearch} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'end' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Origin</label>
                        <select
                            value={searchParamsState.origin}
                            onChange={(e) => setSearchParamsState({ ...searchParamsState, origin: e.target.value })}
                            required
                        >
                            <option value="">Select Origin</option>
                            {provinces.map(p => <option key={p.province_id} value={p.name}>{p.name}</option>)}
                        </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Destination</label>
                        <select
                            value={searchParamsState.destination}
                            onChange={(e) => setSearchParamsState({ ...searchParamsState, destination: e.target.value })}
                            required
                        >
                            <option value="">Select Destination</option>
                            {provinces.map(p => <option key={p.province_id} value={p.name}>{p.name}</option>)}
                        </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Date</label>
                        <input
                            type="date"
                            value={searchParamsState.date}
                            onChange={(e) => setSearchParamsState({ ...searchParamsState, date: e.target.value })}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ height: '42px' }}>Search</button>
                </form>
            </div>

            {/* Results Header with Close Button */}
            {routes.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ margin: 0, fontWeight: 'bold' }}>
                            {availableDates.length > 1 ? 'Available Trips (Next 7 Days)' : 'Search Results'}
                        </h3>
                        <button
                            onClick={handleClearSearch}
                            style={{
                                background: '#dc2626',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '8px 16px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }}
                        >
                            <span>Close</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    </div>

                    {/* Date Tabs (Only show if multiple dates returned and no specific date selected in search) */}
                    {availableDates.length > 1 && !searchParamsState.date && (
                        <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
                            {availableDates.map(date => (
                                <button
                                    key={date}
                                    onClick={() => setSelectedDateFilter(date)}
                                    style={{
                                        padding: '10px 20px',
                                        borderRadius: '24px',
                                        border: 'none',
                                        background: selectedDateFilter === date ? 'var(--primary-color)' : '#f3f4f6',
                                        color: selectedDateFilter === date ? 'white' : '#374151',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        whiteSpace: 'nowrap',
                                        boxShadow: selectedDateFilter === date ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {new Date(date).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div style={{ display: 'grid', gap: '16px' }}>
                {(routesByDate[selectedDateFilter] || routes).map(route => (
                    <div key={route.schedule_id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h3>{route.operator} ({route.bus_type})</h3>
                            <p>{route.origin} to {route.destination}</p>
                            <p>Departs: {new Date(route.departure_time).toLocaleString()}</p>
                            <p>Duration: {route.duration_hours} hrs</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <h3 style={{ color: 'var(--primary-color)' }}>฿{route.price}</h3>
                            <button
                                className="btn btn-primary"
                                onClick={() => navigate(`/book/${route.schedule_id}`)}
                            >
                                Select
                            </button>
                        </div>
                    </div>
                ))}

                {routes.length === 0 && <p style={{ textAlign: 'center', color: '#6b7280' }}>No routes found. Try searching.</p>}
            </div>

            <PopularRoutes />
        </div>
    );
};

export default SearchPage;
