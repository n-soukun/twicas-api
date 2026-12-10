import { z } from "zod";

// https://apiv2-doc.twitcasting.tv/#user-object
export const userSchema = z.looseObject({
  id: z.string(),
  screen_id: z.string(),
  name: z.string(),
  image: z.string(),
  profile: z.string(),
  level: z.number(),
  last_movie_id: z.string().nullish(),
  is_live: z.boolean(),
});
export type User = z.infer<typeof userSchema>;

// https://apiv2-doc.twitcasting.tv/#live-schedule-object
export const liveScheduleSchema = z.looseObject({
  id: z.string(),
  user_id: z.string(),
  user_screen_id: z.string(),
  start_at: z.number(),
  title: z.string(),
  thumbnail: z.string().nullable(),
});
export type LiveSchedule = z.infer<typeof liveScheduleSchema>;

// https://apiv2-doc.twitcasting.tv/#movie-object
export const movieSchema = z.looseObject({
  id: z.string(),
  user_id: z.string(),
  title: z.string(),
  subtitle: z.string().nullish(),
  last_owner_comment: z.string().nullish(),
  category: z.string().nullish(),
  link: z.string(),
  is_live: z.boolean(),
  is_recorded: z.boolean(),
  comment_count: z.number(),
  large_thumbnail: z.string(),
  small_thumbnail: z.string(),
  country: z.string(),
  duration: z.number(),
  created: z.number(),
  is_collabo: z.boolean(),
  is_protected: z.boolean(),
  is_membership: z.boolean(),
  is_premier: z.boolean(),
  max_view_count: z.number(),
  current_view_count: z.number(),
  total_view_count: z.number(),
  hls_url: z.string().nullish(),
});
export type Movie = z.infer<typeof movieSchema>;

// https://apiv2-doc.twitcasting.tv/#comment-object
export const commentSchema = z.looseObject({
  id: z.string(),
  message: z.string(),
  from_user: userSchema,
  created: z.number(),
});
export type Comment = z.infer<typeof commentSchema>;

// https://apiv2-doc.twitcasting.tv/#gift-object
export const giftSchema = z.looseObject({
  id: z.string(),
  message: z.string(),
  item_image: z.string(),
  item_sub_image: z.string().nullish(),
  item_id: z.string(),
  item_mp: z.string(),
  item_name: z.string(),
  user_image: z.string(),
  user_screen_id: z.string(),
  user_screen_name: z.string(),
  user_name: z.string(),
});
export type Gift = z.infer<typeof giftSchema>;

// https://apiv2-doc.twitcasting.tv/#supporteruser-object
export const supporterUserSchema = userSchema.extend({
  supported: z.number(),
  point: z.number(),
  total_point: z.number(),
});
export type SupporterUser = z.infer<typeof supporterUserSchema>;

// https://apiv2-doc.twitcasting.tv/#sub-category-object
export const subCategorySchema = z.looseObject({
  id: z.string(),
  name: z.string(),
  count: z.number(),
});
export type SubCategory = z.infer<typeof subCategorySchema>;

// https://apiv2-doc.twitcasting.tv/#category-object
export const categorySchema = z.looseObject({
  id: z.string(),
  name: z.string(),
  sub_categories: z.array(subCategorySchema),
});
export type Category = z.infer<typeof categorySchema>;

// https://apiv2-doc.twitcasting.tv/#webhook-object
export const webHookSchema = z.looseObject({
  user_id: z.string(),
  event: z.string(),
});
export type WebHook = z.infer<typeof webHookSchema>;

export const unknownWebHookPayloadSchema = z.looseObject({
  event: z.string(),
  signature: z.string(),
});
export type UnknownWebHookPayload = z.infer<typeof unknownWebHookPayloadSchema>;

export const webHookPayloadWithMovieSchema = unknownWebHookPayloadSchema.extend(
  {
    event: z.union([z.literal("livestart"), z.literal("liveend")]),
    movie: movieSchema,
    broadcaster: userSchema,
  },
);
export type WebHookPayloadWithMovie = z.infer<
  typeof webHookPayloadWithMovieSchema
>;

export const webHookPayloadWithLiveScheduleSchema =
  unknownWebHookPayloadSchema.extend({
    event: z.union([
      z.literal("liveschedulecreate"),
      z.literal("livescheduleupdate"),
    ]),
    live_schedule: liveScheduleSchema,
  });
export type WebHookPayloadWithLiveSchedule = z.infer<
  typeof webHookPayloadWithLiveScheduleSchema
>;

export const webHookPayloadWithLiveScheduleIdSchema =
  unknownWebHookPayloadSchema.extend({
    event: z.union([z.literal("livescheduledelete")]),
    live_schedule_id: z.string(),
  });
export type WebHookPayloadWithLiveScheduleId = z.infer<
  typeof webHookPayloadWithLiveScheduleIdSchema
>;

export const knownWebHookPayloadSchema = z.union([
  webHookPayloadWithMovieSchema,
  webHookPayloadWithLiveScheduleSchema,
  webHookPayloadWithLiveScheduleIdSchema,
]);
export type KnownWebHookPayload = z.infer<typeof knownWebHookPayloadSchema>;

export const webHookPayloadSchema = z.union([
  knownWebHookPayloadSchema,
  unknownWebHookPayloadSchema,
]);
export type WebHookPayload = z.infer<typeof webHookPayloadSchema>;
