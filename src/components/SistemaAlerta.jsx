import React, { useState, useEffect } from 'react';
import { obtenerRiesgoCercano } from '../logicaRiesgo';

const SistemaAlerta = ({ onRiesgoCalculado }) => {
    // Estado inicial: CARGANDO
    const [alerta, setAlerta] = useState({ riesgo: 'CARGANDO', mensaje: 'Obteniendo ubicación...' });
    const [checklistAbierto, setChecklistAbierto] = useState(false);

    // --- EFECTO DE CÁLCULO DE RIESGO (Simulado) ---
    useEffect(() => {
        // Simulamos la geolocalización del usuario
        const simulatedGeolocation = () => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const user_lat = -33.001; 
                    const user_lon = -71.501;
                    resolve({ coords: { latitude: user_lat, longitude: user_lon } });
                }, 1200);
            });
        };

        const fetchData = async () => {
            setAlerta({ riesgo: 'CARGANDO', mensaje: 'Obteniendo ubicación y calculando riesgo...' });
            try {
                // Cargar datos de riesgo desde public (fetch en runtime)
                const datosResp = await fetch('/datos_riesgo_historico.json');
                if (!datosResp.ok) throw new Error(`HTTP ${datosResp.status}`);
                const datosRiesgo = await datosResp.json();

                const position = await simulatedGeolocation();
                const user_lat = position.coords.latitude;
                const user_lon = position.coords.longitude;

                const resultado = obtenerRiesgoCercano(user_lat, user_lon, datosRiesgo);
                setAlerta(resultado);

                onRiesgoCalculado({ user_lat, user_lon, resultado });

            } catch (error) {
                setAlerta({ riesgo: 'ERROR', mensaje: `Fallo al obtener ubicación o calcular riesgo: ${error.message}` });
            }
        };

        fetchData();
    }, [onRiesgoCalculado]);


    // 
    // --- RENDERIZADO VISUAL DE ALERTA ---
    //
    const renderAlerta = () => {
        const riesgoClass = `riesgo-${alerta.riesgo}`;
        let icon = '⏳';

        if (alerta.riesgo === 'ALTO') icon = '🚨';
        else if (alerta.riesgo === 'MEDIO') icon = '⚠️';
        else if (alerta.riesgo === 'BAJO') icon = '✅';
        else if (alerta.riesgo === 'ERROR') icon = '❌';

        return (
            <div className={`alerta-box ${riesgoClass}`}>
                <h2>
                    {icon} {alerta.riesgo === 'CARGANDO' ? alerta.mensaje : `Nivel de Riesgo Histórico: ${alerta.riesgo}`}
                </h2>

                {alerta.riesgo !== 'CARGANDO' && alerta.riesgo !== 'ERROR' && (
                    <>
                        {alerta.evento_referencia && <p><strong>Evento Referencia:</strong> {alerta.evento_referencia}</p>}
                        {alerta.distancia_km && <p><strong>Distancia:</strong> {alerta.distancia_km} km</p>}
                        {alerta.altura_max_m && <p><strong>Altura Máx. Estimada:</strong> {alerta.altura_max_m} m</p>}
                        {alerta.tiempo_evacuacion_min && <p><strong>Tiempo Evac. Estimado:</strong> {alerta.tiempo_evacuacion_min} min</p>}
                        <p style={{ marginTop: '16px', fontWeight: 'bold' }}>{alerta.recomendacion}</p>
                    </>
                )}
                {alerta.riesgo === 'ERROR' && <p>{alerta.mensaje}</p>}

                {alerta.riesgo !== 'CARGANDO' && (
                    <button 
                        onClick={() => setChecklistAbierto(!checklistAbierto)} 
                        className="checklist-button"
                    >
                        {checklistAbierto ? 'Ocultar Checklist' : 'Mostrar Checklist de Emergencia'}
                    </button>
                )}
            </div>
        );
    };

    // 
    // --- RENDERIZADO VISUAL DE CHECKLIST ---
    //
    const renderChecklist = () => (
        <div className="checklist-container">
            <h3>✅ Checklist de Evacuación</h3>
            <ul>
                <li>Linterna y radio a pilas con baterías de repuesto.</li>
                <li>Agua potable y alimentos no perecibles (72 horas).</li>
                <li>Botiquín de primeros auxilios y medicinas personales.</li>
                <li>Documentos de identificación, copias importantes y dinero en efectivo.</li>
                <li>**Ubicar la Ruta de Evacuación más cercana y practicarla.**</li>
                <li>**Dirigirse a la Zona Segura (cota 30m o según mapa) inmediatamente.**</li>
                <li>Teléfono de emergencia: <span style={{ fontWeight: 'bold', color: 'red' }}>137 (Armada)</span>.</li>
            </ul>
        </div>
    );

    return (
        <div className="container">
            <h1 className="title">
                PWA: Alerta de Riesgo Costero
            </h1>
            {renderAlerta()}
            {checklistAbierto && renderChecklist()}
            <p style={{ marginTop: '32px', textAlign: 'center', color: '#666', fontSize: '0.875rem' }}>
                Esta alerta se basa en el registro de los **peores escenarios históricos** conocidos en tu proximidad.
            </p>
        </div>
    );
};

export default SistemaAlerta;