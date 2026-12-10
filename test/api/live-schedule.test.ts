import { expect, test, describe } from "vitest";
import { getUpcomingLiveSchedules } from "../../src/api/live-schedule";

const fetchOptions = {
  baseUrl: "https://api.twitcasting.tv",
  headers: new Headers(),
};

describe("live schedule API zod schema and params", () => {
  test("getUpcomingLiveSchedules parses response", async () => {
    const res = await getUpcomingLiveSchedules("twitcasting_dev", {}, fetchOptions);
    expect(res.data).toHaveProperty("live_schedules");
    expect(Array.isArray(res.data.live_schedules)).toBe(true);
    expect(res.data.live_schedules[0]?.user_screen_id).toBe("twitcasting_dev");
  });

  test("getUpcomingLiveSchedules invalid userId throws", async () => {
    await expect(() =>
      getUpcomingLiveSchedules("", {}, fetchOptions)
    ).rejects.toThrow();
  });
});
