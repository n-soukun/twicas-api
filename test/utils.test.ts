import { describe, expect, test } from "vitest";
import {
  encodePathSegment,
  setSearchParams,
  timingSafeEqualString,
} from "../src/utils";

describe("setSearchParams", () => {
  const base = new URL("https://api.twitcasting.tv/webhooks");

  test("スカラー値はそのまま、undefined は無視する", () => {
    const url = setSearchParams(base, { user_id: "123", limit: 10, offset: undefined });
    expect(url.search).toBe("?user_id=123&limit=10");
  });

  test("配列は key[] 形式に変換する", () => {
    const url = setSearchParams(base, { events: ["livestart", "liveend"] });
    expect(url.searchParams.getAll("events[]")).toEqual(["livestart", "liveend"]);
    expect(url.searchParams.has("events")).toBe(false);
  });

  test("既に [] 付きのキーは二重に付与しない", () => {
    const url = setSearchParams(base, { "events[]": ["livestart"] });
    expect(url.searchParams.getAll("events[]")).toEqual(["livestart"]);
    expect(url.searchParams.has("events[][]")).toBe(false);
  });
});

describe("encodePathSegment", () => {
  test("通常の ID はそのまま", () => {
    expect(encodePathSegment("twitcasting_jp")).toBe("twitcasting_jp");
    expect(encodePathSegment("c:twitcasting_jp")).toBe("c%3Atwitcasting_jp");
  });

  test("パス区切りやクエリ文字はエンコードされる", () => {
    expect(encodePathSegment("../rtmp_url")).toBe("..%2Frtmp_url");
    expect(encodePathSegment("a?b#c")).toBe("a%3Fb%23c");
  });

  test("空文字・ドットセグメントは拒否する", () => {
    expect(() => encodePathSegment("")).toThrow(TypeError);
    expect(() => encodePathSegment(".")).toThrow(TypeError);
    expect(() => encodePathSegment("..")).toThrow(TypeError);
  });
});

describe("timingSafeEqualString", () => {
  test("一致・不一致を正しく判定する", () => {
    expect(timingSafeEqualString("abc", "abc")).toBe(true);
    expect(timingSafeEqualString("abc", "abd")).toBe(false);
    expect(timingSafeEqualString("abc", "abcd")).toBe(false);
    expect(timingSafeEqualString("", "a")).toBe(false);
    expect(timingSafeEqualString("署名", "署名")).toBe(true);
  });
});
