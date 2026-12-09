import Link from "next/link";
import { Page } from "@/components/site/footer";
import { Roll } from "@/components/site/roll";
import { Title } from "@/components/site/title";
import { current, nowUpdated } from "@/lib/now";
import { formatUpdateDate } from "@/lib/updates";

export const metadata = {
  title: "Now",
  description: "What Luqman Ismat is working on right now, and the story behind each project.",
  alternates: { canonical: "/now" },
};

export default function NowPage() {
  return (
    <Page>
      <header className="page-head">
        <Title as="h1" text="Now" pos="tl" className="page-title" />
        <p className="label page-label">(Current projects) Updated {formatUpdateDate(nowUpdated)}</p>
        <p className="body lede" data-fade>
          What I&apos;m building outside the day job, and why. <b>Some of it is live, some of it is still an idea.</b>
        </p>
      </header>
      <section className="sec" style={{ paddingTop: "clamp(48px, 6vw, 96px)" }}>
        <ul className="rows">
          {current.map((c, i) => (
            <li key={c.name}>
              <span className="label c-no">
                ({String(i + 1).padStart(2, "0")}) {c.status}
              </span>
              <span className="h-m c-name">{c.name}</span>
              <div className="c-text">
                <p className="body" style={{ margin: 0 }}>
                  <b>{c.line}</b> {c.story}
                </p>
              </div>
              <span className="c-end">
                {c.href && (
                  <a className="label" href={c.href} target="_blank" rel="noopener noreferrer">
                    <Roll text={c.linkLabel || "Open"} /> <span className="arrow" aria-hidden="true">↗</span>
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
        <div className="action-row" style={{ marginTop: 32 }}>
          <Link className="btn ghost" href="/updates">
            <Roll text="Updates" /> <span className="arrow" aria-hidden="true">↗</span>
          </Link>
          <Link className="btn ghost" href="/work">
            <Roll text="Finished work" />
          </Link>
        </div>
      </section>
    </Page>
  );
}
