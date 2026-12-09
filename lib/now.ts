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
    name: "EngiVault",
    status: "Live",
    line: "Engineering calculations that show their inputs, units, method and sources.",
    story:
      "It started as the calculator library on this site. It now has its own home at engivault.com, with a developer API, so the same checked calculations can be called from other tools.",
    href: "https://www.engivault.com",
    linkLabel: "engivault.com",
  },
  {
    name: "EngiVault MCP server",
    status: "Building",
    line: "EngiVault's calculations, callable by AI assistants.",
    story:
      "An MCP server so an assistant can run a real, cited calculation instead of guessing at the arithmetic. The point is the same as the library: a number you can check.",
  },
  {
    name: "A P6 schedule checker",
    status: "Exploring",
    line: "The DCMA 14-point assessment, run on a Primavera P6 XER file.",
    story:
      "Schedule health checks are usually done by hand in a spreadsheet. This reads the XER export directly and shows which activities fail which check, and why.",
  },
  {
    name: "Engineering skills for AI assistants",
    status: "Exploring",
    line: "Written-down methods an assistant can follow, step by step.",
    story:
      "A small set of skills that teach an assistant how a specific piece of engineering work is actually done, with the checks a reviewer would expect.",
  },
];
