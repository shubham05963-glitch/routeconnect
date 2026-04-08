import React, { useState, useEffect } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { 
  Map as MapIcon, 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  X, 
  MapPin, 
  Navigation,
  Loader2,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Routes() {
  const [routes, setRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Form state
  const [formData, setFormData] = useState({
    route_name: "",
    start_point: "",
    end_point: "",
    stops: [] as string[]
  });
  const [newStop, setNewStop] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const fetchRoutes = async () => {
    const isBypass = localStorage.getItem("admin_bypass") === "true";
    if (isBypass) {
      setRoutes([
        { id: "route-1", route_name: "Delhi-Noida Express", start_point: "Connaught Place", end_point: "Noida Sector 62", stops: ["Akshardham", "Mayur Vihar", "Botanical Garden"], createdAt: new Date().toISOString() },
        { id: "route-2", route_name: "Gurgaon Shuttle", start_point: "Dhaula Kuan", end_point: "Cyber Hub", stops: ["Mahipalpur", "IFFCO Chowk", "MG Road"], createdAt: new Date().toISOString() },
        { id: "route-3", route_name: "Airport Link", start_point: "New Delhi Station", end_point: "IGI Airport T3", stops: ["Shivaji Stadium", "Dhaula Kuan", "Aerocity"], createdAt: new Date().toISOString() },
      ]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "routes"));
      const routesList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRoutes(routesList);
    } catch (error) {
      console.error("Error fetching routes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const handleAddRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      await addDoc(collection(db, "routes"), {
        ...formData,
        createdAt: new Date().toISOString()
      });

      setIsModalOpen(false);
      setFormData({ route_name: "", start_point: "", end_point: "", stops: [] });
      fetchRoutes();
    } catch (error) {
      console.error("Error adding route:", error);
    } finally {
      setFormLoading(false);
    }
  };

  const addStop = () => {
    if (newStop.trim()) {
      setFormData({ ...formData, stops: [...formData.stops, newStop.trim()] });
      setNewStop("");
    }
  };

  const removeStop = (index: number) => {
    const updatedStops = formData.stops.filter((_, i) => i !== index);
    setFormData({ ...formData, stops: updatedStops });
  };

  const handleDeleteRoute = async (id: string) => {
    if (!confirm("Are you sure you want to delete this route?")) return;
    try {
      await deleteDoc(doc(db, "routes", id));
      fetchRoutes();
    } catch (error) {
      console.error("Error deleting route:", error);
    }
  };

  const filteredRoutes = routes.filter(r => 
    r.route_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Route Management</h1>
          <p className="text-gray-500 font-medium">Define paths, stops, and service areas.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Create New Route
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by route name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
            />
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {loading ? (
            <div className="py-12 text-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <p className="text-gray-500 mt-2 font-medium">Loading routes...</p>
            </div>
          ) : filteredRoutes.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 font-medium">No routes found.</p>
            </div>
          ) : (
            filteredRoutes.map((route) => (
              <div key={route.id} className="p-6 hover:bg-gray-50 transition-colors group">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                        <Navigation className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">{route.route_name}</h3>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-green-500" />
                        {route.start_point}
                      </div>
                      <ChevronRight className="w-4 h-4" />
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-red-500" />
                        {route.end_point}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Stops ({route.stops?.length || 0})</p>
                    <div className="flex flex-wrap gap-2">
                      {route.stops?.map((stop: string, i: number) => (
                        <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-md">
                          {stop}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteRoute(route.id)}
                      className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Route Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h2 className="text-xl font-bold text-gray-900">Create New Route</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleAddRoute} className="p-6 space-y-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Route Name</label>
                    <input
                      type="text"
                      required
                      value={formData.route_name}
                      onChange={(e) => setFormData({ ...formData, route_name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      placeholder="e.g. Downtown Express"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Start Point</label>
                      <input
                        type="text"
                        required
                        value={formData.start_point}
                        onChange={(e) => setFormData({ ...formData, start_point: e.target.value })}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="Central Station"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">End Point</label>
                      <input
                        type="text"
                        required
                        value={formData.end_point}
                        onChange={(e) => setFormData({ ...formData, end_point: e.target.value })}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="Airport Terminal"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Stops</label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={newStop}
                        onChange={(e) => setNewStop(e.target.value)}
                        className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="Add a stop..."
                      />
                      <button
                        type="button"
                        onClick={addStop}
                        className="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 bg-gray-50 rounded-xl border border-gray-100">
                      {formData.stops.length === 0 && <p className="text-xs text-gray-400 italic">No stops added yet.</p>}
                      {formData.stops.map((stop, i) => (
                        <span key={i} className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-gray-200 text-gray-700 text-xs font-bold rounded-lg">
                          {stop}
                          <button type="button" onClick={() => removeStop(i)} className="text-gray-400 hover:text-red-500">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Route"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
