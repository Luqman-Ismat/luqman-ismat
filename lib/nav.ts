export type NavLink = { label: string; href: string };

export const primaryNav: NavLink[] = [
  { label: "Work", href: "/work" },
  { label: "Now", href: "/now" },
  { label: "Updates", href: "/updates" },
  { label: "Journal", href: "/blog" },
  { label: "About", href: "/about" },
];

export function isCurrent(path: string, href: string) {
  if (href.includes("#")) return false;
  return path === href || path.startsWith(href + "/");
}
