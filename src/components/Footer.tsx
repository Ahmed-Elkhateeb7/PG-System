export function Footer() {
  return (
    <footer className="border-t border-[#E4E4E7] bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
        <p className="text-center sm:text-right">
          تم بناء السيستم بواسطة{' '}
          <span className="font-semibold text-[#0D0D0D]">احمد بيومي</span> و{' '}
          <span className="font-semibold text-[#0D0D0D]">احمد الخطيب</span>
        </p>
        <p dir="ltr" className="text-neutral-400 tabular-nums whitespace-nowrap">
          PG System
        </p>
      </div>
    </footer>
  );
}
