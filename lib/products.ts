/* The case studies. The project controls workspace runs in the browser on
   fictional records; the interval optimizer is shown with code-drawn visuals. */
export type Chapter = {
  id: string;
  title: string;
  question: string;
  text: string;
  steps: string[];
  /** a bare view of the mounted app */
  view?: number;
  /** a site component or a code-drawn visual */
  part?: "curves" | "rankings" | "scenarios" | "export";
};
export type Product = {
  slug: string;
  kind: "project" | "intervals";
  no: string;
  name: string;
  short: string;
  line: string;
  year: string;
  type: string;
  accent: string;
  features: string[];
  description: string;
  challenge: string;
  solution: string;
  chapters: Chapter[];
  together: { title: string; text: string };
  takeaways: string[];
  tryThis: string[];
  built: string[];
  facts: { k: string; v: string }[];
};

export const products: Product[] = [
  {
    slug: "project-controls",
    kind: "project",
    no: "01",
    name: "Project controls workspace",
    short: "Project controls",
    line: "Schedule, people, money and risk for one project, traceable from source record to decision.",
    year: "2025 to 2026",
    type: "Web application",
    accent: "#e2b45a",
    features: ["Web application", "WBS and Gantt", "Capacity planning", "Schedule import", "Forecasting", "Cost and productivity", "Risk intelligence", "Data visualisation"],
    description:
      "Nine connected views over one project, built around a single schedule. An MS Project file goes in through a Python parser (MPXJ) and comes out as WBS rows with dates, resources, costs and links. Timesheet hours are matched to those rows, a forecast is built on the remaining hours, and cost, productivity, quality and risk all read from the same records. The demo runs a fictional seven-month program with three phases and 240 ledger entries; every figure on screen opens the entries behind it.",
    challenge:
      "On a capital project the schedule sits in MS Project or P6, hours come from a timesheet export with its own charge codes, cost comes from the ledger, and risk lives in a separate register. None of them share a key. Weekly reporting means mapping the same timesheet labels to the same WBS by hand, re-keying totals into a deck, and hoping nobody asks where a number came from. A variance usually surfaces weeks after the work that caused it.",
    solution:
      "Make the schedule the backbone and hang everything else off its work packages. Imports are compared version to version, so a new schedule shows exactly which tasks moved and by how much before anyone accepts it. Timesheet buckets are matched by a deterministic rule set, exceptions stay visible, and source hours always equal mapped plus unmapped. Forecasts are submitted and approved as snapshots, so last month's number cannot quietly change. Charts are drawn in code, so each one shows only what its question needs.",
    chapters: [
      { id: "schedule", view: 0, title: "Schedule", question: "What is driving the finish date?", text: "The work breakdown, dates, dependencies, resources and baseline in one schedule. The split panes stay aligned while you scroll, so a project lead can review dates while an analyst reviews hours, cost, float and predecessors in the same rows.", steps: ["Expand a phase, then search for a work package.", "Switch from Months to Weeks and compare baseline against projected finish.", "Turn on Critical, inspect dependencies, and export the schedule."] },
      { id: "capacity", view: 1, title: "Capacity", question: "Where does demand exceed capacity?", text: "The same planning horizon from two sides: the hours the work demands and the hours each role can give. Both grids scroll together. The example uses a 160 hour month; daily and weekly views inherit the monthly values rather than pretending to a daily allocation model.", steps: ["Choose one role and switch between FTE and hours.", "Show capacity gap, then add 1 FTE to test a staffing decision.", "Select a cell to inspect its value."] },
      { id: "import", view: 2, title: "Schedule import", question: "What changed in the latest schedule?", text: "A Project file becomes reviewable rows before anyone accepts a revision. The sample files pass through the real Python and MPXJ parser and the hierarchy mapper; version comparison shows exactly which tasks moved and by how much.", steps: ["Parse sample v1 to inspect hierarchy, resources, costs and dependencies.", "Compare sample v2, then open Version changes to see three shifted tasks.", "Open the imported Gantt and inspect the result."] },
      { id: "mapping", view: 3, title: "Hours mapping", question: "Can every applied hour be traced?", text: "Timesheet labels rarely match the work breakdown. The deterministic matcher proposes a destination for every source bucket, exceptions are shown rather than hidden, and only reviewed mappings enter the applied snapshot. Source hours always equal mapped plus unmapped.", steps: ["Show Unmapped to find the two exceptions.", "Choose a destination for Unclassified support and apply the reviewed mapping.", "Inspect the hours tree, then export a receipt."] },
      { id: "forecast", view: 4, title: "Forecast", question: "What does the remaining work now cost?", text: "Change remaining hours on a work package and the forecast, the variance and the sparkline move with it. Role rates turn hours into cost. Submitting a forecast and approving a snapshot leaves an approval trail, and an earlier snapshot stays frozen when a revision opens.", steps: ["Change remaining hours on a work package.", "Watch the forecast and variance, then submit.", "Approve a snapshot, open a revision, and confirm the earlier one is frozen."] },
      { id: "quality", view: 5, title: "Quality", question: "Is quality improving, or is work accumulating?", text: "Inspection effort, rework and defect counts read together, as periods or cumulative, by week or month. Open defects are a balance at a point in time; defects found are a count for a period. The chart keeps them apart so nobody reads one as the other.", steps: ["Compare Hours, Ratios and Defects.", "Switch between period and cumulative, and month and week.", "Toggle a series and open the source weeks below the chart."] },
      { id: "cost", view: 6, title: "Cost and margin", question: "What is behind the commercial trend?", text: "Revenue, labour cost, forecast and margin on one chart, with the record trail intact. Every plotted amount opens the ledger entries behind it. Cost and productivity share the same 240 entries, and weekly and monthly groupings conserve hours, cost and revenue.", steps: ["Toggle forecast comparison, then switch Bars to Lines.", "Compare period and cumulative totals.", "Click a plotted amount to inspect and export the source entries."] },
      { id: "productivity", view: 7, title: "Productivity", question: "Is effort translating into output?", text: "Labour intensity across phases with explicit denominators: per worker, per unit, per hour. A rising hours per worker figure is not automatically bad; scope, output mix and completion counts sit beside it so the number can be interpreted rather than reacted to.", steps: ["Switch between Worker, Unit and Hours.", "Filter a phase and compare weekly against monthly patterns.", "Open a phase or period to inspect the supporting entries."] },
      { id: "risk", view: 8, title: "Risk intelligence", question: "Where should the portfolio review start?", text: "Schedule, cost, quality, staffing and forecast signals in one review. A matrix places each project, response timing follows detection to action, and suggested relationships between signals can be confirmed or dismissed. It illustrates triage and traceability, not a prediction of failure.", steps: ["Select a project in the schedule and cost matrix.", "Expand a response timing row to follow detection, acknowledgement and action.", "Confirm or dismiss a suggested relationship, then filter the signal feed."] },
    ],
    together: { title: "All of it, in one workspace", text: "This is the complete application: every chapter above is a tab here, on the same fictional project. Edits survive switching tabs and reset on reload." },
    takeaways: ["One data model: move a date in the schedule and hours, cost, forecast and risk move with it.", "Every figure opens its source records; every import is reviewed before it is accepted.", "Approved forecasts are frozen, so a month-end number can always be reproduced."],
    tryThis: ["Open Schedule, switch to Weeks and turn on Critical.", "In Capacity, add 1 FTE and watch the gap close.", "In Risk intelligence, review a suggested relationship."],
    built: ["React", "TypeScript", "Python parser (MPXJ)", "PostgreSQL"],
    facts: [
      { k: "Views", v: "9" },
      { k: "Ledger entries", v: "240" },
      { k: "Imports", v: "MS Project" },
      { k: "Records", v: "Fictional" },
    ],
  },
  {
    slug: "interval-planning",
    kind: "intervals",
    no: "02",
    name: "Maintenance interval optimizer",
    short: "Interval planning",
    line: "How often a recurring maintenance task should run, set by its life-cycle cost instead of by habit.",
    year: "2025",
    type: "Decision tool",
    accent: "#6cc4b4",
    features: ["Decision tool", "Life-cycle cost", "Interval optimisation", "Ranked savings", "Scenario comparison", "Background worker", "Excel export"],
    description:
      "For every recurring task in a maintenance plan, the tool draws two costs across every possible interval: what it costs to do the task, and the expected cost of not doing it in time. The sum has a lowest point. The tool finds it for each task, ranks the tasks by how much moving to that point would save, compares two sets of assumptions side by side, and writes the chosen intervals to a workbook.",
    challenge:
      "Most recurring tasks run on the interval they were given years ago: every 12 months because the last plan said so. Do it too often and you pay for work that changes nothing; leave it too long and the cost of a breakdown dominates. Neither cost is visible in the plan, so nobody can argue for changing an interval with numbers.",
    solution:
      "Price both sides of the trade for every task and plot them. A task cost that falls as the interval grows, an expected breakdown cost that rises, and their total with its minimum marked. Across a plan of hundreds of tasks only a few are far from their minimum, so the tool sorts by saving and starts the review there. Every assumption is a setting, and the result leaves as a spreadsheet the planning team already knows how to load.",
    chapters: [
      { id: "curve", part: "curves", title: "The curve", question: "What does an interval really cost?", text: "Every interval has two prices. Do the task more often and you pay for more visits; do it less often and the chance of a breakdown in between grows, along with what that breakdown costs. The engine computes both for every interval, adds them, and marks the minimum. How flat the bottom is matters as much as where it is. A flat bottom means the interval barely matters; a sharp one means it is worth getting right.", steps: ["Move across the chart to read task cost, breakdown cost and total at any interval.", "Find the optimum, marked on the total.", "Look at how flat the bottom is either side of it."] },
      { id: "rankings", part: "rankings", title: "The ranking", question: "Which tasks are worth changing first?", text: "Eight tasks, ranked by the saving from moving each to its optimum. The exchanger tube task runs every 2 years today; its optimum is 3.6, worth about 142k over the horizon. The pump bearing task moves from 1.0 to 1.4 years for 61k. By the instrument loop the saving is down to 6k, and the drain header is already at its optimum. A few tasks carry most of the money, so the review starts with them.", steps: ["Hover a bar to read the current interval, the optimum and the saving.", "Read down the list and watch how quickly the saving drops.", "Notice the last task: already optimal, nothing to change."] },
      { id: "scenarios", part: "scenarios", title: "Scenarios", question: "What if the assumptions were different?", text: "The answer depends on inputs people disagree about: the cost of a breakdown, the cost of the task, the discount rate, the planning horizon. Each set of inputs is a scenario. Two are compared here, a baseline and an earlier-intervention case, and the difference is counted by decision: tasks pulled in, deferred, kept or added. Thousands of curves are recalculated in a background worker so the page never freezes.", steps: ["Compare the baseline against earlier intervention.", "Read the change by decision type.", "Notice which tasks change decision and which do not."] },
      { id: "export", part: "export", title: "The handoff", question: "How does a decision leave the tool?", text: "Two files leave the tool: a cost and benefit workbook that shows the reasoning for every changed task, and an import sheet laid out for the planning system. Checks run first. A task with no cost data, or a change that would raise expected breakdowns, is held back and listed rather than exported quietly. The export names the scenario it came from.", steps: ["Run the checks and read what was held back.", "Export the cost and benefit workbook.", "Export the import sheet for the planning system."] },
    ],
    together: { title: "What it changes", text: "The conversation about an interval moves from 'we have always done it this way' to a number: what this interval costs, what the best one costs, and what you are buying with the difference." },
    takeaways: ["Puts a price on doing a task too often and on doing it too late.", "Starts the review with the few tasks that carry most of the saving.", "Hands the decision to the planning system in a format it already reads."],
    tryThis: ["Read a task's cost curve and find its optimum.", "Compare two scenarios and count what changes.", "Follow a decision from the ranking to the export."],
    built: ["React", "TypeScript", "Web Worker", "SheetJS"],
    facts: [
      { k: "Engine", v: "Web worker" },
      { k: "Scenarios", v: "Side by side" },
      { k: "Output", v: "Excel workbook" },
      { k: "Records", v: "Fictional" },
    ],
  },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
