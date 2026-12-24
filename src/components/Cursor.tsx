export function Cursor({ insertMode = false }: { insertMode?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`lcd-cursor-blink inline-block align-middle ${
        insertMode
          ? 'w-[7px] h-[15px] border border-[#161c17] bg-[#161c17]/25'
          : 'w-[1.5px] h-[15px] bg-[#161c17]'
      }`}
    />
  );
}
