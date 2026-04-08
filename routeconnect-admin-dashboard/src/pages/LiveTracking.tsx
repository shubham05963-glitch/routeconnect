import { useState, useEffect, useRef } from "react";
import { ref, onValue } from "firebase/database";
import { rtdb, db } from "../lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { Loader2, Navigation, MapPin, Bus as BusIcon, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

// Note: In a real app, you would use @googlemaps/js-api-loader
// For this demo, we'll simulate the map or use a simplified view if API key is missing

export default function LiveTracking() {
  const [busLocations, setBusLocations] = useState<any>({});
  const [buses, setBuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const isBypass = localStorage.getItem("admin_bypass") === "true";
    
    const fetchBuses = async () => {
      if (isBypass) {
        setBuses([
          { id: "bus-1", bus_number: "DL-1PB-1234" },
          { id: "bus-2", bus_number: "DL-1PB-5678" }
        ]);
        return;
      }
      try {
        const querySnapshot = await getDocs(collection(db, "buses"));
        setBuses(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error("Error fetching buses:", err);
      }
    };

    fetchBuses();

    if (isBypass) {
      // Simulate live updates for bypass mode
      const mockLocations = {
        "bus-1": { latitude: 28.6139, longitude: 77.2090, speed: 45, timestamp: Date.now() },
        "bus-2": { latitude: 28.5355, longitude: 77.3910, speed: 38, timestamp: Date.now() }
      };
      setBusLocations(mockLocations);
      setLoading(false);
      
      // Update locations slightly every 5 seconds to simulate movement
      const interval = setInterval(() => {
        setBusLocations((prev: any) => ({
          ...prev,
          "bus-1": { ...prev["bus-1"], latitude: prev["bus-1"].latitude + (Math.random() - 0.5) * 0.001, longitude: prev["bus-1"].longitude + (Math.random() - 0.5) * 0.001, timestamp: Date.now() },
          "bus-2": { ...prev["bus-2"], latitude: prev["bus-2"].latitude + (Math.random() - 0.5) * 0.001, longitude: prev["bus-2"].longitude + (Math.random() - 0.5) * 0.001, timestamp: Date.now() }
        }));
      }, 5000);
      
      return () => clearInterval(interval);
    }

    const locationsRef = ref(rtdb, "bus_locations");
    const unsubscribe = onValue(locationsRef, (snapshot) => {
      if (snapshot.exists()) {
        setBusLocations(snapshot.val());
      }
      setLoading(false);
    }, (err) => {
      console.error("RTDB error:", err);
      setError("Failed to connect to realtime tracking server.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-6 h-[calc(100vh-120px)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Live Fleet Tracking</h1>
          <p className="text-gray-500 font-medium">Monitor all active buses in real-time on the map.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-full text-xs font-bold border border-green-100">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Live Connection Active
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden">
        {/* Map Area */}
        <div className="flex-1 bg-gray-200 rounded-3xl border border-gray-200 relative overflow-hidden shadow-inner">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50/80 backdrop-blur-sm z-10">
              <div className="text-center">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-900 font-bold">Initializing Map Engine...</p>
                <p className="text-gray-500 text-sm">Connecting to GPS satellites</p>
              </div>
            </div>
          ) : error ? (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
              <div className="max-w-sm">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-900">Tracking Offline</h3>
                <p className="text-gray-500 mt-2">{error}</p>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
              {/* Simulated Map Background */}
              <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ 
                backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', 
                backgroundSize: '40px 40px' 
              }} />
              
              <div className="text-center z-0">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400 font-medium">Live Fleet Tracking - Delhi NCR</p>
                <p className="text-xs text-gray-400 mt-1">Real-time GPS data from Firebase</p>
              </div>

              {/* Real Bus Markers */}
              {Object.entries(busLocations).map(([id, loc]: [string, any]) => (
                <motion.div
                  key={id}
                  animate={{ 
                    // Centering around Delhi (28.6139, 77.2090)
                    // We'll use a simple offset for the simulation if no real coordinates are present,
                    // but the user wants real data.
                    x: ((loc.longitude - 77.2090) * 10000) % 500 - 250, 
                    y: ((loc.latitude - 28.6139) * 10000) % 500 - 250 
                  }}
                  className="absolute p-2 bg-white rounded-full shadow-xl border-2 border-blue-600 z-20 cursor-pointer group"
                >
                  <BusIcon className="w-6 h-6 text-blue-600" />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-900 text-white px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                    Bus: {buses.find(b => b.id === id)?.bus_number || id}
                    <br />
                    Speed: {loc.speed || 0} km/h
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          
          {/* Map Controls Overlay */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <button className="p-3 bg-white rounded-xl shadow-lg text-gray-600 hover:text-blue-600 transition-colors">
              <Navigation className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="w-full lg:w-80 flex flex-col gap-4 shrink-0 overflow-y-auto pr-2">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest px-1">Active Fleet ({Object.keys(busLocations).length})</h2>
          
          {Object.keys(busLocations).length === 0 ? (
            <div className="p-6 bg-white rounded-2xl border border-gray-100 text-center">
              <p className="text-sm text-gray-500 font-medium">No buses currently broadcasting location.</p>
            </div>
          ) : (
            Object.entries(busLocations).map(([id, loc]: [string, any]) => {
              const bus = buses.find(b => b.id === id);
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-blue-200 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                        <BusIcon className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-gray-900">{bus?.bus_number || "Unknown"}</span>
                    </div>
                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase">
                      {loc.speed || 0} km/h
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-medium">Lat / Lng</span>
                      <span className="text-gray-900 font-bold font-mono">{loc.latitude?.toFixed(4)}, {loc.longitude?.toFixed(4)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-medium">Last Update</span>
                      <span className="text-gray-900 font-bold">
                        {loc.timestamp ? new Date(loc.timestamp).toLocaleTimeString() : "Just now"}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
