import { useState } from "react";
import { Nav } from "../components/Nav/index.ts";
import styles from "./NavPage.module.css";

const title = (
  <span className={styles.brand}>
    <img className={styles.logo} src="/favicon.svg" alt="" />
    <span className={styles.play}>The Motion Study</span>
  </span>
);

const chapters = [
  "Chapter 1",
  "Chapter 2",
  "Chapter 3",
  "Chapter 4",
  "Chapter 5",
] as const;

const curves = [
  { id: "decelerate", label: "decelerate" },
  { id: "expo", label: "easeOutExpo" },
] as const;

type Curve = (typeof curves)[number]["id"];

export function NavPage() {
  const [curve, setCurve] = useState<Curve>("expo");

  return (
    <div className={styles.page} data-curve={curve}>
      <header className={styles.bar}>
        <Nav
          title={title}
          items={chapters.map((label, index) => ({
            label,
            href: `#chapter-${index + 1}`,
          }))}
        />
      </header>
      <div className={styles.tools}>
        <div className={styles.tabs} role="tablist" aria-label="Expand curve">
          {curves.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.tab}
              role="tab"
              aria-selected={curve === item.id}
              tabIndex={curve === item.id ? 0 : -1}
              onClick={() => setCurve(item.id)}
              onKeyDown={(event) => {
                const index = curves.findIndex((entry) => entry.id === item.id);
                const next =
                  event.key === "ArrowRight"
                    ? curves[index + 1]
                    : event.key === "ArrowLeft"
                      ? curves[index - 1]
                      : undefined;
                if (next == null) return;
                event.preventDefault();
                setCurve(next.id);
                event.currentTarget.parentElement
                  ?.querySelector<HTMLButtonElement>(`[data-curve="${next.id}"]`)
                  ?.focus();
              }}
              data-curve={item.id}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <main className={styles.content}>
        {chapters.map((label, index) => (
          <section
            key={label}
            id={`chapter-${index + 1}`}
            className={styles.chapter}
            aria-label={label}
          >
            <div className={styles.wire} data-wire="title" />
            {index % 2 === 0 ? <div className={styles.wire} data-wire="media" /> : null}
            <div className={styles.wire} data-wire="line" />
            <div className={styles.wire} data-wire="line" data-width="long" />
            <div className={styles.wire} data-wire="line" data-width="short" />
          </section>
        ))}
      </main>
    </div>
  );
}
