import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { FileSearchResult } from "@/hooks/useChat";

interface PDFPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: FileSearchResult | null;
  config?: { url: string; token: string };
}

export function PDFPreviewModal({
  isOpen,
  onClose,
  file,
  config,
}: PDFPreviewModalProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && file && config) {
      loadPDF();
    }
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        setBlobUrl(null);
      }
    };
  }, [isOpen, file]);

  const loadPDF = async () => {
    if (!file || !config) return;
    setLoading(true);
    try {
      const baseUrl = config.url.replace(/\/webhook$/, "");
      const res = await fetch(
        `${baseUrl}/files/preview?path=${encodeURIComponent(file.path)}`,
        {
          headers: { "x-auth-token": config.token },
        }
      );

      if (!res.ok) throw new Error("Falha ao carregar o PDF");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setBlobUrl(url);
    } catch (err: any) {
      toast.error(`Erro ao carregar preview: ${err.message}`);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!blobUrl || !file) return;
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = file.name;
    a.click();
  };

  const isImage = file?.name?.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl w-[95vw] h-[90vh] flex flex-col p-0 overflow-hidden bg-background/95 backdrop-blur-xl border-border/50">
        <DialogHeader className="p-4 border-b border-border/50 flex flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-base font-medium truncate pr-8">
            {file?.name || "Preview"}
          </DialogTitle>
          <div className="flex items-center gap-2 mr-8">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              disabled={!blobUrl}
              className="h-8 gap-2"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 bg-muted/30 relative flex items-center justify-center overflow-auto">
          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Carregando preview...</p>
            </div>
          ) : blobUrl ? (
            isImage ? (
              <img
                src={blobUrl}
                alt={file?.name}
                className="max-w-full max-h-full object-contain shadow-lg rounded-sm"
              />
            ) : (
              <iframe
                src={`${blobUrl}#toolbar=0&navpanes=0`}
                className="w-full h-full border-none shadow-inner"
                title={file?.name}
              />
            )
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
