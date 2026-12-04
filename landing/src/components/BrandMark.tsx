export function BrandMark({ darkBg = false }: { darkBg?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div
        className={`h-10 w-10 rounded-full flex items-center justify-center border ${
          darkBg
            ? 'bg-[#146EF5]/20 border-[#38BDF8]/40 text-[#38BDF8]'
            : 'bg-[#146EF5] border-[#0E58CC] text-white shadow-sm'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8.5" strokeDasharray="2.5 2.2" />
          <path
            d="M13 6.5L8.8 12.6H12L11 17.5L15.2 11.4H12L13 6.5Z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`text-base sm:text-lg font-extrabold tracking-tight ${
            darkBg ? 'text-white' : 'text-[#0D2548]'
          }`}
        >
          Stator <span className="text-[#146EF5]">Designer</span>
        </div>
        <div
          className={`text-[10px] font-medium tracking-wide ${
            darkBg ? 'text-slate-300' : 'text-[#64748B]'
          }`}
        >
          Learn • Design • Rewind
        </div>
      </div>
    </div>
  );
}
