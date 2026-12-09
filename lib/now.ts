/* What I am working on right now. Edit freely: the /now page and the homepage
   both read from this list. `status` is shown as written. */
export type Current = {
  name: string;
  status: "Live" | "Building" | "Exploring";
  line: string;
  story: string;
  href?: string;
  linkLabel?: string;
};

export const nowUpdated = "2026-12-08";

export const current: Current[] = [
  {
    name: "TEN21 Labs",
    status: "Building",
    line: "A small software company for engineering and project controls teams.",
    story:
      "The tools and products I build for other teams now live under TEN21 Labs, so this site can stay about me and the work. 10/21 is my birthday; 77010 and 77021 are Houston ZIP codes on either side of downtown.",
  },
];
