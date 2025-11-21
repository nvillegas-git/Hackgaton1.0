// src/logicaRiesgo.js

// Distancia máxima para considerarse 'en riesgo' (5.0 km)
export const UMBRAL_DISTANCIA_KM = 5.0; 
const RADIO_TIERRA_KM = 6371; 

/**
 * Convierte grados a radianes.
 * @param {number} degrees 
 * @returns {number}
 */
function toRad(degrees) {
    return degrees * (Math.PI / 180);
}

/**
 * Implementación de la fórmula de Haversine para calcular distancia en km.
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const radLat1 = toRad(lat1);
    const radLat2 = toRad(lat2);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(radLat1) * Math.cos(radLat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return RADIO_TIERRA_KM * c; 
}


/**
 * Busca el registro de riesgo histórico más cercano dentro del umbral.
 * @param {number} user_lat Latitud del usuario.
 * @param {number} user_lon Longitud del usuario.
 * @param {Array<Object>} datos_historicos Array con los datos de riesgo (cargados del JSON).
 * @returns {Object} La mejor coincidencia o un objeto de riesgo bajo/error.
 */
export function obtenerRiesgoCercano(user_lat, user_lon, datos_historicos) {
    if (!datos_historicos || datos_historicos.length === 0) {
        return { "riesgo": "ERROR", "mensaje": "DATOS_HISTORICOS_VACÍOS" };
    }

    try {
        let mejorCoincidencia = null;
        let minDistance = Infinity; 

        for (const registro of datos_historicos) {
            const { lat, lon, riesgo, altura_max_m, tiempo_llegada_min, recomendacion, evento } = registro;

            const distance_km = haversineDistance(user_lat, user_lon, lat, lon);

            if (distance_km < minDistance && distance_km <= UMBRAL_DISTANCIA_KM) {
                minDistance = distance_km;
                mejorCoincidencia = {
                    "riesgo": riesgo,
                    "altura_max_m": altura_max_m,
                    "tiempo_evacuacion_min": tiempo_llegada_min,
                    "recomendacion": recomendacion,
                    "distancia_km": Math.round(minDistance * 100) / 100, // Redondear a 2 decimales
                    "evento_referencia": evento
                };
            }
        }

        if (mejorCoincidencia) {
            return mejorCoincidencia;
        } else {
            return {
                "riesgo": "BAJO", 
                "mensaje": `Ubicación fuera del área de riesgo histórico conocido (>${UMBRAL_DISTANCIA_KM} km).`,
                "recomendacion": "Mantenerse atento a las alertas oficiales."
            };
        }

    } catch (e) {
        console.error("Error en la lógica de búsqueda:", e);
        return { "riesgo": "ERROR", "mensaje": `LÓGICA_DE_BÚSQUEDA_FALLIDA: ${e.message}` };
    }
}
