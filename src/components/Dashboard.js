import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Container, Navbar, Offcanvas, ListGroup } from 'react-bootstrap';
import { FaTachometerAlt, FaCogs, FaClipboardList, FaChartBar, FaBars, FaSun, FaHome } from 'react-icons/fa';
import DashboardHome from './dashboard/DashboardHome';
import ServiciosList from './dashboard/ServiciosList';
import ServicioDetail from './dashboard/ServicioDetail';
import PlanesList from './dashboard/PlanesList';
import PlanDetail from './dashboard/PlanDetail';

function Dashboard() {
    const [show, setShow] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const navigationItems = [
        { key: '', label: 'Dashboard', icon: FaTachometerAlt, path: '/dashboard' },
        { key: 'servicios', label: 'Servicios', icon: FaCogs, path: '/dashboard/servicios' },
        { key: 'planes', label: 'Planes', icon: FaClipboardList, path: '/dashboard/planes' },
        { key: 'analytics', label: 'Analytics', icon: FaChartBar, path: '/dashboard/analytics' }
    ];

    const handleNavigation = (path) => {
        navigate(path);
        handleClose();
    };

    const handleBackToHome = () => {
        navigate('/');
    };

    const getActiveKey = () => {
        const path = location.pathname;
        if (path === '/dashboard') return '';
        if (path.includes('/servicios')) return 'servicios';
        if (path.includes('/planes')) return 'planes';
        if (path.includes('/analytics')) return 'analytics';
        return '';
    };

    return (
        <div style={{ backgroundColor: '#f4f4f4', minHeight: '100vh' }}>
            <Navbar bg="white" className="shadow-sm border-bottom">
                <Container fluid>
                    <div className="d-flex align-items-center">
                        <FaBars 
                            className="me-3" 
                            style={{ cursor: 'pointer', fontSize: '1.2rem' }} 
                            onClick={handleShow}
                        />
                        <Navbar.Brand className="d-flex align-items-center">
                            <FaSun className="text-warning me-2" />
                            <span className="fw-bold">HelioAndes Dashboard</span>
                        </Navbar.Brand>
                    </div>
                    <div className="d-flex align-items-center">
                        <button 
                            className="btn btn-outline-primary btn-sm me-3"
                            onClick={handleBackToHome}
                        >
                            <FaHome className="me-2" />
                            Volver al Sitio
                        </button>
                        <span className="text-muted">Panel de Administración</span>
                    </div>
                </Container>
            </Navbar>

            <Offcanvas show={show} onHide={handleClose} style={{ width: '280px' }}>
                <Offcanvas.Header closeButton className="bg-dark text-white">
                    <Offcanvas.Title>
                        <FaSun className="text-warning me-2" />
                        HelioAndes
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body className="p-0 bg-dark">
                    <ListGroup variant="flush">
                        {navigationItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = getActiveKey() === item.key;
                            return (
                                <ListGroup.Item
                                    key={item.key}
                                    action
                                    className={`bg-dark text-white border-0 py-3 px-4 ${
                                        isActive ? 'bg-primary' : ''
                                    }`}
                                    onClick={() => handleNavigation(item.path)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <Icon className="me-3" />
                                    {item.label}
                                </ListGroup.Item>
                            );
                        })}
                    </ListGroup>
                </Offcanvas.Body>
            </Offcanvas>

            <Container fluid className="p-0">
                <div className="p-4">
                    <Routes>
                        <Route index element={<DashboardHome onNavigate={handleNavigation} />} />
                        <Route path="servicios" element={<ServiciosList />} />
                        <Route path="servicios/:id" element={<ServicioDetail />} />
                        <Route path="planes" element={<PlanesList />} />
                        <Route path="planes/:id" element={<PlanDetail />} />
                        <Route path="analytics" element={<div className="text-center py-5"><h3>Analytics - Próximamente</h3></div>} />
                    </Routes>
                </div>
            </Container>
        </div>
    );
}

export default Dashboard;