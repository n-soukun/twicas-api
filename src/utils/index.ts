export function toBase64(str: string) {
  if (typeof window !== "undefined" && typeof window.btoa === "function") {
    // Browser
    return window.btoa(unescape(encodeURIComponent(str)));
  } else {
    // Node.js
    return Buffer.from(str, "utf8").toString("base64");
  }
}

export function setSearchParams(
  origUrl: URL,
  params: Record<string, any> | undefined
): URL {
  const url = new URL(origUrl.toString());
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v === undefined) return;
    if (Array.isArray(v)) {
      // 配列は `key[]=a&key[]=b` 形式で送る (TwitCasting API の仕様)
      const arrayKey = k.endsWith("[]") ? k : `${k}[]`;
      v.forEach((item) => url.searchParams.append(arrayKey, String(item)));
    }
    else url.searchParams.append(k, String(v));
  });
  return url;
}

/**
 * URL のパスセグメントとして安全に埋め込めるよう値をエンコードする。
 *
 * `/` や `?` などはエンコードされる。`.` / `..` はエンコードしても
 * URL の正規化でドットセグメントとして解釈され別のパスに解決されてしまうため、
 * 空文字とあわせて拒否する。
 */
export function encodePathSegment(value: string): string {
  if (typeof value !== "string" || value === "" || value === "." || value === "..") {
    throw new TypeError(`Invalid path parameter: ${JSON.stringify(value)}`);
  }
  return encodeURIComponent(value);
}

/**
 * 2 つの文字列を一定時間で比較する（タイミング攻撃対策）。
 *
 * Node.js 以外のランタイム（Cloudflare Workers など）でも動くよう、
 * `node:crypto` に依存せず実装している。
 */
export function timingSafeEqualString(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  const length = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < length; i++) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return diff === 0;
}
