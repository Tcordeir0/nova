import { useRef, useEffect, useState, useCallback } from "react";
import { PanelLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChatBubble } from "@/components/ChatBubble";
import { ChatInput } from "@/components/ChatInput";
import { TypingIndicator } from "@/components/TypingIndicator";
import { SettingsModal } from "@/components/SettingsModal";
import { useChat } from "@/hooks/useChat";
import { useFinance } from "@/hooks/useFinance";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { CooldownBanner } from "@/components/CooldownBanner";
import { ThemeToggle } from "@/components/ThemeToggle";
import { requestNotificationPermission } from "@/lib/notifications";

const Index = () => {
  const {
    messages,
    isLoading,
    isInitialized,
    sendMessage,
    clearMessages,
    currentConversationId,
    setCurrentConversationId,
    deleteConversation,
    createFolder,
    deleteFolder,
    moveConversationToFolder,
    fetchFolders,
    uploadFiles,
    config,
    cooldown,
    sidebarRefreshKey,
    ttsEnabled,
    setTtsEnabled,
    isSpeaking,
  } = useChat();

  const { subscriptions, getFinanceContext, executeAction } = useFinance();

  const sendWithFinance = useCallback((text: string) => {
    sendMessage(text, getFinanceContext());
  }, [sendMessage, getFinanceContext]);

  const isCoolingDown = cooldown > 0;

  const [settingsOpen, setSettingsOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  // Corrige layout quando teclado virtual abre no iOS PWA
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      document.documentElement.style.setProperty("--app-height", `${vv.height}px`);
    };
    vv.addEventListener("resize", onResize);
    vv.addEventListener("scroll", onResize);
    onResize();
    return () => {
      vv.removeEventListener("resize", onResize);
      vv.removeEventListener("scroll", onResize);
    };
  }, []);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isLoading]);

  return (
    <SidebarProvider>
      <div className="flex w-screen overflow-hidden bg-background" style={{ height: "var(--app-height, 100dvh)" }}>
        <AppSidebar
          currentConversationId={currentConversationId || undefined}
          onSelectConversation={setCurrentConversationId}
          onNewChat={clearMessages}
          onOpenSettings={() => setSettingsOpen(true)}
          onDeleteConversation={deleteConversation}
          onCreateFolder={createFolder}
          onDeleteFolder={deleteFolder}
          onMoveToFolder={moveConversationToFolder}
          refreshKey={sidebarRefreshKey}
        />

        <SidebarInset className="flex flex-col min-w-0 relative bg-background/50 backdrop-blur-sm">
          {/* Background Decor */}
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none z-0" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/30 rounded-full blur-[120px] pointer-events-none z-0" />

          {/* Header */}
          <header className="flex-none w-full shrink-0 flex items-center justify-between px-4 sm:px-6 h-[72px] border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/75 z-50">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all rounded-xl" />
              <div className="flex items-center gap-3 ml-2">
                <div className="h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center overflow-hidden">
                  <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col">
                  <h1 className="text-sm sm:text-lg font-bold text-foreground leading-tight tracking-tight">Nova</h1>
                  <span className="hidden sm:block text-[10px] text-primary uppercase font-bold tracking-widest leading-none">Powered by Tcordeiro</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button
                onClick={clearMessages}
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-xl md:hidden text-muted-foreground hover:text-primary transition-all"
                title="Nova conversa"
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 min-h-0 relative z-10 w-full overflow-hidden flex flex-col">
            {!isInitialized ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-4 text-center animate-in fade-in zoom-in duration-700">
                <div className="h-20 w-20 rounded-2xl glass-panel flex items-center justify-center mb-6 shadow-2xl relative mx-auto overflow-hidden">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-2xl" />
                  <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover relative z-10" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold mb-2">Como posso ajudar hoje?</h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Nova está pronta para processar suas solicitações privadas com segurança.
                </p>
              </div>
            ) : (
              <div ref={scrollContainerRef} className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain w-full h-full custom-scrollbar">
                <div className="px-4 md:px-8 py-8 max-w-4xl mx-auto flex flex-col min-h-full justify-end">
                  <div className="space-y-6 mt-auto">
                    {messages.map((msg) => (
                      <ChatBubble
                        key={msg.id}
                        message={msg}
                        config={config}
                        onFinanceAction={executeAction}
                        subscriptions={subscriptions}
                      />
                    ))}
                  </div>
                  {isLoading && <TypingIndicator />}
                  <div className="h-4 mt-6 shrink-0" />
                </div>
              </div>
            )}
          </main>

          <footer className="flex-none w-full relative z-20 bg-gradient-to-t from-background via-background/90 to-transparent pt-6 pb-6 shrink-0 mt-auto">
            <div className="w-full max-w-4xl mx-auto px-4 md:px-8 relative">
              <CooldownBanner secondsRemaining={cooldown} />
              <div className={cn("transition-opacity duration-500", isCoolingDown && "opacity-40 pointer-events-none")}>
                <ChatInput
                  onSend={sendWithFinance}
                  onUpload={uploadFiles}
                  onFetchFolders={fetchFolders}
                  disabled={isLoading || isCoolingDown}
                  isLoading={isLoading}
                  ttsEnabled={ttsEnabled}
                  onToggleTts={() => setTtsEnabled(v => !v)}
                  isSpeaking={isSpeaking}
                />
              </div>
            </div>
          </footer>

          <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Index;
