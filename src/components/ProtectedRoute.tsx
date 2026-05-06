import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex h-[100dvh] w-full items-center justify-center bg-background">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center animate-pulse overflow-hidden">
                    <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover animate-bounce" />
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}
