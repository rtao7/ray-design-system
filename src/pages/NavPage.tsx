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
  {
    kicker: "Nº01",
    label: "Linear",
    description: "constant speed, the most mechanical starting point",
  },
  {
    kicker: "Nº02",
    label: "Ease Out",
    description: "fast then slow, the UI default",
  },
  {
    kicker: "Nº03",
    label: "Ease In-Out",
    description: "slow at both ends, good for transitions",
  },
  {
    kicker: "Nº04",
    label: "Spring",
    description: "carries velocity, can be interrupted",
  },
  {
    kicker: "Nº05",
    label: "Bounce",
    description: "overshoot and personality",
  },
  {
    kicker: "Nº06",
    label: "Inertia / Decay",
    description: "flick and glide to a stop (scroll-style)",
  },
  {
    kicker: "Nº07",
    label: "Follow / Lerp",
    description: "lagging follow of the cursor",
  },
  {
    kicker: "Nº08",
    label: "Stagger",
    description: "offset timing across elements",
  },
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
          items={chapters.map((chapter, index) => ({
            kicker: chapter.kicker,
            label: chapter.label,
            description: chapter.description,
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
        {chapters.map((chapter, index) => (
          <section
            key={chapter.label}
            id={`chapter-${index + 1}`}
            className={styles.chapter}
            aria-label={chapter.label}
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
