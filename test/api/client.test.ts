import { describe, expect, test } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mock/server";
import { TwiCasClient, TwiCasAPIError } from "../../src";

const client = () => new TwiCasClient({ accessToken: "token" });

describe("TwiCasClient", () => {
  test("空のアクセストークンは拒否する", () => {
    expect(() => new TwiCasClient({ accessToken: "" })).toThrow();
  });

  test("getSupportingStatus は userId と targetUserId を別々に送る", async () => {
    let requested: URL | undefined;
    server.use(
      http.get("*/users/:user_id/supporting_status", ({ request }) => {
        requested = new URL(request.url);
        return HttpResponse.json({
          is_supporting: true,
          supported: 0,
          target_user: {
            id: "2",
            screen_id: "target",
            name: "target",
            image: "",
            profile: "",
            level: 1,
            last_movie_id: null,
            is_live: false,
          },
        });
      }),
    );

    await client().getSupportingStatus("user_a", "user_b");

    expect(requested?.pathname).toBe("/users/user_a/supporting_status");
    expect(requested?.searchParams.get("target_user_id")).toBe("user_b");
  });

  test("パスパラメータで別のエンドポイントに到達できない", async () => {
    let requestedPath: string | undefined;
    server.use(
      http.get("*", ({ request }) => {
        requestedPath = new URL(request.url).pathname;
        return HttpResponse.json(
          { error: { code: 404, message: "Not Found" } },
          { status: 404 },
        );
      }),
    );

    await expect(client().getUserInfo("../rtmp_url")).rejects.toThrow(
      TwiCasAPIError,
    );
    expect(requestedPath).toBe("/users/..%2Frtmp_url");

    await expect(client().getUserInfo("..")).rejects.toThrow(TypeError);
    const deleted = await client().deleteComment("1", "../../subtitle");
    expect(new URL(deleted.rawResponse.url).pathname).toBe(
      "/movies/1/comments/..%2F..%2Fsubtitle",
    );
  });

  test("JSON でないエラーレスポンスでも TwiCasAPIError を投げる", async () => {
    server.use(
      http.get(
        "*/users/:user_id",
        () => new HttpResponse("<html>Bad Gateway</html>", { status: 502 }),
      ),
    );

    const error = await client()
      .getUserInfo("twitcasting_jp")
      .catch((e) => e);
    expect(error).toBeInstanceOf(TwiCasAPIError);
    expect(error.name).toBe("TwiCasAPIError");
    expect(error.code).toBe(-1);
    expect(error.response.status).toBe(502);
  });

  test("API のエラー形式は code / message を保持する", async () => {
    server.use(
      http.get("*/users/:user_id", () =>
        HttpResponse.json(
          { error: { code: 1000, message: "Invalid token" } },
          { status: 401 },
        ),
      ),
    );

    const error = await client()
      .getUserInfo("twitcasting_jp")
      .catch((e) => e);
    expect(error).toBeInstanceOf(TwiCasAPIError);
    expect(error.code).toBe(1000);
    expect(error.message).toBe("Invalid token");
  });

  test("baseUrl の変更が以降のリクエストに反映される", async () => {
    let requestedOrigin: string | undefined;
    server.use(
      http.get("https://example.test/users/:user_id", ({ request }) => {
        requestedOrigin = new URL(request.url).origin;
        return HttpResponse.json(
          { error: { code: 0, message: "x" } },
          { status: 400 },
        );
      }),
    );

    const c = client();
    expect(c.baseUrl).toBe("https://apiv2.twitcasting.tv");
    c.baseUrl = "https://example.test/";
    expect(c.baseUrl).toBe("https://example.test");
    expect(c.createLiveThumbnailUrl("u")).toBe(
      "https://example.test/users/u/live/thumbnail",
    );

    await expect(c.getUserInfo("u")).rejects.toThrow(TwiCasAPIError);
    expect(requestedOrigin).toBe("https://example.test");
  });

  test("サムネイル取得の失敗は TwiCasAPIError になる", async () => {
    server.use(
      http.get("*/users/:user_id/live/thumbnail", () =>
        HttpResponse.json(
          { error: { code: 404, message: "Not Found" } },
          { status: 404 },
        ),
      ),
    );

    await expect(client().getLiveThumbnailImage("u")).rejects.toThrow(
      TwiCasAPIError,
    );
  });
});
