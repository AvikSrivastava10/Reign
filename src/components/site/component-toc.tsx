"use client";
import { useEffect, useState } from "react";
const sections = [{ id: "overview", label: "Overview" }, { id: "preview", label: "Preview" }, { id: "installation", label: "Installation" }, { id: "usage", label: "Usage" }, { id: "props", label: "Props" }, { id: "accessibility", label: "Accessibility" }];
export function ComponentToc() {
  const [active, setActive] = useState("overview");
  useEffect(() => {
    const observer = new IntersectionObserver(entries => { const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top-b.boundingClientRect.top); if (visible[0]) setActive(visible[0].target.id); }, { rootMargin: "-100px 0px -55% 0px" });
    for (const { id } of sections) { const section = document.getElementById(id); if (section) observer.observe(section); }
    return () => observer.disconnect();
  }, []);
  return <nav aria-label="On this page" className="component-page-toc"><h2>On this page</h2>{sections.map(section => <a key={section.id} href={`#${section.id}`} aria-current={active === section.id ? "location" : undefined} onClick={() => setActive(section.id)}>{section.label}</a>)}</nav>;
}
