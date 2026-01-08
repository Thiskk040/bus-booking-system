import { useState, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import api from '../api/axios';

const AdminDashboard = () => {
    const { user, loading } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('bus');
    const [provinces, setProvinces] = useState([]);

    // Forms
    const [busForm, setBusForm] = useState({ bus_number: '', operator: '', total_seats: 40, type: 'Standard' });
    const [routeForm, setRouteForm] = useState({ origin_id: '', destination_id: '', distance_km: '', duration_hours: '', price: '' });
    const [scheduleForm, setScheduleForm] = useState({ route_id: '', bus_id: '', departure_time: '', arrival_time: '' });

    // Data for dropdowns
    const [buses, setBuses] = useState([]); // Need to fetch buses
    const [routes, setRoutes] = useState([]); // Need to fetch routes (not implemented in backend yet, but let's assume)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const pRes = await api.get('/bookings/provinces');
                setProvinces(pRes.data);

                const bRes = await api.get('/admin/buses');
                setBuses(bRes.data);

                const rRes = await api.get('/admin/routes');
                setRoutes(rRes.data);
            } catch (err) {
                console.error(err);
            }
        };
        if (user && user.role === 'admin') {
            fetchData();
        }
    }, [user]);

    if (loading) return <p>Loading...</p>;
    if (!user || user.role !== 'admin') return <div className="container"><h2 style={{ color: 'red' }}>Access Denied</h2><p>You must be an admin to view this page.</p></div>;

    const handleAddBus = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/bus', busForm);
            alert('Bus added');
            setBusForm({ bus_number: '', operator: '', total_seats: 40, type: 'Standard' });
        } catch (err) {
            alert('Error adding bus');
        }
    };

    const handleAddRoute = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/route', routeForm);
            alert('Route added');
            setRouteForm({ origin_id: '', destination_id: '', distance_km: '', duration_hours: '', price: '' });
        } catch (err) {
            alert('Error adding route');
        }
    };

    const handleAddSchedule = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/schedule', scheduleForm);
            alert('Schedule added');
        } catch (err) {
            alert('Error adding schedule');
        }
    };

    return (
        <div>
            <h2 style={{ marginBottom: '24px' }}>Admin Dashboard</h2>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                <button className={`btn ${activeTab === 'bus' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('bus')}>Add Bus</button>
                <button className={`btn ${activeTab === 'route' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('route')}>Add Route</button>
                <button className={`btn ${activeTab === 'schedule' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('schedule')}>Add Schedule</button>
            </div>

            <div className="card">
                {activeTab === 'bus' && (
                    <form onSubmit={handleAddBus}>
                        <h3>Add New Bus</h3>
                        <div className="form-group">
                            <label>Bus Number</label>
                            <input value={busForm.bus_number} onChange={e => setBusForm({ ...busForm, bus_number: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Operator</label>
                            <input value={busForm.operator} onChange={e => setBusForm({ ...busForm, operator: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Type</label>
                            <select value={busForm.type} onChange={e => setBusForm({ ...busForm, type: e.target.value })}>
                                <option>Standard</option>
                                <option>VIP</option>
                            </select>
                        </div>
                        <button type="submit" className="btn btn-primary">Add Bus</button>
                    </form>
                )}

                {activeTab === 'route' && (
                    <form onSubmit={handleAddRoute}>
                        <h3>Add New Route</h3>
                        <div className="form-group">
                            <label>Origin</label>
                            <select value={routeForm.origin_id} onChange={e => setRouteForm({ ...routeForm, origin_id: e.target.value })} required>
                                <option value="">Select Origin</option>
                                {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Destination</label>
                            <select value={routeForm.destination_id} onChange={e => setRouteForm({ ...routeForm, destination_id: e.target.value })} required>
                                <option value="">Select Destination</option>
                                {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Price</label>
                            <input type="number" value={routeForm.price} onChange={e => setRouteForm({ ...routeForm, price: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Duration (Hours)</label>
                            <input type="number" value={routeForm.duration_hours} onChange={e => setRouteForm({ ...routeForm, duration_hours: e.target.value })} required />
                        </div>
                        <button type="submit" className="btn btn-primary">Add Route</button>
                    </form>
                )}

                {activeTab === 'schedule' && (
                    <form onSubmit={handleAddSchedule}>
                        <h3>Add Schedule</h3>
                        <p style={{ color: 'orange' }}>Note: Use IDs from the lists below.</p>

                        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                            <div style={{ flex: 1, border: '1px solid #ccc', padding: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                                <h4>Available Routes</h4>
                                <ul>
                                    {routes.map(r => (
                                        <li key={r.id} style={{ fontSize: '0.9em' }}>
                                            ID: <b>{r.id}</b> | {r.origin} - {r.destination} ({r.price} THB)
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div style={{ flex: 1, border: '1px solid #ccc', padding: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                                <h4>Available Buses</h4>
                                <ul>
                                    {buses.map(b => (
                                        <li key={b.id} style={{ fontSize: '0.9em' }}>
                                            ID: <b>{b.id}</b> | {b.bus_number} ({b.type})
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Route ID</label>
                            <input type="number" value={scheduleForm.route_id} onChange={e => setScheduleForm({ ...scheduleForm, route_id: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Bus ID</label>
                            <input type="number" value={scheduleForm.bus_id} onChange={e => setScheduleForm({ ...scheduleForm, bus_id: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Departure Time</label>
                            <input type="datetime-local" value={scheduleForm.departure_time} onChange={e => setScheduleForm({ ...scheduleForm, departure_time: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Arrival Time</label>
                            <input type="datetime-local" value={scheduleForm.arrival_time} onChange={e => setScheduleForm({ ...scheduleForm, arrival_time: e.target.value })} required />
                        </div>
                        <button type="submit" className="btn btn-primary">Add Schedule</button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
