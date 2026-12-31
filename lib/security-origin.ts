export function isSameOriginRequest(
  request: Pick<Request, "headers" | "url">,
) {
  const originHeader = request.headers.get("origin");
  const source = originHeader ?? request.headers.get("referer");
  const host =
    request.headers.get("host")?.trim() ||
    request.headers.get("x-forwarded-host")?.trim();
  const forwardedProtocol = request.headers.get("x-forwarded-proto")?.trim();

  if (
    !source ||
    !host ||
    host.includes(",") ||
    (forwardedProtocol && forwardedProtocol.includes(","))
  ) {
    return false;
  }

  try {
    const sourceUrl = new URL(source);
    const protocol = forwardedProtocol || new URL(request.url).protocol.slice(0, -1);
    if (
      !["http:", "https:"].includes(sourceUrl.protocol) ||
      sourceUrl.username ||
      sourceUrl.password ||
      (originHeader &&
        (sourceUrl.pathname !== "/" || sourceUrl.search || sourceUrl.hash)) ||
      !["http", "https"].includes(protocol)
    ) {
      return false;
    }

    const requestOrigin = new URL(`${protocol}://${host}`);
    return (
      !requestOrigin.username &&
      !requestOrigin.password &&
      requestOrigin.pathname === "/" &&
      !requestOrigin.search &&
      !requestOrigin.hash &&
      requestOrigin.origin === sourceUrl.origin
    );
  } catch {
    return false;
  }
}
