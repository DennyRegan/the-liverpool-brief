"use client";

import Link from "next/link";

export function MatchHeadline({ href, title }: { href: string; title: string }) {
  return (
    <Link href={href} onFocus={({ currentTarget: link }) => {
      if (!matchMedia("(max-width:800px)").matches || !link.matches(":focus-visible")) return;
      const bounds = link.getBoundingClientRect();
      if (bounds.top < 8 || bounds.bottom > innerHeight - 8)
        link.scrollIntoView({ block: "start", behavior: "instant" });
    }}>{title}</Link>
  );
}
