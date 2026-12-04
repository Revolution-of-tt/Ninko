// A small "?" with a hover / focus explanation (S5a §1: longer explanations move into a "?").

export default function Tip({ text, inline = true }: { text: string; inline?: boolean }) {
  return (
    <span className={`tip ${inline ? 'tip-inline' : ''}`} tabIndex={0} aria-label={text} onClick={(e) => e.stopPropagation()}>
      ?<span className="tip-text">{text}</span>
    </span>
  );
}
