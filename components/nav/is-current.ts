/** True when a nav link points at the page being shown. The root path shows Home. */
export function isCurrent(href: string, pathname: string): boolean {
  return pathname === href || (href === "/home" && pathname === "/");
}
