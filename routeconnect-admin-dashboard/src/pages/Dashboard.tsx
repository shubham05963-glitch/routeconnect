import { useState, useEffect } from "react";
import { collection, getDocs, query, limit, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import { apiService } from "../services/api";
import { 
  Users, 
  Bus, 
  Map as MapIcon, 
  Calendar, 
  TrendingUp, 
  TrendingDown,
  ArrowUpRight,
  Loader2,
  Server
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { motion } from "motion/react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    drivers: 0,
    buses: 0,
    routes: 0,
    schedules: 0
  });
  const [backendStatus, setBackendStatus] = useState<string>("Checking...");
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      const isBypass = localStorage.getItem("admin_bypass") === "true";
      
      if (isBypass) {
        // Use mock data for bypass mode
        setStats({
          drivers: 12,
          buses: 8,
          routes: 15,
          schedules: 42
        });
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        setChartData(days.map(day => ({
          name: day,
          trips: Math.floor(Math.random() * 20) + 30,
          active: Math.floor(Math.random() * 5) + 5
        })));
        setBackendStatus("Online (Bypass)");
        setLoading(false);
        return;
      }

      try {
        const [driversSnap, busesSnap, routesSnap, schedulesSnap] = await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(collection(db, "buses")),
          getDocs(collection(db, "routes")),
          getDocs(collection(db, "schedules"))
        ]);

        setStats({
          drivers: driversSnap.docs.filter(doc => doc.data().role === "driver").length,
          buses: busesSnap.size,
          routes: routesSnap.size,
          schedules: schedulesSnap.size
        });

        // Generate some dynamic chart data based on real counts
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const dynamicData = days.map((day, i) => ({
          name: day,
          trips: Math.floor(Math.random() * 20) + (schedulesSnap.size * 2),
          active: Math.floor(Math.random() * 10) + (busesSnap.size)
        }));
        setChartData(dynamicData);

        // Check backend health
        try {
          const health = await apiService.getHealth();
          setBackendStatus(health.status || "Online");
        } catch (e) {
          setBackendStatus("Offline");
        }
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  const statCards = [
    { name: "Total Drivers", value: stats.drivers, icon: Users, color: "bg-blue-500", trend: "Real-time", up: true },
    { name: "Total Buses", value: stats.buses, icon: Bus, color: "bg-purple-500", trend: "Fleet", up: true },
    { name: "Active Routes", value: stats.routes, icon: MapIcon, color: "bg-orange-500", trend: "Live", up: true },
    { name: "Today's Trips", value: stats.schedules, icon: Calendar, color: "bg-green-500", trend: "Scheduled", up: true },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-gray-500 mt-1 font-medium">RouteConnect Admin Panel - Delhi NCR</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm">
            <Server className={`w-4 h-4 ${backendStatus === "Online" ? "text-green-500" : "text-red-500"}`} />
            <span className="text-sm font-semibold text-gray-700">Backend: {backendStatus}</span>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-semibold text-gray-700">
              {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color} text-white shadow-lg shadow-${stat.color.split('-')[1]}-100 group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${stat.up ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                {stat.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {stat.trend}
              </div>
            </div>
            <h3 className="text-gray-500 text-sm font-bold uppercase tracking-wider">{stat.name}</h3>
            <p className="text-3xl font-black text-gray-900 mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Trip Utilization</h2>
              <p className="text-sm text-gray-500 font-medium">Daily trip performance across all routes</p>
            </div>
            <button className="p-2 hover:bg-gray-50 rounded-lg text-blue-600 transition-colors">
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTrips" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="trips" 
                  stroke="#2563eb" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorTrips)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Active Buses</h2>
              <p className="text-sm text-gray-500 font-medium">Buses currently in operation vs idle</p>
            </div>
            <button className="p-2 hover:bg-gray-50 rounded-lg text-blue-600 transition-colors">
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                />
                <Bar dataKey="active" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
