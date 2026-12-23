export const COMPANY_LOGO_SRC =
  '/assets/aistudio/IMG-20261222-WA0081_9e53aadf.jpg';

export function BrandMark({
  inverted = false,
  size = 'md',
  showLogo = true,
}: {
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLogo?: boolean;
}) {
  if (size === 'lg') {
    return (
      <div className="inline-flex flex-col items-start gap-4 select-none">
        {showLogo && (
          <div className="bg-white rounded-2xl p-3 sm:p-4 shadow-sm border border-black/5">
            <img
              src={COMPANY_LOGO_SRC}
              alt="شعار Pan Gulf Plastics - pg system"
              className="h-24 sm:h-28 w-auto object-contain block"
            />
          </div>
        )}
        <span
          dir="ltr"
          className={`inline-flex items-baseline gap-1.5 font-extrabold tracking-tight text-3xl sm:text-4xl whitespace-nowrap shrink-0 lowercase ${
            inverted ? 'text-white' : 'text-[#0D0D0D]'
          }`}
        >
          <span className="text-[#D91E26]">pg</span>
          <span>system</span>
        </span>
      </div>
    );
  }

  const textSize = size === 'sm' ? 'text-base' : 'text-lg sm:text-xl';
  const imgHeight = size === 'sm' ? 'h-7' : 'h-9 sm:h-10';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
      {showLogo && (
        <span
          className={`inline-flex items-center justify-center rounded-lg overflow-hidden shrink-0 ${
            inverted ? 'bg-white p-1' : 'bg-white'
          }`}
        >
          <img
            src={COMPANY_LOGO_SRC}
            alt="شعار pg system"
            className={`${imgHeight} w-auto object-contain block`}
          />
        </span>
      )}
      <span
        dir="ltr"
        className={`inline-flex items-baseline gap-1 font-extrabold tracking-tight whitespace-nowrap shrink-0 lowercase ${textSize} ${
          inverted ? 'text-white' : 'text-[#0D0D0D]'
        }`}
      >
        <span className="text-[#D91E26]">pg</span>
        <span>system</span>
      </span>
    </span>
  );
}
