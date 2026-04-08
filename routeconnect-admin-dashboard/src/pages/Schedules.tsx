import React, { useState, useEffect } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { 
  Calendar, 
  Plus, 
  Search, 
  Trash2, 
  X, 
  Clock, 
  Bus as BusIcon, 
  Users, 
  Map as MapIcon,
  Loader2,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Schedules() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    bus_id: "",
    driver_id: "",
    route_id: "",
    start_time: "",
    end_time: ""
  });
  const [formLoading, setFormLoading] = useState(false);

  const fetchData = async () => {
    const isBypass = localStorage.getItem("admin_bypass") === "true";
    if (isBypass) {
      const mockBuses = [
        { id: "bus-1", bus_number: "DL-1PB-1234" },
        { id: "bus-2", bus_number: "DL-1PB-5678" }
      ];
      const mockDrivers = [
        { id: "drv-1", name: "Rahul Sharma" },
        { id: "drv-2", name: "Amit Kumar" }
      ];
      const mockRoutes = [
        { id: "route-1", route_name: "Delhi-Noida Express" },
        { id: "route-2", route_name: "Gurgaon Shuttle" }
      ];
      const mockSchedules = [
        { id: "sch-1", bus_id: "bus-1", driver_id: "drv-1", route_id: "route-1", start_time: "08:00", end_time: "09:30" },
        { id: "sch-2", bus_id: "bus-2", driver_id: "drv-2", route_id: "route-2", start_time: "09:00", end_time: "10:30" }
      ];

      setBuses(mockBuses);
      setDrivers(mockDrivers);
      setRoutes(mockRoutes);
      setSchedules(mockSchedules);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [schedulesSnap, busesSnap, driversSnap, routesSnap] = await Promise.all([
        getDocs(collection(db, "schedules")),
        getDocs(collection(db, "buses")),
        getDocs(query(collection(db, "users"), where("role", "==", "driver"))),
        getDocs(collection(db, "routes"))
      ]);

      setSchedules(schedulesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setBuses(busesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setDrivers(driversSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setRoutes(routesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      await addDoc(collection(db, "schedules"), {
        ...formData,
        createdAt: new Date().toISOString()
      });

      setIsModalOpen(false);
      setFormData({ bus_id: "", driver_id: "", route_id: "", start_time: "", end_time: "" });
      fetchData();
    } catch (error) {
      console.error("Error adding schedule:", error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    if (!confirm("Are you sure you want to delete this schedule?")) return;
    try {
      await deleteDoc(doc(db, "schedules", id));
      fetchData();
    } catch (error) {
      console.error("Error deleting schedule:", error);
    }
  };

  const getBusNumber = (id: string) => buses.find(b => b.id === id)?.bus_number || "Unknown Bus";
  const getDriverName = (id: string) => drivers.find(d => d.id === id)?.name || "Unknown Driver";
  const getRouteName = (id: string) => routes.find(r => r.id === id)?.route_name || "Unknown Route";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Trip Scheduling</h1>
          <p className="text-gray-500 font-medium">Assign drivers and buses to routes and time slots.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Create New Schedule
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Bus & Driver</th>
                <th className="px-6 py-4">Time Slot</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
                    <p className="text-gray-500 mt-2 font-medium">Loading schedules...</p>
                  </td>
                </tr>
              ) : schedules.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <p className="text-gray-500 font-medium">No schedules found.</p>
                  </td>
                </tr>
              ) : (
                schedules.map((schedule) => (
                  <tr key={schedule.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                          <MapIcon className="w-5 h-5" />
                        </div>
                        <p className="font-bold text-gray-900">{getRouteName(schedule.route_id)}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                          <BusIcon className="w-3.5 h-3.5 text-gray-400" />
                          {getBusNumber(schedule.bus_id)}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                          <Users className="w-3.5 h-3.5 text-gray-400" />
                          {getDriverName(schedule.driver_id)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                        <Clock className="w-4 h-4 text-blue-500" />
                        {schedule.start_time} - {schedule.end_time}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-50 text-green-600">
                        Scheduled
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeleteSchedule(schedule.id)}
                        className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Schedule Modal */}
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
                <h2 className="text-xl font-bold text-gray-900">Create New Schedule</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleAddSchedule} className="p-6 space-y-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Select Route</label>
                    <select
                      required
                      value={formData.route_id}
                      onChange={(e) => setFormData({ ...formData, route_id: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    >
                      <option value="">Choose a route...</option>
                      {routes.map(r => <option key={r.id} value={r.id}>{r.route_name}</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Select Bus</label>
                      <select
                        required
                        value={formData.bus_id}
                        onChange={(e) => setFormData({ ...formData, bus_id: e.target.value })}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      >
                        <option value="">Choose a bus...</option>
                        {buses.map(b => <option key={b.id} value={b.id}>{b.bus_number}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Select Driver</label>
                      <select
                        required
                        value={formData.driver_id}
                        onChange={(e) => setFormData({ ...formData, driver_id: e.target.value })}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      >
                        <option value="">Choose a driver...</option>
                        {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Start Time</label>
                      <input
                        type="time"
                        required
                        value={formData.start_time}
                        onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">End Time</label>
                      <input
                        type="time"
                        required
                        value={formData.end_time}
                        onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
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
                    {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Schedule"}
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
