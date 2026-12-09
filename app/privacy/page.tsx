import { Page } from "@/components/site/footer";
import { Title } from "@/components/site/title";
export const metadata = {
  title: "Privacy",
  alternates: { canonical: "/privacy" },
  description: "How this website handles analytics and external links.",
};
export default function Privacy() {
  return (
    <Page>
      <header className="page-head">
        <Title as="h1" text="Privacy, plainly." pos="tl" className="page-title" />
        <p className="label page-label">(Privacy)</p>
        <p className="body lede">
          This is Luqman Ismat&apos;s personal website. <b>There are no accounts and no forms.</b>
        </p>
      </header>
      <div className="prose">
        <div>
          <section>
            <h2>Analytics and browser storage</h2>
            <p>
              The site uses Vercel Web Analytics to count page views and visits in aggregate. It does not use cookies or advertising trackers and does not identify you personally. The calculator demos in the case studies run in your browser; their inputs are not sent to a server.
            </p>
          </section>
          <section>
            <h2>Hosting and external services</h2>
            <p>
              The hosting provider may process standard request information, including IP addresses and browser details, to serve and protect the website. Links to LinkedIn, GitHub, and other sources are governed by those services’ own policies.
            </p>
          </section>
          <section>
            <h2>Contact</h2>
            <p>
              For questions, email <a href="mailto:Luqman.ismat@gmail.com">Luqman.ismat@gmail.com</a>.
            </p>
          </section>
        </div>
      </div>
      <div style={{ height: "clamp(110px, 14vw, 200px)" }} />
    </Page>
  );
}
