import Image from "next/image";
import Link from "next/link";

export function Brand() {
  return (
    <Link aria-label="Reign home" className="brand" href="/">
      <Image
        alt="Reign"
        className="brand-logo"
        height={54}
        src="/reign-logo.svg"
        width={120}
      />
    </Link>
  );
}
