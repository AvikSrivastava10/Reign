"use client";

import { useEffect, useRef, useState } from "react";
import type { RegistryItem } from "@/lib/registry-schema";
import { getDefaultPlaygroundValues } from "@/lib/playground-code";
import { ComponentPreview } from "./component-preview";

export function CatalogPreview({ item }: { item: RegistryItem }) {
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = container.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "200px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="catalog-preview" ref={container}>
      {visible ? <ComponentPreview item={item} background="light" values={{ ...getDefaultPlaygroundValues(item), shortcut: false }} />
        : <span className="catalog-preview-placeholder">{item.name} preview</span>}
    </div>
  );
}
