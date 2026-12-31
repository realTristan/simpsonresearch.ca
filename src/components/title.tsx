interface TitleProps {
  children: string;
  /** Sets the text size. It should keep the title on one line. */
  className: string;
}

/** Spacing also follows the last letter, so the margin removes it to keep the title centered. */
export function Title({ children, className }: TitleProps) {
  return (
    <h1
      className={`-mr-[0.05em] font-black tracking-wider whitespace-nowrap ${className}`}
    >
      {children}
    </h1>
  );
}
