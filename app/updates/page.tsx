import { Page } from "@/components/site/footer";
import { Title } from "@/components/site/title";
import { updates, formatUpdateDate } from "@/lib/updates";

export const metadata = {
  title: "Updates",
  description: "Short dated notes from Luqman Ismat: what shipped, what changed, what is next.",
  alternates: { canonical: "/updates" },
};

export default function UpdatesPage() {
  return (
    <Page>
      <header className="page-head">
        <Title as="h1" text="Updates" pos="tl" className="page-title" />
        <p className="label page-label">(Updates) {String(updates.length).padStart(2, "0")}</p>
        <p className="body lede" data-fade>
          Short notes, newest first. <b>What shipped, what changed, what&apos;s next.</b>
        </p>
      </header>
      <section className="sec" style={{ paddingTop: "clamp(48px, 6vw, 96px)" }}>
        <ul className="rows">
          {updates.map((u) => (
            <li key={u.date + u.title} id={u.date}>
              <span className="label c-no">{formatUpdateDate(u.date)}</span>
              <span className="h-m c-name">{u.title}</span>
              <p className="body c-text">{u.text}</p>
              <span className="c-end">
                {u.href && (
                  <a className="label" href={u.href} target="_blank" rel="noopener noreferrer">
                    Link <span className="arrow" aria-hidden="true">↗</span>
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
