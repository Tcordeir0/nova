import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function ResetPassword() {
    const navigate = useNavigate();

    useEffect(() => {
        toast.info("Recuperação de senha não disponível. Contate o administrador.");
        navigate("/login", { replace: true });
    }, [navigate]);

    return null;
}
