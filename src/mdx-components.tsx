import type { MDXComponents } from "mdx/types";
import { isValidElement } from "react";

import { GuideTable } from "@/components/blog/GuideTable";
import { headingText, slugify } from "@/lib/slug";

/** The plain text of a heading, whatever it is made of. */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

// Required by @next/mdx with the App Router. The guides use plain HTML elements styled by the
// reading layout. Each second-level heading gets an id, so the contents list of a guide can link to it.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    GuideTable,
    h2: ({ children, ...rest }) => {
      const plain = textOf(children);
      const shown = headingText(plain);
      return (
        <h2 id={slugify(shown)} {...rest}>
          {shown === plain ? children : shown}
        </h2>
      );
    },
  };
}
