import Link from "next/link";
import { site } from "@/lib/site";
import { Roll } from "./roll";

export function Footer() {
  return (
    <div className="ftr-shell">
      <footer className="ftr" data-ftr>
        <div className="ftr-cols">
          <div className="ftr-col wide">
            <p className="label">(Say hello)</p>
            <ul>
              <li>
                <a className="big" href={`mailto:${site.email}`}>
                  <Roll text={site.email} />
                </a>
              </li>
            </ul>
          </div>
          <div className="ftr-col">
            <p className="label">(Navigation)</p>
            <ul>
              {[
                ["Home", "/"],
                ["Work", "/work"],
                ["Now", "/now"],
                ["Updates", "/updates"],
                ["Journal", "/blog"],
                ["About", "/about"],
                ["Contact", "/contact"],
              ].map(([l, h]) => (
                <li key={h}>
                  <Link href={h}>
                    <Roll text={l} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="ftr-col">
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
              <li>
                <span>Houston, Texas</span>
              </li>
            </ul>
          </div>
        </div>
        <p className="ftr-word" aria-hidden="true" role="presentation">
          <span>I</span>
          <span>S</span>
          <span>M</span>
          <span>A</span>
          <span>T</span>
        </p>
        <div className="ftr-base">
          <span className="label">Luqman Ismat</span>
          <span className="label">Houston, Texas</span>
          <Link className="label" href="/privacy">
            Privacy
          </Link>
          <span className="label">© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <>
      <main id="main-content" className={className ? `page-main ${className}` : "page-main"}>
        {children}
      </main>
      <Footer />
    </>
  );
}
