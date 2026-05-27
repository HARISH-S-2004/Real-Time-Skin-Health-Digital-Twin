/**
 * Skin Health Digital Twin - API Configuration
 * Update this IP address to match your computer's local network IP
 * so the mobile app can connect to the backend server.
 */

// Current Machine IP Updated: 10.56.191.72
// NOTE: Use '10.0.2.2' if you are using the Android Emulator
export const BASE_IP = '10.56.191.72';
export const BASE_URL = `http://${BASE_IP}:8000`;
export const API_URL = `${BASE_URL}/api`;

export default {
    BASE_IP,
    BASE_URL,
    API_URL,
};
