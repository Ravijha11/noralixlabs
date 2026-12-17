import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

type Props = { children?: ReactNode; [key: string]: unknown };
type El = ReactElement<Props>;

const elements = (node: ReactNode): El[] => Children.toArray(node).filter((child): child is El => isValidElement<Props>(child));

/**
 * The table of a guide. With three or more columns it becomes stacked rows on a phone, where each value shows
 * the name of its column (redesign.css, "Tables in guides"). The roles keep it a table for screen readers when
 * the stylesheet changes how it is displayed.
 */
export function GuideTable({ children }: { children: ReactNode }) {
  const parts = elements(children);
  const head = parts.find((part) => part.type === "thead");
  const labels = head ? elements(elements(head.props.children)[0]?.props.children).map((cell) => cell.props.children as string) : [];
  const row = (tr: El, inHead: boolean) =>
    cloneElement(
      tr,
      { role: "row" },
      elements(tr.props.children).map((cell, i) => {
        const role = cell.type === "td" ? "cell" : inHead ? "columnheader" : "rowheader";
        return cloneElement(cell, inHead || i === 0 ? { role } : { role, "data-label": labels[i] });
      }),
    );
  return (
    <table role="table" className={labels.length > 2 ? "d-stack" : undefined}>
      {parts.map((part) => cloneElement(part, { role: "rowgroup" }, elements(part.props.children).map((tr) => row(tr, part.type === "thead"))))}
    </table>
  );
}
