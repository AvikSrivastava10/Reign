import type { ReactNode } from "react";
import { registryItems } from "@/lib/registry";
import { ComponentSidebar } from "@/components/site/component-sidebar";

export default function ComponentsLayout({ children }: { children: ReactNode }) {
  return <div className="component-workspace"><ComponentSidebar items={registryItems.map(({ id, name, category }) => ({ id, name, category }))} /><div className="component-workspace-content">{children}</div></div>;
}
