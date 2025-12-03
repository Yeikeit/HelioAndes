import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Card, Button, Badge, Form, InputGroup, Table, Alert, Spinner } from 'react-bootstrap';
import { FaSearch, FaEye, FaEdit, FaTrash, FaStar, FaPlus } from 'react-icons/fa';
import { serviciosAPI } from '../../services/api';

function ServiciosList() {
    const navigate = useNavigate();
    const [servicios, setServicios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategoria, setFilterCategoria] = useState('');
    const [sortBy, setSortBy] = useState('nombre');
    const fetchAttempted = useRef(false);

    useEffect(() => {
        if (fetchAttempted.current) return;
        fetchAttempted.current = true;

        const abortController = new AbortController();

        const fetchServicios = async () => {
            try {
                console.log('📡 Fetching servicios...');
                setLoading(true);
                setError(null);
                
                const data = await serviciosAPI.getAll({ signal: abortController.signal });
                
                setServicios(data);
                setLoading(false);
            } catch (err) {
                if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') {
                    return;
                }
                
                setError('Error al cargar los servicios. Verifica que el servidor esté corriendo en el puerto 3002.');
                setLoading(false);
            }
        };

        fetchServicios();

        return () => {
            abortController.abort();
        };
    }, []);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <div className="text-center">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-3">Cargando servicios...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <Alert variant="danger">
                <Alert.Heading>Error al cargar servicios</Alert.Heading>
                <p>{error}</p>
                <Button variant="outline-danger" onClick={() => window.location.reload()}>
                    Reintentar
                </Button>
            </Alert>
        );
    }

    const categorias = [...new Set(servicios.map(s => s.categoria))];

    const filteredServicios = servicios
        .filter(servicio => 
            servicio.nombre.toLowerCase().includes(searchTerm.toLowerCase()) &&
            (filterCategoria === '' || servicio.categoria === filterCategoria)
        )
        .sort((a, b) => {
            switch (sortBy) {
                case 'nombre':
                    return a.nombre.localeCompare(b.nombre);
                case 'precio':
                    return (a.precio || 0) - (b.precio || 0);
                case 'vendidos':
                    return (b.vendidos || 0) - (a.vendidos || 0);
                case 'rating':
                    return (b.rating || 0) - (a.rating || 0);
                default:
                    return 0;
            }
        });

    const getEstadoBadge = (estado) => {
        const variants = {
            'activo': 'success',
            'inactivo': 'secondary',
            'pausado': 'warning'
        };
        return <Badge bg={variants[estado] || 'secondary'}>{estado}</Badge>;
    };

    const renderStars = (rating) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <FaStar 
                    key={i} 
                    className={i <= rating ? 'text-warning' : 'text-muted'} 
                    style={{ fontSize: '0.8rem' }}
                />
            );
        }
        return stars;
    };

    const handleViewDetail = (servicio) => {
        navigate(`/dashboard/servicios/${servicio.id}`);
    };

    return (
        <div>
            <Row className="mb-4">
                <Col md={8}>
                    <h1 className="h3 mb-0">Gestión de Servicios</h1>
                    <p className="text-muted">Administra todos los servicios de HelioAndes - Datos en tiempo real</p>
                </Col>
                <Col md={4} className="text-end">
                    <Button variant="primary">
                        <FaPlus className="me-2" />
                        Nuevo Servicio
                    </Button>
                </Col>
            </Row>

            <Card className="border-0 shadow-sm mb-4">
                <Card.Body>
                    <Row>
                        <Col md={4} className="mb-3">
                            <InputGroup>
                                <InputGroup.Text>
                                    <FaSearch />
                                </InputGroup.Text>
                                <Form.Control
                                    type="text"
                                    placeholder="Buscar servicios..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </InputGroup>
                        </Col>
                        <Col md={4} className="mb-3">
                            <Form.Select 
                                value={filterCategoria} 
                                onChange={(e) => setFilterCategoria(e.target.value)}
                            >
                                <option value="">Todas las categorías</option>
                                {categorias.map(categoria => (
                                    <option key={categoria} value={categoria}>{categoria}</option>
                                ))}
                            </Form.Select>
                        </Col>
                        <Col md={4} className="mb-3">
                            <Form.Select 
                                value={sortBy} 
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="nombre">Ordenar por nombre</option>
                                <option value="precio">Ordenar por precio</option>
                                <option value="vendidos">Ordenar por ventas</option>
                                <option value="rating">Ordenar por rating</option>
                            </Form.Select>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            <Row className="mb-4">
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h4 className="text-primary">{servicios.length}</h4>
                            <p className="text-muted mb-0">Total Servicios</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h4 className="text-success">{servicios.filter(s => s.estado === 'activo').length}</h4>
                            <p className="text-muted mb-0">Activos</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h4 className="text-info">{servicios.reduce((acc, s) => acc + (s.vendidos || 0), 0)}</h4>
                            <p className="text-muted mb-0">Total Ventas</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h4 className="text-warning">${servicios.reduce((acc, s) => acc + ((s.precio || 0) * (s.vendidos || 0)), 0).toLocaleString()}</h4>
                            <p className="text-muted mb-0">Ingresos</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Card className="border-0 shadow-sm">
                <Card.Header className="bg-white border-0">
                    <h6 className="m-0">Servicios ({filteredServicios.length})</h6>
                </Card.Header>
                <Card.Body className="p-0">
                    {filteredServicios.length === 0 ? (
                        <div className="text-center py-5">
                            <p className="text-muted">No se encontraron servicios</p>
                        </div>
                    ) : (
                        <Table responsive hover className="mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th>Servicio</th>
                                    <th>Categoría</th>
                                    <th>Precio</th>
                                    <th>Ventas</th>
                                    <th>Rating</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredServicios.map((servicio) => (
                                    <tr key={servicio.id}>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <img 
                                                    src={servicio.imagen} 
                                                    alt={servicio.nombre}
                                                    className="rounded me-3"
                                                    style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                                    onError={(e) => {
                                                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjZjBmMGYwIi8+CjxwYXRoIGQ9Ik0yMCAyMEMyMiAyMCAyNCAyMiAyNCAyNFYyOEMyNCAzMCAyMiAzMiAyMCAzMkgxNkMxNCAzMiAxMiAzMCAxMiAyOFYyNEMxMiAyMiAxNCAyMCAxNiAyMEgyMFoiIGZpbGw9IiNjY2MiLz4KPC9zdmc+';
                                                    }}
                                                />
                                                <div>
                                                    <div className="fw-bold">{servicio.nombre}</div>
                                                    <div className="text-muted small">{servicio.duracion}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <Badge bg="outline-secondary">{servicio.categoria}</Badge>
                                        </td>
                                        <td className="fw-bold">${(servicio.precio || 0).toLocaleString()}</td>
                                        <td>{servicio.vendidos || 0} unidades</td>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                {renderStars(servicio.rating || 0)}
                                                <span className="ms-2 small text-muted">{servicio.rating || 0}</span>
                                            </div>
                                        </td>
                                        <td>{getEstadoBadge(servicio.estado)}</td>
                                        <td>
                                            <div className="d-flex gap-2">
                                                <Button 
                                                    variant="outline-primary" 
                                                    size="sm"
                                                    onClick={() => handleViewDetail(servicio)}
                                                    title="Ver detalle"
                                                >
                                                    <FaEye />
                                                </Button>
                                                <Button variant="outline-secondary" size="sm">
                                                    <FaEdit />
                                                </Button>
                                                <Button variant="outline-danger" size="sm">
                                                    <FaTrash />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>
        </div>
    );
}

export default ServiciosList;