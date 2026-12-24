import { KeyDefinition } from '../data/keys';
import { AlphaLegend, PrimaryLegend, ShiftLegend } from './KeyLegend';

interface KeyProps {
  def: KeyDefinition;
  onPress: (keyId: string) => void;
  activeModifier?: boolean;
  disabled?: boolean;
  size?: 'top' | 'sci' | 'num';
}

export function Key({
  def,
  onPress,
  activeModifier = false,
  disabled = false,
  size = 'num',
}: KeyProps) {
  const variantClass =
    def.variant === 'modifier' || def.variant === 'power' || def.variant === 'mode'
      ? 'calc-key-modifier'
      : def.variant === 'func'
        ? 'calc-key-func'
        : def.variant === 'danger'
          ? 'calc-key-danger'
          : def.variant === 'equals'
            ? 'calc-key-equals'
            : def.variant === 'op'
              ? 'calc-key-op'
              : 'calc-key-num';

  const heightClass =
    size === 'top'
      ? 'h-[26px] rounded-[999px] text-[9px] font-bold tracking-wider'
      : size === 'sci'
        ? 'h-[28px] rounded-[5px] text-[10.5px] font-semibold'
        : 'h-[38px] rounded-[7px] text-[15px] font-bold';

  return (
    <div className="calc-key-slot min-w-0">
      {/* Precision-printed gold SHIFT & pink-red ALPHA legend layer */}
      {(def.shift || def.alpha) && (
        <div aria-hidden="true" className="calc-legend-layer">
          {def.shift && <ShiftLegend keyId={def.id} label={def.shift} />}
          {def.alpha && <AlphaLegend keyId={def.id} label={def.alpha} />}
        </div>
      )}

      <button
        type="button"
        onClick={() => onPress(def.id)}
        disabled={disabled}
        aria-label={def.ariaLabel}
        data-key={def.id}
        data-pressed={activeModifier ? 'true' : undefined}
        className={`calc-key ${variantClass} ${heightClass} w-full flex items-center justify-center leading-none cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 focus-visible:outline-offset-1 whitespace-nowrap px-[2px] ${
          disabled ? 'opacity-40 cursor-not-allowed' : ''
        } ${activeModifier ? 'ring-2 ring-amber-400/80' : ''}`}
      >
        <PrimaryLegend keyId={def.id} label={def.primary} />
      </button>
    </div>
  );
}
