import { UserProfileSchema, type UserProfile } from "@mausam/shared";
import type { PrismaClient } from "@prisma/client";

export interface ProfileStore {
  get(deviceId: string): Promise<UserProfile | null>;
  upsert(profile: UserProfile): Promise<UserProfile>;
}

export class PrismaProfileStore implements ProfileStore {
  constructor(private readonly prisma: PrismaClient) {}

  async get(deviceId: string): Promise<UserProfile | null> {
    const row = await this.prisma.userProfileRecord.findUnique({ where: { deviceId } });
    if (!row) return null;
    const parsed = UserProfileSchema.safeParse(JSON.parse(row.profile));
    return parsed.success ? parsed.data : null;
  }

  async upsert(profile: UserProfile): Promise<UserProfile> {
    const validated = UserProfileSchema.parse(profile);
    const now = new Date().toISOString();
    const withMeta: UserProfile = { ...validated, updatedAt: now };
    await this.prisma.userProfileRecord.upsert({
      where: { deviceId: withMeta.deviceId },
      create: {
        deviceId: withMeta.deviceId,
        profile: JSON.stringify(withMeta),
      },
      update: {
        profile: JSON.stringify(withMeta),
      },
    });
    return withMeta;
  }
}
