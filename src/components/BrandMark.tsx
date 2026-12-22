export function BrandMark({
  inverted = false,
  size = 'md',
}: {
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const textSize =
    size === 'lg'
      ? 'text-3xl sm:text-4xl'
      : size === 'sm'
        ? 'text-base'
        : 'text-xl';

  return (
    <span
      dir="ltr"
      className={`inline-flex items-baseline gap-1 font-extrabold tracking-tight whitespace-nowrap shrink-0 select-none ${textSize} ${
        inverted ? 'text-white' : 'text-[#0D0D0D]'
      }`}
    >
      <span className="text-[#D91E26]">PG</span>
      <span>System</span>
    </span>
  );
}
