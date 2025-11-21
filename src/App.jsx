import React, { useState } from 'react';
import SistemaAlerta from './components/SistemaAlerta';
import SafetyMap from './components/SafetyMap';
import './index.css'; // Importa estilos base
import './App.css'; // Importa estilos específicos de la app (layout, paneles, mapa, checklist)

function App() {
    // Almacena la ubicación del usuario y el resultado del riesgo para pasárselo al mapa
    const [userLocation, setUserLocation] = useState(null);

    const handleRiesgoCalculado = (data) => {
        setUserLocation(data);
    };

    return (
        <div className="app-shell">
            <header className="app-header">
                <h1 className="title">PWA: Alerta de Riesgo Costero</h1>
            </header>

            <main className="app-container">
                <div className="app-grid">
                    <aside className="panel">
                        <SistemaAlerta onRiesgoCalculado={handleRiesgoCalculado} />
                    </aside>

                    <section className="map-area">
                        <SafetyMap userPosition={userLocation} />
                    </section>
                </div>
            </main>
        </div>
    );
}

export default App;