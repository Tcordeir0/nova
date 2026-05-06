import { useRef, useEffect, useState, useCallback } from "react";
import {
    MessageSquare,
    Plus,
    Settings,
    LogOut,
    Loader2,
    MoreVertical,
    Trash2,
    FolderPlus,
    Folder,
    ChevronRight,
    ChevronDown,
    Sun,
    Moon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarGroup,
    SidebarGroupLabel,
    useSidebar,
} from "@/components/ui/sidebar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { api, type ApiConversation, type ApiFolder } from "@/lib/api";

interface AppSidebarProps {
    currentConversationId?: string;
    onSelectConversation: (id: string) => void;
    onNewChat: () => void;
    onOpenSettings: () => void;
    onDeleteConversation?: (id: string) => void;
    onCreateFolder?: (name: string) => void;
    onDeleteFolder?: (id: string) => void;
    onMoveToFolder?: (convId: string, folderId: string | null) => void;
    refreshKey?: number;
}

export function AppSidebar({
    currentConversationId,
    onSelectConversation,
    onNewChat,
    onOpenSettings,
    onDeleteConversation,
    onCreateFolder,
    onDeleteFolder,
    onMoveToFolder,
    refreshKey = 0,
}: AppSidebarProps) {
    const { user, signOut } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { state } = useSidebar();
    const isCollapsed = state === "collapsed";
    const [conversations, setConversations] = useState<ApiConversation[]>([]);
    const [folders, setFolders] = useState<ApiFolder[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

    const fetchConversations = useCallback(async () => {
        if (!user) return;
        try {
            const data = await api.conversations.list();
            setConversations(data);
        } catch (err) {
            console.error("Erro ao buscar conversas:", err);
        }
    }, [user]);

    const fetchFolders = useCallback(async () => {
        if (!user) return;
        try {
            const data = await api.folders.list();
            setFolders(data);
        } catch (err) {
            console.error("Erro ao buscar pastas:", err);
        }
    }, [user]);

    const loadData = useCallback(async () => {
        setLoading(true);
        await Promise.all([fetchConversations(), fetchFolders()]);
        setLoading(false);
    }, [fetchConversations, fetchFolders]);

    useEffect(() => {
        if (!user) return;
        loadData();
    }, [user, loadData, refreshKey]);

    const toggleFolder = (folderId: string) => {
        setExpandedFolders(prev => {
            const next = new Set(prev);
            if (next.has(folderId)) next.delete(folderId);
            else next.add(folderId);
            return next;
        });
    };

    const handleCreateFolder = async () => {
        const name = prompt("Nome da pasta:");
        if (name && onCreateFolder) {
            await onCreateFolder(name);
        }
    };

    const renderConversationItem = (conv: ApiConversation) => (
        <SidebarMenuItem key={conv.id} className="group/item">
            <SidebarMenuButton
                onClick={() => onSelectConversation(conv.id)}
                isActive={currentConversationId === conv.id}
                tooltip={conv.title}
                className={cn(
                    "rounded-lg transition-all duration-200 hover:bg-primary/5 data-[active=true]:bg-primary/10",
                    isCollapsed && "justify-center !p-0 !size-9"
                )}
            >
                <MessageSquare className={cn("h-4 w-4 opacity-70 shrink-0", !isCollapsed && "mr-2")} />
                {!isCollapsed && <span className="truncate text-sm font-medium flex-1">{conv.title}</span>}
                {!isCollapsed && (
                    <div className="opacity-0 group-hover/item:opacity-100 transition-opacity">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" className="h-7 w-7 p-0 hover:bg-primary/10 text-muted-foreground">
                                    <MoreVertical className="h-3.5 w-3.5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuSub>
                                    <DropdownMenuSubTrigger>
                                        <Folder className="h-4 w-4 mr-2" />
                                        <span>Mover para pasta</span>
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent className="p-0">
                                        <DropdownMenuItem onClick={() => onMoveToFolder?.(conv.id, null)}>
                                            Sem pasta
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        {folders.map(f => (
                                            <DropdownMenuItem key={f.id} onClick={() => onMoveToFolder?.(conv.id, f.id)}>
                                                {f.name}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuSubContent>
                                </DropdownMenuSub>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="text-destructive focus:text-destructive"
                                    onClick={() => onDeleteConversation?.(conv.id)}
                                >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    <span>Excluir</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )}
            </SidebarMenuButton>
        </SidebarMenuItem>
    );

    return (
        <Sidebar collapsible="icon" className="border-r border-border/50 bg-card/80 backdrop-blur-xl transition-all duration-300">
            <SidebarHeader className={cn("p-4 space-y-2", isCollapsed && "px-1.5 py-4")}>
                <Button
                    onClick={onNewChat}
                    className={cn(
                        "gap-2 rounded-xl transition-all active:scale-95 shadow-sm",
                        isCollapsed ? "w-9 h-9 p-0 justify-center" : "w-full justify-start px-4",
                        "bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20"
                    )}
                    variant="ghost"
                    title={isCollapsed ? "Nova conversa" : undefined}
                >
                    <Plus className="h-4 w-4 shrink-0" />
                    {!isCollapsed && <span className="font-semibold text-sm">Nova conversa</span>}
                </Button>
                {!isCollapsed && (
                    <Button
                        onClick={handleCreateFolder}
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start px-4 h-8 text-muted-foreground hover:text-foreground text-xs font-medium gap-2"
                    >
                        <FolderPlus className="h-3.5 w-3.5" />
                        Criar pasta
                    </Button>
                )}
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    {!isCollapsed && (
                        <SidebarGroupLabel className="px-4 text-[10px] uppercase tracking-widest font-bold text-muted-foreground/60 mb-2">
                            Conversas Recentes
                        </SidebarGroupLabel>
                    )}
                    <SidebarMenu className={cn("px-2", isCollapsed && "px-1.5")}>
                        {loading ? (
                            <div className="flex items-center justify-center py-8">
                                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                            </div>
                        ) : (
                            <>
                                {folders.map(folder => (
                                    <div key={folder.id} className="mb-1">
                                         {!isCollapsed ? (
                                             <>
                                                <div className="flex items-center group/folder px-2 py-1.5 rounded-md hover:bg-muted/50 cursor-pointer"
                                                     onClick={() => toggleFolder(folder.id)}>
                                                    {expandedFolders.has(folder.id) ?
                                                        <ChevronDown className="h-3.5 w-3.5 mr-1 text-muted-foreground/50" /> :
                                                        <ChevronRight className="h-3.5 w-3.5 mr-1 text-muted-foreground/50" />
                                                    }
                                                    <Folder className="h-3.5 w-3.5 mr-2 text-primary/60" />
                                                    <span className="text-xs font-semibold text-muted-foreground truncate flex-1">{folder.name}</span>
                                                    <div className="opacity-0 group-hover/folder:opacity-100 transition-opacity">
                                                        <Button
                                                            variant="ghost"
                                                            className="h-6 w-6 p-0 hover:text-destructive"
                                                            onClick={(e) => { e.stopPropagation(); onDeleteFolder?.(folder.id); }}
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                </div>
                                                {expandedFolders.has(folder.id) && (
                                                    <div className="ml-4 border-l border-border/30 pl-1 mt-1 space-y-0.5">
                                                        {conversations.filter(c => c.folder_id === folder.id).map(renderConversationItem)}
                                                        {conversations.filter(c => c.folder_id === folder.id).length === 0 && (
                                                            <div className="text-[10px] text-muted-foreground/40 italic py-1 px-3">Pasta vazia</div>
                                                        )}
                                                    </div>
                                                )}
                                             </>
                                         ) : (
                                             <div className="flex justify-center py-1" title={folder.name}>
                                                <Folder className="h-3.5 w-3.5 text-primary/40" />
                                             </div>
                                         )}
                                    </div>
                                ))}

                                {!isCollapsed && folders.length > 0 && conversations.some(c => !c.folder_id) && (
                                    <div className="px-2 py-1.5 text-[10px] uppercase font-bold text-muted-foreground/40 tracking-tight mt-2">Sem pasta</div>
                                )}
                                {conversations.filter(c => !c.folder_id).map(renderConversationItem)}
                            </>
                        )}
                        {!loading && conversations.length === 0 && !isCollapsed && (
                            <div className="px-4 py-8 text-center bg-muted/20 rounded-xl mx-2">
                                <p className="text-[11px] text-muted-foreground/60 italic leading-relaxed">
                                    Inicie seu primeiro chat aqui.
                                </p>
                            </div>
                        )}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className={cn("p-4 border-t border-border/50", isCollapsed ? "p-1.5" : "space-y-2")}>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            onClick={onOpenSettings}
                            tooltip="Configurações"
                            className={cn(
                                "rounded-lg text-muted-foreground hover:text-foreground hover:bg-primary/5",
                                isCollapsed && "justify-center !size-9"
                            )}
                        >
                            <Settings className={cn("h-4 w-4 shrink-0", !isCollapsed && "mr-3")} />
                            {!isCollapsed && <span className="text-sm font-medium">Configurações</span>}
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            onClick={signOut}
                            tooltip="Sair"
                            className={cn(
                                "rounded-lg text-destructive/70 hover:text-destructive hover:bg-destructive/10",
                                isCollapsed && "justify-center !size-9"
                            )}
                        >
                            <LogOut className={cn("h-4 w-4 shrink-0", !isCollapsed && "mr-3")} />
                            {!isCollapsed && <span className="text-sm font-medium">Sair</span>}
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
