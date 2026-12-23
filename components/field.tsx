import { useId } from "react";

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
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
