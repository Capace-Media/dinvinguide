// Cookies set by Google Analytics: `_ga`, `_ga_<container id>`, `_gid`, `_gat`
// and `_gat_<property id>`.
const GOOGLE_ANALYTICS_COOKIE = /^(_ga|_gid|_gat)(_.*)?$/;

export function listGoogleAnalyticsCookieNames(cookieHeader: string) {
  return cookieHeader
    .split(";")
    .map((pair) => pair.split("=")[0]?.trim() ?? "")
    .filter((name) => GOOGLE_ANALYTICS_COOKIE.test(name));
}

// Google sets its cookies on the registrable domain, for example
// `dinvinguide.se` for `www.dinvinguide.se`. A cookie is only removed when the
// same domain is named, so try the host and every parent that has a dot.
export function cookieDomainCandidates(hostname: string) {
  const labels = hostname.split(".");
  const candidates: string[] = [];
  for (let start = 0; start < labels.length - 1; start++) {
    candidates.push(labels.slice(start).join("."));
  }
  return candidates;
}

export function clearGoogleAnalyticsCookies() {
  const expires = "Thu, 01 Jan 1970 00:00:00 GMT";
  const domains = cookieDomainCandidates(window.location.hostname);

  for (const name of listGoogleAnalyticsCookieNames(document.cookie)) {
    // biome-ignore lint/suspicious/noDocumentCookie: removing a cookie means rewriting it with the same name, path and domain
    document.cookie = `${name}=; expires=${expires}; path=/`;
    for (const domain of domains) {
      // biome-ignore lint/suspicious/noDocumentCookie: removing a cookie means rewriting it with the same name, path and domain
      document.cookie = `${name}=; expires=${expires}; path=/; domain=${domain}`;
    }
  }
}
