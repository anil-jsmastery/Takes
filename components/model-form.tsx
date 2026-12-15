"use client";

import { useState } from "react";
import { DurationSlider, durationSteps } from "@/components/duration-slider";
import { ListField } from "@/components/list-field";
import { OptionChips } from "@/components/option-chips";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { isRatioField } from "@/lib/aspect";
import { buildBody, isMediaField, requiredFields, validate, type FormValues, type JsonSchema } from "@/lib/json-schema";
import { fieldLabel, plainText } from "@/lib/labels";
import type { ModelInfo } from "@/lib/model-types";

type Props = {
  model: ModelInfo;
  values: FormValues;
  onChange: (values: FormValues) => void;
  disabled?: boolean;
  /** Renders a media field (name ends in _url / _urls). */
  renderMedia?: (name: string, prop: JsonSchema) => React.ReactNode;
  /** Extra content under a field, such as the "Need another ratio?" links. */
  renderHint?: (name: string) => React.ReactNode;
  /** Show only these fields. Leave out to show them all. */
  only?: string[];
  /** The "Advanced: edit JSON" switch (used on /lab). */
  jsonEditor?: boolean;
  /** Plain labels only, without the models' own field names (used on /). */
  plain?: boolean;
};

/** Builds the form from the model's JSON schema. No field is hard-coded. */
export function ModelForm({ model, values, onChange, disabled, renderMedia, renderHint, only, jsonEditor = true, plain = false }: Props) {
  const [advanced, setAdvanced] = useState(false);
  const { always, either } = requiredFields(model.schema, values);
  const fields = Object.entries(model.schema.properties ?? {}).filter(([name, prop]) => prop.const === undefined && (!only || only.includes(name)));
  const set = (name: string, value: unknown) => onChange({ ...values, [name]: value });

  return (
    <div className="flex flex-col gap-4">
      {model.access && (
        <p className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
          Access note: {model.access}
        </p>
      )}

      {advanced ? (
        <JsonEditor model={model} values={values} onChange={onChange} disabled={disabled} />
      ) : (
        fields.map(([name, prop]) => (
          <Field
            key={`${model.slug}-${name}`}
            name={name}
            label={plain ? fieldLabel(name, model.schema) : undefined}
            prop={plain && prop.description ? { ...prop, description: plainText(prop.description, model.schema) } : prop}
            choices={model.choices?.[name]}
            mark={always.has(name) ? "required" : either.has(name) ? "one-of" : null}
            value={values[name]}
            onChange={(v) => set(name, v)}
            disabled={disabled}
            renderMedia={renderMedia}
            hint={renderHint?.(name)}
          />
        ))
      )}

      {!advanced && !plain && fields.some(([name]) => either.has(name)) && (
        <p className="text-xs text-muted-foreground">† Fill at least one of: {fields.map(([name]) => name).filter((name) => either.has(name)).join(", ")}</p>
      )}

      {jsonEditor && (
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={advanced} onCheckedChange={setAdvanced} size="sm" />
          Advanced: edit JSON
        </label>
      )}
    </div>
  );
}

type FieldProps = {
  id?: string;
  name: string;
  /** Shown instead of the title and the raw name. */
  label?: string;
  prop: JsonSchema;
  /** Names for the values of an ID field, e.g. the styles of a restyle model. */
  choices?: { value: string; label: string }[];
  mark: "required" | "one-of" | null;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
  renderMedia?: Props["renderMedia"];
  hint?: React.ReactNode;
};

/** Short lists are chips: everything is visible, and nothing opens over the next field. */
const isShortList = (options: { label: string }[]) => options.length <= 6 && options.every((o) => o.label.length <= 12);

function Field({ name, label: plainLabel, id = `field-${name}`, prop, choices, mark, value, onChange, disabled, renderMedia, hint }: FieldProps) {
  const type = Array.isArray(prop.type) ? prop.type[0] : prop.type;
  const labelId = `${id}-label`;
  const label = (
    <Label id={labelId} htmlFor={id} className="flex items-baseline gap-1">
      {plainLabel ?? prop.title ?? name}
      {mark === "required" && <span className="text-red-400">*</span>}
      {mark === "one-of" && !plainLabel && <span className="text-amber-400">†</span>}
      {!plainLabel && <span className="font-mono text-xs font-normal text-muted-foreground">{name}</span>}
    </Label>
  );
  const help = prop.description && <p className="text-xs text-muted-foreground">{prop.description}</p>;

  const options = choices ?? prop.enum?.map((o) => ({ value: o, label: String(o) }));
  const seconds = name === "duration" ? durationSteps(prop) : null;
  let control: React.ReactNode;
  if (isMediaField(name)) {
    control = renderMedia ? (
      renderMedia(name, prop)
    ) : (
      <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">Connects in step 7</p>
    );
  } else if (seconds) {
    control = <DurationSlider labelledBy={labelId} steps={seconds} value={value} onChange={onChange} disabled={disabled} />;
  } else if (options && (isRatioField(prop) || (!choices && isShortList(options)))) {
    control = (
      <OptionChips
        labelledBy={labelId}
        options={options}
        value={value}
        onChange={onChange}
        shapes={isRatioField(prop)}
        clearable={mark !== "required" && prop.default === undefined}
        disabled={disabled}
      />
    );
  } else if (options) {
    const items = Object.fromEntries(options.map((o) => [String(o.value), o.label]));
    control = (
      <Select
        items={items}
        value={value === undefined ? null : String(value)}
        onValueChange={(v) => onChange(options.find((o) => String(o.value) === v)?.value)}
        disabled={disabled}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Choose…" />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={String(o.value)} value={String(o.value)}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  } else if (type === "array") {
    control = (
      <ListField
        id={id}
        prop={prop}
        value={value}
        onChange={onChange}
        disabled={disabled}
        renderField={(itemId, itemName, itemProp, v, set) => (
          <Field key={itemId} id={itemId} name={itemName} label={plainLabel && fieldLabel(itemName, prop.items)} prop={itemProp} mark={null} value={v} onChange={set} disabled={disabled} />
        )}
      />
    );
  } else if (type === "boolean") {
    control = <Switch id={id} checked={value === true} onCheckedChange={(c) => onChange(c)} disabled={disabled} />;
  } else if (type === "integer" || type === "number") {
    const range = [prop.minimum, prop.maximum].every((n) => n !== undefined) ? `${prop.minimum}–${prop.maximum}` : null;
    control = (
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="number"
          min={prop.minimum}
          max={prop.maximum}
          step={type === "integer" ? 1 : "any"}
          value={value === undefined ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
          disabled={disabled}
          className="w-32"
        />
        {range && <span className="text-xs text-muted-foreground">range {range}</span>}
      </div>
    );
  } else if (name === "prompt" || name === "negative_prompt") {
    control = (
      <Textarea id={id} rows={4} value={String(value ?? "")} maxLength={prop.maxLength} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
    );
  } else {
    control = <Input id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} disabled={disabled} />;
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label}
      {control}
      {hint}
      {help}
    </div>
  );
}

/** Shows the exact request body as JSON. Edits are checked against the schema as you type. */
function JsonEditor({ model, values, onChange, disabled }: Pick<Props, "model" | "values" | "onChange" | "disabled">) {
  const [text, setText] = useState(() => JSON.stringify(buildBody(model.schema, values), null, 2));
  const [problems, setProblems] = useState<string[]>([]);

  function edit(next: string) {
    setText(next);
    try {
      const parsed = JSON.parse(next) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("The body must be a JSON object");
      setProblems(validate(model.schema, parsed));
      onChange(parsed as FormValues);
    } catch (err) {
      setProblems([(err as Error).message]);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="json-body">Request body (JSON)</Label>
      <Textarea id="json-body" rows={12} className="font-mono text-xs" value={text} onChange={(e) => edit(e.target.value)} disabled={disabled} />
      {problems.length > 0 ? (
        <ul className="text-xs text-red-400">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-emerald-400">Matches the schema. Only schema fields are sent.</p>
      )}
    </div>
  );
}
