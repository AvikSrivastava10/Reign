import registry from "../../registry/registry.json";

export interface RegistryFile {
  path: string;
  target: string;
  type: "registry:component";
}

export interface RegistryProp {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface RegistryItem {
  name: string;
  type: "registry:component";
  title: string;
  description: string;
  category: string;
  preview: { component: string };
  documentation: { route: string };
  dependencies: string[];
  registryDependencies: string[];
  files: RegistryFile[];
  install: string;
  usage: string;
  props: RegistryProp[];
}

export const registryItems = registry.items as RegistryItem[];

export function getRegistryItem(slug: string): RegistryItem | undefined {
  return registryItems.find((item) => item.name === slug);
}
