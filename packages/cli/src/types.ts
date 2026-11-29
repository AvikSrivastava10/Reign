import type { PackageManager } from "./args.js";

export interface RegistryFile {
  path: string;
  target: string;
  type: "registry:component";
}

export interface ResolvedSettings {
  registry: string;
  componentsDirectory: string;
  typescript: boolean;
  packageManager: PackageManager;
  docsBaseUrl?: string;
}
