/** A heading's words, each in its own box so they can rise one after the other. The text itself reads as one line. */
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      {text.split(/(\s+)/).map((word, index) =>
        word.trim() ? <span key={index} className="w" style={{ '--i': from + index / 2 } as React.CSSProperties}>{word}</span> : ' ',
      )}
    </>
  );
}

/** A section's big heading: a first part, and a second one in the section's accent colour. */
export function Big({ title, accent, children }: { title: string; accent?: string; children?: React.ReactNode }) {
  return (
    <div className="big-head">
      <h2 className="big reveal">
        <Words text={title} />
        {accent && <> <em><Words text={accent} from={title.split(/\s+/).length} /></em></>}
      </h2>
      {children}
    </div>
  );
}
