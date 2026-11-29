import type { ElementType, HTMLAttributes, ReactNode } from "react";
import styles from "./Text.module.css";

export type TextVariant = "header" | "body" | "description";

export type TextTone = "default" | "muted";

const defaultElement = {
  header: "h2",
  body: "p",
  description: "span",
} as const satisfies Record<TextVariant, ElementType>;

const variantClass = {
  header: styles.header,
  body: styles.body,
  description: styles.description,
} as const satisfies Record<TextVariant, string>;

export type TextProps = {
  variant?: TextVariant;
  as?: ElementType;
  tone?: TextTone;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, "children">;

export function Text({
  variant = "body",
  as,
  tone = "default",
  className,
  children,
  ...props
}: TextProps) {
  const Tag = as ?? defaultElement[variant];

  return (
    <Tag
      className={[
        styles.text,
        variantClass[variant],
        tone === "muted" && styles.muted,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </Tag>
  );
}
