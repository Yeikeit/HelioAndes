import React, { useState, useEffect, useRef } from 'react';
import { Row, Col, Card, Button, Alert, Spinner } from 'react-bootstrap';
import { FaCogs, FaClipboardList, FaChartLine, FaDollarSign, FaStar } from 'react-icons/fa';
import { serviciosAPI, planesAPI } from '../../services/api';

function DashboardHome({ onNavigate }) {
    const [servicios, setServicios] = useState([]);
    const [planes, setPlanes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        const abortController = new AbortController();

        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                
                const [serviciosData, planesData] = await Promise.all([
                    serviciosAPI.getAll({ signal: abortController.signal }),
                    planesAPI.getAll({ signal: abortController.signal })
                ]);
                
                if (isMountedRef.current) {
                    setServicios(serviciosData);
                    setPlanes(planesData);
                }
            } catch (err) {
                if (err.name !== 'AbortError' && err.name !== 'CanceledError' && isMountedRef.current) {
                    setError('Error al cargar los datos del dashboard');
                    console.error('Error fetching dashboard data:', err);
                }
            } finally {
                if (isMountedRef.current) {
                    setLoading(false);
                }
            }
        };

        fetchData();

        return () => {
            abortController.abort();
            isMountedRef.current = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <div className="text-center">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-3">Cargando datos del dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <Alert variant="danger">
                <Alert.Heading>Error al cargar datos</Alert.Heading>
                <p>{error}</p>
                <Button variant="outline-danger" onClick={() => window.location.reload()}>
                    Reintentar
                </Button>
            </Alert>
        );
    }

    const totalServicios = servicios.length;
    const totalPlanes = planes.length;
    const serviciosActivos = servicios.filter(s => s.estado === 'activo').length;
    const planesActivos = planes.filter(p => p.estado === 'activo').length;
    
    const totalVentasServicios = servicios.reduce((acc, s) => acc + (s.vendidos || 0), 0);
    const totalVentasPlanes = planes.reduce((acc, p) => acc + (p.vendidos || 0), 0);
    
    const ingresosTotalesServicios = servicios.reduce((acc, s) => acc + ((s.precio || 0) * (s.vendidos || 0)), 0);
    const ingresosTotalesPlanes = planes.reduce((acc, p) => acc + ((p.precio || 0) * (p.vendidos || 0)), 0);
    const ingresosTotales = ingresosTotalesServicios + ingresosTotalesPlanes;

    const ratingPromedioServicios = servicios.length > 0 ? servicios.reduce((acc, s) => acc + (s.rating || 0), 0) / servicios.length : 0;
    const ratingPromedioPlanes = planes.length > 0 ? planes.reduce((acc, p) => acc + (p.rating || 0), 0) / planes.length : 0;

    const statsCards = [
        {
            title: 'Servicios Activos',
            value: serviciosActivos,
            total: totalServicios,
            icon: FaCogs,
            color: 'primary',
            action: () => onNavigate('/dashboard/servicios')
        },
        {
            title: 'Planes Activos',
            value: planesActivos,
            total: totalPlanes,
            icon: FaClipboardList,
            color: 'success',
            action: () => onNavigate('/dashboard/planes')
        },
        {
            title: 'Ventas Totales',
            value: totalVentasServicios + totalVentasPlanes,
            subtitle: 'unidades vendidas',
            icon: FaChartLine,
            color: 'info'
        },
        {
            title: 'Ingresos Totales',
            value: `$${ingresosTotales.toLocaleString()}`,
            subtitle: 'CLP',
            icon: FaDollarSign,
            color: 'warning'
        }
    ];

    const topServicios = servicios.sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0)).slice(0, 3);
    const topPlanes = planes.sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0)).slice(0, 3);

    return (
        <div>
            <Row className="mb-4">
                <Col>
                    <h1 className="h3 mb-0">Dashboard</h1>
                    <p className="text-muted">Panel de control HelioAndes - Datos en tiempo real</p>
                </Col>
            </Row>

            <Row className="mb-4">
                {statsCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <Col xl={3} md={6} className="mb-4" key={index}>
                            <Card className="border-0 shadow-sm h-100">
                                <Card.Body>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <div className="text-xs font-weight-bold text-uppercase mb-1 text-muted">
                                                {stat.title}
                                            </div>
                                            <div className="h5 mb-0 font-weight-bold">
                                                {stat.value}
                                                {stat.total && <span className="text-muted">/{stat.total}</span>}
                                            </div>
                                            {stat.subtitle && (
                                                <div className="text-xs text-muted">{stat.subtitle}</div>
                                            )}
                                        </div>
                                        <div className={`text-${stat.color}`} style={{ fontSize: '2rem', opacity: 0.3 }}>
                                            <Icon />
                                        </div>
                                    </div>
                                    {stat.action && (
                                        <Button 
                                            variant="link" 
                                            className="p-0 mt-2" 
                                            onClick={stat.action}
                                            style={{ textDecoration: 'none' }}
                                        >
                                            Ver detalles →
                                        </Button>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    );
                })}
            </Row>

            <Row>
                <Col lg={6} className="mb-4">
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Header className="bg-white border-0">
                            <h6 className="m-0 font-weight-bold text-primary">
                                <FaCogs className="me-2" />
                                Servicios Más Vendidos
                            </h6>
                        </Card.Header>
                        <Card.Body>
                            {topServicios.length === 0 ? (
                                <p className="text-muted text-center">No hay datos disponibles</p>
                            ) : (
                                topServicios.map((servicio, index) => (
                                    <div key={servicio.id} className="d-flex justify-content-between align-items-center py-2">
                                        <div className="d-flex align-items-center">
                                            <div className={`bg-${index === 0 ? 'warning' : index === 1 ? 'secondary' : 'primary'} text-white rounded-circle d-flex align-items-center justify-content-center me-3`} 
                                                 style={{ width: '30px', height: '30px', fontSize: '0.8rem' }}>
                                                {index + 1}
                                            </div>
                                            <div>
                                                <div className="font-weight-bold">{servicio.nombre}</div>
                                                <div className="text-xs text-muted">{servicio.categoria}</div>
                                            </div>
                                        </div>
                                        <div className="text-end">
                                            <div className="font-weight-bold">{servicio.vendidos || 0} ventas</div>
                                            <div className="text-xs text-muted d-flex align-items-center">
                                                <FaStar className="text-warning me-1" style={{ fontSize: '0.7rem' }} />
                                                {servicio.rating || 0}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                            <div className="text-center mt-3">
                                <Button variant="outline-primary" size="sm" onClick={() => onNavigate('/dashboard/servicios')}>
                                    Ver todos los servicios
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={6} className="mb-4">
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Header className="bg-white border-0">
                            <h6 className="m-0 font-weight-bold text-success">
                                <FaClipboardList className="me-2" />
                                Planes Más Vendidos
                            </h6>
                        </Card.Header>
                        <Card.Body>
                            {topPlanes.length === 0 ? (
                                <p className="text-muted text-center">No hay datos disponibles</p>
                            ) : (
                                topPlanes.map((plan, index) => (
                                    <div key={plan.id} className="d-flex justify-content-between align-items-center py-2">
                                        <div className="d-flex align-items-center">
                                            <div className={`bg-${index === 0 ? 'warning' : index === 1 ? 'secondary' : 'success'} text-white rounded-circle d-flex align-items-center justify-content-center me-3`} 
                                                 style={{ width: '30px', height: '30px', fontSize: '0.8rem' }}>
                                                {index + 1}
                                            </div>
                                            <div>
                                                <div className="font-weight-bold">{plan.nombre}</div>
                                                <div className="text-xs text-muted">{plan.potencia}</div>
                                            </div>
                                        </div>
                                        <div className="text-end">
                                            <div className="font-weight-bold">{plan.vendidos || 0} ventas</div>
                                            <div className="text-xs text-muted d-flex align-items-center">
                                                <FaStar className="text-warning me-1" style={{ fontSize: '0.7rem' }} />
                                                {plan.rating || 0}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                            <div className="text-center mt-3">
                                <Button variant="outline-success" size="sm" onClick={() => onNavigate('/dashboard/planes')}>
                                    Ver todos los planes
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row>
                <Col>
                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white border-0">
                            <h6 className="m-0 font-weight-bold text-dark">Resumen Rápido</h6>
                        </Card.Header>
                        <Card.Body>
                            <Row className="text-center">
                                <Col md={3} className="mb-3">
                                    <div className="h4 text-primary mb-0">${ingresosTotalesServicios.toLocaleString()}</div>
                                    <div className="text-xs text-muted">Ingresos por Servicios</div>
                                </Col>
                                <Col md={3} className="mb-3">
                                    <div className="h4 text-success mb-0">${ingresosTotalesPlanes.toLocaleString()}</div>
                                    <div className="text-xs text-muted">Ingresos por Planes</div>
                                </Col>
                                <Col md={3} className="mb-3">
                                    <div className="h4 text-info mb-0">{ratingPromedioServicios.toFixed(1)}</div>
                                    <div className="text-xs text-muted">Rating Promedio Servicios</div>
                                </Col>
                                <Col md={3} className="mb-3">
                                    <div className="h4 text-warning mb-0">{ratingPromedioPlanes.toFixed(1)}</div>
                                    <div className="text-xs text-muted">Rating Promedio Planes</div>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}

export default DashboardHome;