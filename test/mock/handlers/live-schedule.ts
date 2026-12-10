import { http, HttpResponse } from "msw";
import type { GetUpcomingLiveSchedulesResponse } from "../../../src/api/live-schedule";

const exampleGetUpcomingLiveSchedulesResponse: GetUpcomingLiveSchedulesResponse =
  {
    live_schedules: [
      {
        id: "timetable-80959",
        user_id: "1025221958827311105",
        user_screen_id: "twitcasting_dev",
        start_at: 1767193200,
        title: "配信予定のテストです",
        thumbnail:
          "http://imagegw03.twitcasting.tv/image3/image.twitcasting.tv/image158_1/timetable/thumbnails/3/f/80959.jpg",
      },
    ],
  };

export const liveScheduleHandlers = [
  http.get<{ user_id: string }, never, GetUpcomingLiveSchedulesResponse>(
    "*/users/:user_id/upcoming_live_schedules",
    () => {
      return HttpResponse.json(exampleGetUpcomingLiveSchedulesResponse);
    },
  ),
];
