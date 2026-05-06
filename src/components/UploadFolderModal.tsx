import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Folder, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadFolderModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    folders: string[];
    onSelect: (folder: string) => void;
    isLoading: boolean;
}

export function UploadFolderModal({
    open,
    onOpenChange,
    folders,
    onSelect,
    isLoading
}: UploadFolderModalProps) {
    const [selected, setSelected] = useState<string>("");

    useEffect(() => {
        if (folders.length > 0 && !selected) {
            setSelected(folders[0]);
        }
    }, [folders, selected]);

    const handleConfirm = () => {
        if (selected) {
            onSelect(selected);
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-card/95 backdrop-blur-xl border-border/50 max-w-sm mx-4 rounded-3xl p-6">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                        <Folder className="h-5 w-5 text-primary" />
                        Escolher Pasta
                    </DialogTitle>
                    <DialogDescription>
                        Selecione uma pasta para organizar seus arquivos.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar px-1">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-10 gap-3">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="text-sm text-muted-foreground animate-pulse">Buscando pastas...</p>
                        </div>
                    ) : folders.length === 0 ? (
                        <p className="text-center text-sm text-muted-foreground py-10">
                            Nenhuma pasta encontrada no servidor.
                        </p>
                    ) : (
                        folders.map((folder) => (
                            <button
                                key={folder}
                                onClick={() => setSelected(folder)}
                                className={cn(
                                    "w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 border text-left",
                                    selected === folder
                                        ? "bg-primary/10 border-primary text-primary font-medium"
                                        : "bg-background/50 border-border/50 text-muted-foreground hover:border-primary/30 hover:bg-primary/5"
                                )}
                            >
                                <div className="flex items-center gap-3">
                                    <Folder className={cn("h-4 w-4", selected === folder ? "text-primary" : "text-muted-foreground")} />
                                    <span className="truncate">{folder}</span>
                                </div>
                                {selected === folder && (
                                    <Check className="h-4 w-4 text-primary animate-in zoom-in duration-300" />
                                )}
                            </button>
                        ))
                    )}
                </div>

                <DialogFooter className="mt-4 sm:justify-start">
                    <Button
                        onClick={handleConfirm}
                        className="w-full rounded-xl font-semibold shadow-lg shadow-primary/20 transition-all active:scale-95"
                        disabled={!selected || isLoading}
                    >
                        Confirmar Upload
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
