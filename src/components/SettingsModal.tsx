import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useChat } from "@/hooks/useChat";

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const { user } = useAuth();
  const { config, setConfig } = useChat();
  const [url, setUrl] = useState(config.url);
  const [token, setToken] = useState(config.token);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setUrl(config.url);
    setToken(config.token);
  }, [config.url, config.token]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);

    try {
      await Promise.all([
        api.settings.set('backend_url', url.trim()),
        api.settings.set('auth_token', token.trim()),
      ]);

      setConfig({ url: url.trim(), token: token.trim() });
      toast.success("Configurações salvas!");
      onOpenChange(false);
    } catch (err: any) {
      toast.error("Erro ao salvar: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle>Configurações</DialogTitle>
          <DialogDescription id="settings-description">
            Configure o acesso ao seu backend e as chaves de autenticação.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">URL do Webhook</label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://SEU_IP:3000/webhook"
              className="bg-background border-border"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Token de autenticação</label>
            <Input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="••••••••••••"
              className="bg-background border-border"
              type="password"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} className="w-full" disabled={isSaving}>
            {isSaving ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
