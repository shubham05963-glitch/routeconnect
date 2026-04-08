import { Navigate, Outlet } from "react-router-dom";
import { User } from "firebase/auth";

interface ProtectedRouteProps {
  user: User | null;
  role: string | null;
}

export default function ProtectedRoute({ user, role }: ProtectedRouteProps) {
  if (!user) {
    return <Navigate to="/login" />;
  }

  if (role !== "admin") {
    // If user is authenticated but not admin, we might want to show an access denied page
    // For now, redirect to login or a public page if available
    return <div className="flex items-center justify-center h-screen bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="text-gray-600">You do not have permission to access the admin dashboard.</p>
        <button 
          onClick={() => window.location.href = "/login"}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Go to Login
        </button>
      </div>
    </div>;
  }

  return <Outlet />;
}
