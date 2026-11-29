import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link aria-label="Reigns home" className="brand" href="/">
        <span aria-hidden="true" className="brand-mark">
          <span />
          <span />
          <span />
        </span>
        <span>reigns<span className="brand-period">.</span></span>
      </Link>
      <p>Made for the details people feel.</p>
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
