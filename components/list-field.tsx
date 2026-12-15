import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { initialValues, type FormValues, type JsonSchema } from "@/lib/json-schema";

type Props = {
  id: string;
  prop: JsonSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
  /** Draws one field of a list item, with the form's own controls. */
  renderField: (id: string, name: string, prop: JsonSchema, value: unknown, onChange: (value: unknown) => void) => React.ReactNode;
};

/** A field that holds a list: one value per line, or a small form for each item (such as the shots of a video). */
export function ListField({ id, prop, value, onChange, disabled, renderField }: Props) {
  const list = Array.isArray(value) ? value : [];
  const item = prop.items ?? {};

  if (item.type !== "object") {
    const isNumber = item.type === "integer" || item.type === "number";
    // Text that isn't a number stays text, so the check can say what is wrong with it.
    const read = (line: string) => (isNumber && line.trim() !== "" && !Number.isNaN(Number(line)) ? Number(line) : line);
    return (
      <Textarea
        id={id}
        rows={2}
        placeholder="One per line"
        value={list.join("\n")}
        onChange={(e) => onChange(e.target.value === "" ? [] : e.target.value.split("\n").map(read))}
        disabled={disabled}
      />
    );
  }

  const items = list as FormValues[];
  const replace = (i: number, next: FormValues) => onChange(items.map((old, j) => (j === i ? next : old)));
  return (
    <div className="flex flex-col gap-3">
      {items.map((entry, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-md border p-3">
          {Object.entries(item.properties ?? {}).map(([name, p]) =>
            renderField(`${id}-${i}-${name}`, name, p, entry[name], (v) => replace(i, { ...entry, [name]: v })),
          )}
          <Button type="button" variant="outline" size="xs" className="self-start" onClick={() => onChange(items.filter((_, j) => j !== i))} disabled={disabled}>
            Remove
          </Button>
        </div>
      ))}
      {items.length < (prop.maxItems ?? Infinity) && (
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => onChange([...items, initialValues(item)])} disabled={disabled}>
          Add item
        </Button>
      )}
    </div>
  );
}
