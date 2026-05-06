import Lottie from "lottie-react";
import thinkingAnimation from "@/assets/animations/thinking-wave.json";

export function TypingIndicator() {
  return (
    <div className="flex justify-start mb-3">
      <div className="bg-secondary rounded-2xl rounded-bl-md px-3 py-1.5 flex items-center shadow-md overflow-hidden min-w-[60px] justify-center">
        <div className="w-12 h-6 flex items-center justify-center">
          <Lottie 
            animationData={thinkingAnimation} 
            loop={true} 
            className="w-full h-full scale-[2.5]"
          />
        </div>
      </div>
    </div>
  );
}
