export function getSiteUrl(): URL | undefined {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelProductionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const value = configuredUrl || (vercelProductionDomain ? `https://${vercelProductionDomain}` : "");

  if (!value) return undefined;

  const url = new URL(value);
  if (
    url.protocol !== "https:"
    || url.username
    || url.password
    || url.pathname !== "/"
    || url.search
    || url.hash
    || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
  ) {
    throw new Error("Set NEXT_PUBLIC_SITE_URL to an HTTPS origin without a path, query, or fragment.");
  }

  return new URL(url.origin);
}

export function getCanonicalUrl(pathname: string): string | undefined {
  const siteUrl = getSiteUrl();
  return siteUrl ? new URL(pathname, siteUrl).toString() : undefined;
}
