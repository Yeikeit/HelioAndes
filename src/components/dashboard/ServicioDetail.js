import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import { FaArrowLeft, FaStar, FaCalendarAlt, FaDollarSign, FaUsers, FaCheckCircle } from 'react-icons/fa';
import { serviciosAPI } from '../../services/api';

function ServicioDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [servicio, setServicio] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        const abortController = new AbortController();

        const fetchServicio = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await serviciosAPI.getById(id, { signal: abortController.signal });
                
                if (isMountedRef.current) {
                    setServicio(data);
                }
            } catch (err) {
                if (err.name !== 'AbortError' && err.name !== 'CanceledError' && isMountedRef.current) {
                    setError('Error al cargar el servicio');
                    console.error('Error fetching servicio:', err);
                }
            } finally {
                if (isMountedRef.current) {
                    setLoading(false);
                }
            }
        };

        fetchServicio();

        return () => {
            abortController.abort();
            isMountedRef.current = false;
        };
    }, [id]);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <div className="text-center">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-3">Cargando servicio...</p>
                </div>
            </div>
        );
    }

    if (error || !servicio) {
        return (
            <Alert variant="danger">
                <Alert.Heading>Error</Alert.Heading>
                <p>{error || 'Servicio no encontrado'}</p>
                <Button variant="outline-danger" onClick={() => navigate('/dashboard/servicios')}>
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

    return (
        <div>
            <Row className="mb-4">
                <Col>
                    <Button 
                        variant="outline-secondary" 
                        onClick={() => navigate('/dashboard/servicios')}
                        className="mb-3"
                    >
                        <FaArrowLeft className="me-2" />
                        Volver a Servicios
                    </Button>
                    <h1 className="h3 mb-0">{servicio.nombre}</h1>
                    <p className="text-muted">Detalles del servicio</p>
                </Col>
            </Row>

            <Row>
                <Col lg={8} className="mb-4">
                    <Card className="border-0 shadow-sm">
                        <Card.Body className="p-4">
                            <Row>
                                <Col md={4} className="mb-3">
                                    <img 
                                        src={servicio.imagen}
                                        alt={servicio.nombre}
                                        className="img-fluid rounded"
                                        style={{ width: '100%', height: '250px', objectFit: 'cover' }}
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/300x250/f0f0f0/666?text=Sin+Imagen';
                                        }}
                                    />
                                </Col>
                                <Col md={8}>
                                    <div className="mb-3">
                                        <Badge bg="primary" className="me-2">{servicio.categoria}</Badge>
                                        <Badge bg={servicio.estado === 'activo' ? 'success' : 'secondary'}>
                                            {servicio.estado}
                                        </Badge>
                                    </div>
                                    
                                    <h4 className="mb-3">{servicio.nombre}</h4>
                                    
                                    <div className="mb-3">
                                        <div className="d-flex align-items-center mb-2">
                                            {renderStars(servicio.rating || 0)}
                                            <span className="ms-2 text-muted">({servicio.rating || 0}/5)</span>
                                        </div>
                                    </div>

                                    <p className="text-muted">{servicio.descripcion}</p>
                                    
                                    <div className="row text-center mt-4">
                                        <div className="col-4">
                                            <div className="h5 text-primary mb-0">${(servicio.precio || 0).toLocaleString()}</div>
                                            <small className="text-muted">Precio</small>
                                        </div>
                                        <div className="col-4">
                                            <div className="h5 text-success mb-0">{servicio.vendidos || 0}</div>
                                            <small className="text-muted">Vendidos</small>
                                        </div>
                                        <div className="col-4">
                                            <div className="h5 text-info mb-0">{servicio.duracion}</div>
                                            <small className="text-muted">Duración</small>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>

                    {servicio.caracteristicas && (
                        <Card className="border-0 shadow-sm mt-4">
                            <Card.Header className="bg-white">
                                <h6 className="mb-0">
                                    <FaCheckCircle className="text-success me-2" />
                                    Características
                                </h6>
                            </Card.Header>
                            <Card.Body>
                                <Row>
                                    {servicio.caracteristicas.map((caracteristica, index) => (
                                        <Col md={6} key={index} className="mb-2">
                                            <div className="d-flex align-items-center">
                                                <FaCheckCircle className="text-success me-2" style={{ fontSize: '0.9rem' }} />
                                                <span>{caracteristica}</span>
                                            </div>
                                        </Col>
                                    ))}
                                </Row>
                            </Card.Body>
                        </Card>
                    )}
                </Col>

                <Col lg={4}>
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Header className="bg-white">
                            <h6 className="mb-0">Estadísticas</h6>
                        </Card.Header>
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted">
                                    <FaDollarSign className="me-2" />
                                    Precio
                                </span>
                                <strong>${(servicio.precio || 0).toLocaleString()}</strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted">
                                    <FaUsers className="me-2" />
                                    Vendidos
                                </span>
                                <strong>{servicio.vendidos || 0} unidades</strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted">
                                    <FaCalendarAlt className="me-2" />
                                    Duración
                                </span>
                                <strong>{servicio.duracion}</strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-muted">
                                    <FaStar className="me-2" />
                                    Rating
                                </span>
                                <strong>{servicio.rating || 0}/5</strong>
                            </div>
                        </Card.Body>
                    </Card>

                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white">
                            <h6 className="mb-0">Acciones</h6>
                        </Card.Header>
                        <Card.Body className="d-grid gap-2">
                            <Button variant="primary">Editar Servicio</Button>
                            <Button variant="outline-secondary">Duplicar</Button>
                            <Button variant="outline-warning">Pausar</Button>
                            <Button variant="outline-danger">Eliminar</Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}

export default ServicioDetail;