import Link from "next/link";

/** navy: the main action. lime: the one key action on a navy panel. white and ice: second actions on a coloured or white panel. */
export type ButtonTone = "navy" | "lime" | "white" | "ice";

type Common = {
  tone?: ButtonTone;
  /** 44 px high instead of 52, for the header and for tight rows. */
  small?: boolean;
  /** An arrow after the words. Use it for the one action that moves the visitor on, not on every link. */
  arrow?: boolean;
  className?: string;
  children: React.ReactNode;
};

const classes = ({ tone = "navy", small, className }: Common) =>
  ["d-btn", `d-btn-${tone}`, small ? "d-btn-small" : "", className ?? ""].filter(Boolean).join(" ");

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** A link that looks like a button. Use it when the action goes to another page. */
export function ButtonLink({ href, ...props }: Common & { href: string }) {
  return (
    <Link href={href} className={classes(props)}>
      {props.children}
      {props.arrow ? <Arrow /> : null}
    </Link>
  );
}

/** A real button. Use it when the action changes this page or sends a form. */
export function Button({
  tone,
  small,
  arrow,
  className,
  children,
  type = "button",
  ...rest
}: Common & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button type={type} className={classes({ tone, small, className, children })} {...rest}>
      {children}
      {arrow ? <Arrow /> : null}
    </button>
  );
}

/** A plain text link with a heavy underline, for the second action beside a button. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="d-link">
      {children}
    </Link>
  );
}
