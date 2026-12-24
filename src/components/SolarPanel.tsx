interface SolarPanelProps {
  covered: boolean;
  onToggle: () => void;
}

export function SolarPanel({ covered, onToggle }: SolarPanelProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={covered ? 'Solar panel covered — click to uncover' : 'Click to cover solar panel'}
      aria-label={covered ? 'Uncover solar panel' : 'Cover solar panel'}
      aria-pressed={covered}
      className="relative w-[96px] h-[28px] rounded-[3px] calc-solar overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 focus-visible:outline-offset-2 shrink-0"
    >
      <div className="absolute inset-0 calc-solar-sheen pointer-events-none" />
      <div
        className={`absolute inset-0 bg-[#0d0f12] transition-opacity duration-200 flex items-center justify-center ${
          covered ? 'opacity-90' : 'opacity-0 pointer-events-none'
        }`}
      >
        {covered && (
          <span className="text-[8px] font-mono tracking-wider text-neutral-400">COVERED</span>
        )}
      </div>
    </button>
  );
}
