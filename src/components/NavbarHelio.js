import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { useNavigate, useLocation } from 'react-router-dom';

function NavbarHelio() {
    const navigate = useNavigate();
    const location = useLocation();

    const handleDashboardClick = (e) => {
        e.preventDefault();
        navigate('/dashboard');
    };

    const handleSectionClick = (e, sectionId) => {
        e.preventDefault();
        if (location.pathname.includes('/dashboard')) {
            navigate('/');
            setTimeout(() => {
                const element = document.getElementById(sectionId);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);
        } else {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    return (
        <Navbar expand="lg" className="bg-body-tertiary">
            <Container>
                <Navbar.Brand onClick={(e) => { e.preventDefault(); navigate('/'); }} style={{ cursor: 'pointer' }}>
                    <img
                        src="/assets/images/logo.png"
                        alt="HelioAndes Logo"
                        height="40"
                        className="d-inline-block align-top"
                    />
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto">
                        <Nav.Link onClick={(e) => handleSectionClick(e, 'home')}>Inicio</Nav.Link>
                        <Nav.Link onClick={(e) => handleSectionClick(e, 'servicios')}>Servicios</Nav.Link>
                        <Nav.Link onClick={(e) => handleSectionClick(e, 'soluciones')}>Soluciones</Nav.Link>
                        <Nav.Link onClick={(e) => handleSectionClick(e, 'calculadora-integral')}>DEMO</Nav.Link>
                        <Nav.Link onClick={(e) => handleSectionClick(e, 'planes')}>Planes</Nav.Link>
                        <Nav.Link onClick={(e) => handleSectionClick(e, 'testimonios')}>Testimonios</Nav.Link>
                        <Nav.Link onClick={(e) => handleSectionClick(e, 'faq')}>FAQ</Nav.Link>
                        <Nav.Link onClick={(e) => handleSectionClick(e, 'contacto')}>Contacto</Nav.Link>
                        <Nav.Link onClick={handleDashboardClick} className="fw-bold text-primary">Dashboard</Nav.Link>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}

export default NavbarHelio;