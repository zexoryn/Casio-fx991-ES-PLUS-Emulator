import { MENUS } from '../data/menus';

interface MenuScreenProps {
  menuId: string;
  page: number;
  selected: number;
  onSelect: (index: number) => void;
}

export function MenuScreen({ menuId, page, selected, onSelect }: MenuScreenProps) {
  const def = MENUS[menuId];
  const pageData = def?.pages[page];
  if (!pageData) return null;

  return (
    <div className="flex flex-col flex-1 justify-center py-[2px]">
      <div className="text-[9.5px] font-bold tracking-wide uppercase mb-[3px] flex items-center justify-between opacity-80">
        <span>{pageData.title}</span>
        {def.pages.length > 1 && (
          <span className="text-[8.5px]">
            {page === 0 ? '▼ More' : '▲ Prev'}
          </span>
        )}
      </div>
      <div
        className="grid gap-x-2 gap-y-[2px]"
        style={{
          gridTemplateColumns:
            pageData.columns === 1
              ? '1fr'
              : pageData.columns === 2
                ? '1fr 1fr'
                : '1fr 1fr 1fr',
        }}
      >
        {pageData.options.map((opt, idx) => (
          <button
            key={opt.num + opt.label}
            type="button"
            onClick={() => onSelect(idx)}
            className={`text-left text-[11px] font-mono leading-tight px-[3px] py-[1px] rounded-[1px] transition-colors cursor-pointer ${
              idx === selected
                ? 'bg-[#161c17] text-[#c2ccb7] font-semibold'
                : 'hover:bg-[#161c17]/15 text-[#161c17]'
            }`}
          >
            {opt.num}:{opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
