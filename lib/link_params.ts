/** One query parameter a link takes, and the value that fills it. */
interface LinkParam {
  param: string;
  from: string;
}

/**
 * Adds query parameters to a link by the server's rule for `link_params`: for
 * each entry in order whose `from` value is given, append `param=value`, after
 * `?` when the link has no query yet and `&` otherwise, both URL-encoded.
 * `undefined`, `null` and `""` count as not given.
 */
export function appendLinkParams(
  url: string,
  params: ReadonlyArray<LinkParam>,
  values: { [from: string]: string | number | null | undefined },
): string {
  for (const { param, from } of params) {
    const value = values[from];
    if (value === undefined || value === null || value === "") continue;
    url += url.includes("?") ? "&" : "?";
    url += `${encodeURIComponent(param)}=${encodeURIComponent(String(value))}`;
  }
  return url;
}
