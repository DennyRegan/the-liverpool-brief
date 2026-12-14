import Image from "next/image";
import Link from "next/link";
import type { featuredMuseum } from "@/lib/exhibition/published";
import "./museum-invitation.css";

type Museum = NonNullable<ReturnType<typeof featuredMuseum>>;

export function MuseumInvitation({
  museum,
  illustrated = false,
}: {
  museum: Museum | undefined;
  illustrated?: boolean;
}) {
  if (!museum) return null;
  return (
    <section
      className={illustrated ? "museum-invite illustrated" : "museum-invite"}
      aria-labelledby="museum-title"
    >
      {illustrated && (
        <figure>
          <Image
            src="/prints/kop-1976-77.webp"
            width={1672}
            height={941}
            sizes="(max-width: 760px) 92vw, (max-width: 1326px) 46vw, 610px"
            alt="A supporter in a corduroy jacket holds a red and cream scarf above his head as people around him sing."
          />
          <figcaption>
            Before kick-off on the Kop, 1976–77. An AI-generated interpretation
            of the crowd.
          </figcaption>
        </figure>
      )}
      <div>
        <h2 id="museum-title">
          <span className="museum-label">{museum.name}</span>
          Liverpool <em>{museum.year}</em>
        </h2>
        {illustrated && (
          <p className="museum-standfirst">
            The league championship. The heartbreak of Wembley. The glory of
            Rome.
          </p>
        )}
        <p>{museum.description}</p>
        <Link className="museum-enter" href={museum.href}>
          Enter the museum <span className="sr-only"> · {museum.title}</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

export function MuseumEntrance({ museum }: { museum: Museum }) {
  return (
    <Link className="museum-entrance" href={museum.href}>
      <span className="museum-label">{museum.name}</span>
      <span>
        Enter the {museum.year} Museum <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}
