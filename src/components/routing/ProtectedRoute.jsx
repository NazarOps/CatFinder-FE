import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

// ProtectedRoute - kräver att användaren är inloggad, annars omdirigeras den till inloggningssidan
export default function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved);

  if (!isAuthResolved) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
