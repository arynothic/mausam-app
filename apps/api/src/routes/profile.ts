import type { FastifyInstance } from "fastify";
import { UserProfileSchema } from "@mausam/shared";
import { notFoundError, sendError, validationError } from "../lib/errors.js";
import type { ProfileStore } from "../profile/store.js";

export function registerProfileRoutes(app: FastifyInstance, profiles: ProfileStore): void {
  app.get(
    "/v1/profile/:deviceId",
    {
      schema: {
        tags: ["profile"],
        params: {
          type: "object",
          required: ["deviceId"],
          properties: { deviceId: { type: "string" } },
        },
      },
    },
    async (request, reply) => {
      const { deviceId } = request.params as { deviceId: string };
      const profile = await profiles.get(deviceId);
      if (!profile) {
        return sendError(reply, notFoundError("Profile not found"));
      }
      return profile;
    },
  );

  app.put(
    "/v1/profile/:deviceId",
    {
      schema: {
        tags: ["profile"],
        params: {
          type: "object",
          required: ["deviceId"],
          properties: { deviceId: { type: "string" } },
        },
      },
    },
    async (request, reply) => {
      const { deviceId } = request.params as { deviceId: string };
      const parsed = UserProfileSchema.safeParse(request.body);
      if (!parsed.success) {
        return sendError(reply, validationError("Invalid profile", parsed.error.flatten()));
      }
      if (parsed.data.deviceId !== deviceId) {
        return sendError(
          reply,
          validationError("deviceId in body must match URL", { deviceId }),
        );
      }
      const saved = await profiles.upsert(parsed.data);
      return saved;
    },
  );
}
