"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { buildBody, isMediaField, requiredFields, validate, type FormValues, type JsonSchema } from "@/lib/json-schema";
import type { ModelInfo } from "@/lib/model-types";

type Props = {
  model: ModelInfo;
  values: FormValues;
  onChange: (values: FormValues) => void;
  disabled?: boolean;
  /** Renders a media field (name ends in _url / _urls). */
  renderMedia?: (name: string, prop: JsonSchema) => React.ReactNode;
  /** Show only these fields. Leave out to show them all. */
  only?: string[];
  /** The "Advanced: edit JSON" switch (used on /lab). */
  jsonEditor?: boolean;
};

/** Builds the form from the model's JSON schema. No field is hard-coded. */
export function ModelForm({ model, values, onChange, disabled, renderMedia, only, jsonEditor = true }: Props) {
  const [advanced, setAdvanced] = useState(false);
  const { always, either } = requiredFields(model.schema);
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
            prop={prop}
            mark={always.has(name) ? "required" : either.has(name) ? "one-of" : null}
            value={values[name]}
            onChange={(v) => set(name, v)}
            disabled={disabled}
            renderMedia={renderMedia}
          />
        ))
      )}

      {!advanced && fields.some(([name]) => either.has(name)) && (
        <p className="text-xs text-muted-foreground">† Fill at least one of: {[...either].join(", ")}</p>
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
  name: string;
  prop: JsonSchema;
  mark: "required" | "one-of" | null;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
  renderMedia?: Props["renderMedia"];
};

function Field({ name, prop, mark, value, onChange, disabled, renderMedia }: FieldProps) {
  const id = `field-${name}`;
  const type = Array.isArray(prop.type) ? prop.type[0] : prop.type;
  const label = (
    <Label htmlFor={id} className="flex items-baseline gap-1">
      {prop.title ?? name}
      {mark === "required" && <span className="text-red-400">*</span>}
      {mark === "one-of" && <span className="text-amber-400">†</span>}
      <span className="font-mono text-xs font-normal text-muted-foreground">{name}</span>
    </Label>
  );
  const help = prop.description && <p className="text-xs text-muted-foreground">{prop.description}</p>;

  let control: React.ReactNode;
  if (isMediaField(name)) {
    control = renderMedia ? (
      renderMedia(name, prop)
    ) : (
      <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">Connects in step 7</p>
    );
  } else if (prop.enum) {
    const items = Object.fromEntries(prop.enum.map((o) => [String(o), String(o)]));
    control = (
      <Select
        items={items}
        value={value === undefined ? null : String(value)}
        onValueChange={(v) => onChange(prop.enum!.find((o) => String(o) === v))}
        disabled={disabled}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Choose…" />
        </SelectTrigger>
        <SelectContent>
          {prop.enum.map((o) => (
            <SelectItem key={String(o)} value={String(o)}>
              {String(o)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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
