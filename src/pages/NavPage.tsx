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

export function NavPage() {
  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <Nav
          title={title}
          items={chapters.map((label, index) => ({
            label,
            href: `#chapter-${index + 1}`,
          }))}
        />
      </header>
    </div>
  );
}
