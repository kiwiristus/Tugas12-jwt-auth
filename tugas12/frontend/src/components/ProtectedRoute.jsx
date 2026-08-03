import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ProtectedRoute membungkus halaman yang butuh login.
// Cara kerja:
// 1. Ambil status isAuthenticated dari AuthContext (berdasarkan ada/tidaknya token)
// 2. Jika TIDAK ada token -> redirect ke /login (halaman utama tidak pernah dirender)
// 3. Jika ADA token -> render children (halaman yang diminta) seperti biasa
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
