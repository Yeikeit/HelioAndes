import React from 'react';
import NavbarHelio from '../components/NavbarHelio';
import Hero from '../components/Hero';
import Servicios from '../components/Servicios';
import Soluciones from '../components/Soluciones';
import CalculadoraIntegral from '../components/CalculadoraIntegral';
import Planes from '../components/Planes';
import Testimonios from '../components/Testimonios';
import FAQ from '../components/FAQ';
import Contacto from '../components/Contacto';
import Footer from '../components/Footer';
import opcionesSelects from '../db-mock/opciones';

function HomePage() {
    return (
        <div>
            <NavbarHelio />
            <div id="home">
                <Hero />
            </div>
            <div id="servicios">
                <Servicios />
            </div>
            <div id="soluciones">
                <Soluciones />
            </div>
            <div id="calculadora-integral">
                <CalculadoraIntegral opcionesSelects={opcionesSelects} />
            </div>
            <div id="planes">
                <Planes />
            </div>
            <div id="testimonios">
                <Testimonios />
            </div>
            <div id="faq">
                <FAQ />
            </div>
            <div id="contacto">
                <Contacto />
            </div>
            <Footer />
        </div>
    );
}

export default HomePage;