import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Brand />
      <div className="footer-pages">
        <Link href="/components">Components</Link><Link href="/icons">Icons</Link><Link href="/backgrounds">Backgrounds</Link><Link href="/3d-components">3D components</Link>
      </div>
      <a
        className="footer-github"
        href="https://github.com/AvikSrivastava10/Reigns"
        rel="noreferrer"
        target="_blank"
      >
        Open source on GitHub <ArrowUpRight aria-hidden="true" size={13} />
      </a>
    </footer>
  );
}
