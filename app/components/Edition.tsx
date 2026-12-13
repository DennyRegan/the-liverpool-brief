import Link from "next/link";
import Image from "next/image";
export function Pages({
  items,
  label,
}: {
  items: readonly (readonly [string, string])[];
  label: string;
}) {
  return (
    <nav className="edition-list" aria-label={label}>
      {items.map(([href, title]) => (
        <Link href={href} key={href}>
          {title}
          <span aria-hidden="true">→</span>
        </Link>
      ))}
    </nav>
  );
}
export function Plate({ name }: { name: string }) {
  return (
    <Image
      src={"/prints/" + name + ".webp"}
      width={760}
      height={504}
      alt=""
      className="edition-print"
      sizes="(max-width:760px) 92vw, 42vw"
      loading="eager"
    />
  );
}
export function Heading({
  title,
  href,
  more,
}: {
  title: string;
  href: string;
  more: string;
}) {
  return (
    <div className="edition-heading">
      <h2>{title}</h2>
      <Link href={href}>{more} →</Link>
    </div>
  );
}
