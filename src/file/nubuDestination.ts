export const officialNubuIntroduction = "https://dromtest.no/nubu/";

/** Resolve the parent directory without carrying over the program's search or hash. */
export function localNubuIntroduction(current: URL): URL | null {
  if (current.protocol !== "https:" && current.protocol !== "http:") return null;
  const program = new URL(current.origin);
  program.pathname = current.pathname.replace(/\/index\.html$/, "/").replace(/^\/+/, "/");
  if (program.pathname === "/") return null;
  if (!program.pathname.endsWith("/")) program.pathname += "/";
  return new URL("../", program);
}

/** Probe only the relative destination. Redirects must not trigger an external request. */
export async function findNubuIntroduction(current: URL): Promise<string | null> {
  const candidate = localNubuIntroduction(current);
  if (!candidate) return null;
  try {
    // The directory URL alone may return an auto-generated listing.
    const response = await fetch(new URL("index.html", candidate), {
      method: "HEAD",
      mode: "same-origin",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return response.ok && response.headers.get("content-type")?.toLowerCase().startsWith("text/html")
      ? candidate.href : null;
  } catch {
    return null;
  }
}
