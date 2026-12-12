import Image from "next/image";
import type { ReactNode } from "react";

export type Plate = "family" | "striker" | "street" | "press" | "kop" | "boots" | "mersey" | "shirts" | "lights" | "annuals" | "manager";

// Section illustrations are decorative. Never present them as documentary photos.
export function Print({ plate, small = false }: { plate: Plate; small?: boolean }) {
  return <Image className="engraving" alt="" width={760} height={504}
    loading={small ? "lazy" : "eager"} sizes={small ? "(max-width: 680px) 110px, 22vw" : "(max-width: 680px) 92vw, 46vw"}
    src={`/prints/${plate}.webp`} />;
}

export function Opening({ plate, children }: {plate: Plate; children: ReactNode}) {
  return <div className="opening"><div>{children}</div><Print plate={plate} /></div>;
}
