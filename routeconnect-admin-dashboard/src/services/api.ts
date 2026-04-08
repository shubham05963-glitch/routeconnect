const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "https://routeconnect-backend.onrender.com";

export const apiService = {
  async getHealth() {
    const response = await fetch(`${BACKEND_URL}/health`);
    return response.json();
  },

  async getDrivers() {
    const response = await fetch(`${BACKEND_URL}/api/drivers`);
    return response.json();
  },

  async getBuses() {
    const response = await fetch(`${BACKEND_URL}/api/buses`);
    return response.json();
  },

  async getRoutes() {
    const response = await fetch(`${BACKEND_URL}/api/routes`);
    return response.json();
  },

  async createDriver(driverData: any) {
    const response = await fetch(`${BACKEND_URL}/api/drivers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(driverData),
    });
    return response.json();
  },

  async createBus(busData: any) {
    const response = await fetch(`${BACKEND_URL}/api/buses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(busData),
    });
    return response.json();
  },
};
