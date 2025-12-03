import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Button, Badge, Alert, Spinner, ProgressBar } from 'react-bootstrap';
import { FaArrowLeft, FaStar, FaBolt, FaDollarSign, FaUsers, FaCheckCircle, FaClock, FaHome } from 'react-icons/fa';
import { planesAPI } from '../../services/api';

function PlanDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [plan, setPlan] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        const abortController = new AbortController();

        const fetchPlan = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await planesAPI.getById(id, { signal: abortController.signal });
                
                if (isMountedRef.current) {
                    setPlan(data);
                }
            } catch (err) {
                if (err.name !== 'AbortError' && err.name !== 'CanceledError' && isMountedRef.current) {
                    setError('Error al cargar el plan');
                    console.error('Error fetching plan:', err);
                }
            } finally {
                if (isMountedRef.current) {
                    setLoading(false);
                }
            }
        };

        fetchPlan();

        return () => {
            abortController.abort();
            isMountedRef.current = false;
        };
    }, [id]);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <div className="text-center">
                    <Spinner animation="border" variant="success" />
                    <p className="mt-3">Cargando plan...</p>
                </div>
            </div>
        );
    }

    if (error || !plan) {
        return (
            <Alert variant="danger">
                <Alert.Heading>Error</Alert.Heading>
                <p>{error || 'Plan no encontrado'}</p>
                <Button variant="outline-danger" onClick={() => navigate('/dashboard/planes')}>
                    Volver a la lista
                </Button>
            </Alert>
        );
    }

    const renderStars = (rating) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <FaStar 
                    key={i} 
                    className={i <= rating ? 'text-warning' : 'text-muted'} 
                />
            );
        }
        return stars;
    };

    const getCategoriaColor = (categoria) => {
        switch(categoria) {
            case 'Residencial': return 'primary';
            case 'Comercial': return 'success';
            case 'Industrial': return 'warning';
            default: return 'secondary';
        }
    };

    return (
        <div>
            <Row className="mb-4">
                <Col>
                    <Button 
                        variant="outline-secondary" 
                        onClick={() => navigate('/dashboard/planes')}
                        className="mb-3"
                    >
                        <FaArrowLeft className="me-2" />
                        Volver a Planes
                    </Button>
                    <h1 className="h3 mb-0">{plan.nombre}</h1>
                    <p className="text-muted">Detalles del plan energético</p>
                </Col>
            </Row>

            <Row>
                <Col lg={8} className="mb-4">
                    <Card className="border-0 shadow-sm">
                        <Card.Body className="p-4">
                            <Row>
                                <Col md={4} className="mb-3">
                                    <img 
                                        src={plan.imagen}
                                        alt={plan.nombre}
                                        className="img-fluid rounded"
                                        style={{ width: '100%', height: '250px', objectFit: 'cover' }}
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/300x250/28a745/fff?text=Plan+Solar';
                                        }}
                                    />
                                </Col>
                                <Col md={8}>
                                    <div className="mb-3">
                                        <Badge bg={getCategoriaColor(plan.categoria)} className="me-2">{plan.categoria}</Badge>
                                        <Badge bg={plan.estado === 'activo' ? 'success' : 'secondary'}>
                                            {plan.estado}
                                        </Badge>
                                    </div>
                                    
                                    <h4 className="mb-3">{plan.nombre}</h4>
                                    
                                    <div className="mb-3">
                                        <div className="d-flex align-items-center mb-2">
                                            {renderStars(plan.rating || 0)}
                                            <span className="ms-2 text-muted">({plan.rating || 0}/5)</span>
                                        </div>
                                    </div>

                                    <p className="text-muted">{plan.descripcion}</p>
                                    
                                    <div className="row text-center mt-4">
                                        <div className="col-3">
                                            <div className="h5 text-warning mb-0">
                                                <FaBolt className="me-1" />{plan.potencia}
                                            </div>
                                            <small className="text-muted">Potencia</small>
                                        </div>
                                        <div className="col-3">
                                            <div className="h5 text-primary mb-0">${(plan.precio || 0).toLocaleString()}</div>
                                            <small className="text-muted">Precio CLP</small>
                                        </div>
                                        <div className="col-3">
                                            <div className="h5 text-success mb-0">{plan.vendidos || 0}</div>
                                            <small className="text-muted">Vendidos</small>
                                        </div>
                                        <div className="col-3">
                                            <div className="h5 text-info mb-0">{plan.tiempoInstalacion}</div>
                                            <small className="text-muted">Instalación</small>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>

                    {plan.caracteristicas && (
                        <Card className="border-0 shadow-sm mt-4">
                            <Card.Header className="bg-white">
                                <h6 className="mb-0">
                                    <FaCheckCircle className="text-success me-2" />
                                    Características del Plan
                                </h6>
                            </Card.Header>
                            <Card.Body>
                                <Row>
                                    {/* Manejar cuando caracteristicas es un objeto */}
                                    {typeof plan.caracteristicas === 'object' && !Array.isArray(plan.caracteristicas) ? (
                                        Object.entries(plan.caracteristicas).map(([key, value], index) => (
                                            <Col md={6} key={index} className="mb-2">
                                                <div className="d-flex align-items-center">
                                                    <FaCheckCircle className="text-success me-2" style={{ fontSize: '0.9rem' }} />
                                                    <span><strong>{key}:</strong> {value}</span>
                                                </div>
                                            </Col>
                                        ))
                                    ) : (
                                        /* Manejar cuando caracteristicas es un array */
                                        Array.isArray(plan.caracteristicas) && plan.caracteristicas.map((caracteristica, index) => (
                                            <Col md={6} key={index} className="mb-2">
                                                <div className="d-flex align-items-center">
                                                    <FaCheckCircle className="text-success me-2" style={{ fontSize: '0.9rem' }} />
                                                    <span>{caracteristica}</span>
                                                </div>
                                            </Col>
                                        ))
                                    )}
                                </Row>
                            </Card.Body>
                        </Card>
                    )}

                    {plan.incluye && Array.isArray(plan.incluye) && (
                        <Card className="border-0 shadow-sm mt-4">
                            <Card.Header className="bg-white">
                                <h6 className="mb-0">
                                    <FaCheckCircle className="text-success me-2" />
                                    Incluye
                                </h6>
                            </Card.Header>
                            <Card.Body>
                                <Row>
                                    {plan.incluye.map((item, index) => (
                                        <Col md={6} key={index} className="mb-2">
                                            <div className="d-flex align-items-center">
                                                <FaCheckCircle className="text-success me-2" style={{ fontSize: '0.9rem' }} />
                                                <span>{item}</span>
                                            </div>
                                        </Col>
                                    ))}
                                </Row>
                            </Card.Body>
                        </Card>
                    )}

                    <Card className="border-0 shadow-sm mt-4">
                        <Card.Header className="bg-white">
                            <h6 className="mb-0">
                                <FaBolt className="text-warning me-2" />
                                Rendimiento Energético
                            </h6>
                        </Card.Header>
                        <Card.Body>
                            <Row>
                                <Col md={6} className="mb-3">
                                    <label className="form-label small text-muted">Eficiencia</label>
                                    <ProgressBar 
                                        now={plan.eficiencia || 85} 
                                        label={`${plan.eficiencia || 85}%`}
                                        variant="success"
                                    />
                                </Col>
                                <Col md={6} className="mb-3">
                                    <label className="form-label small text-muted">Ahorro Estimado</label>
                                    <ProgressBar 
                                        now={plan.ahorroEstimado || 75} 
                                        label={`${plan.ahorroEstimado || 75}%`}
                                        variant="primary"
                                    />
                                </Col>
                                <Col md={6}>
                                    <small className="text-muted">Generación mensual: ~{plan.generacionMensual || '850 kWh'}</small>
                                </Col>
                                <Col md={6}>
                                    <small className="text-muted">ROI estimado: {plan.roi || '7-9 años'}</small>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={4}>
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Header className="bg-white">
                            <h6 className="mb-0">Información de Precios</h6>
                        </Card.Header>
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted">Precio CLP</span>
                                <strong>${(plan.precio || 0).toLocaleString()}</strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted">Precio USD</span>
                                <strong>${plan.precioUSD || 0}</strong>
                            </div>
                            <hr />
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted">
                                    <FaUsers className="me-2" />
                                    Vendidos
                                </span>
                                <strong>{plan.vendidos || 0} unidades</strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted">
                                    <FaClock className="me-2" />
                                    Instalación
                                </span>
                                <strong>{plan.tiempoInstalacion}</strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-muted">
                                    <FaStar className="me-2" />
                                    Rating
                                </span>
                                <strong>{plan.rating || 0}/5</strong>
                            </div>
                        </Card.Body>
                    </Card>

                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Header className="bg-white">
                            <h6 className="mb-0">Especificaciones Técnicas</h6>
                        </Card.Header>
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="text-muted small">Potencia</span>
                                <span className="fw-bold">{plan.potencia}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="text-muted small">Tipo de instalación</span>
                                <span>{plan.tipoInstalacion || 'Residencial'}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="text-muted small">Garantía</span>
                                <span>{plan.garantia || '25 años'}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-muted small">Área requerida</span>
                                <span>{plan.areaRequerida || '~50m²'}</span>
                            </div>
                        </Card.Body>
                    </Card>

                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white">
                            <h6 className="mb-0">Acciones</h6>
                        </Card.Header>
                        <Card.Body className="d-grid gap-2">
                            <Button variant="primary">Editar Plan</Button>
                            <Button variant="outline-secondary">Duplicar</Button>
                            <Button variant="outline-info">Ver Cotizaciones</Button>
                            <Button variant="outline-warning">Pausar</Button>
                            <Button variant="outline-danger">Eliminar</Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}

export default PlanDetail;