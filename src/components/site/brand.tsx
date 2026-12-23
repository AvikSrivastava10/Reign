import Image from "next/image";
import Link from "next/link";

export function Brand() {
  return (
    <Link aria-label="Reign home" className="brand" href="/">
      <Image
        alt="Reign"
        className="brand-logo brand-logo-dark"
        height={54}
        src="/logo1.png"
        width={150}
      />
      <Image alt="Reign" className="brand-logo brand-logo-light" height={54} src="/logo2.png" width={150} />
    </Link>
  );
}
