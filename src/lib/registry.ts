import "server-only";
import rawRegistry from "../../registry/registry.json";
import { registrySchema } from "./registry-schema";

export const registry = registrySchema.parse(rawRegistry);
export const registryItems = registry.items;

export function getRegistryItem(id: string) {
  return registryItems.find((item) => item.id === id);
}
