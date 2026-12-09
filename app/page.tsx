import Link from "next/link";
import { Page } from "@/components/site/footer";
import { ProjectVisual } from "@/components/site/project-visual";
import { products } from "@/lib/products";
import { Roll } from "@/components/site/roll";
import { Title, SectionHead } from "@/components/site/title";
import { getArticles, formatArticleDate } from "@/lib/articles";
import { current } from "@/lib/now";
import { updates, formatUpdateDate } from "@/lib/updates";
import { site } from "@/lib/site";
import type { CSSProperties } from "react";

export const metadata = {
  title: { absolute: "Luqman Ismat | Industrial engineer in Houston" },
  description:
    "Luqman Ismat is an industrial engineer in Houston. Case studies of the tools he has built, what he is working on now, and notes from the work.",
  alternates: { canonical: "/" },
};

const d = (s: string) => ({ "--d": s }) as CSSProperties;

export default function Home() {
  const articles = getArticles().slice(0, 3);
  const latest = updates.slice(0, 3);
  return (
    <Page>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <Title as="h1" id="hero-title" text="I'm Luqman. I build the tools I wish I'd had on the job." pos="tl" className="hero-title" />
          <p className="body" data-intro style={d("0.9s")}>
            Industrial engineer in Houston. I&apos;ve worked in process engineering, process safety, piping and project controls, <b>and I keep writing software to make that work easier to check.</b> This is where I put the work, the stories behind it, and what I&apos;m building next.
          </p>
          <div className="action-row" data-intro style={d("1.05s")}>
            <Link className="btn" href="/work">
              <Roll text="See the work" /> <span className="arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="btn ghost" href="/now">
              <Roll text="What I'm doing now" />
            </Link>
          </div>
        </div>
        <div className="hero-meta" data-intro style={d("0.5s")}>
          <span className="label">(Personal site)</span>
          <span className="label">
            <b>Houston, Texas</b>
          </span>
          <span className="label">University of Houston, Industrial Engineering</span>
        </div>
        <figure className="hero-figure" data-intro style={{ ...d("0.7s"), margin: 0 }}>
          <div className="hero-figure-img mono-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/editorial/waterwall-through-trees-700.webp" width={700} height={875} alt="The Waterwall in Houston seen through oak branches" data-parallax="6" fetchPriority="high" />
          </div>
          <figcaption className="label">(Houston) Photo: Justin Wolff</figcaption>
        </figure>
        <p className="hero-word" data-word>
          <span className="sr-only">Ismat</span>
          {"ISMAT".split("").map((c, i) => (
            <span key={i} className="slot" aria-hidden="true">
              <span style={{ "--i": i } as CSSProperties}>{c}</span>
            </span>
          ))}
        </p>
        <div className="hero-foot">
          <span className="label">Luqman Ismat</span>
          <span className="label">Process / Safety / Piping / Project controls / Software</span>
          <span className="label">({String(products.length).padStart(2, "0")}) Case studies</span>
        </div>
      </section>

      <section className="sec intro g12" aria-label="Introduction">
        <p className="label">
          <span className="spaced">Introduction</span>
        </p>
        <p className="statement" data-lines>
          A lot of engineering runs on spreadsheets one person understands: the forecast, the hours map, the calculation everyone copies. <b>I like turning those into tools that show their method, trace every number to its source, and still make sense to the next person.</b>
        </p>
        <p className="body intro-aside" data-fade>
          The case studies below are the longer stories: what the problem was, what I built, and what I&apos;d tell someone trying the same thing.
        </p>
        <p className="body intro-aside2" data-fade data-delay="0.1">
          <Link href="/about">More about me</Link>, or the <Link href="/updates">latest updates</Link>.
        </p>
      </section>

      <section className="sec" id="work" aria-labelledby="work-title">
        <SectionHead label="(Case studies)" id="work-title" title="Things I've built, and why." pos="tl" />
        <ul className="wk-cards">
          {products.map((p, i) => (
            <li key={p.slug} style={{ "--accent": p.accent } as CSSProperties} data-fade data-delay={i * 0.1}>
              <Link href={`/work/${p.slug}`} className="wk-card">
                <span className="wk-vis">
                  <ProjectVisual kind={p.kind} variant={1} />
                </span>
                <span className="label">
                  ({p.no}) <b className="acc">{p.type}</b>
                </span>
                <span className="wk-name">{p.name}</span>
                <span className="body">{p.line}</span>
                <span className="label wk-go">
                  Read the case study <span className="arrow" aria-hidden="true">↗</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="sec" id="now" aria-labelledby="now-title">
        <SectionHead label="(Now)" id="now-title" title="What I'm working on." pos="tr" />
        <ul className="rows">
          {current.map((c, i) => (
            <li key={c.name}>
              <span className="label c-no">({String(i + 1).padStart(2, "0")})</span>
              <span className="h-m c-name">{c.name}</span>
              <p className="body c-text">{c.line}</p>
              <span className="label c-end">{c.status}</span>
            </li>
          ))}
        </ul>
        <div className="action-row">
          <Link className="btn ghost" href="/now">
            <Roll text="The stories behind them" /> <span className="arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="sec" id="updates" aria-labelledby="updates-title">
        <SectionHead label="(Updates)" id="updates-title" title="Lately." pos="tl" />
        <ul className="jlist">
          {latest.map((u) => (
            <li key={u.date + u.title}>
              <Link href="/updates">
                <span className="label j-cat">Update</span>
                <span className="j-title">{u.title}</span>
                <span className="label j-date">{formatUpdateDate(u.date)}</span>
                <span className="j-go arrow" aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="action-row">
          <Link className="btn ghost" href="/updates">
            <Roll text="All updates" />
          </Link>
        </div>
      </section>

      <section className="sec" aria-labelledby="journal-title">
        <SectionHead label="(Journal)" id="journal-title" title="Notes from the work." pos="tr" />
        <ul className="jlist">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link href={a.href}>
                <span className="label j-cat">{a.category}</span>
                <span className="j-title">{a.title}</span>
                <span className="label j-date">{formatArticleDate(a.date)}</span>
                <span className="j-go arrow" aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="action-row">
          <Link className="btn ghost" href="/blog">
            <Roll text="All articles" />
          </Link>
        </div>
      </section>

      <section className="sec close" aria-labelledby="close-title">
        <div className="close-row">
          <Title id="close-title" text="Say hello." pos="tl" className="close-title" />
          <div className="close-side">
            <p className="body" data-fade>
              Questions about a case study, an idea worth trading notes on, or just a hello from another engineer who writes code. Email is best.
            </p>
            <div className="action-row">
              <a className="btn" href={`mailto:${site.email}`}>
                <Roll text="Email me" /> <span className="arrow" aria-hidden="true">↗</span>
              </a>
              <a className="btn ghost" href={site.linkedin} target="_blank" rel="noopener noreferrer">
                <Roll text="LinkedIn" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
