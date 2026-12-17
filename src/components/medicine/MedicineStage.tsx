"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { track } from "@/lib/analytics";
import { photoUrl } from "@/lib/photo-url";

import { DOSAGE_FORMS, getDosageForm, type DosageFormContent, type FormId } from "./content";
import { PHONE_PHOTO_FORMS, PHOTO_FORMS } from "./photos";

/*
 * The medicine a visitor can open: two supplied pictures of each dosage form, closed and opened,
 * with the parts in a table beside them. Pictures only. There is no 3D scene.
 */

type Stage = {
  /** The dosage form on show, and its text. */
  form: DosageFormContent;
  setForm: (form: FormId) => void;
  /** Whether a form can be chosen here. */
  canShow: (form: FormId) => boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  part: string | null;
  selectPart: (part: string | null) => void;
  /** Forms whose closed picture is fetched ahead, so choosing one shows it at once. */
  warmed: readonly FormId[];
  warm: (form: FormId) => void;
};

const hasPhotos = (form: FormId) => (PHOTO_FORMS as readonly string[]).includes(form);
const hasPhonePhotos = (form: FormId) => (PHONE_PHOTO_FORMS as readonly string[]).includes(form);

const StageContext = createContext<Stage | null>(null);

function useStage() {
  const stage = useContext(StageContext);
  if (!stage) throw new Error("Medicine components must be inside <MedicineRoot>");
  return stage;
}

export function MedicineRoot({
  children,
  showMissing = false,
  initialForm = "tablet",
  className,
}: {
  children: React.ReactNode;
  /** The dosage form shown first. A dosage-form page passes its own form. */
  initialForm?: FormId;
  /** Preview only: also offer the forms whose pictures have not arrived, and name the missing files. */
  showMissing?: boolean;
  className?: string;
}) {
  const [formId, setFormId] = useState<FormId>(initialForm);
  const [open, setOpenState] = useState(false);
  const [part, setPart] = useState<string | null>(null);
  const [warmed, setWarmed] = useState<readonly FormId[]>([]);
  const warm = useCallback((id: FormId) => setWarmed((list) => (list.includes(id) ? list : [...list, id])), []);
  // A form is offered once both of its pictures exist.
  const canShow = useCallback((id: FormId) => showMissing || hasPhotos(id), [showMissing]);

  const stage = useMemo<Stage>(
    () => ({
      form: getDosageForm(formId),
      setForm: (next) => {
        if (next !== formId) track("form_chosen", { dosage_form: next });
        setFormId(next);
        setOpenState(false);
        setPart(null);
        // A visitor who changes the form once is likely to look at the others too.
        setWarmed(DOSAGE_FORMS.map((item) => item.id).filter(canShow));
      },
      canShow,
      open,
      setOpen: (next) => {
        if (next && !open) track("medicine_opened", { dosage_form: formId });
        setOpenState(next);
        if (!next) setPart(null);
      },
      part,
      selectPart: (next) => {
        setPart(next);
        if (next && !open) track("medicine_opened", { dosage_form: formId });
        if (next) setOpenState(true);
      },
      warmed,
      warm,
    }),
    [formId, canShow, open, part, warmed, warm],
  );

  return (
    <StageContext.Provider value={stage}>
      <div className={className} data-form={formId} data-open={open} data-photo="true" data-phone-photo={hasPhonePhotos(formId) ? "true" : undefined}>
        {children}
      </div>
    </StageContext.Provider>
  );
}

const PHOTO_SIZE = { width: 800, height: 600 };
// 1200 is what a phone with a dense screen needs. Without it such a phone takes the 1600 file.
const PHOTO_WIDTHS = [800, 1200, 1600];
// Below 768 px the picture box is upright (4:5) and a form with phone pictures shows those. The box is as wide as the screen.
const PHONE_MEDIA = "(max-width: 767px)";
const PHONE_WIDTHS = [800, 1200];

/** priority: the picture on show is fetched first; a hidden one waits for it. */
function Still({ form, state, sizes, visible, priority }: { form: FormId; state: "closed" | "open"; sizes: string; visible: boolean; priority: "high" | "low" }) {
  const name = `photo-${form}-${state}`;
  const size = PHOTO_SIZE;
  const set = (type: string) => PHOTO_WIDTHS.map((width) => `${photoUrl(`${name}-${width}.${type}`)} ${width}w`).join(", ");
  const phoneSet = (type: string) => PHONE_WIDTHS.map((width) => `${photoUrl(`${name}-phone-${width}.${type}`)} ${width}w`).join(", ");
  return (
    <picture className="med-still" data-visible={visible}>
      {hasPhonePhotos(form) ? (
        <>
          <source media={PHONE_MEDIA} type="image/avif" srcSet={phoneSet("avif")} sizes="100vw" />
          <source media={PHONE_MEDIA} type="image/webp" srcSet={phoneSet("webp")} sizes="100vw" />
        </>
      ) : null}
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={photoUrl(`${name}-800.webp`)}
        width={size.width}
        height={size.height}
        alt=""
        aria-hidden="true"
        decoding="async"
        loading="eager"
        fetchPriority={priority}
        draggable={false}
      />
    </picture>
  );
}

/** The picture area: the closed picture and the opened picture in the same box, with a short fade between them. */
export function MedicineViewport({ sizes }: { sizes: string }) {
  const { form, open, warmed } = useStage();

  if (!hasPhotos(form.id)) {
    // Preview only. A public page never offers a form without its pictures.
    return (
      <div className="med-viewport med-photo med-missing">
        <p>
          Picture needed: <strong>noralix-{form.id}-{open ? "open" : "closed"}</strong>
        </p>
        <p>{open ? form.opened : form.closed}</p>
        <p>Prompts are in docs/redesign/IMAGE_PROMPTS.md.</p>
      </div>
    );
  }

  return (
    <div className="med-viewport med-photo">
      <p className="sr-only">Picture: {open ? form.opened : form.closed}</p>
      {/* Fetched ahead and kept hidden. When one of these forms is chosen, its picture is already here. */}
      {warmed
        .filter((id) => id !== form.id && hasPhotos(id))
        .map((id) => (
          <Still key={`${id}-closed`} form={id} state="closed" sizes={sizes} visible={false} priority="low" />
        ))}
      <Still key={`${form.id}-closed`} form={form.id} state="closed" sizes={sizes} visible={!open} priority="high" />
      <Still key={`${form.id}-open`} form={form.id} state="open" sizes={sizes} visible={open} priority="low" />
    </div>
  );
}

export function OpenButton({ className = "btn btn-secondary" }: { className?: string }) {
  const { form, open, setOpen } = useStage();
  return (
    <button type="button" className={className} data-needs-js="" aria-pressed={open} onClick={() => setOpen(!open)}>
      {open ? `Close the ${form.object}` : `Open the ${form.object}`}
    </button>
  );
}

/** The six dosage forms. A form that cannot be shown here is listed but cannot be chosen. */
export function FormChoices({ className = "" }: { className?: string }) {
  const { form, setForm, canShow, warm } = useStage();
  // Only forms that can be shown are offered. With one form there is nothing to choose, so no control is drawn.
  const offered = DOSAGE_FORMS.filter((item) => canShow(item.id));
  if (offered.length < 2) return null;
  return (
    <div className={`med-forms ${className}`} role="group" aria-label="Dosage form">
      {offered.map((item) => (
        <button key={item.id} type="button" className="med-form" aria-pressed={form.id === item.id} onClick={() => setForm(item.id)} onPointerEnter={() => warm(item.id)} onFocus={() => warm(item.id)}>
          {item.name}
        </button>
      ))}
    </div>
  );
}

/** The parts as a row of buttons. */
export function PartButtons({ className = "" }: { className?: string }) {
  const { form, part, selectPart } = useStage();
  return (
    <div className={`med-parts ${className}`} role="group" aria-label={`Parts of the ${form.object}`}>
      {form.parts.map((item) => (
        <button key={item.id} type="button" className="med-part" aria-pressed={part === item.id} onClick={() => selectPart(part === item.id ? null : item.id)}>
          {item.name}
        </button>
      ))}
    </div>
  );
}

/** The parts as a table: name and what it does. */
export function PartTable({ className = "" }: { className?: string }) {
  const { form, part, selectPart } = useStage();
  return (
    <table className={`med-table ${className}`}>
      <caption className="sr-only">Parts of the {form.object}</caption>
      <thead>
        <tr>
          <th scope="col">Part</th>
          <th scope="col">What it does</th>
        </tr>
      </thead>
      <tbody>
        {form.parts.map((item) => (
          <tr key={item.id} data-selected={part === item.id}>
            <th scope="row">
              <button type="button" aria-pressed={part === item.id} onClick={() => selectPart(part === item.id ? null : item.id)}>
                {item.name}
              </button>
            </th>
            <td>{item.role}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Explanation of the selected part, with a link to the related service. */
export function PartDetail({ className = "" }: { className?: string }) {
  const { form, part } = useStage();
  const item = form.parts.find((entry) => entry.id === part);
  return (
    <div className={`med-detail ${className}`} aria-live="polite">
      {item ? (
        <>
          <h3>{item.name}</h3>
          <p>{item.text}</p>
          <p>
            <Link href={item.link.href}>{item.link.label}</Link>
          </p>
        </>
      ) : (
        <p className="med-hint">Select a part to read what it does.</p>
      )}
    </div>
  );
}

/** A limit that must stay beside the picture, for the forms that have one. */
export function ModelNote() {
  const { form } = useStage();
  return form.note ? <p className="med-note">{form.note}</p> : null;
}
