import { ArrowUpRight } from "lucide-react";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Brand />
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
