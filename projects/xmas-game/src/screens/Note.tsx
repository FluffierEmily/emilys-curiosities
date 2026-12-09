import { NOTE } from '../note';

/** The intro note. It shows on the first visit and in the album. */
export function Note() {
  return (
    <article className="flex max-w-md flex-col gap-4 text-left">
      <h1 className="text-2xl font-semibold">{NOTE.greeting}</h1>
      {NOTE.paragraphs.map((p) => (
        <p key={p} className="leading-relaxed text-slate-200">
          {p}
        </p>
      ))}
      <p className="text-slate-300">{NOTE.signature}</p>
    </article>
  );
}
