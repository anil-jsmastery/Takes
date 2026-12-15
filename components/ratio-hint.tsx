import { ratioNumber, ratiosOf } from "@/lib/aspect";
import type { PricedModel } from "@/lib/model-types";

type Props = { model: PricedModel; models: PricedModel[]; onFind: (ratio: string) => void; disabled?: boolean };

/** "Need another ratio?": the ratios this model lacks, and how many of `models` have each one. */
export function RatioHint({ model, models, onFind, disabled }: Props) {
  const own = ratiosOf(model);
  const usable = models.filter((m) => !m.blocked).map(ratiosOf);
  const missing = [...new Set(usable.flat())].filter((ratio) => ratioNumber(ratio) !== null && !own.includes(ratio));
  if (!missing.length) return null;
  return (
    <p className="text-xs text-muted-foreground">
      Need another ratio?{" "}
      {missing.map((ratio, i) => {
        const count = usable.filter((ratios) => ratios.includes(ratio)).length;
        return (
          <span key={ratio}>
            {i > 0 && " · "}
            <button type="button" onClick={() => onFind(ratio)} disabled={disabled} className="underline underline-offset-4 hover:text-foreground disabled:opacity-50">
              {ratio}: {count} {count === 1 ? "model supports" : "models support"} it
            </button>
          </span>
        );
      })}
    </p>
  );
}
