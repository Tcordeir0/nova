import "@/styles/voice-mode.css";
import { useState, useRef, type FormEvent, useEffect, useCallback } from "react";
import { Send, Paperclip, X, FileIcon, Mic, MicOff, Volume2, VolumeX, PhoneCall, PhoneOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UploadFolderModal } from "./UploadFolderModal";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

interface ChatInputProps {
  onSend: (text: string) => void;
  onUpload: (files: File[], folder: string) => void;
  onFetchFolders: () => Promise<string[]>;
  disabled?: boolean;
  isLoading?: boolean;
  ttsEnabled: boolean;
  onToggleTts: () => void;
  isSpeaking: boolean;
}

/* ─── Audio beep utility ──────────────────────────────────────────────── */
function playBeep(freq: number, duration = 0.12, volume = 0.18) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    osc.type = "sine";
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => { try { ctx.close(); } catch {} };
  } catch {}
}

/* ─── Animated Orb (Cdesi design) ────────────────────────────────────── */
type OrbState = "listening" | "thinking" | "speaking" | "idle";

function VoiceOrb({ state }: { state: OrbState }) {
  const [level, setLevel] = useState(0.3);

  useEffect(() => {
    if (state !== "listening") return;
    let raf: number;
    const t0 = performance.now();
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      const base = 0.35 + Math.sin(t * 1.3) * 0.12 + Math.sin(t * 3.7) * 0.08;
      const accent = Math.max(0, Math.sin(t * 0.7) - 0.5) * 0.6;
      setLevel(Math.max(0.18, Math.min(1, base + accent)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  return (
    <div
      className={`vo-orb vo-orb--${state}`}
      style={{ width: 220, height: 220, ["--level" as string]: level } as React.CSSProperties}
      role="img"
      aria-label={`Voice assistant ${state}`}
    >
      <div className="vo-orb__halo" aria-hidden="true" />
      <div className="vo-orb__halo vo-orb__halo--2" aria-hidden="true" />
      <div className="vo-orb__core" aria-hidden="true">
        <div className="vo-orb__core-inner" />
        <div className="vo-orb__core-shimmer" />
      </div>
      {state === "listening" && (
        <>
          <div className="vo-orb__ring vo-orb__ring--1" aria-hidden="true" />
          <div className="vo-orb__ring vo-orb__ring--2" aria-hidden="true" />
          <div className="vo-orb__ring vo-orb__ring--3" aria-hidden="true" />
        </>
      )}
      {state === "thinking" && (
        <>
          <div className="vo-orb__arc vo-orb__arc--1" aria-hidden="true" />
          <div className="vo-orb__arc vo-orb__arc--2" aria-hidden="true" />
          <div className="vo-orb__arc vo-orb__arc--3" aria-hidden="true" />
        </>
      )}
      {state === "speaking" && (
        <>
          <div className="vo-orb__wave vo-orb__wave--1" aria-hidden="true" />
          <div className="vo-orb__wave vo-orb__wave--2" aria-hidden="true" />
          <div className="vo-orb__wave vo-orb__wave--3" aria-hidden="true" />
          <div className="vo-orb__wave vo-orb__wave--4" aria-hidden="true" />
        </>
      )}
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────────────────── */
export function ChatInput({
  onSend, onUpload, onFetchFolders, disabled,
  isLoading, ttsEnabled, onToggleTts, isSpeaking,
}: ChatInputProps) {
  const [text, setText] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [folders, setFolders] = useState<string[]>([]);
  const [isLoadingFolders, setIsLoadingFolders] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Mic states
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Voice mode
  const [voiceMode, setVoiceMode] = useState(false);
  const voiceModeRef = useRef(false);
  const waitingToRestartRef = useRef(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopSilenceDetectionRef = useRef<(() => void) | null>(null);
  // Quando true, o próximo onstop descarta o áudio (capturado durante TTS)
  const discardNextRef = useRef(false);

  // Ref sempre actualizado — evita closure stale no onstop do MediaRecorder
  const onSendRef = useRef(onSend);
  useEffect(() => { onSendRef.current = onSend; }, [onSend]);

  // ─── Voice mode auto-restart after Nova speaks / loads ────────────────
  const startRecordingRef = useRef<(sd?: boolean) => Promise<void>>(() => Promise.resolve());

  useEffect(() => {
    if (!voiceMode) return;
    if (waitingToRestartRef.current && !isLoading && !isSpeaking && !isRecording && !isTranscribing) {
      waitingToRestartRef.current = false;
      // Delay de 800ms: deixa o eco/reverb do TTS assentar antes de o mic ouvir
      const id = setTimeout(() => startRecordingRef.current(true), 800);
      return () => clearTimeout(id);
    }
  }, [voiceMode, isLoading, isSpeaking, isRecording, isTranscribing]);

  // ─── Para o mic imediatamente quando TTS começa (evita loop de feedback) ─
  useEffect(() => {
    if (!voiceMode || !isSpeaking) return;
    if (isRecording && mediaRecorderRef.current?.state === 'recording') {
      // Descarta o áudio capturado (era feedback do TTS ou overlap de timing)
      discardNextRef.current = true;
      stopSilenceDetectionRef.current?.();
      stopSilenceDetectionRef.current = null;
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      waitingToRestartRef.current = true; // reinicia após TTS terminar
    }
  }, [isSpeaking, voiceMode, isRecording]);

  // ─── Silence detection via RMS timeDomain (much more reliable) ────────
  const startSilenceDetection = useCallback((stream: MediaStream, onSilence: () => void) => {
    let audioCtx: AudioContext | null = null;
    try {
      audioCtx = new AudioContext();
    } catch {
      // AudioContext not available
      return () => {};
    }

    const analyser = audioCtx.createAnalyser();
    const source = audioCtx.createMediaStreamSource(stream);
    source.connect(analyser);
    analyser.fftSize = 1024;
    const dataArray = new Uint8Array(analyser.fftSize);

    const SILENCE_RMS_THRESHOLD  = 0.015; // ~1.5% of max amplitude
    const SILENCE_DURATION_MS    = 2500;  // 2.5s de silêncio após fala → envia
    const MIN_SPEECH_DURATION_MS = 600;   // fala precisa durar 600ms para o silêncio contar (era 400ms — eco do TTS fica < 600ms)

    let silenceStart: number | null = null;
    let speechStart: number | null = null;
    let running = true;
    let closed = false;
    let rafId = 0;

    const safeClose = () => {
      if (!closed && audioCtx) {
        closed = true;
        try { audioCtx.close().catch(() => {}); } catch {} // close() pode lançar sync em alguns browsers
      }
    };

    const check = () => {
      if (!running) return;
      analyser.getByteTimeDomainData(dataArray);

      // RMS calculation
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const sample = (dataArray[i] - 128) / 128;
        sum += sample * sample;
      }
      const rms = Math.sqrt(sum / dataArray.length);

      const now = Date.now();

      if (rms > SILENCE_RMS_THRESHOLD) {
        // Speech detected
        if (!speechStart) speechStart = now;
        silenceStart = null;
      } else {
        // Silence
        const hasMeaningfulSpeech = speechStart !== null && (now - speechStart) >= MIN_SPEECH_DURATION_MS;
        if (hasMeaningfulSpeech) {
          if (!silenceStart) silenceStart = now;
          else if (now - silenceStart >= SILENCE_DURATION_MS) {
            running = false;
            safeClose();
            playBeep(660, 0.15); // bip descendente = vai enviar
            onSilence();
            return;
          }
        }
      }

      rafId = requestAnimationFrame(check);
    };

    rafId = requestAnimationFrame(check);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      safeClose();
    };
  }, []);

  // ─── Recording ────────────────────────────────────────────────────────
  const startRecording = useCallback(async (withSilenceDetection = false) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stopSilenceDetectionRef.current?.();
        stopSilenceDetectionRef.current = null;
        stream.getTracks().forEach(t => t.stop());

        // Descarta áudio capturado durante TTS (loop de feedback)
        if (discardNextRef.current) {
          discardNextRef.current = false;
          setIsTranscribing(false);
          return;
        }

        if (chunksRef.current.length === 0) return;

        const blob = new Blob(chunksRef.current, { type: mimeType });
        // Whisper alucina frases comuns em áudio curto/silencioso — limiar aumentado para cobrir eco de TTS
        if (blob.size < 5000) {
          if (voiceModeRef.current) waitingToRestartRef.current = true;
          return;
        }
        setIsTranscribing(true);
        try {
          const transcribed = await api.voice.transcribe(blob);
          if (transcribed?.trim()) {
            if (voiceModeRef.current) {
              onSendRef.current(transcribed); // sempre a versão mais recente de sendMessage
              waitingToRestartRef.current = true;
            } else {
              setText(prev => prev ? `${prev} ${transcribed}` : transcribed);
            }
          } else if (voiceModeRef.current) {
            // Empty transcription in voice mode → restart listening
            waitingToRestartRef.current = true;
          }
        } catch (e) {
          console.error("Transcription error:", e);
          if (voiceModeRef.current) {
            // On error, restart after a short delay
            waitingToRestartRef.current = true;
          }
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      playBeep(880, 0.1); // bip agudo = começou a ouvir

      if (withSilenceDetection) {
        const stop = startSilenceDetection(stream, () => {
          if (mediaRecorderRef.current?.state === "recording") {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
          }
        });
        stopSilenceDetectionRef.current = stop;
      }
    } catch {
      if (voiceModeRef.current) {
        voiceModeRef.current = false;
        setVoiceMode(false);
      }
      alert("Não foi possível acessar o microfone.");
    }
  }, [startSilenceDetection]);

  // Mantém ref actualizado para o useEffect de auto-restart
  useEffect(() => { startRecordingRef.current = startRecording; }, [startRecording]);

  const stopRecording = useCallback(() => {
    stopSilenceDetectionRef.current?.();
    stopSilenceDetectionRef.current = null;
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  // ─── Mic (one-shot) toggle ────────────────────────────────────────────
  const toggleRecording = () => {
    if (isRecording) stopRecording();
    else startRecording(false);
  };

  // ─── Voice Mode ───────────────────────────────────────────────────────
  const activateVoiceMode = async () => {
    voiceModeRef.current = true;
    setVoiceMode(true);
    waitingToRestartRef.current = false;
    // Enable TTS automatically for voice mode
    if (!ttsEnabled) onToggleTts();
    await startRecording(true);
  };

  const deactivateVoiceMode = () => {
    voiceModeRef.current = false;
    waitingToRestartRef.current = false;
    setVoiceMode(false);
    discardNextRef.current = true; // descarta áudio capturado no momento do encerramento
    stopRecording();
    window.speechSynthesis?.cancel();
  };

  // ─── Form submit ──────────────────────────────────────────────────────
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
  };

  // ─── File handling ────────────────────────────────────────────────────
  const handleFileClick = () => fileInputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFiles(prev => [...prev, ...Array.from(e.target.files!)]);
      triggerFolderSelection();
    }
  };

  const triggerFolderSelection = async () => {
    setIsFolderModalOpen(true);
    setIsLoadingFolders(true);
    const data = await onFetchFolders();
    setFolders(data);
    setIsLoadingFolders(false);
  };

  const onSelectFolder = (folder: string) => {
    if (selectedFiles.length > 0) {
      onUpload(selectedFiles, folder);
      setSelectedFiles([]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length > 0) {
      setSelectedFiles(prev => [...prev, ...Array.from(e.dataTransfer.files)]);
      triggerFolderSelection();
    }
  };

  // ─── Orb state ────────────────────────────────────────────────────────
  const orbState = isRecording
    ? "listening"
    : isTranscribing || isLoading
      ? "thinking"
      : isSpeaking
        ? "speaking"
        : "idle";

  const voiceStatusLabel = isRecording
    ? "Ouvindo..."
    : isTranscribing
      ? "Transcrevendo..."
      : isLoading
        ? "Nova está pensando..."
        : isSpeaking
          ? "Nova está falando..."
          : "Aguardando...";

  // ─── Helpers ─────────────────────────────────────────────────────────
  const stateEyebrow = (s: OrbState) => {
    if (s === "listening") return "AO VIVO";
    if (s === "thinking")  return "PROCESSANDO";
    if (s === "speaking")  return "RESPONDENDO";
    return "MODO VOZ";
  };

  const hintFor = (s: OrbState) => {
    if (s === "idle")      return "Toque no microfone para começar.";
    if (s === "listening") return "Pode falar. Vou esperar você terminar.";
    if (s === "thinking")  return "Um momento, organizando as ideias.";
    if (s === "speaking")  return "Toque no orb para interromper.";
    return "";
  };

  // ─── Voice Mode Overlay ───────────────────────────────────────────────
  if (voiceMode) {
    return (
      <div className="vo-overlay" role="dialog" aria-modal="true" aria-label="Modo voz">
        <div className={`vo-overlay__bg vo-overlay__bg--${orbState}`} aria-hidden="true" />

        <header className="vo-overlay__top">
          <div className="vo-overlay__brand">
            <div className="vo-overlay__brand-dot" />
            <span className="vo-overlay__brand-name">Nova</span>
          </div>
          <button
            type="button"
            className="vo-overlay__icon-btn"
            onClick={onToggleTts}
            aria-pressed={ttsEnabled}
            aria-label={ttsEnabled ? "Silenciar respostas" : "Ativar áudio das respostas"}
            title={ttsEnabled ? "Silenciar respostas" : "Ativar áudio das respostas"}
          >
            {ttsEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </header>

        <main className="vo-overlay__center">
          <div className="vo-overlay__status">
            <span className="vo-overlay__eyebrow">{stateEyebrow(orbState)}</span>
            <h1 className="vo-overlay__label">{voiceStatusLabel}</h1>
          </div>

          <div
            className="vo-overlay__orb-wrap"
            onClick={() => { if (isSpeaking) window.speechSynthesis?.cancel(); }}
            style={{ cursor: isSpeaking ? "pointer" : "default" }}
            title={isSpeaking ? "Toque para interromper" : undefined}
          >
            <VoiceOrb state={orbState} />
          </div>

          <p className="vo-overlay__hint">{hintFor(orbState)}</p>
        </main>

        <footer className="vo-overlay__bottom">
          <div className="vo-overlay__controls">
            <button
              type="button"
              className={`vo-overlay__round-btn${isRecording ? " is-active" : ""}`}
              onClick={() => {
                if (isRecording) stopRecording();
                else if (!isTranscribing && !isLoading && !isSpeaking) startRecording(true);
              }}
              aria-pressed={isRecording}
              aria-label={isRecording ? "Parar gravação" : "Começar a falar"}
            >
              {isRecording ? <MicOff size={26} /> : <Mic size={26} />}
              <span className="vo-overlay__round-label">{isRecording ? "Pausar" : "Falar"}</span>
            </button>

            <button
              type="button"
              className="vo-overlay__end-btn"
              onClick={deactivateVoiceMode}
              aria-label="Encerrar chamada"
            >
              <span className="vo-overlay__end-glow" aria-hidden="true" />
              <PhoneOff size={32} strokeWidth={2} />
            </button>

            <button
              type="button"
              className={`vo-overlay__round-btn${!ttsEnabled ? " is-active" : ""}`}
              onClick={onToggleTts}
              aria-pressed={!ttsEnabled}
              aria-label={ttsEnabled ? "Silenciar Nova" : "Ativar áudio"}
            >
              {ttsEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
              <span className="vo-overlay__round-label">{ttsEnabled ? "Som" : "Mudo"}</span>
            </button>
          </div>
          <p className="vo-overlay__end-caption">Encerrar chamada</p>
        </footer>
      </div>
    );
  }

  // ─── Normal input mode ────────────────────────────────────────────────
  return (
    <div className="relative w-full">
      {/* Multi-File Preview */}
      {selectedFiles.length > 0 && !isFolderModalOpen && (
        <div className="absolute bottom-full left-0 mb-3 w-full flex flex-wrap gap-2 animate-in slide-in-from-bottom-2 duration-300 z-50">
          {selectedFiles.map((file, idx) => (
            <div key={`${file.name}-${idx}`} className="p-2 bg-card/95 backdrop-blur-xl border border-primary/30 rounded-xl flex items-center gap-2 shadow-lg min-w-[120px] max-w-[200px]">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileIcon className="h-4 w-4 text-primary" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-medium truncate">{file.name}</span>
                <span className="text-[9px] text-muted-foreground uppercase font-bold">
                  {(file.size / 1024).toFixed(0)} KB
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="h-5 w-5 rounded-full bg-muted/50 flex items-center justify-center hover:bg-destructive/20 hover:text-destructive transition-colors shrink-0"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={cn(
          "relative flex items-end gap-2 p-2 bg-card/60 backdrop-blur-2xl border rounded-2xl shadow-2xl transition-all duration-300",
          dragActive ? "border-primary bg-primary/5 scale-[1.01]" : "border-border/50 focus-within:border-primary/50"
        )}
      >
        <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileChange} />

        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={handleFileClick}
          className="mb-1 ml-1 rounded-xl h-8 w-8 sm:h-9 sm:w-9 shrink-0 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all active:scale-95"
          disabled={disabled}
        >
          <Paperclip className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>

        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e as any);
            }
          }}
          placeholder={
            dragActive         ? "Solte para enviar..." :
            isTranscribing     ? "Transcrevendo..." :
            isRecording        ? "Ouvindo... (clique no mic para parar)" :
            "Digite uma mensagem..."
          }
          disabled={disabled}
          rows={1}
          className="flex-1 min-h-[40px] sm:min-h-[44px] max-h-[150px] sm:max-h-[200px] bg-transparent border-none px-2 sm:px-3 py-2.5 sm:py-3 text-[14px] sm:text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none resize-none scroll-m-1 custom-scrollbar w-full transition-all"
        />

        <div className="flex items-center gap-1 mb-1 mr-1 shrink-0">
          {/* TTS toggle */}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={onToggleTts}
            className={cn(
              "rounded-xl h-8 w-8 sm:h-9 sm:w-9 transition-all active:scale-95",
              ttsEnabled
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-primary hover:bg-primary/10"
            )}
            title={ttsEnabled ? "Desativar voz da Nova" : "Ativar voz da Nova"}
          >
            {ttsEnabled
              ? <Volume2 className="h-4 w-4 sm:h-5 sm:w-5" />
              : <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" />
            }
          </Button>

          {/* Mic one-shot */}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={toggleRecording}
            disabled={disabled || isTranscribing}
            className={cn(
              "rounded-xl h-8 w-8 sm:h-9 sm:w-9 transition-all active:scale-95",
              isRecording
                ? "text-red-400 bg-red-500/10 animate-pulse hover:bg-red-500/20"
                : isTranscribing
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-primary hover:bg-primary/10"
            )}
            title={isRecording ? "Parar gravação" : "Gravar mensagem"}
          >
            {isTranscribing
              ? <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
              : isRecording
                ? <MicOff className="h-4 w-4 sm:h-5 sm:w-5" />
                : <Mic className="h-4 w-4 sm:h-5 sm:w-5" />
            }
          </Button>

          {/* Voice mode button */}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={activateVoiceMode}
            disabled={disabled || isRecording || isTranscribing}
            className="rounded-xl h-8 w-8 sm:h-9 sm:w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all active:scale-95"
            title="Modo Voz (conversa contínua)"
          >
            <PhoneCall className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>

          {/* Send */}
          <Button
            type="submit"
            size="icon"
            disabled={(!text.trim() && selectedFiles.length === 0) || disabled}
            className="rounded-xl h-8 w-8 sm:h-9 sm:w-9 bg-primary hover:bg-primary/90 text-primary-foreground transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-primary/20"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>

      <UploadFolderModal
        open={isFolderModalOpen}
        onOpenChange={setIsFolderModalOpen}
        folders={folders}
        isLoading={isLoadingFolders}
        onSelect={onSelectFolder}
      />
    </div>
  );
}
