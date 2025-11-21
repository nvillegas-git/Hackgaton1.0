import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from 'react-leaflet';

import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl; 
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});


const SafetyMap = ({ userPosition }) => {
    const [zonasSeguridadData, setZonasSeguridadData] = useState(null);

    const defaultCenter = [-33.047, -71.613]; 
    const center = userPosition ? [userPosition.user_lat, userPosition.user_lon] : defaultCenter;

    useEffect(() => {
        let mounted = true;
        fetch('/zones_seguridad.geojson')
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then((data) => {
                if (mounted) setZonasSeguridadData(data);
            })
            .catch((err) => {
                console.warn('No se pudo cargar zones_seguridad.geojson:', err.message);
            });
        return () => { mounted = false; };
    }, []);

    const geoJsonStyle = {
        color: '#4CAF50',
        weight: 3,
        opacity: 0.7,
        fillColor: '#81C784',
        fillOpacity: 0.3
    };

    return (
        <div className="map-container-wrapper container">
            <h2>🗺️ Mapa de Zonas Seguras</h2>
            <div className="map-embed">
                <MapContainer 
                    key={center.join('-')}
                    center={center} 
                    zoom={userPosition ? 14 : 10} 
                    scrollWheelZoom={true} 
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {userPosition && (
                        <Marker position={center}>
                            <Popup>
                                **Tu ubicación**. <br /> Riesgo: **{userPosition.resultado.riesgo}**
                            </Popup>
                        </Marker>
                    )}

                    {zonasSeguridadData && (
                        <GeoJSON 
                            data={zonasSeguridadData} 
                            style={geoJsonStyle}
                            onEachFeature={(feature, layer) => {
                                 if (feature.properties && feature.properties.nombre) {
                                    layer.bindPopup(`Zona Segura: ${feature.properties.nombre}`);
                                } else {
                                    layer.bindPopup('Zona Segura (Cota de Seguridad)');
                                }
                            }}
                        />
                    )}
                </MapContainer>
            </div>
            <p className="map-footer">
                Las áreas sombreadas en verde indican las zonas seguras (refugios o cotas de evacuación).
            </p>
        </div>
    );
};

export default SafetyMap;
