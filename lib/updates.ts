/* Short dated notes, newest first. Add an entry at the top; the homepage shows
   the latest three and /updates shows all of them. */
export type Update = { date: string; title: string; text: string; href?: string };

export const updates: Update[] = [
  {
    date: "2026-12-08",
    title: "This site is personal again",
    text: "I rebuilt luqmanismat.com around the work itself: the case studies, what I am building now, and notes like this one. Products and custom work are moving to TEN21 Labs.",
  },
];

export const formatUpdateDate = (d: string) =>
  new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
