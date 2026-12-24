import React from 'react';

interface FractionRendererProps {
  whole?: React.ReactNode;
  numerator: React.ReactNode;
  denominator: React.ReactNode;
  compact?: boolean;
}

export function FractionRenderer({
  whole,
  numerator,
  denominator,
  compact = false,
}: FractionRendererProps) {
  return (
    <span className="inline-flex items-center align-middle mx-[1px]">
      {whole !== undefined && (
        <span className="mr-[2px] leading-none">{whole}</span>
      )}
      <span
        className={`inline-flex flex-col items-center leading-[1.08] ${
          compact ? 'text-[10.5px]' : 'text-[11.5px]'
        }`}
      >
        <span className="px-[2px] pb-[1px] min-w-[9px] text-center">{numerator}</span>
        <span className="w-full h-[1.2px] bg-[#161c17]" />
        <span className="px-[2px] pt-[1px] min-w-[9px] text-center">{denominator}</span>
      </span>
    </span>
  );
}
