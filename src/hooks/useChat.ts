import { useState, useCallback, useEffect, useRef } from "react";
import { api, getToken } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { showNotification } from "@/lib/notifications";

export interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
  timestamp: number;
}

export interface FileSearchResult {
  name: string;
  path: string;
  relativePath: string;
  size: number;
  ext: string;
}

const DEFAULT_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/webhook` : '';
const DEFAULT_TOKEN = import.meta.env.VITE_API_TOKEN ?? '';

function resolveUrl(url: string): string {
  if (!import.meta.env.DEV) return url;
  try { const u = new URL(url); return u.pathname + u.search; } catch { return url; }
}

export function useChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState<number>(0);
  const [sidebarRefreshKey, setSidebarRefreshKey] = useState(0);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [sessionId, setSessionId] = useState<string>(() => crypto.randomUUID());
  const [config, setConfig] = useState({ url: "", token: "" });

  // Refs para evitar closures stale dentro de sendMessage
  const ttsEnabledRef = useRef(false);
  const speakTextRef = useRef<(text: string) => void>(() => {});

  // Refs que espelham o estado — permitem que sendMessage leia o valor ACTUAL
  // sem precisar ser recriado a cada mudança de conversa ou sessão
  const currentConversationIdRef = useRef<string | null>(null);
  const sessionIdRef = useRef<string>(sessionId);
  const skipNextLoadRef = useRef(false);

  // Mantém refs sempre atualizados
  useEffect(() => { ttsEnabledRef.current = ttsEnabled; }, [ttsEnabled]);
  useEffect(() => { currentConversationIdRef.current = currentConversationId; }, [currentConversationId]);
  useEffect(() => { sessionIdRef.current = sessionId; }, [sessionId]);

  const speakText = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;

    const clean = text
      // Remove markdown
      .replace(/\*\*(.*?)\*\*/gs, '$1')
      .replace(/\*(.*?)\*/gs, '$1')
      .replace(/`{1,3}[\s\S]*?`{1,3}/g, '')
      .replace(/#{1,6} /g, '')
      // Remove markdown links → só o texto
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      // Remove URLs
      .replace(/https?:\/\/\S+/g, '')
      // Remove emojis (Emoji_Presentation cobre 🎉✅❌⚠️ etc.)
      .replace(/\p{Emoji_Presentation}/gu, '')
      // Remove símbolos misc que não são emoji_presentation mas aparecem (✅❌)
      .replace(/[\u2600-\u27BF]/g, '')
      // Quebras de linha → pausas naturais
      .replace(/\n\n+/g, '. ')
      .replace(/\n/g, ', ')
      .trim()
      .slice(0, 800);

    if (!clean) return;

    const doSpeak = () => {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'pt-BR';
      utter.rate = 0.92;   // mais lento = mais natural
      utter.pitch = 1.05;

      // Prefere Google PT-BR (melhor qualidade) → qualquer PT-BR → qualquer PT
      const voices = window.speechSynthesis.getVoices();
      const ptVoice = voices.find(v => v.name.toLowerCase().includes('google') && v.lang === 'pt-BR')
        || voices.find(v => v.lang === 'pt-BR')
        || voices.find(v => v.lang.startsWith('pt'))
        || voices[0];
      if (ptVoice) utter.voice = ptVoice;

      // isSpeaking já foi setado para true pelo sendMessage antes de chamar speakText
      utter.onend   = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    };

    // Chrome: vozes podem não estar prontas na primeira chamada
    if (window.speechSynthesis.getVoices().length > 0) {
      doSpeak();
    } else {
      window.speechSynthesis.addEventListener('voiceschanged', doSpeak, { once: true });
    }
  }, []);

  useEffect(() => { speakTextRef.current = speakText; }, [speakText]);

  // 1. Carrega configurações ao logar
  useEffect(() => {
    if (!user) return;

    const loadSettings = async () => {
      try {
        const settings = await api.settings.get();
        const url = settings['backend_url'] || DEFAULT_URL;
        const token = settings['auth_token'] || DEFAULT_TOKEN;
        setConfig({ url, token });

        // Salva padrões caso não existam
        if (!settings['backend_url']) {
          await api.settings.set('backend_url', DEFAULT_URL).catch(() => {});
        }
        if (!settings['auth_token']) {
          await api.settings.set('auth_token', DEFAULT_TOKEN).catch(() => {});
        }
      } catch {
        setConfig({ url: DEFAULT_URL, token: DEFAULT_TOKEN });
      } finally {
        setIsInitialized(true);
      }
    };

    loadSettings();
  }, [user]);

  // 2. Carrega histórico quando a conversa muda
  useEffect(() => {
    if (!user || !currentConversationId) {
      setMessages([]);
      return;
    }

    if (skipNextLoadRef.current) {
      skipNextLoadRef.current = false;
      return;
    }

    const loadHistory = async () => {
      try {
        const data = await api.messages.list(currentConversationId);
        setMessages(data.map(d => ({
          id: d.id,
          role: d.role === 'assistant' ? 'ai' : (d.role as any),
          content: d.content,
          timestamp: new Date(d.created_at).getTime()
        })));
      } catch (err) {
        console.warn("Erro ao carregar histórico:", err);
      }
    };

    loadHistory();
  }, [user, currentConversationId]);

  // 3. Sincroniza sessionId com conversationId ao abrir histórico
  useEffect(() => {
    if (currentConversationId) {
      sessionIdRef.current = currentConversationId;
      setSessionId(currentConversationId);
    }
  }, [currentConversationId]);

  // Versão "wrapped" do setter que mantém o ref sincronizado imediatamente
  const setCurrentConversationIdWrapped = useCallback((id: string | null) => {
    currentConversationIdRef.current = id;
    setCurrentConversationId(id);
    if (id) {
      sessionIdRef.current = id;
      setSessionId(id);
    }
  }, []);

  const persistMessage = async (msg: Message, convId: string) => {
    if (!user) return;
    try {
      await api.messages.create(
        convId,
        msg.role === 'ai' ? 'assistant' : msg.role,
        msg.content
      );
    } catch (err) {
      console.warn("Não foi possível persistir mensagem.", err);
    }
  };

  const sendMessage = useCallback(async (text: string, financeContext?: string) => {
    if (!user) return;

    // Usa ref para ler o valor ACTUAL — evita closure stale mesmo quando
    // sendMessage não é recriado após mudança de conversa
    let convId = currentConversationIdRef.current;

    if (!convId) {
      try {
        const conv = await api.conversations.create(
          text.slice(0, 40) + (text.length > 40 ? "..." : "")
        );
        convId = conv.id;
        // Atualiza ref imediatamente (antes do próximo render)
        currentConversationIdRef.current = convId;
        skipNextLoadRef.current = true;
        setCurrentConversationId(convId);
        setSidebarRefreshKey(k => k + 1);
      } catch {
        toast.error("Erro ao iniciar nova conversa.");
        return;
      }
    }

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    await persistMessage(userMsg, convId);

    if (!config.url) {
      const errMsg: Message = {
        id: crypto.randomUUID(),
        role: "ai",
        content: "⚠️ URL do backend não configurada. Use as configurações.",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errMsg]);
      await persistMessage(errMsg, convId);
      setIsLoading(false);
      return;
    }

    // Detecta intenção de busca de arquivos — exige palavra-chave de arquivo explícita
    const searchRegex = /^(?:busca|buscar|pesquisa|pesquisar|procura|procurar|onde est[aá]|cad[eê]|me manda|manda)(?:\s+o|\s+a|\s+os|\s+as)?\s+(?:arquivos?|pdfs?|documentos?)\s+(.+)$/i;
    const searchMatch = text.trim().match(searchRegex);

    if (searchMatch) {
      const searchTerm = searchMatch[1].trim();
      try {
        const baseUrl = config.url.replace(/\/webhook$/, '');
        const res = await fetch(resolveUrl(`${baseUrl}/files/search?q=${encodeURIComponent(searchTerm)}`), {
          headers: { "x-auth-token": config.token }
        });

        if (!res.ok) throw new Error("Erro na busca de arquivos");

        const data = await res.json();
        const results = data.results || [];

        let replyContent = "";
        if (results.length === 0) {
          replyContent = `🔍 Não encontrei nenhum arquivo correspondente a "**${searchTerm}**".`;
        } else {
          replyContent = `🔍 Encontrei ${results.length} arquivo(s) para "**${searchTerm}**":\n\n<SEARCH_RESULTS>\n${JSON.stringify(results)}\n</SEARCH_RESULTS>`;
        }

        const aiMsg: Message = {
          id: crypto.randomUUID(),
          role: "ai",
          content: replyContent,
          timestamp: Date.now(),
        };

        setMessages(prev => [...prev, aiMsg]);
        await persistMessage(aiMsg, convId);
        showNotification("Nova", replyContent);
      } catch (err: any) {
        const errMsg: Message = {
          id: crypto.randomUUID(),
          role: "ai",
          content: `❌ Erro ao buscar arquivos: ${err.message}`,
          timestamp: Date.now(),
        };
        setMessages(prev => [...prev, errMsg]);
        await persistMessage(errMsg, convId);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Envia para o webhook da IA
    try {
      const res = await fetch(resolveUrl(config.url), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": config.token
        },
        body: JSON.stringify({
          message: text,
          sessionId: sessionIdRef.current,
          userId: user?.id || "default",
          ...(financeContext && { systemContext: financeContext }),
        }),
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("⛔ Token inválido.");
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const content = data.reply || "Resposta vazia.";

      if (content.includes("Preciso respirar um pouco")) {
        const timeMatch = content.match(/Tente novamente em (\d+) segundos/i);
        if (timeMatch) {
          const seconds = parseInt(timeMatch[1], 10);
          setCooldown(seconds);
        }
      }

      const aiMsg: Message = {
        id: crypto.randomUUID(),
        role: "ai",
        content: content,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, aiMsg]);
      await persistMessage(aiMsg, convId);
      showNotification("Nova", content);
      // Seta isSpeaking=true ANTES de chamar speakText, para que o React batcheie
      // junto com setIsLoading(false) e o useEffect de auto-restart do microfone
      // veja isSpeaking=true no mesmo render — evita o loop de feedback de áudio.
      if (ttsEnabledRef.current) {
        setIsSpeaking(true);
        speakTextRef.current(content);
      }

    } catch (err: any) {
      const aiErrorMsg: Message = {
        id: crypto.randomUUID(),
        role: "ai",
        content: `❌ Erro: ${err.message}`,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, aiErrorMsg]);
      await persistMessage(aiErrorMsg, convId);
    } finally {
      setIsLoading(false);
    }
  // Nota: currentConversationId e sessionId foram removidos das deps intencionalmente.
  // sendMessage lê esses valores via refs (currentConversationIdRef / sessionIdRef)
  // para evitar closures stale que causavam nova conversa a cada mensagem de voz.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, config]);

  const fetchFolders = useCallback(async () => {
    if (!config.url || !config.token) return [];
    try {
      const baseUrl = config.url.replace(/\/webhook$/, '');
      const res = await fetch(resolveUrl(`${baseUrl}/sync/folders`), {
        headers: { "x-auth-token": config.token }
      });
      if (!res.ok) throw new Error("Falha ao buscar pastas");
      const data = await res.json();
      return Array.isArray(data) ? data : (data.folders || []);
    } catch (err) {
      console.error("Error fetching folders:", err);
      toast.error("Erro ao carregar pastas do servidor");
      return [];
    }
  }, [config]);

  const uploadFiles = useCallback(async (files: File[], folder: string) => {
    if (!user || !config.url || !config.token || files.length === 0) return;

    let convId = currentConversationIdRef.current;
    if (!convId) {
      try {
        const conv = await api.conversations.create(
          `Upload: ${files[0].name}${files.length > 1 ? ` (+${files.length - 1} arquivos)` : ""}`
        );
        convId = conv.id;
        currentConversationIdRef.current = convId;
        setCurrentConversationId(convId);
        setSidebarRefreshKey(k => k + 1);
      } catch {
        return;
      }
    }

    setIsLoading(true);
    const results: { name: string; success: boolean; error?: string }[] = [];

    for (const file of files) {
      try {
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
          };
          reader.onerror = () => reject(new Error("Falha ao ler arquivo"));
          reader.readAsDataURL(file);
        });

        const fileData = await base64Promise;
        const baseUrl = config.url.replace(/\/webhook$/, '');

        const res = await fetch(resolveUrl(`${baseUrl}/upload`), {
          method: "POST",
          mode: 'cors',
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": config.token
          },
          body: JSON.stringify({ fileName: file.name, fileData, folder })
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        results.push({ name: file.name, success: true });

      } catch (err: any) {
        let errorMsg = err.message;
        if (err.message === "Failed to fetch") {
          errorMsg = "Erro de rede (CORS ou Servidor Offline). Verifique se o servidor permite este domínio.";
        }
        results.push({ name: file.name, success: false, error: errorMsg });
      }
    }

    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    let content = "";
    if (successful.length > 0) {
      content += `✅ **Sucesso (${successful.length}/${files.length}):**\n`;
      content += successful.map(s => `- \`${s.name}\` em \`${folder}\``).join("\n") + "\n\n";
    }
    if (failed.length > 0) {
      content += `❌ **Erro (${failed.length}/${files.length}):**\n`;
      content += failed.map(f => `- \`${f.name}\`: ${f.error}`).join("\n");
      if (failed.some(f => f.error?.includes("CORS") || f.error?.includes("Erro de rede"))) {
        content += `\n\n> [!TIP]\n> O servidor bloqueou a requisição. Certifique-se de que o backend permitiu a origem \`${window.location.origin}\` nas configurações de CORS.`;
      }
    }

    const resultMsg: Message = {
      id: crypto.randomUUID(),
      role: "ai",
      content: content.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, resultMsg]);
    await persistMessage(resultMsg, convId);
    showNotification("Nova - Upload", content.trim());

    if (failed.length === 0) {
      toast.success("Todos os uploads concluídos!");
    } else if (successful.length > 0) {
      toast.warning(`Uploads parciais: ${successful.length} sucesso, ${failed.length} falha`);
    } else {
      toast.error("Falha em todos os uploads");
    }

    setIsLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, config]);

  const clearMessages = useCallback(() => {
    currentConversationIdRef.current = null;
    setCurrentConversationId(null);
    setMessages([]);
    const newId = crypto.randomUUID();
    sessionIdRef.current = newId;
    setSessionId(newId);
  }, []);

  const deleteConversation = useCallback(async (id: string) => {
    if (!user) return;
    try {
      await api.conversations.delete(id);
      if (currentConversationId === id) {
        clearMessages();
      }
      setSidebarRefreshKey(k => k + 1);
      toast.success("Conversa excluída com sucesso.");
    } catch (err: any) {
      toast.error("Erro ao excluir conversa.");
    }
  }, [user, currentConversationId, clearMessages]);

  const createFolder = useCallback(async (name: string) => {
    if (!user) return;
    try {
      const data = await api.folders.create(name);
      toast.success(`Pasta "${name}" criada.`);
      setSidebarRefreshKey(k => k + 1);
      return data;
    } catch (err: any) {
      toast.error("Erro ao criar pasta.");
    }
  }, [user]);

  const deleteFolder = useCallback(async (id: string) => {
    if (!user) return;
    try {
      await api.folders.delete(id);
      toast.success("Pasta excluída.");
      setSidebarRefreshKey(k => k + 1);
    } catch (err: any) {
      toast.error("Erro ao excluir pasta.");
    }
  }, [user]);

  const moveConversationToFolder = useCallback(async (convId: string, folderId: string | null) => {
    if (!user) return;
    try {
      await api.conversations.update(convId, { folder_id: folderId });
      setSidebarRefreshKey(k => k + 1);
      toast.success("Conversa movida.");
    } catch (err: any) {
      toast.error("Erro ao mover conversa.");
    }
  }, [user]);

  // Cooldown countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  return {
    messages,
    isLoading,
    isInitialized,
    sendMessage,
    clearMessages,
    deleteConversation,
    createFolder,
    deleteFolder,
    moveConversationToFolder,
    config,
    setConfig,
    currentConversationId,
    setCurrentConversationId: setCurrentConversationIdWrapped,
    fetchFolders,
    uploadFiles,
    cooldown,
    sidebarRefreshKey,
    ttsEnabled,
    setTtsEnabled,
    isSpeaking,
    speakText,
  };
}
