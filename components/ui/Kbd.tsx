import type { ReactNode } from 'react';

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd
      className="inline-block rounded-md border border-edge bg-[#15130f] px-3.5 py-1.5 font-mono text-[13px] font-medium tracking-[0.08em] text-cream shadow-[inset_0_-2px_0_#0a0907]"
    >
      {children}
    </kbd>
  );
}
