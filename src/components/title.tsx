import type { ReactNode } from "react";

interface TitleProps {
  children: ReactNode;
  /** Sets the text size. It should keep the title on one line. */
  className: string;
}

/** Spacing also follows the last letter, so the margin removes it to keep the title centered. */
export function Title({ children, className }: TitleProps) {
  return (
    <h1
      className={`-mr-[0.03em] leading-[0.95] font-black tracking-[0.03em] whitespace-nowrap ${className}`}
    >
      {children}
    </h1>
  );
}
