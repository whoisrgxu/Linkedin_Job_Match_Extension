import type { AnalysisResult } from "@career-assistant/shared";

interface AnalysisResultPresenterProps {
  result: AnalysisResult;
  title?: string;
  onClose?: () => void;
}

export function AnalysisResultPresenter({
  result,
  title = "Analysis Result",
  onClose
}: AnalysisResultPresenterProps) {
  return (
    <section className="rounded-[28px] border border-slateblue/10 bg-white/95 p-5 shadow-panel backdrop-blur">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ember">
            {title}
          </p>
          <h2 className="mt-2 font-display text-2xl text-slateblue">
            {result.score}% match
          </h2>
          <p className="mt-2 text-sm text-slateblue/75">{result.summary}</p>
        </div>
        {onClose ? (
          <button
            className="rounded-full border border-slateblue/15 px-3 py-1 text-sm text-slateblue"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        ) : null}
      </header>

      <div className="mt-5 grid gap-4">
        <section>
          <h3 className="font-display text-lg text-slateblue">Strengths</h3>
          <ul className="mt-2 space-y-2 text-sm text-slateblue/80">
            {result.strengths.map((strength) => (
              <li key={strength} className="rounded-2xl bg-moss/10 px-3 py-2">
                {strength}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="font-display text-lg text-slateblue">Gaps</h3>
          <ul className="mt-2 space-y-2 text-sm text-slateblue/80">
            {result.gaps.map((gap) => (
              <li key={`${gap.category}-${gap.summary}`} className="rounded-2xl bg-ember/10 px-3 py-2">
                <strong>{gap.category}:</strong> {gap.summary}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="font-display text-lg text-slateblue">Suggestions</h3>
          <ul className="mt-2 space-y-2 text-sm text-slateblue/80">
            {result.suggestions.map((suggestion) => (
              <li
                key={suggestion.title}
                className="rounded-2xl border border-slateblue/10 px-3 py-2"
              >
                <strong>{suggestion.title}:</strong> {suggestion.detail}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

