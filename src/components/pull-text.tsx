import { PULL_ATTRIBUTE } from "@/lib/pull";

const PULL = { [PULL_ATTRIBUTE]: "" };

function Word({ children }: { children: string }) {
  return (
    <span className="inline-block whitespace-nowrap">
      {[...children].map((letter, index) => (
        <span key={index} className="inline-block" {...PULL}>
          {letter}
        </span>
      ))}
    </span>
  );
}

/** Text with letters that light speed can pull off one by one. */
export function PullText({ children }: { children: string }) {
  const words = children.split(" ");

  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <span key={index}>
            {index > 0 && " "}
            <Word>{word}</Word>
          </span>
        ))}
      </span>
    </>
  );
}
