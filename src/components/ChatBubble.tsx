import { useState } from "react";
import { Download, Eye, FileIcon } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { cn } from "@/lib/utils";
import type { Message, FileSearchResult } from "@/hooks/useChat";
import { PDFPreviewModal } from "./PDFPreviewModal";
import type { FinanceAction } from "@/hooks/useFinance";
import type { Subscription } from "@/lib/api";
import { FinanceActionCard } from "./FinanceActionCard";
import { FinanceChart, type FinanceChartData } from "./FinanceChart";

interface ChatBubbleProps {
  message: Message;
  config?: { url: string; token: string };
  onFinanceAction?: (action: FinanceAction) => Promise<string>;
  subscriptions?: Subscription[];
}

export function ChatBubble({ message, config, onFinanceAction, subscriptions }: ChatBubbleProps) {
  const isUser = message.role === "user";
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileSearchResult | null>(null);
  const [dismissedActions, setDismissedActions] = useState<Set<number>>(new Set());

  let content = message.content;
  let searchResults: FileSearchResult[] | null = null;
  let extractedPaths: FileSearchResult[] = [];

  // Parse finance_action tags
  const financeActions: FinanceAction[] = [];
  const financeActionRegex = /<finance_action>([\s\S]*?)<\/finance_action>/g;
  let faMatch;
  while ((faMatch = financeActionRegex.exec(content)) !== null) {
    try { financeActions.push(JSON.parse(faMatch[1])); } catch {}
  }
  content = content.replace(/<finance_action>[\s\S]*?<\/finance_action>/g, '').trim();

  // Parse finance_chart tags
  const financeCharts: FinanceChartData[] = [];
  const financeChartRegex = /<finance_chart>([\s\S]*?)<\/finance_chart>/g;
  let fcMatch;
  while ((fcMatch = financeChartRegex.exec(content)) !== null) {
    try { financeCharts.push(JSON.parse(fcMatch[1])); } catch {}
  }
  content = content.replace(/<finance_chart>[\s\S]*?<\/finance_chart>/g, '').trim();

  const searchMatch = content.match(/<SEARCH_RESULTS>([\s\S]*?)<\/SEARCH_RESULTS>/);
  if (searchMatch) {
    try {
      searchResults = JSON.parse(searchMatch[1]);
      content = content.replace(searchMatch[0], "").trim();
    } catch (e) {
      console.error("Failed to parse search results", e);
    }
  }

  // Captura até a extensão do arquivo (2 a 5 letras/números)
  const pathRegex = /\/home\/tcordeiro\/sync\/[^\n"']+?\.[a-zA-Z0-9]{2,5}/g;
  let match;
  while ((match = pathRegex.exec(content)) !== null) {
    let fullPath = match[0].trim();

    // Remove trailing punctuation that might have been matched
    fullPath = fullPath.replace(/[.,;!?:]+$/, '');

    let relativePath = fullPath.replace(/\/home\/tcordeiro\/sync\//, '');

    // Skip empty or root paths
    if (!relativePath || relativePath === '/') continue;

    const name = relativePath.split('/').pop() || relativePath;

    // Evita duplicar se a API json já retornou os dados desse arquivo corretamente
    const alreadyInJSON = searchResults?.some(p => p.path === fullPath);
    if (!extractedPaths.some(p => p.path === fullPath) && !alreadyInJSON) {
      extractedPaths.push({
        name,
        path: fullPath,
        relativePath,
        size: 0,
        ext: name.includes('.') ? `.${name.split('.').pop()}` : ''
      });
    }
  }

  const allFiles = [...(searchResults || []), ...extractedPaths];

  const handleDownload = async (file: FileSearchResult) => {
    if (!config?.url || !config?.token) return;
    try {
      toast.info(`Iniciando download de ${file.name}...`);
      const baseUrl = config.url.replace(/\/webhook$/, '');
      const res = await fetch(`${baseUrl}/files/download?path=${encodeURIComponent(file.path)}`, {
        headers: { "x-auth-token": config.token }
      });
      if (!res.ok) throw new Error("Erro no download ou arquivo não encontrado");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      toast.error(`Falha ao baixar ${file.name}: ${err.message}`);
    }
  };

  const handlePreview = (file: FileSearchResult) => {
    if (!config?.url || !config?.token) return;
    
    const fileName = file.name.toLowerCase();
    const filePath = file.path.toLowerCase();
    const fileExt = file.ext?.toLowerCase();

    const isPDF = fileName.endsWith(".pdf") || filePath.endsWith(".pdf") || fileExt === ".pdf";
    const isIMG = /\.(jpg|jpeg|png|gif|webp)$/.test(fileName) || 
                  /\.(jpg|jpeg|png|gif|webp)$/.test(filePath) ||
                  (fileExt && /\.(jpg|jpeg|png|gif|webp)$/.test(fileExt));

    if (isPDF || isIMG) {
      setPreviewFile(file);
      setIsPreviewOpen(true);
      return;
    }

    const baseUrl = config.url.replace(/\/webhook$/, '');
    const url = `${baseUrl}/files/preview?path=${encodeURIComponent(file.path)}&token=${encodeURIComponent(config.token)}`;
    window.open(url, "_blank");
  };

  return (
    <div className={cn("flex w-full mb-4 sm:mb-6 animate-in fade-in slide-in-from-bottom-2 duration-300", isUser ? "justify-end" : "justify-start")}>
      <div className={cn("flex max-w-[90%] sm:max-w-[75%] gap-2 sm:gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
        {!isUser && (
          <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-lg bg-primary/20 border border-primary/30 flex-shrink-0 flex items-center justify-center overflow-hidden shadow-sm self-end mb-1">
            <img src="/logo.jpg" alt="AI" className="w-full h-full object-cover" />
          </div>
        )}
        <div
          className={cn(
            "relative px-3 py-2 sm:px-4 sm:py-3 text-[13px] sm:text-sm leading-relaxed shadow-sm transition-all duration-300 min-w-0 break-words",
            isUser
              ? "bg-primary text-primary-foreground rounded-2xl rounded-br-none"
              : "bg-card/50 backdrop-blur-md border border-border/50 text-foreground rounded-2xl rounded-bl-none hover:bg-card/80"
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap font-medium break-words">{content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none break-words [&_pre]:bg-background/80 [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:p-4 [&_pre]:my-2 [&_pre]:border [&_pre]:border-border/50 [&_code]:text-primary [&_a]:text-primary-foreground/90 [&_a]:underline underline-offset-4 [&_p]:break-words">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline && match ? (
                      <SyntaxHighlighter
                        style={vscDarkPlus}
                        language={match[1]}
                        PreTag="div"
                        className="rounded-xl border border-border/50 !bg-background/40"
                        {...props}
                      >
                        {String(children).replace(/\n$/, "")}
                      </SyntaxHighlighter>
                    ) : (
                      <code className={cn("bg-primary/20 text-primary px-1.5 py-0.5 rounded text-[12px] font-mono", className)} {...props}>
                        {children}
                      </code>
                    );
                  },
                  table({ children }: any) {
                    return (
                      <div className="overflow-x-auto my-3 rounded-xl border border-border/50">
                        <table className="min-w-full text-sm border-collapse">{children}</table>
                      </div>
                    );
                  },
                  thead({ children }: any) {
                    return <thead className="bg-primary/10">{children}</thead>;
                  },
                  th({ children }: any) {
                    return <th className="px-3 py-2 text-left font-semibold text-foreground border-b border-border/50 whitespace-nowrap">{children}</th>;
                  },
                  td({ children }: any) {
                    return <td className="px-3 py-2 text-muted-foreground border-b border-border/20 whitespace-nowrap">{children}</td>;
                  },
                  tr({ children }: any) {
                    return <tr className="hover:bg-primary/5 transition-colors">{children}</tr>;
                  },
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          )}

          {!isUser && allFiles.length > 0 && (
            <div className="flex flex-col gap-2 sm:gap-3 mt-3 sm:mt-4">
              {allFiles.map((file, idx) => (
                <div key={idx} className="flex flex-col gap-2 p-2 sm:p-3 rounded-xl bg-background/50 border border-border/50 hover:bg-background/80 transition-all duration-300 group/card">
                  {(() => {
                    const fileName = file.name.toLowerCase();
                    const isIMG = /\.(jpg|jpeg|png|gif|webp)$/.test(fileName) || 
                                  /\.(jpg|jpeg|png|gif|webp)$/.test(file.path.toLowerCase()) ||
                                  (file.ext && /\.(jpg|jpeg|png|gif|webp)$/.test(file.ext.toLowerCase()));
                    
                    if (isIMG && config) {
                      const baseUrl = config.url.replace(/\/webhook$/, '');
                      const previewUrl = `${baseUrl}/files/preview?path=${encodeURIComponent(file.path)}&token=${encodeURIComponent(config.token)}`;
                      return (
                        <div 
                          className="relative w-full aspect-video sm:h-[200px] overflow-hidden rounded-lg cursor-pointer group/img mb-1 border border-border/30"
                          onClick={() => handlePreview(file)}
                        >
                          <img 
                            src={previewUrl}
                            alt={file.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover/img:opacity-100">
                            <Eye className="h-6 w-6 text-white drop-shadow-md" />
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 overflow-hidden">
                      <div className="h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 bg-primary/20 text-primary flex items-center justify-center rounded-lg">
                        <FileIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium text-[13px] sm:text-sm text-foreground truncate" title={file.name}>{file.name}</span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground truncate" title={file.relativePath}>
                          {file.relativePath} {file.size > 0 ? `• ${(file.size / 1024).toFixed(1)} KB` : ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0 ml-2 sm:ml-4">
                      <button
                        onClick={() => handlePreview(file)}
                        className="p-1.5 sm:p-2 hover:bg-primary/20 hover:text-primary rounded-lg transition-colors text-muted-foreground"
                        title="Visualizar"
                      >
                        <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(file)}
                        className="p-1.5 sm:p-2 hover:bg-primary/20 hover:text-primary rounded-lg transition-colors text-muted-foreground"
                        title="Baixar"
                      >
                        <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isUser && financeCharts.map((chart, i) => (
            <FinanceChart key={i} chart={chart} />
          ))}
          {!isUser && financeActions.map((action, i) => (
            !dismissedActions.has(i) && onFinanceAction ? (
              <FinanceActionCard
                key={i}
                action={action}
                subscriptions={subscriptions ?? []}
                onConfirm={onFinanceAction}
                onDismiss={() => setDismissedActions(prev => new Set([...prev, i]))}
              />
            ) : null
          ))}

          <span className={cn(
            "text-[10px] opacity-40 mt-2 block",
            isUser ? "text-right" : "text-left"
          )}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>

          <PDFPreviewModal 
            isOpen={isPreviewOpen}
            onClose={() => setIsPreviewOpen(false)}
            file={previewFile}
            config={config}
          />
        </div>
      </div>
    </div>
  );
}
