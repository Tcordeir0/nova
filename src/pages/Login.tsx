import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Lottie from "lottie-react";
import animationData from "@/assets/login-animation.json";

export default function Login() {
    const { user, signIn } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    if (user) {
        return <Navigate to="/" replace />;
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error("Preencha todos os campos.");
            return;
        }

        setLoading(true);
        try {
            await signIn(email, password);
            toast.success("Bem-vindo de volta!");
        } catch (err: any) {
            toast.error("Falha ao entrar: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-[100dvh] w-full flex-col md:flex-row bg-background">
            {/* Lado esquerdo: Animacao */}
            <div className="hidden md:flex flex-1 items-center justify-center bg-primary/5 p-8 relative overflow-hidden">
                <div className="absolute top-0 -left-1/4 w-[150%] h-[150%] bg-gradient-radial from-primary/10 to-transparent blur-3xl rounded-full" />

                <div className="relative z-10 max-w-md w-full animate-in fade-in zoom-in duration-700">
                    <Lottie
                        animationData={animationData}
                        loop={true}
                        className="w-full drop-shadow-2xl"
                    />
                </div>
            </div>

            {/* Lado direito: Login */}
            <div className="flex flex-1 items-center justify-center p-8 sm:p-12 animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="mx-auto w-full max-w-[350px] space-y-6">
                    <div className="space-y-2 text-center">
                        <h1 className="text-3xl font-bold tracking-tight text-foreground">Acesso Restrito</h1>
                        <p className="text-sm text-muted-foreground">
                            Insira sua senha para acessar a plataforma.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="nome@exemplo.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="bg-background focus-visible:ring-primary"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Senha</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                className="bg-background focus-visible:ring-primary"
                            />
                        </div>
                        <Button type="submit" className="w-full font-semibold shadow-lg" disabled={loading}>
                            {loading ? "Entrando..." : "Entrar"}
                        </Button>
                    </form>

                    <p className="px-8 text-center text-xs text-muted-foreground">
                        Acesso exclusivo ao administrador. Tentativas não autorizadas são logadas.
                    </p>
                </div>
            </div>
        </div>
    );
}
