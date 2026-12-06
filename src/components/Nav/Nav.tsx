/*
  Nav is a Card that opens downward.

  The list sits in a grid row under the header. Closed, that row is
  0fr and the list is clipped, so the row has no height. The card is
  the header, with 16px padding on every side. Card stays 12px inline
  and 16px block.
  Open, the row is 1fr, the height of the list, and the card grows
  below the header. The header is its own row, so it stays put.
  grid-template-rows transitions with --duration-base and
  --curve-expo. prefers-reduced-motion sets that duration to
  0ms, so the card opens and closes in one step.
*/
import {
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Card } from "../Card/index.ts";
import { Text } from "../Text/index.ts";
import styles from "./Nav.module.css";
import { attachTileMotion, type NavMotion } from "./tileMotion.ts";

export type { NavMotion };

const shapes = ["circle", "square", "triangle", "diamond"] as const;

export type NavShape = (typeof shapes)[number];

export type NavItem = {
  label: string;
  href?: string;
  onClick?: (
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) => void;
  /* Small label beside the title, such as Nº01. */
  kicker?: string;
  description?: string;
  shape?: NavShape;
  /* Plays inside the shape tile on hover and keyboard focus. */
  motion?: NavMotion;
};

export type NavProps = {
  title: ReactNode;
  items: readonly NavItem[];
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
} & Omit<HTMLAttributes<HTMLElement>, "title" | "children">;

function MenuIcon() {
  return (
    <svg className={styles.menu} viewBox="0 0 16 16" aria-hidden="true">
      <line className={styles.barTop} x1="3" y1="4" x2="13" y2="4" />
      <line className={styles.barMiddle} x1="3" y1="8" x2="13" y2="8" />
      <line className={styles.barBottom} x1="3" y1="12" x2="13" y2="12" />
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

function toggleLabel(title: ReactNode, isOpen: boolean) {
  const name = titleText(title).replace(/\s+/g, " ").trim();
  const action = isOpen ? "Collapse" : "Expand";
  return name ? `${action} ${name}` : action;
}

function ShapeMark({
  shape,
  motion,
  shapeRef,
}: {
  shape: NavShape;
  motion?: NavMotion;
  shapeRef?: (node: SVGSVGElement | null) => void;
}) {
  return (
    <svg
      ref={shapeRef}
      className={styles.shape}
      data-motion={motion}
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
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
  onClick,
  onPointerDown,
  ...props
}: NavProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [pressed, setPressed] = useState(false);
  const [buttonPressed, setButtonPressed] = useState(false);
  const isOpen = open ?? uncontrolledOpen;
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const panelId = `${baseId}-panel`;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusInPanel = useRef<HTMLElement | null>(null);
  const releasePress = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    if (isOpen) return;
    const panel = panelRef.current;
    const last = focusInPanel.current;
    if (!panel || !last || !panel.contains(last)) return;
    focusInPanel.current = null;
    const active = document.activeElement;
    if (active === toggleRef.current) return;
    if (
      active == null ||
      active === document.body ||
      panel.contains(active)
    ) {
      toggleRef.current?.focus();
    }
  }, [isOpen]);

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

  function onPanelFocus(event: ReactFocusEvent<HTMLDivElement>) {
    const target = event.target;
    if (target instanceof HTMLElement) focusInPanel.current = target;
  }

  function isItemTarget(target: EventTarget | null) {
    return (
      target instanceof Element && target.closest(`.${styles.item}`) != null
    );
  }

  function isToggleTarget(target: EventTarget | null) {
    return (
      target instanceof Element && target.closest(`.${styles.toggle}`) != null
    );
  }

  function holdPress(includeButton: boolean) {
    if (releasePress.current) return;
    setPressed(true);
    if (includeButton) setButtonPressed(true);
    const release = () => {
      releasePress.current = null;
      setPressed(false);
      setButtonPressed(false);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
    releasePress.current = release;
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
  }

  function onCardPointerDown(event: ReactPointerEvent<HTMLElement>) {
    onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    if (isItemTarget(event.target)) return;
    holdPress(isToggleTarget(event.target));
  }

  function onCardClick(event: MouseEvent<HTMLElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (isItemTarget(event.target) || isToggleTarget(event.target)) return;
    setOpen(!isOpen);
  }

  function onToggleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.repeat) return;
    if (event.key === "Enter" || event.key === " ") {
      setPressed(true);
      setButtonPressed(true);
    }
  }

  function onToggleKeyUp(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Enter" || event.key === " ") {
      setPressed(false);
      setButtonPressed(false);
    }
  }

  return (
    <Card
      {...props}
      as="nav"
      className={[styles.nav, className].filter(Boolean).join(" ")}
      data-open={isOpen ? "true" : "false"}
      data-pressed={pressed ? "true" : "false"}
      data-button-pressed={buttonPressed ? "true" : "false"}
      aria-labelledby={titleId}
      onKeyDown={onNavKeyDown}
      onPointerDown={onCardPointerDown}
      onClick={onCardClick}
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
            aria-label={toggleLabel(title, isOpen)}
            onClick={() => setOpen(!isOpen)}
            onKeyDown={onToggleKeyDown}
            onKeyUp={onToggleKeyUp}
            onBlur={() => {
              setPressed(false);
              setButtonPressed(false);
            }}
          >
            <MenuIcon />
          </button>
        </div>
        <div
          ref={panelRef}
          id={panelId}
          className={styles.panel}
          inert={isOpen ? undefined : true}
          onFocus={onPanelFocus}
        >
          <div className={styles.panelInner}>
            <ul className={styles.list} role="list">
              {items.map((item, index) => (
                <li
                  key={itemKey(item, index)}
                  className={styles.row}
                  role="listitem"
                >
                  <NavRow item={item} index={index} open={isOpen} />
                </li>
              ))}
            </ul>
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
  const shapeRef = useRef<SVGSVGElement | null>(null);
  const motion = item.motion;

  useEffect(() => {
    const shape = shapeRef.current;
    const row = shape?.parentElement?.parentElement;
    if (!shape || !(row instanceof HTMLElement) || !open || !motion) return;
    return attachTileMotion(shape, row, motion);
  }, [motion, open]);

  const content = (
    <>
      <span className={styles.tile}>
        <ShapeMark
          shape={item.shape ?? shapeAt(index)}
          motion={motion}
          shapeRef={(node) => {
            shapeRef.current = node;
          }}
        />
      </span>
      <span className={styles.itemCopy}>
        {item.kicker ? (
          <span className={styles.itemTitle}>
            <Text as="span" variant="description" className={styles.kicker}>
              {item.kicker}
            </Text>
            <Text as="span" variant="body">
              {item.label}
            </Text>
          </span>
        ) : (
          <Text as="span" variant="body">
            {item.label}
          </Text>
        )}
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
