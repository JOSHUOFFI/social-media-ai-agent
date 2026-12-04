import { eq } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";

export async function getCampaignForUser(userId: string) {
  const [campaign] = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.userId, userId))
    .limit(1);

  return campaign ?? null;
}
