import { memo, useId } from "react";

/*
 * Form fields for the redesign. Every field has a visible label, an optional hint,
 * and an error message that is written in words and tied to the control.
 * A field is required unless `optional` is set, and optional fields say so in the label.
 */

type FieldBase = {
  label: string;
  name: string;
  hint?: string;
  /** Shown in place of the hint colour, with the word "Error". */
  error?: string;
  optional?: boolean;
  /** Pass an id when an error summary must link to this field. */
  id?: string;
};

function describedBy(id: string, hint?: string, error?: string) {
  return [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
}

function Shell({ id, label, hint, error, optional, children }: FieldBase & { id: string; children: React.ReactNode }) {
  return (
    <div className="d-field" data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="d-field-optional"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="d-field-hint">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="d-field-error">
          <span>Error:</span> {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  name,
  hint,
  error,
  optional,
  id,
  type = "text",
  ...rest
}: FieldBase & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "id" | "required">) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Shell id={fieldId} label={label} name={name} hint={hint} error={error} optional={optional}>
      <input
        id={fieldId}
        name={name}
        type={type}
        required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        {...rest}
      />
    </Shell>
  );
}

export function TextareaField({
  label,
  name,
  hint,
  error,
  optional,
  id,
  rows = 5,
  ...rest
}: FieldBase & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "id" | "required">) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Shell id={fieldId} label={label} name={name} hint={hint} error={error} optional={optional}>
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        {...rest}
      />
    </Shell>
  );
}

export type Option = { value: string; label: string };

/** Remembered between renders: a long list (the countries) is not compared again while another field changes. */
export const SelectField = memo(function SelectField({
  label,
  name,
  hint,
  error,
  optional,
  id,
  options,
  placeholder = "Choose one",
  ...rest
}: FieldBase & { options: Option[]; placeholder?: string } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name" | "id" | "required">) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Shell id={fieldId} label={label} name={name} hint={hint} error={error} optional={optional}>
      <select
        id={fieldId}
        name={name}
        required={!optional}
        defaultValue={rest.value === undefined && rest.defaultValue === undefined ? "" : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        {...rest}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Shell>
  );
});

/** One question with a few answers: radio buttons for one answer, checkboxes for several. */
export function ChoiceGroup({
  legend,
  name,
  type,
  options,
  hint,
  error,
  optional,
  id,
  defaultValue = [],
}: {
  legend: string;
  name: string;
  type: "radio" | "checkbox";
  options: Option[];
  hint?: string;
  error?: string;
  optional?: boolean;
  id?: string;
  defaultValue?: string[];
}) {
  const auto = useId();
  const groupId = id ?? auto;
  return (
    <fieldset id={groupId} className="d-choices" data-invalid={error ? "true" : undefined} aria-describedby={describedBy(groupId, hint, error)}>
      <legend>
        {legend}
        {optional ? <span className="d-field-optional"> (optional)</span> : null}
      </legend>
      {hint ? (
        <p id={`${groupId}-hint`} className="d-field-hint">
          {hint}
        </p>
      ) : null}
      <div className="d-choices-list">
        {options.map((option, index) => (
          <label key={option.value} className="d-choice">
            <input
              type={type}
              name={name}
              value={option.value}
              defaultChecked={defaultValue.includes(option.value)}
              required={type === "radio" && !optional && index === 0}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={`${groupId}-error`} className="d-field-error">
          <span>Error:</span> {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/** The list of problems at the top of a form. Each line links to its field. Focus it after a failed send. */
export function ErrorSummary({ errors, id }: { errors: { fieldId: string; message: string }[]; id?: string }) {
  if (errors.length === 0) return null;
  return (
    <div id={id} className="d-error-summary" role="alert" tabIndex={-1}>
      <h2>{errors.length === 1 ? "There is 1 problem to fix" : `There are ${errors.length} problems to fix`}</h2>
      <ul>
        {errors.map((error) => (
          <li key={error.fieldId}>
            <a href={`#${error.fieldId}`}>{error.message}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A short note inside a form, such as what not to send. */
export function FormNote({ children }: { children: React.ReactNode }) {
  return <p className="d-form-note">{children}</p>;
}
