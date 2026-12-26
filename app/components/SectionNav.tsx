"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { parentSection, sections } from "@/lib/navigation";
export function SectionNav({ historicalArchive = false }: { historicalArchive?: boolean }) {
  const path = usePathname();
  const current = parentSection(path, historicalArchive);
  const links = sections.map((s) => (
    <Link
      href={s.href}
      key={s.href}
      aria-current={
        path === s.href ? "page" : current === s ? "location" : undefined
      }
    >
      {s.label}
      <small>{s.intro}</small>
    </Link>
  ));
  return (
    <>
      <nav className="principal" aria-label="Main navigation">
        {links}
      </nav>
      <details
        className="edition-menu"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.currentTarget.open = false;
            e.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary>
          <span className="menu-closed">
            <span aria-hidden="true">☰ &nbsp;</span> Menu
          </span>
          <span className="menu-open">
            <span aria-hidden="true">× &nbsp;</span> Close menu
          </span>
          <span>
            {current?.label ??
              (path === "/"
                ? "Home"
                : path === "/about"
                  ? "About"
                  : path === "/library/research"
                    ? "Search"
                    : "Library")}
          </span>
        </summary>
        <nav
          aria-label="Sections"
          onClick={(e) => {
            const link = (e.target as HTMLElement).closest("a");
            if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
              return;
            const menu = e.currentTarget.closest("details")!;
            menu.open = false;
            if (link.pathname === path) menu.querySelector("summary")?.focus();
          }}
        >
          {links}
        </nav>
      </details>
    </>
  );
}
export function SectionBack() {
  const parent = parentSection(usePathname());
  return <Link href={parent?.href ?? "/"}>{parent?.label ?? "Home"}</Link>;
}
