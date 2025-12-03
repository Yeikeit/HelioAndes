import React, { useState, useEffect, useRef } from 'react';
import { Row, Col, Card, Button, Badge, Form, InputGroup, Table, Alert, Spinner } from 'react-bootstrap';
import { FaSearch, FaEye, FaEdit, FaTrash, FaStar, FaPlus, FaBolt } from 'react-icons/fa';
import { planesAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';

function PlanesList() {
    const navigate = useNavigate();
    const [planes, setPlanes] = useState([]);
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

        const fetchPlanes = async () => {
            try {
                setLoading(true);
                setError(null);
                
                const data = await planesAPI.getAll({ signal: abortController.signal });
                
                setPlanes(data);
                setLoading(false);
            } catch (err) {
                if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') {
                    console.log('🔄 Petición cancelada (normal en desarrollo)');
                    return;
                }
                
                setError('Error al cargar los planes. Verifica que el servidor esté corriendo en el puerto 3002.');
                setLoading(false);
            }
        };

        fetchPlanes();

        return () => {
            abortController.abort();
        };
    }, []);

    const handleViewDetail = (plan) => {
        navigate(`/dashboard/planes/${plan.id}`);
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <div className="text-center">
                    <Spinner animation="border" variant="success" />
                    <p className="mt-3">Cargando planes...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <Alert variant="danger">
                <Alert.Heading>Error al cargar planes</Alert.Heading>
                <p>{error}</p>
                <Button variant="outline-danger" onClick={() => window.location.reload()}>
                    Reintentar
                </Button>
            </Alert>
        );
    }

    const categorias = [...new Set(planes.map(p => p.categoria))];

    const filteredPlanes = planes
        .filter(plan => 
            plan.nombre.toLowerCase().includes(searchTerm.toLowerCase()) &&
            (filterCategoria === '' || plan.categoria === filterCategoria)
        )
        .sort((a, b) => {
            switch (sortBy) {
                case 'nombre':
                    return a.nombre.localeCompare(b.nombre);
                case 'precio':
                    return (a.precio || 0) - (b.precio || 0);
                case 'potencia':
                    return parseFloat(a.potencia) - parseFloat(b.potencia);
                case 'vendidos':
                    return (b.vendidos || 0) - (a.vendidos || 0);
                case 'rating':
                    return (b.rating || 0) - (a.rating || 0);
                default:
                    return 0;
            }
        });

    return (
        <div>
            <Row className="mb-4">
                <Col md={8}>
                    <h1 className="h3 mb-0">Gestión de Planes</h1>
                    <p className="text-muted">Administra todos los planes energéticos de HelioAndes - Datos en tiempo real</p>
                </Col>
                <Col md={4} className="text-end">
                    <Button variant="primary">
                        <FaPlus className="me-2" />
                        Nuevo Plan
                    </Button>
                </Col>
            </Row>

            <Card className="border-0 shadow-sm mb-4">
                <Card.Body>
                    <Row>
                        <Col md={3} className="mb-3">
                            <InputGroup>
                                <InputGroup.Text>
                                    <FaSearch />
                                </InputGroup.Text>
                                <Form.Control
                                    type="text"
                                    placeholder="Buscar planes..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </InputGroup>
                        </Col>
                        <Col md={3} className="mb-3">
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
                        <Col md={3} className="mb-3">
                            <Form.Select 
                                value={sortBy} 
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="nombre">Ordenar por nombre</option>
                                <option value="precio">Ordenar por precio</option>
                                <option value="potencia">Ordenar por potencia</option>
                                <option value="vendidos">Ordenar por ventas</option>
                                <option value="rating">Ordenar por rating</option>
                            </Form.Select>
                        </Col>
                        <Col md={3} className="mb-3">
                            <div className="d-flex align-items-center h-100">
                                <small className="text-muted">
                                    {filteredPlanes.length} de {planes.length} planes
                                </small>
                            </div>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            <Row className="mb-4">
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h4 className="text-primary">{planes.length}</h4>
                            <p className="text-muted mb-0">Total Planes</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h4 className="text-success">{planes.filter(p => p.estado === 'activo').length}</h4>
                            <p className="text-muted mb-0">Activos</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h4 className="text-info">{planes.reduce((acc, p) => acc + (p.vendidos || 0), 0)}</h4>
                            <p className="text-muted mb-0">Total Ventas</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h4 className="text-warning">${planes.reduce((acc, p) => acc + ((p.precio || 0) * (p.vendidos || 0)), 0).toLocaleString()}</h4>
                            <p className="text-muted mb-0">Ingresos</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Card className="border-0 shadow-sm">
                <Card.Header className="bg-white border-0">
                    <h6 className="m-0">Planes ({filteredPlanes.length})</h6>
                </Card.Header>
                <Card.Body className="p-0">
                    {filteredPlanes.length === 0 ? (
                        <div className="text-center py-5">
                            <p className="text-muted">No se encontraron planes</p>
                        </div>
                    ) : (
                        <Table responsive hover className="mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th>Plan</th>
                                    <th>Categoría</th>
                                    <th>Potencia</th>
                                    <th>Precio</th>
                                    <th>Ventas</th>
                                    <th>Rating</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPlanes.map((plan) => (
                                    <tr key={plan.id}>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <img 
                                                    src={plan.imagen} 
                                                    alt={plan.nombre}
                                                    className="rounded me-3"
                                                    style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                                    onError={(e) => {
                                                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjZjBmMGYwIi8+CjxwYXRoIGQ9Ik0yMCAyMEMyMiAyMCAyNCAyMiAyNCAyNFYyOEMyNCAzMCAyMiAzMiAyMCAzMkgxNkMxNCAzMiAxMiAzMCAxMiAyOFYyNEMxMiAyMiAxNCAyMCAxNiAyMEgyMFoiIGZpbGw9IiNjY2MiLz4KPC9zdmc+';
                                                    }}
                                                />
                                                <div>
                                                    <div className="fw-bold">{plan.nombre}</div>
                                                    <div className="text-muted small">{plan.tiempoInstalacion}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <Badge bg={
                                                plan.categoria === 'Residencial' ? 'primary' :
                                                plan.categoria === 'Comercial' ? 'success' : 
                                                plan.categoria === 'Industrial' ? 'warning' : 'secondary'
                                            }>{plan.categoria}</Badge>
                                        </td>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <FaBolt className="text-warning me-2" style={{ fontSize: '0.8rem' }} />
                                                <strong>{plan.potencia}</strong>
                                            </div>
                                        </td>
                                        <td>
                                            <div>
                                                <div className="fw-bold">${(plan.precio || 0).toLocaleString()}</div>
                                                <div className="text-muted small">${plan.precioUSD} USD</div>
                                            </div>
                                        </td>
                                        <td>{plan.vendidos || 0} unidades</td>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                {[1,2,3,4,5].map(i => (
                                                    <FaStar 
                                                        key={i} 
                                                        className={i <= (plan.rating || 0) ? 'text-warning' : 'text-muted'} 
                                                        style={{ fontSize: '0.8rem' }}
                                                    />
                                                ))}
                                                <span className="ms-2 small text-muted">{plan.rating || 0}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <Badge bg={
                                                plan.estado === 'activo' ? 'success' :
                                                plan.estado === 'pausado' ? 'warning' : 'secondary'
                                            }>{plan.estado}</Badge>
                                        </td>
                                        <td>
                                            <div className="d-flex gap-2">
                                                <Button 
                                                    variant="outline-primary" 
                                                    size="sm"
                                                    onClick={() => handleViewDetail(plan)}
                                                    title="Ver detalle"
                                                >
                                                    <FaEye />
                                                </Button>
                                                <Button variant="outline-secondary" size="sm" title="Editar">
                                                    <FaEdit />
                                                </Button>
                                                <Button variant="outline-danger" size="sm" title="Eliminar">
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

export default PlanesList;