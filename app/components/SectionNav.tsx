"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { parentSection, sections } from "@/lib/navigation";
export function SectionNav() {
  const path = usePathname();
  const current = parentSection(path);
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
          <span className="menu-closed">☰ &nbsp; Menu</span>
          <span className="menu-open">× &nbsp; Close menu</span>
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
            if ((e.target as HTMLElement).closest("a"))
              e.currentTarget.closest("details")!.open = false;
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
