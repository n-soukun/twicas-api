import z from "zod";

const errorSchema = z.object({
  error: z.object({
    code: z.number(),
    message: z.string(),
  }),
});

export class TwiCasAPIError extends Error {
  code: number;
  response: Response;
  constructor(data: unknown, res: Response) {
    const parsed = errorSchema.safeParse(data);
    if (parsed.success) {
      const { code, message } = parsed.data.error;
      super(message);
      this.code = code;
    } else {
      super(`Unknown API error (status: ${res.status})`);
      this.code = -1;
    }
    this.name = "TwiCasAPIError";
    this.response = res;
  }
}
