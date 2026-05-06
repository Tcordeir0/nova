import React from "react";
import { Player } from "@lottiefiles/react-lottie-player";
import { cn } from "@/lib/utils";

interface CooldownBannerProps {
  secondsRemaining: number;
}

export const CooldownBanner: React.FC<CooldownBannerProps> = ({ secondsRemaining }) => {
  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (secondsRemaining <= 0) return null;

  return (
    <div 
      className={cn(
        "absolute bottom-full left-0 right-0 z-50 transform -translate-y-2",
        "animate-in slide-in-from-bottom-2 duration-300"
      )}
    >
      <div className="max-w-md mx-auto px-4">
        <div className="bg-black/80 backdrop-blur-xl border border-primary/20 rounded-2xl p-3 flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 flex-shrink-0">
              <Player
                autoplay
                loop
                src="https://lottie.host/57a70081-0f72-46bb-98f9-467362ae5af4/S8yUfI9ySu.json"
                style={{ height: '100%', width: '100%' }}
              />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-primary uppercase font-black tracking-widest leading-none mb-1">
                Cooldown Ativado
              </span>
              <p className="text-white font-medium text-xs sm:text-sm">
                Aguarde um momento para continuar.
              </p>
            </div>
          </div>
          
          <div className="bg-primary/20 px-3 py-1.5 rounded-lg border border-primary/30 flex items-center gap-2">
            <span className="text-primary font-mono font-bold text-sm sm:text-base tabular-nums">
              {formatTime(secondsRemaining)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
