import type { MappedSentence } from "@/lib/generator";
import type { UiStrings } from "@/lib/ui-strings";

/**
 * The sentence-by-sentence map: every line of a generated letter with the
 * input fact it was built from. Shared by the tool's result and the home
 * page's worked example, so the proof looks the same in both places.
 */
export function SentenceMap({
  sentences,
  strings,
  className,
}: {
  sentences: readonly MappedSentence[];
  strings: UiStrings;
  className?: string;
}) {
  if (!sentences.length) return null;
  return (
    <ol className={"cl-map" + (className ? " " + className : "")}>
      {sentences.map((sentence, index) => (
        <li className="cl-map-line" key={index}>
          <span className="cl-map-mark" aria-hidden="true" />
          <blockquote className="cl-map-quote">{sentence.text}</blockquote>
          <p className="cl-map-src">
            {sentence.sourceKind === "closing" ? (
              strings.mapStandardClose
            ) : (
              <>
                {sentence.sourceKind === "name"
                  ? strings.mapFromName
                  : sentence.sourceKind === "resume"
                    ? strings.mapFromResume
                    : strings.mapFromJob}
                {": "}
                <cite className="cl-map-cite">&ldquo;{sentence.source}&rdquo;</cite>
              </>
            )}
          </p>
        </li>
      ))}
    </ol>
  );
}
