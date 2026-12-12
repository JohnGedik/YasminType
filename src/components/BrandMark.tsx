export function JasmineFlower({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 40 40"
      fill="none"
    >
      <path d="M20 19C13 15 13 7 20 4c7 3 7 11 0 15Z" fill="currentColor" opacity=".9" />
      <path d="M21 20c4-7 12-7 15 0-3 7-11 7-15 0Z" fill="currentColor" opacity=".75" />
      <path d="M20 21c7 4 7 12 0 15-7-3-7-11 0-15Z" fill="currentColor" opacity=".9" />
      <path d="M19 20c-4 7-12 7-15 0 3-7 11-7 15 0Z" fill="currentColor" opacity=".75" />
      <circle cx="20" cy="20" r="4.2" fill="#D9AC52" />
      <circle cx="20" cy="20" r="1.6" fill="#FFF8E6" />
    </svg>
  );
}

export function BrandMark() {
  return (
    <div className="brand-mark">
      <span className="brand-icon"><JasmineFlower className="h-full w-full" /></span>
      <span>Yasmin<span className="brand-accent">Type</span></span>
    </div>
  );
}

