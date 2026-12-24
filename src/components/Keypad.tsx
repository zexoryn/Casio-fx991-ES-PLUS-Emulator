import { KEYS_BY_ID } from '../data/keys';
import { ModifierState } from '../app/calculatorReducer';
import { Key } from './Key';
import { NavigationPad } from './NavigationPad';

interface KeypadProps {
  modifier: ModifierState;
  onPress: (keyId: string) => void;
}

const SCI_ROWS: readonly (readonly string[])[] = [
  ['FRAC', 'SQRT', 'SQ', 'POW', 'LOG', 'LN'],
  ['NEG', 'DMS', 'HYP', 'SIN', 'COS', 'TAN'],
  ['RCL', 'ENG', 'LP', 'RP', 'SD', 'MPLUS'],
];

const KEYPAD_ROWS: readonly (readonly string[])[] = [
  ['7', '8', '9', 'DEL', 'AC'],
  ['4', '5', '6', 'MUL', 'DIV'],
  ['1', '2', '3', 'ADD', 'SUB'],
  ['0', 'DOT', 'EXP', 'ANS', 'EQ'],
];

export function Keypad({ modifier, onPress }: KeypadProps) {
  return (
    <div className="flex flex-col gap-[10px] relative z-10">
      {/* Top cluster around 4-way REPLAY navigation pad */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-[8px]">
        <div className="flex flex-col gap-[6px]">
          <div className="grid grid-cols-2 gap-[6px]">
            <Key
              def={KEYS_BY_ID.SHIFT}
              onPress={onPress}
              size="top"
              activeModifier={modifier === 'SHIFT'}
            />
            <Key
              def={KEYS_BY_ID.ALPHA}
              onPress={onPress}
              size="top"
              activeModifier={modifier === 'ALPHA'}
            />
          </div>
          <div className="grid grid-cols-2 gap-[6px]">
            <Key def={KEYS_BY_ID.CALC} onPress={onPress} size="sci" />
            <Key def={KEYS_BY_ID.INT} onPress={onPress} size="sci" />
          </div>
        </div>

        <NavigationPad onPress={onPress} />

        <div className="flex flex-col gap-[6px]">
          <div className="grid grid-cols-2 gap-[6px]">
            <Key def={KEYS_BY_ID.MODE} onPress={onPress} size="top" />
            <Key def={KEYS_BY_ID.ON} onPress={onPress} size="top" />
          </div>
          <div className="grid grid-cols-2 gap-[6px]">
            <Key def={KEYS_BY_ID.INV} onPress={onPress} size="sci" />
            <Key def={KEYS_BY_ID.LOGB} onPress={onPress} size="sci" />
          </div>
        </div>
      </div>

      {/* Scientific 6×3 function matrix */}
      <div className="flex flex-col gap-[4px]">
        {SCI_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-6 gap-[6px]">
            {row.map((id) => (
              <Key key={id} def={KEYS_BY_ID[id]} onPress={onPress} size="sci" />
            ))}
          </div>
        ))}
      </div>

      {/* Lower numeric & primary operator keypad (5×4) */}
      <div className="flex flex-col gap-[6px] pt-[4px] border-t border-white/[0.06]">
        {KEYPAD_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-5 gap-[7px]">
            {row.map((id) => (
              <Key key={id} def={KEYS_BY_ID[id]} onPress={onPress} size="num" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
