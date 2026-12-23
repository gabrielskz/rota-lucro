import { useId } from "react";
import type { EntryForm } from "@/lib/types";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  prefix?: string;
  suffix?: string;
  className?: string;
} & Pick<React.ComponentProps<"input">, "type" | "inputMode" | "placeholder" | "autoComplete" | "minLength" | "required">;

export function Field({ label, value, onChange, error, prefix, suffix, className, ...input }: FieldProps) {
  const id = useId();
  const isDate = input.type === "date";

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      <div className="field relative" data-invalid={Boolean(error)}>
        {isDate && <span aria-hidden="true">{value.split("-").reverse().join("/") || "Escolher"}</span>}
        {prefix && <span className="text-muted">{prefix}</span>}
        <input
          {...input}
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={isDate ? "date-input" : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {suffix && <span className="text-muted">{suffix}</span>}
      </div>
      <FieldError id={id} error={error} />
    </div>
  );
}

const PLATFORMS = [
  { value: "uber", label: "Uber" },
  { value: "99", label: "99" },
  { value: "both", label: "Juntos" },
] as const;

type PlatformFieldProps = {
  value: EntryForm["platform"];
  error?: string;
  onChange: (value: EntryForm["platform"]) => void;
};

export function PlatformField({ value, error, onChange }: PlatformFieldProps) {
  const id = useId();
  return (
    <fieldset className="col-span-2" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1.5 font-medium">App</legend>
      <div
        data-invalid={Boolean(error)}
        className={`grid grid-cols-3 overflow-hidden rounded-[0.625rem] border ${error ? "border-danger" : "border-control"}`}
      >
        {PLATFORMS.map((platform) => (
          <label
            key={platform.value}
            className="flex h-12 cursor-pointer items-center justify-center border-l border-line font-medium text-muted first:border-l-0 has-checked:bg-action has-checked:text-on-action has-focus-visible:outline-2 has-focus-visible:-outline-offset-4 has-focus-visible:outline-current"
          >
            <input
              type="radio"
              name={id}
              value={platform.value}
              checked={value === platform.value}
              onChange={() => onChange(platform.value)}
              className="sr-only"
            />
            {platform.label}
          </label>
        ))}
      </div>
      <FieldError id={id} error={error} />
    </fieldset>
  );
}

type DurationFieldProps = {
  hours: string;
  minutes: string;
  error?: string;
  onChange: (values: { hours: string } | { minutes: string }) => void;
};

export function DurationField({ hours, minutes, error, onChange }: DurationFieldProps) {
  const id = useId();
  const input = {
    inputMode: "numeric",
    autoComplete: "off",
    maxLength: 2,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  } as const;

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-medium">
        Tempo <span className="font-normal text-muted">(opcional)</span>
      </legend>
      <div className="field" data-invalid={Boolean(error)}>
        <input {...input} aria-label="Horas" placeholder="8" value={hours} onChange={(event) => onChange({ hours: event.target.value })} />
        <span className="text-muted">h</span>
        <input {...input} aria-label="Minutos" placeholder="30" value={minutes} onChange={(event) => onChange({ minutes: event.target.value })} />
        <span className="text-muted">min</span>
      </div>
      <FieldError id={id} error={error} />
    </fieldset>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className="mt-1 text-sm text-danger">
      {error}
    </p>
  );
}
