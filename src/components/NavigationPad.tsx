import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';

interface NavigationPadProps {
  onPress: (keyId: 'NAV_UP' | 'NAV_DOWN' | 'NAV_LEFT' | 'NAV_RIGHT') => void;
}

export function NavigationPad({ onPress }: NavigationPadProps) {
  return (
    <div className="flex flex-col items-center justify-center shrink-0">
      <div className="relative w-[92px] h-[72px] rounded-[42%] calc-nav-pad flex items-center justify-center">
        <span className="text-[7.5px] font-bold tracking-widest text-[#1c2128]/70 uppercase pointer-events-none select-none">
          REPLAY
        </span>

        <button
          type="button"
          onClick={() => onPress('NAV_UP')}
          aria-label="Up"
          data-key="NAV_UP"
          className="absolute top-[2px] left-1/2 -translate-x-1/2 w-[34px] h-[22px] flex items-center justify-center text-[#1a1f26] hover:text-black cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronUp className="w-4 h-4 stroke-[2.6]" />
        </button>

        <button
          type="button"
          onClick={() => onPress('NAV_DOWN')}
          aria-label="Down"
          data-key="NAV_DOWN"
          className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[34px] h-[22px] flex items-center justify-center text-[#1a1f26] hover:text-black cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronDown className="w-4 h-4 stroke-[2.6]" />
        </button>

        <button
          type="button"
          onClick={() => onPress('NAV_LEFT')}
          aria-label="Left"
          data-key="NAV_LEFT"
          className="absolute left-[2px] top-1/2 -translate-y-1/2 w-[24px] h-[34px] flex items-center justify-center text-[#1a1f26] hover:text-black cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.6]" />
        </button>

        <button
          type="button"
          onClick={() => onPress('NAV_RIGHT')}
          aria-label="Right"
          data-key="NAV_RIGHT"
          className="absolute right-[2px] top-1/2 -translate-y-1/2 w-[24px] h-[34px] flex items-center justify-center text-[#1a1f26] hover:text-black cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronRight className="w-4 h-4 stroke-[2.6]" />
        </button>
      </div>
    </div>
  );
}
