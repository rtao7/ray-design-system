/*
  Nav is a Card that opens downward.

  The list sits in a grid row under the header. Closed, that row is
  0fr and the list is clipped, so the row has no height. The card is
  the header, with Card's default padding: 12px inline and 16px block.
  Open, the row is 1fr, the height of the list, and the card grows
  below the header. The header is its own row, so it stays put.
  grid-template-rows transitions with --duration-base and
  --curve-decelerate. prefers-reduced-motion sets that duration to
  0ms, so the card opens and closes in one step.
*/
import {
  isValidElement,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Card } from "../Card/index.ts";
import { Text } from "../Text/index.ts";
import styles from "./Nav.module.css";

const shapes = ["circle", "square", "triangle", "diamond"] as const;

export type NavShape = (typeof shapes)[number];

export type NavItem = {
  label: string;
  href?: string;
  onClick?: (
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) => void;
  description?: string;
  shape?: NavShape;
};

export type NavProps = {
  title: ReactNode;
  items: readonly NavItem[];
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
} & Omit<HTMLAttributes<HTMLElement>, "title" | "children">;

function ChevronIcon() {
  return (
    <svg className={styles.chevron} viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M4 6.5 8 10.5 12 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function itemKey(item: NavItem, index: number) {
  return `${item.href ?? ""}:${item.label}:${index}`;
}

function shapeAt(index: number): NavShape {
  return shapes[index % shapes.length] ?? "circle";
}

function titleText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(titleText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return titleText(node.props.children);
  }
  return "";
}

function ShapeMark({ shape }: { shape: NavShape }) {
  return (
    <svg className={styles.shape} viewBox="0 0 16 16" aria-hidden="true">
      {shape === "circle" ? <circle cx="8" cy="8" r="6.5" /> : null}
      {shape === "square" ? <rect x="2" y="2" width="12" height="12" /> : null}
      {shape === "triangle" ? <path d="M8 1.8 14.4 13.8H1.6Z" /> : null}
      {shape === "diamond" ? <path d="M8 1.4 14.6 8 8 14.6 1.4 8Z" /> : null}
    </svg>
  );
}

export function Nav({
  title,
  items,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
  onKeyDown,
  ...props
}: NavProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const panelId = `${baseId}-panel`;
  const toggleRef = useRef<HTMLButtonElement>(null);

  function setOpen(next: boolean) {
    if (open === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function onNavKeyDown(event: KeyboardEvent<HTMLElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Escape" || !isOpen) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <Card
      {...props}
      as="nav"
      className={[styles.nav, className].filter(Boolean).join(" ")}
      data-open={isOpen ? "true" : "false"}
      aria-labelledby={titleId}
      onKeyDown={onNavKeyDown}
    >
      <div className={styles.frame}>
        <div className={styles.header}>
          <Text as="h3" id={titleId} variant="header" className={styles.title}>
            {title}
          </Text>
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={isOpen}
            aria-controls={panelId}
            aria-label={
              isOpen
                ? `Collapse ${titleText(title)}`
                : `Expand ${titleText(title)}`
            }
            onClick={() => setOpen(!isOpen)}
          >
            <ChevronIcon />
          </button>
        </div>
        <div id={panelId} className={styles.panel} inert={isOpen ? undefined : true}>
          <div className={styles.panelInner}>
            <div className={styles.panelContent}>
              <ul className={styles.list}>
                {items.map((item, index) => (
                  <li key={itemKey(item, index)} className={styles.row}>
                    <NavRow item={item} index={index} open={isOpen} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function NavRow({
  item,
  index,
  open,
}: {
  item: NavItem;
  index: number;
  open: boolean;
}) {
  const tabIndex = open ? undefined : -1;
  const content = (
    <>
      <span className={styles.tile}>
        <ShapeMark shape={item.shape ?? shapeAt(index)} />
      </span>
      <span className={styles.itemCopy}>
        <Text as="span" variant="body">
          {item.label}
        </Text>
        {item.description ? (
          <Text as="span" variant="description">
            {item.description}
          </Text>
        ) : null}
      </span>
    </>
  );

  if (item.href != null) {
    return (
      <a
        className={styles.item}
        href={item.href}
        tabIndex={tabIndex}
        onClick={item.onClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={styles.item}
      tabIndex={tabIndex}
      onClick={item.onClick}
    >
      {content}
    </button>
  );
}
