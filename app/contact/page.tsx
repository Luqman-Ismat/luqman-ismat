import { site } from "@/lib/site";
import { Page } from "@/components/site/footer";
import { Roll } from "@/components/site/roll";
import { Title } from "@/components/site/title";
import Link from "next/link";

export const metadata = {
  title: "Contact",
  description: "How to reach Luqman Ismat, an industrial engineer in Houston. Email is best.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <Page>
      <header className="page-head">
        <Title as="h1" text="Say hello." pos="tl" className="page-title" />
        <p className="label page-label">(Contact)</p>
        <p className="body lede" data-fade>
          A question about a case study, something you&apos;re building, or a note from one engineer to another. <b>Email is the best way to reach me.</b>
        </p>
      </header>
      <section className="sec contact-grid" style={{ paddingTop: "clamp(56px, 7vw, 110px)" }}>
        <aside className="contact-aside">
          <div>
            <p className="label">(Email)</p>
            <a className="big" href={`mailto:${site.email}`}>
              <Roll text={site.email} />
            </a>
          </div>
          <div>
            <p className="label">(Elsewhere)</p>
            <ul>
              <li>
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                  <Roll text="LinkedIn" />
                </a>
              </li>
              <li>
                <a href={site.github} target="_blank" rel="noopener noreferrer">
                  <Roll text="GitHub" />
                </a>
              </li>
              <li>
                <a href={site.engivault} target="_blank" rel="noopener noreferrer">
                  <Roll text="EngiVault" />
                </a>
              </li>
            </ul>
          </div>
        </aside>
        <div className="contact-form">
          <p className="statement">Houston, Texas.</p>
          <div className="action-row" style={{ marginTop: 32 }}>
            <Link className="btn ghost" href="/work">
              <Roll text="See the work" /> <span className="arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="btn ghost" href="/now">
              <Roll text="What I'm doing now" />
            </Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
